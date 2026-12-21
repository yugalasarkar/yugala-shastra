import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import records from '../data/chapters_18_attestation.json';

export function Attestation() {
  const [chapter, setChapter] = useState(1);
  const record = records.find((entry) => entry.chapter === chapter)!;
  return <details className="edition-proof proof-details">
    <summary><ShieldCheck size={16} /> Edition proof · Check publication on Satya</summary>
    <p><a href="https://satya.yugala.org/record/0x40ee076ea96da678c5f0528e87f923f897d3bf02f602ce7d9350bd6f574043dc">Check this Sanskrit edition in the current KasturiChain registry</a></p>
    <p>The recorded Merkle proof for the earlier edition can be inspected below. The current registry reports whether an on-chain publication exists.</p>
    <label>Chapter <select value={chapter} onChange={(event) => setChapter(Number(event.target.value))}>
      {records.map((entry) => <option key={entry.chapter} value={entry.chapter}>{entry.chapter} · {entry.title}</option>)}
    </select></label>
    <dl>{Object.entries({
      'Chain ID': 108108, 'Recorded anchor block': record.anchorBlock, 'Recorded chapter SHA-256': record.sha256Hash,
      'Recorded chapter transaction': record.anchorTxHash, 'Recorded contract': record.targetContract,
      'Recorded edition transaction': record.masterTxHash, 'Merkle root': record.masterMerkleRoot,
    }).map(([name, value]) => <div key={name}><dt>{name}</dt><dd><code>{value}</code></dd></div>)}</dl>
    <details><summary>Merkle proof · {record.merkleProof.length} steps</summary>
      <ol>{record.merkleProof.map((step, index) => <li key={index}>{step.position} · <code>{step.hash}</code></li>)}</ol>
    </details>
    <p><a href={`https://satya.yugala.org/proof?tx=${record.masterTxHash}`}>Check the earlier edition reference on Satya</a></p>
  </details>;
}
