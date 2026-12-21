import { useEffect, useState } from 'react';
import { loadManjariText } from '../data/manjariWorks';

export function ManjariPreface({ bookId }: { bookId: string }) {
  const [preface, setPreface] = useState<{ text: string }>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    void loadManjariText(bookId).then(work => {
      if (active && work) setPreface({ text: work.preface });
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [bookId]);

  return <details className="dhara-preface manjari-preface" open>
    <summary><span lang="sa">भूमिका</span><span>Preface and opening prayers</span></summary>
    {preface ? <div className="preface-pages">
      {preface.text.trim().split(/\n[ \t]*\n+/).map((text, index) => (
        <p key={index} lang={bookId === 'rupa-manjari-pada' && index === 0 ? 'hi' : 'sa'}>{text}</p>
      ))}
    </div> : <p role="status" className="dialog-detail">{failed ? 'The preface could not be loaded.' : 'Loading the preface…'}</p>}
  </details>;
}
