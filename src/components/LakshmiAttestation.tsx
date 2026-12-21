import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { formatVrTimestamp } from '../utils/vrCalendar';

const RPC_URL = 'https://rpc.yugala.org';
const REGISTRY_ADDRESS = '0x08a6268decac45231f086b13bdc2425f2c22f874';
const GET_RECORD_SELECTOR = '0x213681cd';

export interface RegistryBookProof {
  title: string;
  versesCount: number;
  chainId: number;
  registry: string;
  scriptureId: string;
  coverId: string;
  coverTokenId: string;
  sourceSha256: string;
  coverSha256: string;
  metadataSha256: string;
  satyaUrl: string;
  publishUrl: string;
  satyaSourceUrl: string;
  layout: 'chapters' | 'ratras';
}

export const LAKSHMI_PROOF: RegistryBookProof = {
  title: 'Śrī Lakṣmī Tantra',
  versesCount: 3720,
  chainId: 108108,
  registry: REGISTRY_ADDRESS,
  scriptureId: '0x0bda5ff53c2697ab7a6a46340d44fb9cffac79096b313abd455e84e237ccff69',
  coverId: '0x45f1289d94f20bd13e41459af7ef9ed3f2cbb3148c7999ded784c85258d0760b',
  coverTokenId: '31635677013108260968814520427434737922348344123149600083264823045774447244811',
  sourceSha256: '0x108fc7797f523a9e56ae42221243c06cf8d5972a8cfa76c8eedccafff31e7297',
  coverSha256: '0x6ef9eeddc750884e6318ea79227f6892a90b264bc254bf6ad78e4e7568287a9f',
  metadataSha256: '0x85b3db6971fd7f8d967dd5ae5c76b29449f0930bc5cdd81cc33b5b73f8d77ccc',
  satyaUrl: 'https://satya.yugala.org/record/0x0bda5ff53c2697ab7a6a46340d44fb9cffac79096b313abd455e84e237ccff69',
  publishUrl: 'https://satya.yugala.org/lakshmi-tantram',
  satyaSourceUrl: 'https://satya.yugala.org/editions/lakshmi-tantram.sanskrit.json',
  layout: 'chapters',
};

export const NARADA_PROOF: RegistryBookProof = {
  title: 'Śrī Nārada Pāñcarātram',
  versesCount: 3219,
  chainId: 108108,
  registry: REGISTRY_ADDRESS,
  scriptureId: '0x8ea99a645dbce0be523358d7a21a51b94d3f973b63f77edc6bf28b169b611f9a',
  coverId: '0xe7cc2b7486de45f35c891672bdeeb0779a270dbcb6c64deec927682b62ec4ed3',
  coverTokenId: '104845004740599336494037678920209650124024613913727043475578847530664961265363',
  sourceSha256: '0xc1174cba27424f52311f0c9098596fefe79419ccd4be65cfc162e73612724364',
  coverSha256: '0x1ebf62f437f6c35920950504c60a65e2c4d13acc1c86ede076b69d66cd73c819',
  metadataSha256: '0x347fa04f4a0eb77642b555726154acb34c3f618da7749e9c1505f7c50a4e0c2f',
  satyaUrl: 'https://satya.yugala.org/record/0x8ea99a645dbce0be523358d7a21a51b94d3f973b63f77edc6bf28b169b611f9a',
  publishUrl: 'https://satya.yugala.org/publish?package=/editions/naradapanchratra-release.json',
  satyaSourceUrl: 'https://satya.yugala.org/editions/naradapanchratra.json',
  layout: 'ratras',
};

interface OnChainRecord {
  contentSha256: string;
  publishedAt: number;
  hasNft: boolean;
  contentUri: string;
  metadataUri: string;
}

function decodeGetRecordResult(hexData: string): OnChainRecord | null {
  const hex = hexData.startsWith('0x') ? hexData.slice(2) : hexData;
  if (hex.length < 640) return null;
  const base = parseInt(hex.slice(0, 64), 16) * 2;
  const word = (index: number) => hex.slice(base + index * 64, base + (index + 1) * 64);
  const readString = (offsetWordIndex: number) => {
    const start = base + parseInt(word(offsetWordIndex), 16) * 2;
    const byteLength = parseInt(hex.slice(start, start + 64), 16);
    const bytesHex = hex.slice(start + 64, start + 64 + byteLength * 2);
    const bytes = new Uint8Array(byteLength);
    for (let i = 0; i < byteLength; i++) bytes[i] = parseInt(bytesHex.slice(i * 2, i * 2 + 2), 16);
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  };
  return {
    contentSha256: '0x' + word(1),
    publishedAt: Number(BigInt('0x' + word(4))),
    hasNft: BigInt('0x' + word(8)) !== 0n,
    contentUri: readString(6),
    metadataUri: readString(7),
  };
}

async function fetchRegistryRecord(recordId: string): Promise<OnChainRecord | null> {
  const data = GET_RECORD_SELECTOR + recordId.replace(/^0x/, '');
  const response = await fetch(RPC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_call',
      params: [{ to: REGISTRY_ADDRESS, data }, 'latest'],
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return null;
  const payload = await response.json();
  if (payload?.error || typeof payload?.result !== 'string') return null;
  return decodeGetRecordResult(payload.result);
}

/** Live KasturiChain attestation and SHA-256 verification badge for Pāñcarātra registry scriptures. */
export function LakshmiAttestation({ proof = LAKSHMI_PROOF }: { proof?: RegistryBookProof }) {
  const [scripture, setScripture] = useState<OnChainRecord | null>(null);
  const [cover, setCover] = useState<OnChainRecord | null>(null);
  const [chainChecked, setChainChecked] = useState(false);
  const [verifyStatus, setVerifyStatus] = useState<string>('');
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([
      fetchRegistryRecord(proof.scriptureId),
      fetchRegistryRecord(proof.coverId),
    ]).then(([s, c]) => {
      if (!active) return;
      setScripture(s);
      setCover(c);
      setChainChecked(true);
    }).catch(() => {
      if (active) setChainChecked(true);
    });
    return () => { active = false; };
  }, [proof.scriptureId, proof.coverId]);

  const scriptureVerified = Boolean(
    scripture && scripture.contentSha256.toLowerCase() === proof.sourceSha256,
  );
  const coverVerified = Boolean(
    cover && cover.hasNft && cover.contentSha256.toLowerCase() === proof.coverSha256,
  );

  async function verifyVersesAgainstChain() {
    setVerifying(true);
    setVerifyStatus('Fetching canonical edition and computing SHA-256…');
    try {
      const [remoteResp, chainScripture, localData] = await Promise.all([
        fetch(proof.satyaSourceUrl, { cache: 'no-store', signal: AbortSignal.timeout(15000) }),
        fetchRegistryRecord(proof.scriptureId),
        proof.layout === 'ratras'
          ? import('../data/narada-book-verses.json')
          : import('../data/lakshmi-tantram-verses.json'),
      ]);
      if (!remoteResp.ok) throw new Error('Could not fetch canonical edition from Satya.');
      const bytes = await remoteResp.arrayBuffer();
      const digestBuf = await crypto.subtle.digest('SHA-256', bytes);
      const computedSha = '0x' + Array.from(new Uint8Array(digestBuf), (b) => b.toString(16).padStart(2, '0')).join('');
      const expectedSha = chainScripture?.contentSha256?.toLowerCase() || proof.sourceSha256;
      if (computedSha !== expectedSha) throw new Error('SHA-256 mismatch with KasturiChain record.');

      const edition = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) as {
        verses: Array<{ ratra?: number; chapter: number | string; chapterInRatra?: number; verse: number; text: string }>;
      };
      let matched = 0;
      if (proof.layout === 'ratras') {
        const ratras = localData.default as Record<string, Record<string, Array<{ num: number; shloka: string }>>>;
        for (const entry of edition.verses) {
          const chList = ratras[String(entry.ratra)]?.[String(entry.chapterInRatra)];
          const localVerse = chList?.find((item) => Number(item.num) === Number(entry.verse));
          if (!localVerse || localVerse.shloka !== entry.text) {
            throw new Error(`Text mismatch at ${entry.ratra}.${entry.chapterInRatra}.${entry.verse}.`);
          }
          matched++;
        }
      } else {
        const bookVerses = localData.default as Record<string, Array<{ num: number; shloka: string }>>;
        for (const entry of edition.verses) {
          const chapterList = bookVerses[String(entry.chapter)];
          const localVerse = chapterList?.find((item) => Number(item.num) === Number(entry.verse));
          if (!localVerse || localVerse.shloka !== entry.text) {
            throw new Error(`Text mismatch at chapter ${entry.chapter}, śloka ${entry.verse}.`);
          }
          matched++;
        }
      }
      setVerifyStatus(
        chainScripture
          ? `Verified live from KasturiChain: SHA-256 and all ${matched.toLocaleString('en-US')} ślokas match identically.`
          : `Verified SHA-256 and all ${matched.toLocaleString('en-US')} ślokas match the canonical release package.`,
      );
    } catch (error) {
      setVerifyStatus(error instanceof Error ? error.message : 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  }

  return (
    <details className="edition-proof proof-details">
      <summary>
        <ShieldCheck size={16} aria-hidden="true" />{' '}
        {scriptureVerified && coverVerified
          ? 'Edition proof · Verified on KasturiChain & Cover NFT'
          : scriptureVerified
            ? 'Edition proof · Verified on KasturiChain'
            : chainChecked
              ? 'Edition proof · Sign & verify on Satya'
              : 'Edition proof · Checking KasturiChain…'}
      </summary>
      <p>
        <a href={scriptureVerified && coverVerified ? proof.satyaUrl : proof.publishUrl}>
          {scriptureVerified && coverVerified
            ? `Open ${proof.title} proof & Cover NFT on Satya`
            : `Publish & mint Cover NFT on Satya`}
        </a>
      </p>
      <dl>
        <div><dt>Chain ID</dt><dd><code>{proof.chainId}</code></dd></div>
        <div><dt>Yugala Registry</dt><dd><code>{proof.registry}</code></dd></div>
        <div><dt>Scripture record ID</dt><dd><a href={`https://satya.yugala.org/record/${proof.scriptureId}`}><code>{proof.scriptureId}</code></a></dd></div>
        <div><dt>Source SHA-256</dt><dd><code>{scripture?.contentSha256 || proof.sourceSha256}</code></dd></div>
        <div><dt>Cover NFT token ID</dt><dd><a href={`https://satya.yugala.org/token/${proof.coverTokenId}`}><code>{proof.coverTokenId}</code></a></dd></div>
        <div><dt>Cover SHA-256</dt><dd><code>{cover?.contentSha256 || proof.coverSha256}</code></dd></div>
        {scripture && <div><dt>On-chain status</dt><dd><code>{scriptureVerified ? 'Matched on KasturiChain' : 'Recorded'} · {formatVrTimestamp(scripture.publishedAt)}</code></dd></div>}
      </dl>
      <p>
        <button type="button" className="action-secondary" disabled={verifying} onClick={() => void verifyVersesAgainstChain()}>
          <ShieldCheck size={16} aria-hidden="true" /> Verify all {proof.versesCount.toLocaleString('en-US')} ślokas against KasturiChain
        </button>
      </p>
      {verifyStatus && <p role="status">{verifyStatus}</p>}
    </details>
  );
}
