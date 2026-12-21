import { useEffect, useState } from "react";
import { ReaderDialog } from "./ReaderDialog";
import { formatVrDateShort } from "../utils/vrCalendar";
import {
  dharaId,
  followLink,
  readLibraryPath,
  type LibraryLocation,
} from "../utils/readingLocation";
interface Update {
  path: string;
  title: string;
  date: string;
  type: string;
  verses: number;
}
export function LibraryUpdates({
  onClose,
  onNavigate,
}: {
  onClose: () => void;
  onNavigate: (l: LibraryLocation) => void;
}) {
  const [items, setItems] = useState<Update[]>([]);
  const [status, setStatus] = useState("Loading library updates…");
  useEffect(() => {
    const run = new AbortController();
    fetch("/library-updates.json", { cache: "no-store", signal: run.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => {
        setItems(data);
        setStatus("");
      })
      .catch(() => {
        if (!run.signal.aborted)
          setStatus("Updates could not be loaded. Please retry.");
      });
    return () => run.abort();
  }, []);
  return (
    <ReaderDialog
      id="library-updates-title"
      title="New in the library"
      onClose={onClose}
    >
      <p className="dialog-detail">
        Changes are recorded when published source files are indexed. “Indexed”
        marks the initial catalog import date.
      </p>
      <p role="status">{status}</p>
      <ol className="discovery-results">
        {items.map((item, i) => (
          <li key={item.path + item.date + i}>
            <small>
              {item.type} ·{" "}
              <time dateTime={item.date}>
                {formatVrDateShort(item.date)}
              </time>{" "}
              · {item.verses} {item.path.startsWith('/' + dharaId + '/') ? 'passages' : 'verses'}
            </small>
            <a
              href={item.path}
              onClick={(e) => {
                const l = readLibraryPath(item.path);
                if (l) followLink(e, () => onNavigate(l));
              }}
            >
              {item.title}
            </a>
          </li>
        ))}
      </ol>
    </ReaderDialog>
  );
}
