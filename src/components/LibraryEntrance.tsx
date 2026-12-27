import { useState } from 'react';
import { Search } from 'lucide-react';
import {
  vayuId,
  lakshmiId,
  naradaId,
  dharaId,
  type ReadingPosition,
  type LibraryLocation,
} from '../utils/readingLocation';
import { BookOrnament } from './BookOrnament';
import { ShelfBookCard } from './ShelfBookCard';

type ShelfCategory = 'all' | 'purana' | 'pancaratra' | 'itihasa' | 'veda' | 'stotram' | 'rasa' | 'mirabai';

interface ShelfEdition {
  id: string;
  category: 'itihasa' | 'purana' | 'pancaratra' | 'veda' | 'rasa' | 'mirabai';
  categoryLabel: string;
  nameSa: string;
  nameEn: string;
  verses: string;
  isAttested?: boolean;
}

const ALL_EDITIONS: ShelfEdition[] = [
  // 1. Purāṇas
  {
    id: 'srimad-bhagavatam',
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'श्रीमद्भागवतमहापुराणम्',
    nameEn: 'Śrīmad Bhāgavatam',
    verses: '१४,४३५ श्लोकाः · १२ स्कन्धाः',
    isAttested: true,
  },
  {
    id: 'devi-bhagavatam',
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'श्रीमद्देवीभागवतमहापुराणम्',
    nameEn: 'Śrīmad Devī Bhāgavatam',
    verses: '१८,९९२ श्लोकाः · १२ स्कन्धाः + माहात्म्यम्',
    isAttested: false,
  },
  {
    id: 'shiva-purana',
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'शिवमहापुराणम्',
    nameEn: 'Śrī Śiva Mahāpurāṇam',
    verses: '२४,८६६ श्लोकाः · ७ संहिताः (४६४ अध्यायाः)',
    isAttested: false,
  },
  {
    id: 'linga-purana',
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'श्रीलिङ्गमहापुराणम्',
    nameEn: 'Śrī Liṅga Mahāpurāṇam',
    verses: '९,२७५ श्लोकाः · १६३ अध्यायाः (पूर्व + उत्तरभागः)',
    isAttested: false,
  },
  {
    id: 'markandeya-purana',
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'श्रीमार्कण्डेयमहापुराणम्',
    nameEn: 'Śrī Mārkaṇḍeya Mahāpurāṇam',
    verses: '६,७६७ श्लोकाः · १३४ अध्यायाः (दुर्गासप्तशतीसहितम्)',
    isAttested: false,
  },
  {
    id: 'agni-purana',
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'श्रीअग्निमहापुराणम्',
    nameEn: 'Śrī Agni Mahāpurāṇam',
    verses: '११,१३५ श्लोकाः · ३८३ अध्यायाः (ईशानकल्पः)',
    isAttested: true,
  },
  {
    id: 'skanda-purana',
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'श्रीस्कन्दमहापुराणम्',
    nameEn: 'Śrī Skanda Mahāpurāṇam',
    verses: '८९,८५५ श्लोकाः · १,६१४ अध्यायाः (सप्तखण्डाः + रेवाखण्डः)',
    isAttested: false,
  },
  {
    id: 'brahmavaivarta-purana',
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'श्रीब्रह्मवैवर्तमहापुराणम्',
    nameEn: 'Brahma-vaivarta Purāṇa',
    verses: '२१,०९२ श्लोकाः · ४ खण्डाः',
    isAttested: true,
  },
  {
    id: 'narada-purana',
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'श्रीनारदीयमहापुराणम्',
    nameEn: 'Śrī Nāradīya Purāṇa',
    verses: '१८,४७६ श्लोकाः · २०७ अध्यायाः',
    isAttested: true,
  },
  {
    id: 'padma-purana',
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'श्रीपद्ममहापुराणम्',
    nameEn: 'Śrī Padma Mahāpurāṇa',
    verses: '४९,७२५ श्लोकाः · ७ खण्डाः',
    isAttested: true,
  },
  {
    id: 'visnu-purana',
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'श्रीविष्णुमहापुराणम्',
    nameEn: 'Śrī Viṣṇu Mahāpurāṇam',
    verses: '२७,८३३ श्लोकाः · ९३३ अध्यायाः',
    isAttested: true,
  },
  {
    id: 'vishnudharma',
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'श्रीविष्णुधर्माः',
    nameEn: 'Śrī Viṣṇudharmāḥ',
    verses: '४,४६४ श्लोकाः · १०५ अध्यायाः',
    isAttested: true,
  },
  {
    id: 'brahma-purana',
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'श्रीब्रह्ममहापुराणम्',
    nameEn: 'Śrī Brahma Mahāpurāṇam',
    verses: '१३,८२१ श्लोकाः · २४६ अध्यायाः',
    isAttested: true,
  },
  {
    id: 'matsya-purana',
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'श्रीमत्स्यमहापुराणम्',
    nameEn: 'Śrī Matsya Mahāpurāṇam',
    verses: '१४,००० श्लोकाः · २९१ अध्यायाः',
  },
  {
    id: 'brahmanda-purana',
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'श्रीब्रह्माण्डपुराणम्',
    nameEn: 'Śrī Brahmāṇḍa Mahāpurāṇam',
    verses: '१४,२४० श्लोकाः · १६२ अध्यायाः',
  },
  {
    id: vayuId,
    category: 'purana',
    categoryLabel: 'पुराणानि',
    nameSa: 'श्रीवायुमहापुराणम्',
    nameEn: 'Śrī Vāyu Mahāpurāṇam',
    verses: '४०६ अध्यायाः · २४,०००+ ग्रन्थाः',
  },
  // 2. Pāñcarātra & Tantra
  {
    id: 'brahma-samhita',
    category: 'pancaratra',
    categoryLabel: 'पाञ्चरात्र-तन्त्रम्',
    nameSa: 'श्रीब्रह्मसंहिता',
    nameEn: 'Śrī Brahma-saṃhitā',
    verses: '६२ श्लोकाः · पञ्चमोऽध्यायः',
    isAttested: true,
  },
  {
    id: 'garga-samhita',
    category: 'pancaratra',
    categoryLabel: 'पाञ्चरात्र-तन्त्रम्',
    nameSa: 'श्रीगर्गसंहिता',
    nameEn: 'Śrī Garga Saṃhitā',
    verses: '१०,४४६ श्लोकाः · १० खण्डाः',
    isAttested: true,
  },
  {
    id: lakshmiId,
    category: 'pancaratra',
    categoryLabel: 'पाञ्चरात्र-तन्त्रम्',
    nameSa: 'श्रीमल्लक्ष्मीतन्त्रम्',
    nameEn: 'Śrī Lakṣmī Tantra',
    verses: '३,७२० श्लोकाः · ५६ अध्यायाः',
    isAttested: true,
  },
  {
    id: naradaId,
    category: 'pancaratra',
    categoryLabel: 'पाञ्चरात्र-तन्त्रम्',
    nameSa: 'श्रीनारदपाञ्चरात्रम्',
    nameEn: 'Śrī Nārada Pāñcarātra',
    verses: '३,२१९ श्लोकाः · ५ रात्राः',
    isAttested: true,
  },
  // 3. Itihāsa
  {
    id: 'bhagavad-gita',
    category: 'itihasa',
    categoryLabel: 'इतिहासः',
    nameSa: 'श्रीमद्भगवद्गीता',
    nameEn: 'Bhagavad Gītā',
    verses: '७०१ श्लोकाः · १८ अध्यायाः',
    isAttested: true,
  },
  {
    id: 'mahabharata',
    category: 'itihasa',
    categoryLabel: 'इतिहासः',
    nameSa: 'श्रीमन्महाभारतम्',
    nameEn: 'Mahābhārata',
    verses: '१,१४,१७० श्लोकाः · १८ पर्वाणि + हरिवंशः',
    isAttested: true,
  },
  {
    id: 'ramayana',
    category: 'itihasa',
    categoryLabel: 'इतिहासः · आदिकाव्यम्',
    nameSa: 'श्रीमद्वाल्मीकीयरामायणम्',
    nameEn: 'Śrīmad Vālmīki Rāmāyaṇa',
    verses: '१८,२६२ श्लोकाः · ६ काण्डानि · ५३४ सर्गाः',
    isAttested: true,
  },
  // 4. Veda
  {
    id: 'rgveda',
    category: 'veda',
    categoryLabel: 'वेदः',
    nameSa: 'ऋग्वेदः',
    nameEn: 'Ṛgveda',
    verses: '१०,५५२ ऋचः · ६ भागाः',
    isAttested: true,
  },
  {
    id: 'samaveda',
    category: 'veda',
    categoryLabel: 'वेदः',
    nameSa: 'सामवेदः',
    nameEn: 'Sāmaveda',
    verses: '१,८७५ मन्त्राः · ६ भागाः',
  },
  {
    id: 'yajurveda',
    category: 'veda',
    categoryLabel: 'वेदः',
    nameSa: 'यजुर्वेदः',
    nameEn: 'Yajurveda (Śukla · Kṛṣṇa)',
    verses: 'शुक्ल-कृष्णयजुर्वेदः · ६+६ भागाः',
  },
  {
    id: 'atharvaveda',
    category: 'veda',
    categoryLabel: 'वेदः',
    nameSa: 'अथर्ववेदः',
    nameEn: 'Atharvaveda',
    verses: '५,९७७ मन्त्राः · ६ भागाः',
  },
  {
    id: 'isavasya-up',
    category: 'veda',
    categoryLabel: 'वेदः · शुक्लयजुर्वेदः',
    nameSa: 'ईशावास्योपनिषत्',
    nameEn: 'Śrī Īśāvāsya Upaniṣad',
    verses: '१८ मन्त्राः · शान्तिपाठसहिता',
  },
  // 5. Rasa & Dhārā
  {
    id: 'gita-govinda',
    category: 'rasa',
    categoryLabel: 'रसशास्त्रम् · श्रीजयदेवगोस्वामी',
    nameSa: 'श्रीगीतगोविन्दम्',
    nameEn: 'Śrī Gīta-govinda',
    verses: '१२ सर्गाः · २८९ श्लोकाः · २४ प्रबन्धाः',
    isAttested: true,
  },
  {
    id: 'madhava-mahotsava',
    category: 'rasa',
    categoryLabel: 'रसशास्त्रम् · श्रीजीवगोस्वामी',
    nameSa: 'श्रीमाधवमहोत्सवम्',
    nameEn: 'Śrī Mādhava-mahotsavam',
    verses: '९ उल्लासाः · १,१७२ श्लोकाः · देवनागरी + IAST',
    isAttested: true,
  },
  {
    id: 'lalita-madhava',
    category: 'rasa',
    categoryLabel: 'रसशास्त्रम् · श्रीरूपगोस्वामी',
    nameSa: 'श्रीललितमाधवनाटकम्',
    nameEn: 'Śrī Lalita-mādhava Nāṭakam',
    verses: '१० अङ्काः · १,७०० प्रकृतयः · देवनागरी + IAST',
    isAttested: true,
  },
  // 6. Mīrābāī
  {
    id: 'meera-sudha-sindhu',
    category: 'mirabai',
    categoryLabel: 'मीराँबाई · भक्तिपदावली',
    nameSa: 'मीराँ-सुधा-सिन्धु',
    nameEn: 'Mīrā-Sudhā-Sindhu',
    verses: '१६ विभागाः · १,३१२ पदानि · देवनागरी + IAST',
    isAttested: true,
  },
  {
    id: 'meera-brihat-padavali-1',
    category: 'mirabai',
    categoryLabel: 'मीराँबाई · बृहत्पदावली',
    nameSa: 'मीराँ बृहत्पदावली (भाग १)',
    nameEn: 'Mīrā Bṛhat Padāvalī (Part 1)',
    verses: '७ शतकानि · ६६३ पदानि · राग-ताल-सहिता',
    isAttested: true,
  },
  {
    id: 'meera-brihat-padavali-2',
    category: 'mirabai',
    categoryLabel: 'मीराँबाई · बृहत्पदावली',
    nameSa: 'मीराँ बृहत्पदावली (भाग २)',
    nameEn: 'Mīrā Bṛhat Padāvalī (Part 2)',
    verses: '३ खण्डाः · २१५ मूलपदानि · देवनागरी + IAST',
    isAttested: true,
  },
  {
    id: 'caitanya-caritamrta',
    category: 'rasa',
    categoryLabel: 'रसशास्त्रम् · श्रीकृष्णदासकविराजगोस्वामी',
    nameSa: 'श्रीचैतन्यचरितामृतम्',
    nameEn: 'Śrī Caitanya-caritāmṛta',
    verses: '६२ अध्यायाः · ११,३५९ पद्यानि · বাংলা + देवनागरी',
    isAttested: true,
  },
  {
    id: 'upadesamrta',
    category: 'rasa',
    categoryLabel: 'रसशास्त्रम् · श्रीरूपगोस्वामी',
    nameSa: 'श्रीउपदेशामृतम्',
    nameEn: 'Śrī Upadeśāmṛta',
    verses: '११ श्लोकाः · सम्पूर्णाः',
  },
  {
    id: 'ananga-manjari-samputika',
    category: 'rasa',
    categoryLabel: 'रसशास्त्रम् · श्रीरामचन्द्रगोस्वामी',
    nameSa: 'श्रीश्रीअनङ्गमञ्जरीसम्पुटिका',
    nameEn: 'Anaṅga-Mañjarī-Sampuṭikā',
    verses: '१८४ श्लोकाः · ४ लहर्यः · বাংলা + IAST',
    isAttested: true,
  },
  {
    id: dharaId,
    category: 'rasa',
    categoryLabel: 'रसशास्त्रम् व धारा',
    nameSa: 'श्रीराधातत्त्वातीतधारा',
    nameEn: 'Śrī Rādhā Dhārā',
    verses: '४,३४८ श्लोकाः · राध्यामालती',
  },
  {
    id: 'rupa-manjari-pada',
    category: 'rasa',
    categoryLabel: 'रसशास्त्रम् व धारा',
    nameSa: 'श्रीरूपमञ्जरीपदम्',
    nameEn: 'Śrī Rūpa Mañjarī',
    verses: '१०८ श्लोकाः · अष्टोत्तरशतम्',
  },
];

const CATEGORY_TABS: { id: ShelfCategory; labelSa: string; labelEn: string }[] = [
  { id: 'all', labelSa: 'सर्वे ग्रन्थाः', labelEn: 'All Scriptures' },
  { id: 'purana', labelSa: 'पुराणानि', labelEn: 'Purāṇas' },
  { id: 'pancaratra', labelSa: 'पाञ्चरात्रम् व तन्त्रम्', labelEn: 'Pāñcarātra & Tantra' },
  { id: 'itihasa', labelSa: 'इतिहासः', labelEn: 'Itihāsa' },
  { id: 'veda', labelSa: 'वेदः', labelEn: 'Veda' },
  { id: 'stotram', labelSa: 'स्तोत्राणि', labelEn: 'Stotram' },
  { id: 'rasa', labelSa: 'रसशास्त्रम् व धारा', labelEn: 'Rasa & Dhārā' },
  { id: 'mirabai', labelSa: 'मीराँबाई', labelEn: 'Mīrābāī' },
];

export function LibraryEntrance({
  onNavigate,
  onOpenStotram,
  onSearch,
  positions,
}: {
  positions: Record<string, ReadingPosition>;
  onNavigate: (location: LibraryLocation) => void;
  onOpenStotram: (path?: string) => void;
  onSearch: () => void;
}) {
  const [activeTab, setActiveTab] = useState<ShelfCategory>('all');

  const filteredEditions =
    activeTab === 'all'
      ? ALL_EDITIONS
      : ALL_EDITIONS.filter((edition) => edition.category === activeTab);

  return (
    <section className="library-entrance" aria-labelledby="library-title">
      <div className="entrance-copy">
        <BookOrnament />
        <h1 id="library-title">Sanskrit Canonical Library</h1>
        <p>
          Read the sacred texts in Devanāgarī, follow the pristine IAST transliteration, and study verses with
          cryptographic provenance and attestation.
        </p>
        <div className="entrance-cta-row">
          <button className="action-primary" onClick={onSearch}>
            <Search size={17} /> Search the library
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="shelf-category-filter" role="tablist" aria-label="Scripture Categories">
        {CATEGORY_TABS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isSelected}
              className={`shelf-tab-button ${isSelected ? 'active' : ''}`}
              onClick={() => {
                if (tab.id === 'stotram') onOpenStotram('/stotram');
                else setActiveTab(tab.id);
              }}
            >
              <span className="tab-sa" lang="sa">
                {tab.labelSa}
              </span>
              <span className="tab-en">{tab.labelEn}</span>
            </button>
          );
        })}
      </div>

      {/* Main Canonical Bookshelf */}
      <nav className="edition-shelf" aria-label="Explore canonical scriptures">
        {filteredEditions.map(({ id, nameSa, nameEn, verses, isAttested, categoryLabel }) => (
          <ShelfBookCard
            key={id}
            id={id}
            bookId={id}
            categoryLabel={categoryLabel}
            titleSa={nameSa}
            titleEn={nameEn}
            meta={verses}
            isAttested={isAttested}
            resumePosition={positions[id]}
            onNavigate={onNavigate}
          />
        ))}
      </nav>
    </section>
  );
}
