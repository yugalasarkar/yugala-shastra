import { useState } from 'react';

export function DharaPreface() {
  const [preface, setPreface] = useState<string>();
  const [unavailable, setUnavailable] = useState(false);
  return <details className="dhara-preface" onToggle={(event) => {
    if (!event.currentTarget.open || preface) return;
    void import('../data/radha-dhara/preface.json').then(module => {
      setPreface(module.default);
      setUnavailable(false);
    }).catch(() => setUnavailable(true));
  }}>
    <summary><span lang="sa">भूमिका</span><span>Preface and opening prayers</span></summary>
    {preface ? <div className="preface-pages">
      {preface.trim().split(/\n[ \t]*\n+/).map((section, index) => (
        <p key={index} lang={index < 2 ? 'hi' : 'sa'}>{section}</p>
      ))}
    </div> : <p className="dialog-detail" role="status">{unavailable ? 'The preface could not be loaded.' : 'Loading the preface…'}</p>}
  </details>;
}
