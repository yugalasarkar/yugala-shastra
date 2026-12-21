import { useEffect, useState } from "react";
import { ReaderDialog } from "./ReaderDialog";
import { formatVrDateShort } from "../utils/vrCalendar";
import {
  chapterDownload,
  offlineChapters,
  saveOfflineChapter,
  removeOfflineChapter,
  type OfflineChapter,
} from "../utils/offline";
import {
  readLibraryPath,
  type LibraryLocation,
} from "../utils/readingLocation";
interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}
let installPrompt: InstallPrompt | undefined;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event as InstallPrompt;
  window.dispatchEvent(new Event("yugala-install-ready"));
});
const size = (n: number) =>
  n < 1024 * 1024
    ? Math.ceil(n / 1024) + " KB"
    : (n / 1024 / 1024).toFixed(1) + " MB";
export function OfflineLibrary({
  current,
  title,
  onClose,
  onNavigate,
}: {
  current?: LibraryLocation;
  title: string;
  onClose: () => void;
  onNavigate: (l: LibraryLocation) => void;
}) {
  const [records, setRecords] = useState<OfflineChapter[]>([]);
  const [download, setDownload] =
    useState<Awaited<ReturnType<typeof chapterDownload>>>();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [installable, setInstallable] = useState(!!installPrompt);
  const supported = "serviceWorker" in navigator && "caches" in window;
  useEffect(() => {
    if (supported)
      offlineChapters()
        .then(setRecords)
        .catch(() => setStatus("Offline storage is unavailable."));
    const update = () => setInstallable(!!installPrompt);
    window.addEventListener("yugala-install-ready", update);
    return () => window.removeEventListener("yugala-install-ready", update);
  }, []);
  async function prepare() {
    if (!current) return;
    setBusy(true);
    setStatus("Measuring chapter download…");
    try {
      setDownload(await chapterDownload(current));
      setStatus("");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Download unavailable.");
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    if (!current || !download) return;
    setBusy(true);
    setStatus("Saving chapter…");
    try {
      setRecords(await saveOfflineChapter(current, title, download));
      await navigator.storage?.persist?.();
      setDownload(undefined);
      setStatus("Chapter saved for offline reading.");
    } catch {
      setStatus("Could not save the chapter. Check available browser storage.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <ReaderDialog
      id="offline-library-title"
      title="Offline library"
      onClose={onClose}
    >
      {!supported ? (
        <p>Offline reading is unavailable in this browser.</p>
      ) : (
        <>
          <p className="dialog-detail">
            Saved chapters stay in this browser. Your first download also
            installs the reader and local fonts.
          </p>
          {current && (
            <section className="workspace-form">
              <h3>{title}</h3>
              {download ? (
                <>
                  <p>
                    Chapter · {size(download.bytes)}
                    <br />
                    Reader resources · {size(download.shellBytes)} (shared by
                    saved chapters)
                  </p>
                  <button
                    disabled={busy}
                    className="action-primary"
                    onClick={() => void save()}
                  >
                    Save chapter
                  </button>
                </>
              ) : (
                <button
                  disabled={busy}
                  className="action-secondary"
                  onClick={() => void prepare()}
                >
                  Check download size
                </button>
              )}
            </section>
          )}
          <p role="status">{status}</p>
          <ul className="offline-list">
            {records.map((record) => (
              <li key={record.path}>
                <a
                  href={record.path}
                  onClick={(e) => {
                    const l = readLibraryPath(record.path);
                    if (l && !e.ctrlKey && !e.metaKey) {
                      e.preventDefault();
                      onClose();
                      onNavigate(l);
                    }
                  }}
                >
                  {record.title}
                </a>
                <small>
                  {size(record.bytes)} ·{" "}
                  {formatVrDateShort(record.savedAt)}
                </small>
                <button
                  className="action-secondary"
                  onClick={() =>
                    void removeOfflineChapter(record.path)
                      .then(setRecords)
                      .catch(() => setStatus("Could not remove download."))
                  }
                >
                  Remove download
                </button>
              </li>
            ))}
          </ul>
          {!records.length && (
            <p className="empty-note">Open a chapter to save it here.</p>
          )}
          {installable ? (
            <button
              className="action-primary"
              onClick={async () => {
                await installPrompt?.prompt();
                await installPrompt?.userChoice;
                installPrompt = undefined;
                setInstallable(false);
              }}
            >
              Install Yugala Shastra
            </button>
          ) : (
            <p className="dialog-detail">
              To install, use your browser’s “Install app” or “Add to Home
              Screen” option.
            </p>
          )}
        </>
      )}
    </ReaderDialog>
  );
}
