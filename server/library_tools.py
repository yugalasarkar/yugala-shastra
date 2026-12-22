"""Read-only discovery, Pāṇini Sandhi search, and Ed25519-signed export bridge for Yugala Shastra."""
import base64
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import sqlite3
import threading
import unicodedata
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlencode, urlsplit

from cryptography.hazmat.primitives import serialization
from sandhi_panini import expand_search_query, has_devanagari, iast_to_deva, key, split_sandhi_word, vedika_sandhi_collide, call_engine as engine
from name_search import is_radha_query, query_radha_index, export_radha_citations

DATABASE = os.environ.get('YUGALA_LIBRARY_DB', '/var/lib/yugala-library/search.sqlite')
EXPORT_SEARCH_ROOT = Path(os.environ.get('YUGALA_VERSE_SEARCH_DIR', '/var/www/book.yugala.org/verse-search'))
SIGNING_KEY_PATH = Path(os.environ.get('YUGALA_SIGNING_KEY', '/var/lib/yugala-library/signing_ed25519.pem'))
GITA_JSON_PATH = Path(os.environ.get('YUGALA_GITA_JSON', '/var/lib/yugala-library/gita.json'))
WORKERS = threading.BoundedSemaphore(6)

BOOK_ATTESTATIONS = {
    'mahabharata': '0xb59b85e1e4f1e975e380a8dd5b03699d4db7a80451c11cc0398aeb8538e86ae3',
    'padma-purana': '0x1210c1f763ac37a1cb0fbaff198f85053278c1b1a23bcb01fb3b5c5cf4a93a39',
    'ananga-manjari-samputika': '0x854a780bbcaeb7aa3a821a778bf761e60bb754dbec766ef2b1c3d30ce624f25c',
    'kalisantaranopanisad': '0x92ff5a973831e3662b5db96938049bc7ef242426ee4cb1d96b78071d36d58663',
    'rgveda-sakala': '0xb4f3d58697da88d9ee60c3974e6c959b32fdcb8cf7fb624d3803bb9a4df2a493',
    'caitanya-caritamrta': 'adddfc4f66682a4f2ce6286b354718a356254d0b343a64efab0734b8951f40a7',
    'brahma-samhita': '9e0aab3fc6029d425a7497f4d1fa905e4927d1fb75aa1826a0e5af0361237613',
    'brahma-purana': '0x5e514f6541674b3230ba0d659c3e566feac30740152d7f9c7b8bb4b437b224d0',
}

_SIGNING_KEY = None
_PUB_INFO = None


def load_signing_key():
    global _SIGNING_KEY, _PUB_INFO
    if _SIGNING_KEY is not None:
        return _SIGNING_KEY, _PUB_INFO
    if not SIGNING_KEY_PATH.exists():
        return None, None
    priv = serialization.load_pem_private_key(SIGNING_KEY_PATH.read_bytes(), password=None)
    pub_raw = priv.public_key().public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)
    pub_pem = priv.public_key().public_bytes(serialization.Encoding.PEM, serialization.PublicFormat.SubjectPublicKeyInfo).decode('ascii')
    _SIGNING_KEY = priv
    _PUB_INFO = {
        'algorithm': 'Ed25519',
        'keyId': hashlib.sha256(pub_raw).hexdigest()[:16],
        'publicKeyHex': pub_raw.hex(),
        'publicKeyBase64': base64.b64encode(pub_raw).decode('ascii'),
        'pem': pub_pem,
        'verifyHint': 'Verify Ed25519 signature over ASCII UTF-8 bytes of payloadSha256.',
    }
    return _SIGNING_KEY, _PUB_INFO


def _make_snippet(text: str, terms: list[str]) -> str:
    words = text.split()
    matched = 0
    for i, w in enumerate(words):
        kw = key(w)
        if any(t in kw for t in terms):
            matched = i
            break
    start = max(0, matched - 8)
    return ('… ' if start else '') + ' '.join(words[start:start + 65]) + (' …' if start + 65 < len(words) else '')


def _fts_query_rows(db, kind: str, term: str, limit: int = 21):
    words = term.split()
    if len(words) >= 2 and all(len(w) >= 3 for w in words):
        # Match phrase or adjacent proximity in FTS5
        fts_expr = ' '.join('"' + w.replace('"', '""') + '"' for w in words)
    else:
        fts_expr = '"' + term.replace('"', '""') + '"'
    return db.execute(
        'SELECT url, title, text, kind, book FROM documents_fts WHERE kind = ? AND search MATCH ? LIMIT ?',
        (kind, fts_expr, limit),
    ).fetchall()


def _load_chapter_verses(book: str, part: int, chapter: int) -> list[dict]:
    if not re.fullmatch(r'[a-z0-9\-]+', book):
        return []
    if book == 'bhagavad-gita' and GITA_JSON_PATH.exists():
        rows = json.loads(GITA_JSON_PATH.read_text(encoding='utf-8'))
        out = []
        for v in rows:
            if int(v.get('chapter_number', 0)) == chapter:
                num = str(v.get('verse_number', ''))
                out.append({
                    'verse': num,
                    'url': f'https://book.yugala.org/bhagavad-gita/{chapter}/{num}',
                    'devanagari': v.get('text', ''),
                    'iast': v.get('transliteration', ''),
                })
        return out

    vs_file = EXPORT_SEARCH_ROOT / book / f'{part}.json'
    if vs_file.exists():
        raw_rows = json.loads(vs_file.read_text(encoding='utf-8'))
        out = []
        for row in raw_rows:
            if not isinstance(row, list) or len(row) < 4:
                continue
            ch_num = int(row[0])
            if ch_num != chapter:
                continue
            v_num = str(row[1])
            sa_text = row[2] or ''
            iast_text = row[3] or ''
            item = {
                'verse': v_num,
                'url': f'https://book.yugala.org/{book}/{part}/{chapter}/{v_num}',
                'devanagari': sa_text,
                'iast': iast_text,
            }
            if len(row) > 4 and row[4]:
                item['label'] = row[4]
            out.append(item)
        if out:
            return out

    # Fallback cleanly to search.sqlite URL prefix if present
    prefix = f'https://book.yugala.org/{book}/{part}/{chapter}/'
    with sqlite3.connect('file:' + DATABASE + '?mode=ro', uri=True) as db:
        db.row_factory = sqlite3.Row
        rows = db.execute(
            "SELECT url, title, text FROM documents WHERE kind='verse' AND url >= ? AND url < ? ORDER BY id",
            (prefix, prefix + '\uffff'),
        ).fetchall()
        out = []
        for r in rows:
            v_num = r['url'].rsplit('/', 1)[-1]
            out.append({
                'verse': v_num,
                'url': r['url'],
                'text': r['text'],
            })
        return out


class Handler(BaseHTTPRequestHandler):
    def send(self, status, data, filename: str | None = None):
        body = json.dumps(data, ensure_ascii=False, indent=2 if filename else None).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        if filename:
            self.send_header('Content-Disposition', f'attachment; filename="{filename}"')
        self.end_headers()
        self.wfile.write(body)

    def send_text(self, status, text: str, filename: str | None = None):
        body = text.encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'text/plain; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        if filename:
            self.send_header('Content-Disposition', f'attachment; filename="{filename}"')
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if not WORKERS.acquire(blocking=False):
            self.send(503, {'error': 'Please retry shortly.'})
            return
        try:
            parsed = urlsplit(self.path)
            args = parse_qs(parsed.query)
            if parsed.path == '/api/library/health':
                with sqlite3.connect('file:' + DATABASE + '?mode=ro', uri=True) as db:
                    count = db.execute('SELECT count(*) FROM documents').fetchone()[0]
                _, pub = load_signing_key()
                self.send(200, {'documents': count, 'signingKeyId': pub['keyId'] if pub else None})

            elif parsed.path == '/api/library/signing-key':
                _, pub = load_signing_key()
                if not pub:
                    self.send(503, {'error': 'Signing key unavailable.'})
                    return
                self.send(200, pub)

            elif parsed.path == '/api/library/sandhi':
                q = args.get('q', [''])[0].strip()
                if not 2 <= len(q) <= 120:
                    self.send(400, {'error': 'Use 2 to 120 characters.'})
                    return
                self.send(200, {'query': q, **expand_search_query(q)})

            elif parsed.path == '/api/library/export':
                book = args.get('book', [''])[0].strip().lower()
                fmt = args.get('format', ['json'])[0].strip().lower()
                try:
                    part = int(args.get('part', ['1'])[0])
                    chapter = int(args.get('chapter', ['1'])[0])
                except ValueError:
                    self.send(400, {'error': 'Invalid part or chapter.'})
                    return
                if not book or fmt not in ('json', 'txt'):
                    self.send(400, {'error': 'Specify book and format (json or txt).'})
                    return
                verses = _load_chapter_verses(book, part, chapter)
                if not verses:
                    self.send(404, {'error': 'Chapter export not found.'})
                    return
                priv, pub = load_signing_key()
                canonical_verses = json.dumps(verses, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode('utf-8')
                payload_sha256 = '0x' + hashlib.sha256(canonical_verses).hexdigest()
                signed_at = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
                sig_block = None
                if priv and pub:
                    sign_msg = f'{book}|{part}|{chapter}|{payload_sha256}|{signed_at}'.encode('utf-8')
                    sig_bytes = priv.sign(sign_msg)
                    sig_block = {
                        'algorithm': 'Ed25519',
                        'keyId': pub['keyId'],
                        'publicKeyHex': pub['publicKeyHex'],
                        'signedAt': signed_at,
                        'message': sign_msg.decode('utf-8'),
                        'signatureBase64': base64.b64encode(sig_bytes).decode('ascii'),
                    }
                export_obj = {
                    'schema': 'yugala-shastra-export/v1',
                    'library': 'https://book.yugala.org',
                    'book': book,
                    'part': part,
                    'chapter': chapter,
                    'verseCount': len(verses),
                    'mantraAttestation': BOOK_ATTESTATIONS.get(book),
                    'payloadSha256': payload_sha256,
                    'signature': sig_block,
                    'verses': verses,
                }
                fname = f'{book}-p{part}-c{chapter}'
                if fmt == 'txt':
                    lines = [
                        f'# Yugala Shastra Clean Verified Export ({book} · Part {part} · Chapter {chapter})',
                        f'# Verses: {len(verses)} | URL: https://book.yugala.org/{book}/{part}/{chapter}',
                        f'# Payload SHA-256: {payload_sha256}',
                    ]
                    if BOOK_ATTESTATIONS.get(book):
                        lines.append(f'# Mantra v4 / Satya Proof: {BOOK_ATTESTATIONS[book]}')
                    if sig_block:
                        lines.append(f"# Ed25519 Key ({sig_block['keyId']}): {sig_block['publicKeyHex']}")
                        lines.append(f"# Signed Message: {sig_block['message']}")
                        lines.append(f"# Ed25519 Signature (Base64): {sig_block['signatureBase64']}")
                    lines.append('')
                    for v in verses:
                        lines.append(f"--- [{v.get('verse')}] {v.get('url')} ---")
                        if v.get('devanagari'):
                            lines.append(v['devanagari'])
                        if v.get('iast'):
                            lines.append(v['iast'])
                        if v.get('text') and not v.get('devanagari'):
                            lines.append(v['text'])
                        lines.append('')
                    self.send_text(200, '\n'.join(lines), filename=f'{fname}.txt')
                    return
                self.send(200, export_obj, filename=f'{fname}.signed.json')

            elif parsed.path == '/api/library/radha-index':
                book_filter = args.get('book', [''])[0].strip()
                tier_filter = args.get('tier', ['all'])[0].strip().lower()
                include_epithets = args.get('epithets', ['1'])[0] != '0'
                include_patronymic = args.get('patronymic', ['0'])[0] == '1'
                fmt = args.get('format', ['json'])[0].strip().lower()
                if fmt == 'txt':
                    text_out, _ = export_radha_citations(
                        DATABASE,
                        book=book_filter,
                        tier=tier_filter,
                        include_epithets=include_epithets,
                        include_patronymic=include_patronymic,
                    )
                    self.send_text(200, text_out, filename='sri-radha-rani-verified-citations.txt')
                    return
                try:
                    offset = max(0, int(args.get('offset', ['0'])[0]))
                    limit = max(1, min(200, int(args.get('limit', ['40'])[0])))
                except ValueError:
                    offset, limit = 0, 40
                payload = query_radha_index(
                    DATABASE,
                    book=book_filter,
                    tier=tier_filter,
                    include_epithets=include_epithets,
                    include_patronymic=include_patronymic,
                    offset=offset,
                    limit=limit,
                    make_snippet=_make_snippet,
                )
                payload['sandhi'] = {'enabled': False, 'terms': [], 'sutras': [], 'splits': []}
                self.send(200, payload)

            elif parsed.path == '/api/library/search':
                raw_q = args.get('q', [''])[0].strip()
                term = key(raw_q)
                use_sandhi = args.get('sandhi', ['1'])[0] != '0'
                book_filter = args.get('book', [''])[0].strip()
                tier_filter = args.get('tier', ['all'])[0].strip().lower()
                include_epithets = args.get('epithets', ['1'])[0] != '0'
                include_patronymic = args.get('patronymic', ['0'])[0] == '1'
                try:
                    offset = max(0, int(args.get('offset', ['0'])[0]))
                    limit = max(1, min(200, int(args.get('limit', ['40'])[0])))
                except ValueError:
                    offset, limit = 0, 40
                if not 2 <= len(term) <= 120:
                    self.send(400, {'error': 'Use 2 to 120 characters.'})
                    return

                # Smart sacred-name verification mode (Śrī Rādhā Rānī: all vibhakti/compounds/epithets, false-positive excluded)
                if is_radha_query(raw_q):
                    payload = query_radha_index(
                        DATABASE,
                        book=book_filter,
                        tier=tier_filter,
                        include_epithets=include_epithets,
                        include_patronymic=include_patronymic,
                        offset=offset,
                        limit=limit,
                        make_snippet=_make_snippet,
                    )
                    payload['sandhi'] = {'enabled': use_sandhi, 'terms': [], 'sutras': [], 'splits': []}
                    self.send(200, payload)
                    return

                sandhi_info = expand_search_query(raw_q) if use_sandhi else {'terms': [], 'sutras': [], 'splits': []}
                pattern = '%' + term.replace('\\', '\\\\').replace('%', '\\%').replace('_', '\\_') + '%'
                results = []
                seen_urls = set()
                book_counts_map: dict[str, int] = {}
                total_verses = 0
                has_more = False
                with sqlite3.connect('file:' + DATABASE + '?mode=ro', uri=True) as db:
                    db.row_factory = sqlite3.Row
                    has_fts = db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='documents_fts'").fetchone() is not None

                    if offset == 0:
                        for kind in ['book', 'research']:
                            exact_rows = []
                            if has_fts and len(term) >= 3:
                                try:
                                    exact_rows = _fts_query_rows(db, kind, term, 25)
                                except Exception:
                                    exact_rows = []
                            if not exact_rows:
                                exact_rows = db.execute(
                                    "SELECT url,title,text,kind,book FROM documents WHERE kind=? AND search LIKE ? ESCAPE '\\' ORDER BY id LIMIT 25",
                                    (kind, pattern),
                                ).fetchall()
                            for row in exact_rows[:25]:
                                item = dict(row)
                                if item['url'] in seen_urls:
                                    continue
                                seen_urls.add(item['url'])
                                item['text'] = _make_snippet(item['text'], [term])
                                item['matchedVia'] = 'exact'
                                item['matchedTerms'] = [raw_q]
                                results.append(item)

                    # Full verse counts & per-book breakdown (no silent 20-verse cutoff!)
                    verse_rows_all = []
                    if has_fts and len(term) >= 3:
                        words = term.split()
                        if len(words) >= 2 and all(len(w) >= 3 for w in words):
                            fts_expr = ' '.join('"' + w.replace('"', '""') + '"' for w in words)
                        else:
                            fts_expr = '"' + term.replace('"', '""') + '"'
                        try:
                            total_verses = db.execute(
                                'SELECT count(*) FROM documents_fts WHERE kind = ? AND search MATCH ?',
                                ('verse', fts_expr),
                            ).fetchone()[0]
                            for brow in db.execute(
                                'SELECT book, count(*) as c FROM documents_fts WHERE kind = ? AND search MATCH ? GROUP BY book ORDER BY c DESC',
                                ('verse', fts_expr),
                            ).fetchall():
                                book_counts_map[brow['book'] or 'Other'] = brow['c']
                            if book_filter:
                                verse_rows_all = db.execute(
                                    'SELECT url,title,text,kind,book FROM documents_fts WHERE kind = ? AND book = ? AND search MATCH ? LIMIT ? OFFSET ?',
                                    ('verse', book_filter, fts_expr, limit + 1, offset),
                                ).fetchall()
                            else:
                                verse_rows_all = db.execute(
                                    'SELECT url,title,text,kind,book FROM documents_fts WHERE kind = ? AND search MATCH ? LIMIT ? OFFSET ?',
                                    ('verse', fts_expr, limit + 1, offset),
                                ).fetchall()
                        except Exception:
                            verse_rows_all = []

                    if total_verses == 0 and not verse_rows_all:
                        total_verses = db.execute(
                            "SELECT count(*) FROM documents WHERE kind='verse' AND search LIKE ? ESCAPE '\\'",
                            (pattern,),
                        ).fetchone()[0]
                        for brow in db.execute(
                            "SELECT book, count(*) as c FROM documents WHERE kind='verse' AND search LIKE ? ESCAPE '\\' GROUP BY book ORDER BY c DESC",
                            (pattern,),
                        ).fetchall():
                            book_counts_map[brow['book'] or 'Other'] = brow['c']
                        if book_filter:
                            verse_rows_all = db.execute(
                                "SELECT url,title,text,kind,book FROM documents WHERE kind='verse' AND book=? AND search LIKE ? ESCAPE '\\' ORDER BY id LIMIT ? OFFSET ?",
                                (book_filter, pattern, limit + 1, offset),
                            ).fetchall()
                        else:
                            verse_rows_all = db.execute(
                                "SELECT url,title,text,kind,book FROM documents WHERE kind='verse' AND search LIKE ? ESCAPE '\\' ORDER BY id LIMIT ? OFFSET ?",
                                (pattern, limit + 1, offset),
                            ).fetchall()

                    has_more = len(verse_rows_all) > limit
                    for row in verse_rows_all[:limit]:
                        item = dict(row)
                        if item['url'] in seen_urls:
                            continue
                        seen_urls.add(item['url'])
                        item['text'] = _make_snippet(item['text'], [term])
                        item['matchedVia'] = 'exact'
                        item['matchedTerms'] = [raw_q]
                        results.append(item)

                    # Sandhi & Pāṇini expansion matches on first page when enabled
                    if offset == 0 and use_sandhi and has_fts and sandhi_info['terms']:
                        sandhi_added = 0
                        for s_term in sandhi_info['terms']:
                            if sandhi_added >= 25:
                                break
                            try:
                                s_rows = _fts_query_rows(db, 'verse', s_term, 15)
                            except Exception:
                                s_rows = []
                            for row in s_rows:
                                item = dict(row)
                                if book_filter and item['book'] != book_filter:
                                    continue
                                if item['url'] in seen_urls:
                                    continue
                                seen_urls.add(item['url'])
                                item['text'] = _make_snippet(item['text'], s_term.split() + [term])
                                item['matchedVia'] = 'sandhi'
                                item['matchedTerms'] = s_term.split()
                                results.append(item)
                                sandhi_added += 1
                                if sandhi_added >= 25:
                                    break

                filtered_total = book_counts_map.get(book_filter, 0) if book_filter else total_verses
                book_counts = [{'book': b, 'count': c} for b, c in sorted(book_counts_map.items(), key=lambda x: -x[1])]
                self.send(200, {
                    'mode': 'standard',
                    'total': filtered_total,
                    'offset': offset,
                    'limit': limit,
                    'hasMore': has_more,
                    'truncated': False,
                    'bookCounts': book_counts,
                    'results': results,
                    'sandhi': {
                        'enabled': use_sandhi,
                        'terms': sandhi_info['terms'],
                        'sutras': sandhi_info['sutras'],
                        'splits': sandhi_info['splits'],
                    },
                })

            elif parsed.path == '/api/library/analyze':
                word = args.get('word', [''])[0].strip()
                if not word or len(word) > 120 or not re.fullmatch(r'[\w\u0900-\u097f\u0300-\u036f’\-]+', word):
                    self.send(400, {'error': 'Choose one Sanskrit word.'})
                    return
                deva_word = word if has_devanagari(word) else iast_to_deva(word)
                dhatus = []
                kosha = []
                try:
                    dhatus = engine('/api/ashtadhyayi/dhatus?' + urlencode({'search': deva_word, 'limit': 50}))
                except Exception:
                    pass
                try:
                    kosha = engine('/api/kosha/sanatani?' + urlencode({'search': deva_word}))
                except Exception:
                    pass
                exact = [d for d in dhatus if key(d.get('root', '')) == key(deva_word) or key(d.get('aupadeshik', '')) == key(deva_word)]
                lexical = [k for k in kosha if key(k.get('word', '')) == key(deva_word)]
                with sqlite3.connect('file:' + DATABASE + '?mode=ro', uri=True) as db:
                    db.row_factory = sqlite3.Row
                    forms = [dict(r) for r in db.execute('SELECT DISTINCT root,lakara,purusha,vacana FROM forms WHERE word=? LIMIT 16', (unicodedata.normalize('NFC', deva_word),))]

                # Also compute Pāṇini Sandhi viccheda suggestions for compound/sandhi words
                sandhi_splits = []
                for l, r in split_sandhi_word(deva_word)[:8]:
                    res = vedika_sandhi_collide(l, r)
                    if res and res.get('final_form') and key(res['final_form']).rstrip('mh') == key(deva_word).rstrip('mh'):
                        sandhi_splits.append({
                            'left': l,
                            'right': r,
                            'sutra': res.get('sutra', ''),
                            'type': res.get('sandhi_type', 'Sandhi'),
                        })
                if not sandhi_splits and len(deva_word) >= 5:
                    for l, r in split_sandhi_word(deva_word)[:3]:
                        sandhi_splits.append({'left': l, 'right': r, 'sutra': '', 'type': 'Sandhi Viccheda'})

                self.send(200, {
                    'word': word,
                    'dhatus': exact,
                    'kosha': lexical,
                    'forms': forms,
                    'sandhiSplits': sandhi_splits[:4],
                    'source': 'Yugala Vedika / Pāṇini engine',
                })

            elif parsed.path == '/api/library/derive':
                payload = {k: args.get(k, [''])[0] for k in ['dhatu', 'lakara', 'purusha', 'vacana']}
                if (len(payload['dhatu']) > 60 or not payload['dhatu'] or payload['lakara'] not in ['लट्', 'लङ्', 'लृट्', 'लोट्', 'विधिलिङ्'] or
                    payload['purusha'] not in ['प्रथमपुरुषः', 'मध्यमपुरुषः', 'उत्तमपुरुषः'] or payload['vacana'] not in ['एकवचनम्', 'द्विवचनम्', 'बहुवचनम्']):
                    self.send(400, {'error': 'Invalid derivation parameters.'})
                    return
                self.send(200, engine('/api/prakriya/derive', payload))
            else:
                self.send(404, {'error': 'Unknown route.'})
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception:
            self.send(503, {'error': 'The library service is temporarily unavailable.'})
        finally:
            WORKERS.release()


if __name__ == '__main__':
    ThreadingHTTPServer(('127.0.0.1', 4196), Handler).serve_forever()
