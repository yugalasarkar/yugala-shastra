"""Store verse reports before handing them to the local Postfix queue."""
import hashlib
import json
import logging
import os
import re
import smtplib
import sqlite3
import tempfile
import threading
import time
import uuid
from contextlib import closing
from email.message import EmailMessage
from email.utils import formatdate
from pathlib import Path

RECIPIENT = "ceo@yugala.org"
SENDER = "feedback@yugala.org"
ORIGIN = "https://book.yugala.org"
DATABASE = os.environ.get("FEEDBACK_DB", "/var/lib/yugala-feedback/submissions.sqlite3")
CATEGORIES = {"letter": "Letter or diacritic", "punctuation": "Daṇḍa punctuation",
              "iast": "IAST transliteration", "missing": "Missing verse", "other": "Other"}
LOCATION = re.compile(r"/(?:mahabharata/harivamsha/(?:harivamsha|vishnu|bhavishya)-parva/[1-9][0-9]*|bhagavad-gita/[1-9][0-9]*|[a-z][a-z0-9-]{1,64}/[1-9][0-9]*/[1-9][0-9]*)(?:/[0-9]+(?:\.[0-9]+)*(?:~[1-9][0-9]*)?)?")
wake_worker = threading.Event()

def archive_report(key, path, category, excerpt, note, created):
    # One immutable JSONL record per ID lets retries reuse the same report file.
    folder = Path(DATABASE).parent / "reports"
    folder.mkdir(mode=0o700, exist_ok=True)
    destination = folder / (key + ".jsonl")
    payload = {"id": key, "created": created, "url": ORIGIN + path, "category": category,
               "verse": excerpt, "message": note}
    with tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=folder, delete=False) as output:
        temporary = Path(output.name)
        try:
            output.write(json.dumps(payload, ensure_ascii=False) + "\n")
            output.flush()
            os.fsync(output.fileno())
            os.replace(temporary, destination)
            directory = os.open(folder, os.O_RDONLY | os.O_DIRECTORY)
            try:
                os.fsync(directory)
            finally:
                os.close(directory)
        finally:
            temporary.unlink(missing_ok=True)

def initialize():
    with closing(sqlite3.connect(DATABASE)) as db:
        db.execute("PRAGMA journal_mode=WAL")
        db.executescript("""
        CREATE TABLE IF NOT EXISTS outbox (
            id TEXT PRIMARY KEY, digest TEXT NOT NULL, path TEXT NOT NULL, category TEXT NOT NULL,
            excerpt TEXT NOT NULL, note TEXT NOT NULL, created INTEGER NOT NULL, ip TEXT,
            attempts INTEGER NOT NULL DEFAULT 0, next_attempt INTEGER NOT NULL, handed_off INTEGER
        );
        CREATE INDEX IF NOT EXISTS outbox_due ON outbox(handed_off, next_attempt);
        CREATE INDEX IF NOT EXISTS outbox_recent ON outbox(created);
        """)
        if db.execute("PRAGMA user_version").fetchone()[0] == 0:
            for row in db.execute("SELECT id,path,category,excerpt,note,created FROM outbox"):
                archive_report(*row)
            db.execute("PRAGMA user_version=1")
            db.commit()

def clean(value, limit):
    if not isinstance(value, str) or len(value) > limit:
        raise ValueError()
    value.encode("utf-8", errors="strict")
    return re.sub(r"[\x00-\x1f\x7f]+", " ", value).strip()

def reply(start, status, message):
    data = json.dumps({"message": message}).encode()
    start(status, [("Content-Type", "application/json"), ("Cache-Control", "no-store"),
                   ("Content-Length", str(len(data)))])
    return [data]

def application(env, start):
    if env["PATH_INFO"] not in ("/api/report", "/api/verse-feedback"):
        return reply(start, "404 Not Found", "Unknown endpoint.")
    if env["REQUEST_METHOD"] != "POST":
        return reply(start, "405 Method Not Allowed", "Use the verse report form.")
    if env.get("HTTP_ORIGIN") != ORIGIN:
        return reply(start, "403 Forbidden", "Open the form on Yugala Shastra.")
    if env.get("CONTENT_TYPE", "").split(";")[0] != "application/json":
        return reply(start, "415 Unsupported Media Type", "Expected JSON.")
    try:
        size = int(env.get("CONTENT_LENGTH") or 0)
        if not 0 < size <= 65536:
            return reply(start, "413 Payload Too Large", "Report is too long.")
        data = json.loads(env["wsgi.input"].read(size))
        if not isinstance(data, dict): raise ValueError()
        if data.get("website"):
            return reply(start, "202 Accepted", "Report received.")
        path = data["path"]
        if len(path) > 180 or not LOCATION.fullmatch(path): raise ValueError()
        category = data["category"]
        if category not in CATEGORIES: raise ValueError()
        note = clean(data["message"], 2000)
        excerpt = clean(data["excerpt"], 12000)
        if len(note) < 5 or (not excerpt and category != "missing"): raise ValueError()
        key = str(uuid.UUID(data["id"]))
    except (UnicodeError, ValueError, TypeError, KeyError, AttributeError):
        return reply(start, "400 Bad Request", "Please check the report and verse reference.")

    now = int(time.time())
    ip = env.get("HTTP_X_REAL_IP") or env.get("REMOTE_ADDR", "")
    digest = hashlib.sha256(json.dumps([path, category, excerpt, note]).encode()).hexdigest()
    try:
        with closing(sqlite3.connect(DATABASE)) as db, db:
            db.execute("BEGIN IMMEDIATE")
            existing = db.execute("SELECT digest FROM outbox WHERE id=?", (key,)).fetchone()
            if existing:
                if existing[0] != digest:
                    return reply(start, "409 Conflict", "Please submit a new report.")
            else:
                local, total = db.execute("SELECT COUNT(CASE WHEN ip=? THEN 1 END), COUNT(*) FROM outbox WHERE created>?",
                                          (ip, now - 3600)).fetchone()
                if local >= 6 or total >= 180:
                    return reply(start, "429 Too Many Requests", "Report limit reached. Please try again later.")
                db.execute("UPDATE outbox SET ip=NULL WHERE ip IS NOT NULL AND created < ?", (now - 86400,))
                db.execute("""INSERT INTO outbox(id,digest,path,category,excerpt,note,created,ip,next_attempt)
                              VALUES (?,?,?,?,?,?,?,?,?)""", (key, digest, path, category, excerpt, note, now, ip, now))
                archive_report(key, path, category, excerpt, note, now)
    except (sqlite3.Error, OSError):
        logging.exception("Could not store verse report")
        return reply(start, "503 Service Unavailable", "The report could not be saved. Please retry.")
    wake_worker.set()
    return reply(start, "202 Accepted", "Your report was saved for email delivery.")

def deliver_next():
    now = int(time.time())
    with closing(sqlite3.connect(DATABASE)) as db:
        with db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute("""SELECT id,path,category,excerpt,note,attempts FROM outbox
                  WHERE handed_off IS NULL AND next_attempt<=? ORDER BY next_attempt,created LIMIT 1""", (now,)).fetchone()
            if row is None: return False
            key, path, category, excerpt, note, attempts = row
            db.execute("UPDATE outbox SET attempts=attempts+1, next_attempt=? WHERE id=?", (now+120,key))
        mail = EmailMessage()
        mail["From"], mail["To"] = SENDER, RECIPIENT
        mail["Subject"] = "Yugala verse report · " + CATEGORIES[category] + " · " + path
        mail["Message-ID"] = "<verse-" + key + "@book.yugala.org>"
        mail["Date"] = formatdate(localtime=True)
        mail.set_content("\n\n".join([ORIGIN + path, CATEGORIES[category], excerpt, note]))
        try:
            with smtplib.SMTP("127.0.0.1", 25, timeout=8) as relay:
                relay.send_message(mail, from_addr=SENDER, to_addrs=[RECIPIENT])
        except (OSError, smtplib.SMTPException):
            delay = min(3600, 30 * 2 ** min(attempts, 7))
            with db:
                db.execute("UPDATE outbox SET next_attempt=? WHERE id=?", (now + delay, key))
            logging.warning("Report %s scheduled for retry", key)
        else:
            with db:
                db.execute("UPDATE outbox SET handed_off=? WHERE id=?", (int(time.time()), key))
    return True

def deliver_pending():
    while True:
        wake_worker.clear()
        try:
            while deliver_next(): pass
        except sqlite3.Error:
            logging.exception("Could not process outbox")
        wake_worker.wait(15)

if __name__ == "__main__":
    from wsgiref.simple_server import make_server
    initialize()
    with make_server("127.0.0.1", 4197, application) as server:
        threading.Thread(target=deliver_pending, daemon=True, name="mail-outbox").start()
        server.serve_forever()
