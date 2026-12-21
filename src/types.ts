export type ViewLevel = 'grantha' | 'khanda' | 'reader';

export type CanonTierId = 
  | 'veda' 
  | 'itihasa' 
  | 'purana' 
  | 'samhita' 
  | 'pancaratra' 
  | 'tantra_agama' 
  | 'rasashastra'
  | 'mirabai'
  | 'radhya-malati';

export interface CanonTier {
  id: CanonTierId;
  label: string;
  sub: string;
  description: string;
}

export interface ShelfBookEntry {
  id: string;
  bookId?: string;
  titleSa: string;
  titleEn: string;
  meta: string;
  description?: string;
  isAttested?: boolean;
}

export interface Khanda {
  id: number;
  name: string;
  totalAdhyayas: number;
  description?: string;
  startAdhyayaOffset?: number;
  group?: string;
  books?: ShelfBookEntry[];
}

export interface Grantha {
  id: string;
  tierId: CanonTierId;
  title: string;
  author?: string;
  authorSa?: string;
  totalVerses: string;
  desc: string;
  tag: string;
  khandas: Khanda[];
  isAttested?: boolean;
}

export interface Adhyaya {
  id: number;
  title: string;
  summary: string;
  verseCount: number;
  sanskritTitle?: string;
  englishTitle?: string;
  sourceHeading?: string;
  sourceClosing?: string;
  sha256Hash?: string;
  anchorTxHash?: string;
  anchorBlock?: number;
  masterMerkleRoot?: string;
}

export interface Verse {
  num: number | string;
  label?: string;
  sourceMark?: string;
  shloka: string;
  bengali?: string;
  anvaya: string;
  padaWords?: string;
  transliteration?: string;
}
