import { ChapterGallery } from './ChapterGallery';
import { BookOrnament } from './BookOrnament';
import { ZoomArtwork } from './ArtworkViewer';
import dhara from '../data/radha-dhara/book.json';
import { ManjariPreface } from './ManjariPreface';
import { manjariWork } from '../data/manjariWorks';
import { DharaPreface } from './DharaPreface';
import { bookCovers } from '../data/bookCovers';
import { pdfEditions } from '../data/pdfEditions';
import { ChapterArtwork } from './ChapterArtwork';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowRight, BookOpen, ChevronDown, Download, Search, ShieldCheck } from 'lucide-react';
import type { CanonTier, Grantha, Khanda } from '../types';
import { getAdhyayasForKhanda, HARIVAMSHA } from '../data/shastraData';
import { followLink, dharaId, harivamshaId, isKalisantaranaYajurvedaSection, lakshmiId, naradaId, libraryPath, vayuId } from '../utils/readingLocation';
import type { LibraryLocation, ReadingPosition } from '../utils/readingLocation';
import { toDevanagariNumeral } from '../utils/shastraFormatter';

import { Attestation } from './Attestation';
import { LakshmiAttestation, LAKSHMI_PROOF, NARADA_PROOF } from './LakshmiAttestation';
import { fullTextBooks, matchesChapter, searchableBooks, searchKey } from '../utils/search';
import { VerseSearch } from './VerseSearch';

interface GranthaViewProps {
  grantha: Grantha;
  availableGranthas: Grantha[];
  onNavigate: (location: LibraryLocation) => void;
  onSelectGrantha: (grantha: Grantha) => void;
  onSelectKhanda: (khanda: Khanda) => void;
  onReadChapter: (khanda: Khanda, chapter: number, verse?: ReadingPosition['verse']) => void;
  activeTierInfo?: CanonTier;
  readingPosition?: ReadingPosition;
  harivamshaReadingPosition?: ReadingPosition;
  readingVisit: number;
  dailyShloka?: ReactNode;
  lookup: ReactNode;
}

const bookNames: Record<string, string> = {
  [dharaId]: dhara.name,
  [vayuId]: 'Vāyu Purāṇa',
  [lakshmiId]: 'Lakṣmī Tantra',
  [naradaId]: 'Śrī Nārada Pāñcarātram',
  'bhagavad-gita': 'Bhagavad Gītā',
  'mahabharata': 'Mahābhārata',
  'srimad-bhagavatam': 'Śrīmad Bhāgavatam',
  'devi-bhagavatam': 'Śrīmad Devī Bhāgavatam Mahāpurāṇam',
  'shiva-purana': 'Śrī Śiva Mahāpurāṇam',
  'linga-purana': 'Śrī Liṅga Mahāpurāṇam',
  'markandeya-purana': 'Śrī Mārkaṇḍeya Mahāpurāṇam',
  'agni-purana': 'Śrī Agni Mahāpurāṇam',
  'skanda-purana': 'Śrī Skanda Mahāpurāṇam',
  'brahmavaivarta-purana': 'Brahma-vaivarta Purāṇa',
  'narada-purana': 'Śrī Nāradīya Mahāpurāṇa',
  'garga-samhita': 'Śrī Garga Saṃhitā',
  'brahma-samhita': 'Śrī Brahma-saṃhitā',
  'gita-govinda': 'Śrī Gīta-govinda',
  'madhava-mahotsava': 'Śrī Mādhava-mahotsavam',
  'lalita-madhava': 'Śrī Lalita-mādhava Nāṭakam',
  'meera-sudha-sindhu': 'Mīrā-Sudhā-Sindhu',
  'meera-brihat-padavali-1': 'Mīrā Bṛhat Padāvalī (Part 1)',
  'meera-brihat-padavali-2': 'Mīrā Bṛhat Padāvalī (Part 2)',
  'padma-purana': 'Padma Purāṇa',
  'visnu-purana': 'Śrī Viṣṇu Mahāpurāṇam',
  'vishnudharma': 'Śrī Viṣṇudharmāḥ',
  'brahma-purana': 'Śrī Brahma Mahāpurāṇam',
  'matsya-purana': 'Śrī Matsya Mahāpurāṇam',
  'brahmanda-purana': 'Śrī Brahmāṇḍa Mahāpurāṇam',
  'ananga-manjari-samputika': 'Śrī-Śrī Anaṅga-Mañjarī-Sampuṭikā',
  'kalisantaranopanisad': 'Śrī Kalisantaraṇopaniṣad',
  'isavasya-up': 'Śrī Īśāvāsya Upaniṣad (Īśopaniṣad)',
  'katha-up': 'Śrī Kaṭhopaniṣad (Kaṭha Upaniṣad)',
  'upadesamrta': 'Śrī Upadeśāmṛta',
  'caitanya-caritamrta': 'Śrī Caitanya-caritāmṛta',
  'rgveda': 'Ṛgveda',
  'rgveda-sakala': 'Ṛgveda Saṁhitā · Śākala Śākhā',
  'samaveda': 'Sāmaveda',
  'yajurveda': 'Yajurveda · Śukla & Kṛṣṇa',
  'atharvaveda': 'Atharvaveda',
  'ramayana': 'Śrīmad Vālmīki Rāmāyaṇa',
};

const SATYA_ATTESTED_RECORDS: Record<string, { recordId: string; editionId: string }> = {
  'srimad-bhagavatam': {
    recordId: '0x00e81234126a015987b6206e4669ff528b1ebfea6aefc5a0973d79d10bddfe0c',
    editionId: 'ca6c77df9682ddcb49791e5a0bde4b729b619efd8d5158c940a99b1ed39100de',
  },
  'brahmavaivarta-purana': {
    recordId: '0xa0e41d311029c960d11372419d929497caf6ce178a9441853028044334c3becb',
    editionId: 'f8b8c9f1f9424d6259d28c644ca49ead1c541c102ec43495054e0f8eaa95456b',
  },
  'garga-samhita': {
    recordId: '0xafb4f4eda2f941619c47e28832aa1d0cc8b9a0dd875161ec13107dddad595cba',
    editionId: '55ef3e37c7864c1a4fff291b1a24502969a632e8b45510ba5937fef406f18b39',
  },
  'narada-purana': {
    recordId: '0xd01caf097a67ebd32b1b967c6b302e39c1462adae0b930f49c3c625f8789d1a1',
    editionId: 'b17273db0913f6a330f6e7aa4a5fb9f1ae851d9719c403f1bb551ef46fdd8a17',
  },
  'padma-purana': {
    recordId: '0x1210c1f763ac37a1cb0fbaff198f85053278c1b1a23bcb01fb3b5c5cf4a93a39',
    editionId: '6721c9532be9692ef7832c9ea083577283eb91c49b13ce055d49c774512e49d9',
  },
  'vishnudharma': {
    recordId: '0x1a2032116a5a8d8b501768eb0e6c871db7adc51209dbfba8a4d122c35ef94a45',
    editionId: 'c6023e253602bfd83624e27979f75dd1c9065137adad29034e0d0dcd9e3f8082',
  },
  'visnu-purana': {
    recordId: '0x22ca2c8f54d16b6578c839c25166d4560cc70c2da1b5f3ed0cb07cb236e1d45e',
    editionId: 'e38622daba0c80b1784a12718b3fca5d4986b5d2f3b7456adf6ccecf23f68b45',
  },
  'brahma-purana': {
    recordId: '0x5e514f6541674b3230ba0d659c3e566feac30740152d7f9c7b8bb4b437b224d0',
    editionId: '06ea86f3b1ab25fecfb342365b4829b202650c5265940326b8cc3177b6b755a6',
  },
  'mahabharata': {
    recordId: '0xb59b85e1e4f1e975e380a8dd5b03699d4db7a80451c11cc0398aeb8538e86ae3',
    editionId: 'ab5362d3722a6a1a68a03b7c8433e19aadccbe0d1880754fed61bda96dd8017f',
  },
  'harivamsa-purana': {
    recordId: '0xb59b85e1e4f1e975e380a8dd5b03699d4db7a80451c11cc0398aeb8538e86ae3',
    editionId: 'ab5362d3722a6a1a68a03b7c8433e19aadccbe0d1880754fed61bda96dd8017f',
  },
  'ramayana': {
    recordId: '0x7c00db8025a4d1a376270c8d473489f412cb365a030021ef7e0fe0199df35417',
    editionId: 'd1c637aaff00fc3e2e324e9d444094b56becdb5ba86b6df8592ccbecfc87c964',
  },
  'katha-up': {
    recordId: '0xef0ca80886203f52732f143264ea83e45ca5ae349eeb9e36974ed76deb005304',
    editionId: 'e48be4576e37093f0eca5b9d6a7cda51e33fe3428e9f8d09b82d8fb774c45674',
  },
  'caitanya-caritamrta': {
    recordId: '0x89b980885460d5b61eb6437ab001603aaaac83992579433c3158ac0278e70430',
    editionId: '44edc2fda14656be23be19687d873f40efd73a3a22d92a276ca01acdd7acd610',
  },
  'brahma-samhita': {
    recordId: '0x15500b199d9f6e4e971deab15dfd0cdd863a8cddaec148b14ed3c9137b987352',
    editionId: '9e0aab3fc6029d425a7497f4d1fa905e4927d1fb75aa1826a0e5af0361237613',
  },
  'gita-govinda': {
    recordId: '0xe3bc98ac9abc57a4c5ae45f353417927ce75d5600df7af43152d15543f5c11b1',
    editionId: '0e2612527cb8791801a04b89737d10867cfc443622a3039710bd8f1d716d92e9',
  },
  'madhava-mahotsava': {
    recordId: '0x9154712cb658c870194f9d01d1176bf073e22dccede7c3104e9603eec79b8a92',
    editionId: '57b1c5b8b82ccb6444c48a7abb9e6bed97b2efe4f0716ae66a5acba4c24b9a5e',
  },
  'lalita-madhava': {
    recordId: '0x069f6364cb80c2a88bdd4647e55f7d91009da694637f090891f3affb010f18ae',
    editionId: '22e139341f0b8281bee1212ecf69737144dc5f9ad60ba041cecf1f7e22ad6b15',
  },
  'ananga-manjari-samputika': {
    recordId: '0x6dfee1d8a27d83ac7f2ec95557efa2a67912c3fc392e266d0a4c0ef9e60ed801',
    editionId: 'bceb8e2f81edf0441e6d3a0262409ef20645aa8372388ad007d2860b47b6cb34',
  },
  'meera-sudha-sindhu': {
    recordId: '0xd202bd79f33fff269c4c9f639f5feb55371e11f031167de3c8349ac85bdfc62f',
    editionId: '9c26d3bd0ec663ba04e002a288939aded04e9c82e5fd141afaedf9a8a1982039',
  },
  'meera-brihat-padavali-1': {
    recordId: '0xd27ddfcb23e898e0361d50ac1455cf242e425ca10399d43a3a77e0162d010d73',
    editionId: 'd50a54c6f8d61b4a1c8d89afec7acbb2474977580b392ef1c1c86ce4c6f5d17f',
  },
  'agni-purana': {
    recordId: '0x26d9b76c1f302a05890f0269e0a6d72b56ecd61d7eac08828def3624c3662525',
    editionId: '4e1bd07d1531cbeef20103dd550100dcde0afe61a8611c695985308a6755230d',
  },
  'meera-brihat-padavali-2': {
    recordId: '0x51a102c6edb49762d75a3c2f2c65797a6877a9a7e5405e1b061ae8bf323ff1a7',
    editionId: 'f7aaaf59a366cd1e27519ec9f70e72dfae9b762f10fa808ae46979f3ed4cd3c6',
  },
};

const MANTRA_V3_EDITIONS: Record<string, { editionId: string; recordId: string; block: string }> = {
  'rgveda': {
    editionId: 'b83ad99bab3c8308fce79f5988f5f822ec8e11b8e3aedd3cc8660f27b7f97923',
    recordId: '0x117b52acafbc5d4caf36f3f6c0c17af52d927cef60700b97e5875ba1575949b2',
    block: '418947',
  },
  'rgveda-sakala': {
    editionId: 'b83ad99bab3c8308fce79f5988f5f822ec8e11b8e3aedd3cc8660f27b7f97923',
    recordId: '0x117b52acafbc5d4caf36f3f6c0c17af52d927cef60700b97e5875ba1575949b2',
    block: '418947',
  },
  'kalisantaranopanisad': {
    editionId: '3210dd37ea615ea47cfb1bd4cb7ce712d32a36323f9595ddfd42231205c162cc',
    recordId: '0x0aa3463176ce8aac92210709b4366d760cba1fb0221b64135e769cd090ce1199',
    block: '282344',
  },
};

const harivamshaPublished = HARIVAMSHA.khandas.map((part) => ({
  id: part.id,
  verses: getAdhyayasForKhanda(part, harivamshaId).reduce((total, chapter) => total + chapter.verseCount, 0),
}));
const harivamshaVerseCount = harivamshaPublished.reduce((total, part) => total + part.verses, 0);
const harivamshaChapterCount = HARIVAMSHA.khandas.reduce((total, part) => total + part.totalAdhyayas, 0);

export function GranthaView({
  grantha, availableGranthas, onSelectGrantha, onSelectKhanda, onReadChapter, onNavigate, activeTierInfo, readingPosition, harivamshaReadingPosition, readingVisit, dailyShloka, lookup,
}: GranthaViewProps) {
  const [filterText, setFilterText] = useState('');
  const [sectionId, setSectionId] = useState(grantha.khandas[0]?.id);
  const isDhara = grantha.id === dharaId;
  const work = manjariWork(grantha.id);
  const isVayu = grantha.id === vayuId;
  const isLakshmi = grantha.id === lakshmiId;
  const isNarada = grantha.id === naradaId;
  const isAnanga = grantha.id === 'ananga-manjari-samputika';
  const isKalisantarana = grantha.id === 'kalisantaranopanisad' || grantha.id === 'isavasya-up' || grantha.id === 'upadesamrta' || grantha.id === 'brahma-samhita';
  const isKatha = grantha.id === 'katha-up';
  const isRgvedaSakala = grantha.id === 'rgveda-sakala';
  const isGita = grantha.id === 'bhagavad-gita';
  const firstSection = grantha.khandas[0];
  const activeSection = grantha.khandas.find((section) => section.id === sectionId) ?? firstSection;
  const savedSection = grantha.khandas.find((section) => section.id === readingPosition?.khandaId);
  const cover = bookCovers[grantha.id];
  const pdfEdition = pdfEditions[grantha.id];
  const quote = grantha.desc.split('\n').slice(0, 2).join('\n');
  const searchTerm = searchKey(filterText);
  const showChapters = isGita || isLakshmi || isAnanga || isKalisantarana || isKatha || isRgvedaSakala || Boolean(work);
  const chapters = showChapters && activeSection ? getAdhyayasForKhanda(activeSection, grantha.id) : [];
  const visibleChapters = chapters.filter((chapter) => matchesChapter(chapter, searchTerm));
  const visibleSections = grantha.khandas.filter((section) => [section.name, section.group, section.description, String(section.id)]
    .some((value) => value && searchKey(value).includes(searchTerm)));
  const relatedBooks = availableGranthas.filter((book) => book.id !== grantha.id && book.id !== 'kalisantaranopanisad' && book.id !== 'rgveda-sakala' && book.id !== 'isavasya-up' && book.id !== 'katha-up');
  const harivamsha = useRef<HTMLDetailsElement>(null);
  const harivamshaTitleMatches = ['harivamsha', 'harivamshaparva', 'हरिवंश', 'हरिवंशपर्व', '19', '१९']
    .some((label) => searchKey(label).includes(searchTerm));
  const harivamshaSubParvas = searchTerm && !harivamshaTitleMatches
    ? HARIVAMSHA.khandas.filter((part) => [part.name, part.description, String(part.id)]
      .some((label) => label && searchKey(label).includes(searchTerm)))
    : HARIVAMSHA.khandas;
  const showHarivamsha = grantha.id === 'mahabharata' && harivamshaSubParvas.length > 0;

  useEffect(() => {
    const details = harivamsha.current;
    if (!details) return;
    if (window.location.hash === '#harivamsha') {
      details.open = true;
      details.scrollIntoView({ block: 'start' });
    } else if (searchTerm && showHarivamsha) {
      details.open = true;
    }
  }, [readingVisit, searchTerm, showHarivamsha]);

  function startReading() {
    if (savedSection && readingPosition) {
      onReadChapter(savedSection, readingPosition.chapter, readingPosition.verse);
    } else if (firstSection) {
      if (showChapters || isVayu) onReadChapter(firstSection, 1);
      else onSelectKhanda(firstSection);
    }
  }

  return (
    <>
      <section id="grantha-hero-card" className={work ? "book-cover manjari-cover" : "book-cover"}>
        <div className="cover-copy">
          {activeTierInfo && <p className="cover-collection" lang="sa">{activeTierInfo.label}</p>}
          <h1 lang="sa">{grantha.title}</h1>
          {(work?.name || bookNames[grantha.id]) && <p className="cover-title-latin">{work?.name || bookNames[grantha.id]}</p>}
          {(grantha.author || grantha.authorSa) && (
            <p className="cover-author">
              {grantha.authorSa && <span lang="sa">{grantha.authorSa}</span>}
              {grantha.authorSa && grantha.author ? ' · ' : ''}
              {grantha.author}
            </p>
          )}
          {!work && !isVayu && !isLakshmi && !isNarada && !isDhara && grantha.id !== 'rgveda' && !fullTextBooks.has(grantha.id) && <small className="preview-label">Preview · Selected verses</small>}
          <p className="cover-description">
            {isGita ? 'Read the dialogue between Śrī Kṛṣṇa and Arjuna in Sanskrit, with IAST transliteration.'
              : work ? work.description
              : isDhara ? dhara.dedication
              : isVayu ? 'Complete two-part Vāyu Mahāpurāṇam (406 chapters: Pūrvārdha 112 + Uttarārdha 294 — Revākhaṇḍa, Māghamāhātmya & Ekaliṅgamāhātmya).'
              : isLakshmi ? 'Read all 56 chapters and 3,720 ślokas of Śrī Lakṣmī Tantra in pure Devanāgarī Sanskrit.'
              : isNarada ? 'Read all 5 Rātras, 60 chapters, and 3,219 ślokas of Śrī Nārada Pāñcarātram in pure Devanāgarī Sanskrit.'
              : isAnanga ? 'Read all 4 Laharīs (184 ślokas) of Śrī Rāmacandra Gosvāmī’s Anaṅga-Mañjarī-Sampuṭikā in Devanāgarī, Bengali script (বাংলা), and Latin IAST together.'
              : isKalisantarana ? 'Read the complete Kṛṣṇa-Yajurvedīya Śrī Kalisantaraṇopaniṣad (Nārada–Brahmā dialogue revealing the sixteen-name Mahāmantra), with traditional maṅgala & śāntipāṭhas in Devanāgarī Sanskrit & IAST.'
              : isKatha ? 'Read the complete Kṛṣṇa-Yajurvedīya Śrī Kaṭhopaniṣad (2 Adhyāyas · 6 Vallīs · 119 Mantras — Naciketā and Dharmarāja Yama), with Śāntipāṭha in Devanāgarī Sanskrit & IAST.'
              : (grantha.id === 'rgveda' || isRgvedaSakala) ? 'Read the complete Ṛgveda (Śākala Śākhā · 10 Maṇḍalas · 1,028 Sūktas · 10,552 Ṛcs) in pure Devanāgarī Sanskrit with full Vedic Svaras.'
              : grantha.id === 'garga-samhita' ? 'Read all 10 Khaṇḍas, 263 chapters, and 10,446 ślokas of Śrī Garga Saṃhitā in pure Devanāgarī Sanskrit & IAST.'
              : grantha.id === 'brahma-samhita' ? 'Read all 62 ślokas of Śrī Brahma-saṃhitā (Pañcamādhyāya · Govinda-stuti & Pañca-ślokī) in pure Devanāgarī Sanskrit & IAST.'
              : grantha.id === 'upadesamrta' ? 'Read all 11 ślokas of Śrīla Rūpa Gosvāmīpāda’s Śrī Upadeśāmṛtam (Nectar of Instruction — complete Bhakti-rasa-śāstra culminating in Śrī Rādhā-kuṇḍa) in pure Devanāgarī Sanskrit & IAST.'
              : grantha.id === 'gita-govinda' ? 'Read all 12 Sargas, 24 Prabandha songs, and 289 ślokas of Mahākavi Śrī Jayadeva Gosvāmī’s Śrī Gīta-govinda in pure Devanāgarī Sanskrit & IAST.'
              : grantha.id === 'madhava-mahotsava' ? 'Read all 9 Ullāsas and 1,172 ślokas of Śrīla Jīva Gosvāmīpāda’s Śrī Mādhava-mahotsavam (Śrī Rādhābhiṣeka-carita Mahākāvyam) in pure Devanāgarī Sanskrit & IAST.'
              : grantha.id === 'lalita-madhava' ? 'Read all 10 Aṅkas and 1,700 dramatic dialogues & verses of Śrīla Rūpa Gosvāmīpāda’s Śrī Lalita-mādhava Nāṭakam (Sanskrit, Prākṛta with Chāyā, & IAST).'
              : grantha.id === 'meera-sudha-sindhu' ? 'Read all 16 Vibhāgas and 1,312 devotional padas of Saint-Poetess Mīrābāī’s Mīrā-Sudhā-Sindhu in authentic Devanāgarī and Latin IAST.'
              : grantha.id === 'meera-brihat-padavali-1' ? 'Read all 7 Śatakas (663 devotional padas) of Śrī Mīrā Bṛhat Padāvalī (Part 1), complete with Rāga & Tāla annotations in Devanāgarī and Latin IAST.'
              : grantha.id === 'meera-brihat-padavali-2' ? 'Read all 215 main devotional padas across 3 sections of Śrī Mīrā Bṛhat Padāvalī (Part 2) in Devanāgarī and Latin IAST.'
              : grantha.id === 'ramayana' ? 'Read the complete Ṣaṭ-kāṇḍātmaka Śrīmad Vālmīki Rāmāyaṇa (6 Kāṇḍas · 534 Sargas · 18,262 Ślokas) composed by Mahākavi Śrī Vālmīki in pure Devanāgarī Sanskrit & IAST.'
              : grantha.id === 'narada-purana' ? 'Read the complete Śrī Nāradīya Mahāpurāṇa (Pūrvabhāga 125 chapters + Uttarabhāga 82 chapters, 18,574 ślokas) in pure Devanāgarī Sanskrit & IAST.'
              : grantha.id === 'brahma-purana' ? 'Read the complete Śrī Brahma Mahāpurāṇam (Yugala Edition · 246 Adhyāyas including Gautamī-Māhātmya, 13,821 ślokas) in pure Devanāgarī Sanskrit & IAST.'
              : grantha.id === 'matsya-purana' ? 'Read the complete Śrī Matsya Mahāpurāṇam (Yugala Edition · 291 Adhyāyas, 14,000 ślokas, including Hemadharādāna Ch. 284 and full Anukramaṇikā Ch. 291) in pure Devanāgarī Sanskrit & IAST.'
              : grantha.id === 'brahmanda-purana' ? 'Read the complete Śrī Brahmāṇḍa Mahāpurāṇam (Yugala Edition · 162 Adhyāyas across Pūrva, Madhya & Uttara Bhāgas, 14,240 ślokas / 14,733.6 granthas, opening with दासीभूमिका in Braj Bhāṣā Dohā by Rādhiyāmālatī, incl. restored 2.70.3–49, full Lalitopākhyāna, Śrī Lalitā Sahasranāma & Śrī Lalitā Triśatī) in pure Devanāgarī & IAST.'
              : grantha.id === 'devi-bhagavatam' ? 'Read the complete Śrīmad Devī Bhāgavatam Mahāpurāṇam (Yugala Edition · 12 Skandhas + Māhātmyam · 323 Adhyāyas · 18,992 ślokas / 19,568.5 granthas, incl. full Śrī Devī Gītā 7.31–40 & Prakṛtikhaṇḍa Skandha 9) in pure Devanāgarī Sanskrit & IAST.'
              : grantha.id === 'shiva-purana' ? 'Read the complete Śrī Śiva Mahāpurāṇam (Yugala Edition · all 7 canonical Saṃhitās + Māhātmyam · 464 Adhyāyas · 24,866 ślokas / 25,540.3 granthas, incl. Śatarudra, Koṭirudra, Umā, Kailāsa & Vāyavīya Saṃhitās) in pure Devanāgarī Sanskrit & IAST.'
              : grantha.id === 'linga-purana' ? 'Read the complete Śrī Liṅga Mahāpurāṇam (Yugala Edition · Pūrvabhāga 108 + Uttarabhāga 55 · 163 Adhyāyas · 9,275 ślokas / 9,315.2 granthas) in pure Devanāgarī Sanskrit & IAST.'
              : grantha.id === 'markandeya-purana' ? 'Read the complete Śrī Mārkaṇḍeya Mahāpurāṇam (Yugala Edition · 134 Adhyāyas including full Durgā Saptaśatī [Ch. 81–93 with Aparājitā Stuti] · 6,767 ślokas / 6,401.9 granthas) in pure Devanāgarī Sanskrit & IAST.'
              : grantha.id === 'agni-purana' ? 'Read the complete Śrī Agni Mahāpurāṇam (Yugala Edition · Īśānakalpa, Agni–Vasiṣṭha Saṃvāda matching Nārada Purāṇa 1.99 · 383 Adhyāyas · 11,135 ślokas / 11,353.9 granthas) in pure Devanāgarī Sanskrit & IAST.'
              : grantha.id === 'skanda-purana' ? 'Read the complete 7-Khaṇḍa Śrī Skanda Mahāpurāṇam (Yugala Edition · Māheśvara, Vaiṣṇava, Brahma, Kāśī, Āvantya [with genuine 116-chapter Skanda Revākhaṇḍa], Nāgara & Prabhāsa · 1,614 Adhyāyas · 89,855 ślokas / ~93,665 granthas; Ambikākhaṇḍa preserved separately) in pure Devanāgarī Sanskrit & IAST.'
              : 'Explore the Sanskrit text and its IAST transliteration.'}
          </p>
          <div className="cover-actions">
            {firstSection && <button type="button" className="action-primary" onClick={startReading}>
              <BookOpen size={17} />{savedSection ? 'Continue reading' : 'Start reading'}
            </button>}
            {pdfEdition && (
              <a
                className="action-secondary"
                href={pdfEdition.href}
                download={pdfEdition.fileName}
                title={`Download Yugala Edition PDF (${pdfEdition.pages.toLocaleString('en-US')} pages · ${pdfEdition.sizeLabel})`}
              >
                <Download size={16} aria-hidden="true" />Download PDF
              </a>
            )}
            <a className="cover-index-link" href="#contents" onClick={(event) => {
              event.preventDefault();
              document.getElementById('contents')?.focus({ preventScroll: true });
              document.getElementById('contents')?.scrollIntoView({ block: 'start' });
            }}>View contents</a>
          </div>
          {savedSection && readingPosition && (
            <p className="resume-reference">Chapter {readingPosition.chapter}
              {!isDhara && readingPosition.verse !== undefined && ` · Verse ${readingPosition.verse}`}
            </p>
          )}
          <div className="cover-edition">
            {isDhara ? <div className="dhara-scope">
              <p className="dhara-status">{dhara.status}</p>
              <dl>
                <div><dt>Ślokas in the complete work</dt><dd>{dhara.totalShlokas.toLocaleString('en-US')}</dd></div>
                <div><dt>Ślokas per Mallikā Dālā</dt><dd>{dhara.shlokasPerSection.toLocaleString('en-US')}</dd></div>
              </dl>
            </div> : <span lang={work ? "en" : "sa"}>{grantha.totalVerses}</span>}
            {isGita ? <Attestation /> : isLakshmi ? <LakshmiAttestation proof={LAKSHMI_PROOF} /> : isNarada ? <LakshmiAttestation proof={NARADA_PROOF} /> : MANTRA_V3_EDITIONS[grantha.id] ? (
              <details className="edition-proof">
                <summary><ShieldCheck size={16} aria-hidden="true" /> Verified on KasturiChain Mantra v3 (Post-Quantum)</summary>
                <p>Block #{MANTRA_V3_EDITIONS[grantha.id].block} · <a href="https://satya.yugala.org/mantra" target="_blank" rel="noopener noreferrer">Inspect on Satya Mantra v3</a> · <a href={`https://satya.yugala.org/mantra-api/v1/editions/${MANTRA_V3_EDITIONS[grantha.id].editionId}/text`} target="_blank" rel="noopener noreferrer">Download full on-chain text</a></p>
              </details>
            ) : SATYA_ATTESTED_RECORDS[grantha.id] ? (
              <details className="edition-proof">
                <summary><ShieldCheck size={16} aria-hidden="true" /> Verified on KasturiChain (Satya Registry)</summary>
                <p>
                  <a href={`https://satya.yugala.org/record/${SATYA_ATTESTED_RECORDS[grantha.id].recordId}`} target="_blank" rel="noopener noreferrer">Inspect on-chain record &amp; SHA-256 proof on Satya</a>
                  {' · '}
                  <a href={`https://satya.yugala.org/mantra-api/v1/editions/${SATYA_ATTESTED_RECORDS[grantha.id].editionId}/text`} target="_blank" rel="noopener noreferrer">Download full on-chain text</a>
                </p>
              </details>
            ) : grantha.isAttested && (
              <details className="edition-proof">
                <summary><ShieldCheck size={16} aria-hidden="true" /> On-chain verification pending</summary>
                <p><a href="https://satya.yugala.org/registry">Inspect the Yugala heritage registry on Satya</a></p>
              </details>
            )}
            {firstSection && (
              <div className="export-links" aria-label="Download signed clean chapter data">
                <Download size={15} aria-hidden="true" />
                <a href={`/api/library/export?book=${encodeURIComponent(grantha.id)}&part=${firstSection.id}&chapter=${(firstSection.startAdhyayaOffset ?? 0) + 1}&format=json`} download>
                  Signed JSON (Ed25519)
                </a>
                <a href={`/api/library/export?book=${encodeURIComponent(grantha.id)}&part=${firstSection.id}&chapter=${(firstSection.startAdhyayaOffset ?? 0) + 1}&format=txt`} download>
                  Clean TXT
                </a>
              </div>
            )}
          </div>
        </div>
        <div className="cover-folio">
          {cover ? <ZoomArtwork image={cover} title={(work?.name || bookNames[grantha.id] || grantha.title) + ' cover'} className="book-jacket"><img src={cover.src} alt={cover.alt} width={cover.width ?? 1024} height={cover.height ?? 1536} /></ZoomArtwork> : <figure className="folio-plate">
            <div className="folio-top" aria-hidden="true">
              <span className="folio-seal" lang="sa">ॐ</span>
            </div>
            <blockquote lang="sa">{quote}</blockquote>
            <div className="folio-ornament" aria-hidden="true"><span /></div>
          </figure>}
        </div>
      </section>

      {isDhara && <DharaPreface />}
      {work && <ManjariPreface key={work.id} bookId={work.id} />}
      {lookup}
      {dailyShloka}

      <section id="contents" className="contents-section" aria-labelledby="contents-title" tabIndex={-1}>
        <BookOrnament bookId={grantha.id} />
        <div className="section-heading">
          <div>
            <h2 id="contents-title" lang="sa">{showChapters ? 'अध्यायसूची' : isDhara ? 'मल्लिका-दाला' : 'ग्रन्थखण्डाः'}</h2>
            <p>{showChapters ? 'Chapters' : 'Sections'}</p>
          </div>
          {!isDhara && !work && <label className="search-field">
            <Search size={17} aria-hidden="true" />
            <input id="khanda-search-input" value={filterText} onChange={(event) => setFilterText(event.target.value)}
              placeholder={showChapters ? 'Find a chapter' : 'Find a section'}
              aria-label={showChapters ? 'Find a chapter' : 'Find a section'} />
          </label>}
        </div>

        {searchableBooks.has(grantha.id) && <VerseSearch book={grantha} onNavigate={onNavigate} />}
        {isDhara && firstSection ? (
          <a className="mallika-panel mallika-link" id={`khanda-card-${firstSection.id}`}
            href={libraryPath({ bookId: grantha.id, khandaId: firstSection.id })}
            onClick={(event) => followLink(event, () => onSelectKhanda(firstSection))}>
            <span className="mallika-frame"><img {...dhara.section.artwork} alt="" loading="lazy" decoding="async" /></span>
            <span className="mallika-details">
              <span className="mallika-name" lang="sa">{firstSection.name}</span>
              <span className="mallika-latin">{dhara.section.name}</span>
              <span className="mallika-meta">{firstSection.totalAdhyayas} chapters available</span>
              <span className="mallika-action">View chapters <ArrowRight size={17} aria-hidden="true" /></span>
            </span>
          </a>
        ) : showChapters && activeSection ? (
          <>
            {isGita && <nav className="section-filter" aria-label="Gita divisions">
              {grantha.khandas.map((section, index) => (
                <button key={section.id} type="button" aria-pressed={section.id === activeSection.id}
                  onClick={() => setSectionId(section.id)} lang={index === 0 ? 'en' : 'sa'}>
                  {index === 0 ? 'All chapters' : section.name}
                </button>
              ))}
            </nav>}
            <ChapterGallery bookId={grantha.id} khandaId={activeSection.id} chapters={chapters} onNavigate={onNavigate} />
            <ol className="contents-list">
              {visibleChapters.map((chapter) => (
                <li key={chapter.id}>
                  <a className="contents-row chapter-contents-row" id={`adhyaya-card-${chapter.id}`}
                    href={libraryPath({ bookId: grantha.id, khandaId: activeSection.id, chapter: chapter.id })}
                    onClick={(event) => followLink(event, () => onReadChapter(activeSection, chapter.id))}>
                    <ChapterArtwork location={{ bookId: grantha.id, khandaId: activeSection.id, chapter: chapter.id }} number={chapter.id} compact />
                    <span className="contents-titles">
                      <span lang="sa">{chapter.sanskritTitle || chapter.title}</span>
                      {chapter.englishTitle && <small>{chapter.summary || chapter.englishTitle}</small>}
                      {!chapter.englishTitle && isLakshmi && chapter.summary && <small lang="sa">{chapter.summary}</small>}
                    </span>
                    <span className="chapter-length">{work?.numberedCount ?? chapter.verseCount} ślokas</span>
                  </a>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <ol className="contents-list">
            {(() => {
              const renderSectionRow = (section: Khanda, displayNumber: number) => {
                const isKaliSection = isKalisantaranaYajurvedaSection(grantha.id, section.id);
                const target = { bookId: grantha.id, khandaId: section.id };
                return (
                  <li key={section.id}>
                    <a className="contents-row" id={`khanda-card-${section.id}`}
                      href={libraryPath(target)}
                      onClick={(event) => followLink(event, () => onSelectKhanda(section))}>
                      <span className="contents-number">{toDevanagariNumeral(displayNumber)}</span>
                      <span className="contents-titles">
                        <span lang="sa">{section.name}</span>
                        <small>{section.books ? `${section.books.length} ग्रन्थाः` : isKaliSection ? 'Complete text · Śrī Kalisantaraṇopaniṣad (Kṛṣṇa-Yajurveda)' : `${section.totalAdhyayas} chapters`}</small>
                      </span>
                      <BookOpen size={17} aria-hidden="true" />
                    </a>
                  </li>
                );
              };

              const hasGroups = visibleSections.some((section) => Boolean(section.group));
              if (!hasGroups) {
                return visibleSections.map((section) => renderSectionRow(section, section.id));
              }

              const groups: { name: string; items: Khanda[] }[] = [];
              for (const section of visibleSections) {
                const name = section.group || 'अन्यत्';
                let bucket = groups.find((g) => g.name === name);
                if (!bucket) {
                  bucket = { name, items: [] };
                  groups.push(bucket);
                }
                bucket.items.push(section);
              }
              return groups.map((group, gIdx) => (
                <li key={group.name} className="parva-group">
                  <details open>
                    <summary className="contents-row">
                      <span className="contents-number">{toDevanagariNumeral(gIdx + 1)}</span>
                      <span className="contents-titles">
                        <span lang="sa">{group.name}</span>
                        <small lang="sa">संहिता · उपनिषद् · आरण्यकम् · ब्राह्मणम् · खिलानि · परिशिष्टम्</small>
                      </span>
                      <ChevronDown size={17} aria-hidden="true" />
                    </summary>
                    <ul aria-label={group.name}>
                      {group.items.map((section, idx) => renderSectionRow(section, idx + 1))}
                    </ul>
                  </details>
                </li>
              ));
            })()}
            {showHarivamsha && (
              <li className="parva-group">
                <details id="harivamsha" ref={harivamsha}>
                  <summary className="contents-row">
                    <span className="contents-number">{toDevanagariNumeral(19)}</span>
                    <span className="contents-titles">
                      <span><span lang="sa">हरिवंशपर्व</span> (Harivaṃśaparva)</span>
                      <small>{HARIVAMSHA.khandas.length} parvas · {harivamshaChapterCount} chapters · {harivamshaVerseCount.toLocaleString('en-US')} verses</small>
                    </span>
                    <ChevronDown size={17} aria-hidden="true" />
                  </summary>
                  <ul aria-label="Harivaṃśaparva divisions">
                    {harivamshaSubParvas.map((part) => {
                      const location = { bookId: harivamshaId, khandaId: part.id };
                      return <li key={part.id}>
                        <a className="contents-row" href={libraryPath(location)}
                          onClick={(event) => followLink(event, () => onNavigate(location))}>
                          <span className="contents-number">{toDevanagariNumeral(part.id)}</span>
                          <span className="contents-titles">
                            <span lang="sa">{part.name}</span>
                            <small>{part.totalAdhyayas} chapters{' · ' + (harivamshaPublished.find((entry) => entry.id === part.id)?.verses ?? 0).toLocaleString('en-US') + ' verses'}</small>
                          </span>
                          <BookOpen size={17} aria-hidden="true" />
                        </a>
                      </li>;
                    })}
                  </ul>
                  {harivamshaReadingPosition && (
                    <a className="verse-permalink parva-resume"
                      href={libraryPath({ bookId: harivamshaId, ...harivamshaReadingPosition })}
                      onClick={(event) => followLink(event, () => onNavigate({ bookId: harivamshaId, ...harivamshaReadingPosition }))}>
                      Continue reading Harivaṃśaparva
                    </a>
                  )}
                </details>
              </li>
            )}
          </ol>
        )}
        {(!isDhara && (showChapters ? visibleChapters.length === 0 : visibleSections.length === 0 && !showHarivamsha)) &&
          <p role="status" className="empty-note">No matches for “{filterText.trim()}”.</p>}
      </section>

      {relatedBooks.length > 0 && (
        <section className="related-section" aria-labelledby="related-title">
          <h2 id="related-title">In this collection</h2>
          <ul>
            {relatedBooks.map((book) => (
              <li key={book.id}>
                <button type="button" id={`grantha-select-${book.id}`} onClick={() => onSelectGrantha(book)}>
                  <BookOpen size={19} aria-hidden="true" />
                  <span lang="sa">{book.title}</span>{book.id === vayuId ? <small>406 chapters · 24,572+ granthas</small> : book.id === lakshmiId ? <small>56 chapters · 3,720 ślokas</small> : book.id === naradaId ? <small>5 Rātras · 60 chapters · 3,219 ślokas</small> : !searchableBooks.has(book.id) && <small className="preview-label">Selected verses</small>}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
