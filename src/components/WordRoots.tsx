import { useEffect, useState } from "react";
import { ReaderDialog } from "./ReaderDialog";
interface Form {
  root: string;
  lakara: string;
  purusha: string;
  vacana: string;
}
interface Dhatu {
  root: string;
  aupadeshik: string;
  gana: string;
  pada: string;
  it_status: string;
  meaning_sanskrit: string;
  code: string;
}
interface Kosha {
  word: string;
  root_dhatu: string;
  sutra_derivation: string;
}
interface SandhiSplit {
  left: string;
  right: string;
  sutra?: string;
  type?: string;
}
interface Analysis {
  dhatus: Dhatu[];
  kosha: Kosha[];
  forms: Form[];
  sandhiSplits?: SandhiSplit[];
  source: string;
}
interface Derivation {
  status: string;
  final_form: string;
  message?: string;
  steps: {
    step_number: number;
    sutra_number: string;
    sutra_text: string;
    result: string;
    operation: string;
  }[];
}
export function WordRoots({
  word,
  onClose,
}: {
  word: string;
  onClose: () => void;
}) {
  const [input, setInput] = useState(word);
  const [selected, setSelected] = useState(word);
  const [analysis, setAnalysis] = useState<Analysis>();
  const [status, setStatus] = useState("");
  const [derivation, setDerivation] = useState<Derivation>();
  const [form, setForm] = useState<Form>();
  useEffect(() => {
    const run = new AbortController();
    setAnalysis(undefined);
    setDerivation(undefined);
    setForm(undefined);
    setStatus("Consulting the Yugala Pāṇini engine…");
    fetch("/api/library/analyze?word=" + encodeURIComponent(selected), {
      signal: run.signal,
    })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data) => {
        setAnalysis(data);
        setStatus("");
      })
      .catch(() => {
        if (!run.signal.aborted)
          setStatus("The grammar engine is unavailable. Please retry.");
      });
    return () => run.abort();
  }, [selected]);
  useEffect(() => {
    if (!form) return;
    const run = new AbortController();
    setDerivation(undefined);
    setStatus("Loading derivation…");
    fetch(
      "/api/library/derive?" +
        new URLSearchParams({
          dhatu: form.root,
          lakara: form.lakara,
          purusha: form.purusha,
          vacana: form.vacana,
        }),
      { signal: run.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((d) => {
        setDerivation(d);
        setStatus("");
      })
      .catch(() => {
        if (!run.signal.aborted)
          setStatus("Derivation unavailable. Please retry.");
      });
    return () => run.abort();
  }, [form]);
  return (
    <ReaderDialog
      id="word-roots-title"
      title="Pāṇini word study"
      onClose={onClose}
      className="roots-dialog"
    >
      <form
        className="workspace-form"
        onSubmit={(e) => {
          e.preventDefault();
          setSelected(input.trim());
        }}
      >
        <label htmlFor="root-query">Selected word or separated pada</label>
        <div className="inline-fields">
          <input
            id="root-query"
            lang="sa"
            value={input}
            maxLength={120}
            onChange={(e) => setInput(e.target.value)}
          />
          <button className="action-primary">Analyze</button>
        </div>
      </form>
      <p className="dialog-detail" role="status">
        {status}
      </p>
      {analysis && (
        <>
          <p className="dialog-detail">Source · {analysis.source}</p>
          {analysis.sandhiSplits && analysis.sandhiSplits.length > 0 && (
            <section className="root-entry">
              <small>Pāṇini Sandhi separation (Padaccheda)</small>
              {analysis.sandhiSplits.map((sp, i) => (
                <div key={"sp" + i} className="sandhi-split-row">
                  <button type="button" className="action-secondary" lang="sa" onClick={() => { setInput(sp.left); setSelected(sp.left); }}>
                    {sp.left}
                  </button>
                  <span>+</span>
                  <button type="button" className="action-secondary" lang="sa" onClick={() => { setInput(sp.right); setSelected(sp.right); }}>
                    {sp.right}
                  </button>
                  {sp.sutra && <small lang="sa">{sp.sutra}</small>}
                </div>
              ))}
            </section>
          )}
          {analysis.kosha.map((entry, i) => (
            <article className="root-entry" key={"kosha" + i}>
              <small>Exact Kośa entry</small>
              <h3 lang="sa">{entry.word}</h3>
              <p lang="sa">{entry.root_dhatu}</p>
              <p lang="sa">{entry.sutra_derivation}</p>
            </article>
          ))}
          {analysis.dhatus.map((entry, i) => (
            <article className="root-entry" key={"dhatu" + i}>
              <small>Exact Dhātupāṭha entry · {entry.code}</small>
              <h3 lang="sa">√ {entry.root}</h3>
              <p lang="sa">
                {entry.aupadeshik} · {entry.meaning_sanskrit}
              </p>
              <p>
                {entry.gana} · {entry.pada} · {entry.it_status}
              </p>
              <button
                className="action-secondary"
                onClick={() =>
                  setForm({
                    root: entry.root,
                    lakara: "लट्",
                    purusha: "प्रथमपुरुषः",
                    vacana: "एकवचनम्",
                  })
                }
              >
                Explore derivation
              </button>
            </article>
          ))}
          {analysis.forms.length > 0 && (
            <section>
              <h3>Matching engine-generated forms</h3>
              <p className="dialog-detail">
                A surface form can have several analyses. These matches describe
                the engine’s supported derivations.
              </p>
              {analysis.forms.map((f, i) => (
                <button
                  className="root-choice"
                  key={i}
                  onClick={() => setForm(f)}
                >
                  <span lang="sa">
                    √ {f.root} · {f.lakara} · {f.purusha} · {f.vacana}
                  </span>
                </button>
              ))}
            </section>
          )}
          {!analysis.dhatus.length &&
            !analysis.kosha.length &&
            !analysis.forms.length && (
              <p className="empty-note">
                No indexed root or derivation matches this form yet. For a
                sandhi-joined word, enter its separated pada above. The full
                grammar workspace also offers sentence analysis.
              </p>
            )}
        </>
      )}
      {derivation && (
        <section>
          <h3>
            Prakriyā <span lang="sa">{derivation.final_form}</span>
          </h3>
          {derivation.status === "success" ? (
            <ol className="derivation-steps">
              {derivation.steps.map((step, i) => (
                <li key={i}>
                  <b lang="sa">
                    {step.sutra_number} · {step.sutra_text}
                  </b>
                  <p lang="sa">
                    {step.operation} · {step.result}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <p role="status">
              {derivation.message || "This derivation is not supported yet."}
            </p>
          )}
        </section>
      )}
      <a
        className="action-secondary"
        href={
          "https://yugala.org/ashtadhyayi?word=" + encodeURIComponent(selected)
        }
        target="_blank"
        rel="noopener noreferrer"
      >
        Open Yugala grammar workspace
      </a>
    </ReaderDialog>
  );
}
