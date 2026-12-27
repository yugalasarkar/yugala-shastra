import { useEffect, useRef, useState } from 'react';
import { Bookmark, ChevronDown, Headphones, Sun } from 'lucide-react';
import { CANON_GRANTHAS, HARIVAMSHA } from '../data/shastraData';
import type { CanonTier, Grantha } from '../types';
import {
  followLink,
  dharaId,
  lakshmiId,
  naradaId,
  vayuId,
  harivamshaId,
  harivamshaIndexPath,
} from '../utils/readingLocation';
import { readingThemes } from '../utils/readingTheme';
import type { ReadingTheme } from '../utils/readingTheme';

interface HeaderProps {
  theme: ReadingTheme;
  onThemeChange: (theme: ReadingTheme) => void;
  onOpenSaved: () => void;
  tiers: CanonTier[];
  onSelectBook: (book: Grantha) => void;
  onHomeClick: () => void;
  onOpenGita: () => void;
  onOpenMahabharata: () => void;
  onOpenBhagavatam: () => void;
  onOpenStotram: (path?: string) => void;
  isGitaActive: boolean;
  isMahabharataActive: boolean;
  isBhagavatamActive: boolean;
  isStotramActive: boolean;
  isDronePlaying: boolean;
  onToggleDrone: () => void;
  selectedGranthaId?: string;
}

interface NavBookItem {
  id: string;
  titleSa: string;
  titleEn: string;
  path: string;
  badge?: string;
  isAttested?: boolean;
  grantha?: Grantha;
  open?: () => void;
  isActive?: boolean;
}

interface NavCategoryItem {
  id: string;
  nameSa: string;
  nameEn: string;
  desc: string;
  books: NavBookItem[];
}

export function Header({
  onSelectBook,
  onHomeClick,
  onOpenGita,
  onOpenMahabharata,
  onOpenBhagavatam,
  onOpenStotram,
  isGitaActive,
  isMahabharataActive,
  isBhagavatamActive,
  isStotramActive,
  isDronePlaying,
  onToggleDrone,
  theme,
  onThemeChange,
  onOpenSaved,
  selectedGranthaId,
}: HeaderProps) {
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: PointerEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenCategory(null);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenCategory(null);
      }
    }
    document.addEventListener('pointerdown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const ramayana = CANON_GRANTHAS.itihasa?.find((b) => b.id === 'ramayana');
  const deviBhagavatam = CANON_GRANTHAS.purana?.find((b) => b.id === 'devi-bhagavatam');
  const shivaPurana = CANON_GRANTHAS.purana?.find((b) => b.id === 'shiva-purana');
  const lingaPurana = CANON_GRANTHAS.purana?.find((b) => b.id === 'linga-purana');
  const markandeyaPurana = CANON_GRANTHAS.purana?.find((b) => b.id === 'markandeya-purana');
  const agniPurana = CANON_GRANTHAS.purana?.find((b) => b.id === 'agni-purana');
  const skandaPurana = CANON_GRANTHAS.purana?.find((b) => b.id === 'skanda-purana');
  const brahmavaivarta = CANON_GRANTHAS.purana?.find((b) => b.id === 'brahmavaivarta-purana');
  const naradaPurana = CANON_GRANTHAS.purana?.find((b) => b.id === 'narada-purana');
  const padma = CANON_GRANTHAS.purana?.find((b) => b.id === 'padma-purana');
  const visnu = CANON_GRANTHAS.purana?.find((b) => b.id === 'visnu-purana');
  const vishnudharma = CANON_GRANTHAS.purana?.find((b) => b.id === 'vishnudharma');
  const brahmaPurana = CANON_GRANTHAS.purana?.find((b) => b.id === 'brahma-purana');
  const matsyaPurana = CANON_GRANTHAS.purana?.find((b) => b.id === 'matsya-purana');
  const brahmandaPurana = CANON_GRANTHAS.purana?.find((b) => b.id === 'brahmanda-purana');
  const vayu = CANON_GRANTHAS.purana?.find((b) => b.id === vayuId);
  const garga = CANON_GRANTHAS.pancaratra?.find((b) => b.id === 'garga-samhita');
  const brahma = CANON_GRANTHAS.pancaratra?.find((b) => b.id === 'brahma-samhita');
  const lakshmi = CANON_GRANTHAS.pancaratra?.find((b) => b.id === lakshmiId);
  const narada = CANON_GRANTHAS.pancaratra?.find((b) => b.id === naradaId);
  const satvata = CANON_GRANTHAS.pancaratra?.find((b) => b.id === 'satvata');
  const vaikhanasa = CANON_GRANTHAS.tantra_agama?.find((b) => b.id === 'vaikhanasa');
  const dhara = CANON_GRANTHAS['radhya-malati']?.find((b) => b.id === dharaId);
  const rupa = CANON_GRANTHAS['radhya-malati']?.find((b) => b.id === 'rupa-manjari-pada');
  const champaka = CANON_GRANTHAS['radhya-malati']?.find((b) => b.id === 'champaka-manjari-padamala');
  const bhaktiRasa = CANON_GRANTHAS.rasashastra?.find((b) => b.id === 'bhakti-rasamrta-sindhu');
  const ananga = CANON_GRANTHAS.rasashastra?.find((b) => b.id === 'ananga-manjari-samputika');
  const ujjvala = CANON_GRANTHAS.rasashastra?.find((b) => b.id === 'ujjvala-nilamani');
  const caitanya = CANON_GRANTHAS.rasashastra?.find((b) => b.id === 'caitanya-caritamrta');
  const gitagovinda = CANON_GRANTHAS.rasashastra?.find((b) => b.id === 'gita-govinda');
  const madhava = CANON_GRANTHAS.rasashastra?.find((b) => b.id === 'madhava-mahotsava');
  const lalita = CANON_GRANTHAS.rasashastra?.find((b) => b.id === 'lalita-madhava');
  const upadesamrta = CANON_GRANTHAS.rasashastra?.find((b) => b.id === 'upadesamrta');
  const meeraSudha = CANON_GRANTHAS.mirabai?.find((b) => b.id === 'meera-sudha-sindhu');
  const meeraBp1 = CANON_GRANTHAS.mirabai?.find((b) => b.id === 'meera-brihat-padavali-1');
  const meeraBp2 = CANON_GRANTHAS.mirabai?.find((b) => b.id === 'meera-brihat-padavali-2');
  const vedas = CANON_GRANTHAS.veda || [];

  const categories: NavCategoryItem[] = [
    {
      id: 'itihasa',
      nameSa: 'इतिहासः',
      nameEn: 'Itihāsa',
      desc: 'महाभारतम्, गीता, हरिवंशः, रामायणम्',
      books: [
        {
          id: 'bhagavad-gita',
          titleSa: 'श्रीमद्भगवद्गीता',
          titleEn: 'Bhagavad Gītā',
          path: '/bhagavad-gita',
          badge: '७०१ श्लोकाः',
          isAttested: true,
          open: onOpenGita,
          isActive: isGitaActive,
        },
        {
          id: 'mahabharata',
          titleSa: 'श्रीमन्महाभारतम्',
          titleEn: 'Mahābhārata',
          path: '/mahabharata',
          badge: '१८ पर्वाणि',
          isAttested: true,
          open: onOpenMahabharata,
          isActive: isMahabharataActive,
        },
        {
          id: harivamshaId,
          titleSa: 'हरिवंशपर्व',
          titleEn: 'Harivaṃśa Parva',
          path: harivamshaIndexPath,
          badge: '३१८ अध्यायाः',
          grantha: HARIVAMSHA,
          isActive: selectedGranthaId === harivamshaId,
        },
        ...(ramayana
          ? [
              {
                id: 'ramayana',
                titleSa: 'श्रीमद्वाल्मीकीयरामायणम्',
                titleEn: 'Vālmīki Rāmāyaṇa',
                path: '/ramayana',
                badge: '२४,००० श्लोकाः',
                grantha: ramayana,
                isActive: selectedGranthaId === 'ramayana',
              },
            ]
          : []),
      ],
    },
    {
      id: 'purana',
      nameSa: 'पुराणानि',
      nameEn: 'Purāṇas',
      desc: 'महापुराणानि व उपपुराणानि',
      books: [
        {
          id: 'srimad-bhagavatam',
          titleSa: 'श्रीमद्भागवतमहापुराणम्',
          titleEn: 'Śrīmad Bhāgavatam',
          path: '/srimad-bhagavatam',
          badge: '१४,४३५ श्लोकाः',
          isAttested: true,
          open: onOpenBhagavatam,
          isActive: isBhagavatamActive,
        },
        ...(deviBhagavatam
          ? [
              {
                id: 'devi-bhagavatam',
                titleSa: 'श्रीमद्देवीभागवतमहापुराणम्',
                titleEn: 'Śrīmad Devī Bhāgavatam',
                path: '/devi-bhagavatam',
                badge: '१८,९९२ श्लोकाः',
                isAttested: false,
                grantha: deviBhagavatam,
                isActive: selectedGranthaId === 'devi-bhagavatam',
              },
            ]
          : []),
        ...(shivaPurana
          ? [
              {
                id: 'shiva-purana',
                titleSa: 'शिवमहापुराणम्',
                titleEn: 'Śrī Śiva Mahāpurāṇam',
                path: '/shiva-purana',
                badge: '२४,८६६ श्लोकाः',
                isAttested: false,
                grantha: shivaPurana,
                isActive: selectedGranthaId === 'shiva-purana',
              },
            ]
          : []),
        ...(lingaPurana
          ? [
              {
                id: 'linga-purana',
                titleSa: 'श्रीलिङ्गमहापुराणम्',
                titleEn: 'Śrī Liṅga Mahāpurāṇam',
                path: '/linga-purana',
                badge: '९,२७५ श्लोकाः',
                isAttested: false,
                grantha: lingaPurana,
                isActive: selectedGranthaId === 'linga-purana',
              },
            ]
          : []),
        ...(markandeyaPurana
          ? [
              {
                id: 'markandeya-purana',
                titleSa: 'श्रीमार्कण्डेयमहापुराणम्',
                titleEn: 'Śrī Mārkaṇḍeya Mahāpurāṇam',
                path: '/markandeya-purana',
                badge: '६,७६७ श्लोकाः',
                isAttested: false,
                grantha: markandeyaPurana,
                isActive: selectedGranthaId === 'markandeya-purana',
              },
            ]
          : []),
        ...(agniPurana
          ? [
              {
                id: 'agni-purana',
                titleSa: 'श्रीअग्निमहापुराणम्',
                titleEn: 'Śrī Agni Mahāpurāṇam',
                path: '/agni-purana',
                badge: '११,१३५ श्लोकाः',
                isAttested: false,
                grantha: agniPurana,
                isActive: selectedGranthaId === 'agni-purana',
              },
            ]
          : []),
        ...(skandaPurana
          ? [
              {
                id: 'skanda-purana',
                titleSa: 'श्रीस्कन्दमहापुराणम्',
                titleEn: 'Śrī Skanda Mahāpurāṇam',
                path: '/skanda-purana',
                badge: '८९,८५५ श्लोकाः',
                isAttested: false,
                grantha: skandaPurana,
                isActive: selectedGranthaId === 'skanda-purana',
              },
            ]
          : []),
        ...(brahmavaivarta
          ? [
              {
                id: 'brahmavaivarta-purana',
                titleSa: 'श्रीब्रह्मवैवर्तमहापुराणम्',
                titleEn: 'Brahma-vaivarta Purāṇa',
                path: '/brahmavaivarta-purana',
                badge: '२१,०९२ श्लोकाः',
                isAttested: true,
                grantha: brahmavaivarta,
                isActive: selectedGranthaId === 'brahmavaivarta-purana',
              },
            ]
          : []),
        ...(naradaPurana
          ? [
              {
                id: 'narada-purana',
                titleSa: 'श्रीनारदीयमहापुराणम्',
                titleEn: 'Nāradīya Purāṇa',
                path: '/narada-purana',
                badge: '१८,४७६ श्लोकाः',
                isAttested: true,
                grantha: naradaPurana,
                isActive: selectedGranthaId === 'narada-purana',
              },
            ]
          : []),
        ...(padma
          ? [
              {
                id: 'padma-purana',
                titleSa: 'श्रीपद्ममहापुराणम्',
                titleEn: 'Padma Purāṇa',
                path: '/padma-purana',
                badge: '४९,७२५ श्लोकाः',
                isAttested: true,
                grantha: padma,
                isActive: selectedGranthaId === 'padma-purana',
              },
            ]
          : []),
        ...(visnu
          ? [
              {
                id: 'visnu-purana',
                titleSa: 'श्रीविष्णुमहापुराणम्',
                titleEn: 'Śrī Viṣṇu Mahāpurāṇam',
                path: '/visnu-purana',
                badge: '२७,८३३ श्लोकाः',
                isAttested: true,
                grantha: visnu,
                isActive: selectedGranthaId === 'visnu-purana',
              },
            ]
          : []),
        ...(vishnudharma
          ? [
              {
                id: 'vishnudharma',
                titleSa: 'श्रीविष्णुधर्माः',
                titleEn: 'Śrī Viṣṇudharmāḥ',
                path: '/vishnudharma',
                badge: '४,४६४ श्लोकाः',
                isAttested: true,
                grantha: vishnudharma,
                isActive: selectedGranthaId === 'vishnudharma',
              },
            ]
          : []),
        ...(brahmaPurana
          ? [
              {
                id: 'brahma-purana',
                titleSa: 'श्रीब्रह्ममहापुराणम्',
                titleEn: 'Śrī Brahma Mahāpurāṇam',
                path: '/brahma-purana',
                badge: '१३,८२१ श्लोकाः',
                isAttested: true,
                grantha: brahmaPurana,
                isActive: selectedGranthaId === 'brahma-purana',
              },
            ]
          : []),
        ...(matsyaPurana
          ? [
              {
                id: 'matsya-purana',
                titleSa: 'श्रीमत्स्यमहापुराणम्',
                titleEn: 'Śrī Matsya Mahāpurāṇam',
                path: '/matsya-purana',
                badge: '१४,००० श्लोकाः',
                grantha: matsyaPurana,
                isActive: selectedGranthaId === 'matsya-purana',
              },
            ]
          : []),
        ...(brahmandaPurana
          ? [
              {
                id: 'brahmanda-purana',
                titleSa: 'श्रीब्रह्माण्डपुराणम्',
                titleEn: 'Śrī Brahmāṇḍa Mahāpurāṇam',
                path: '/brahmanda-purana',
                badge: '१४,२४० श्लोकाः',
                grantha: brahmandaPurana,
                isActive: selectedGranthaId === 'brahmanda-purana',
              },
            ]
          : []),
        ...(vayu
          ? [
              {
                id: vayuId,
                titleSa: 'वायुपुराणम्',
                titleEn: 'Vāyu Purāṇa',
                path: '/vayu-purana',
                badge: 'प्रक्रियापादः',
                grantha: vayu,
                isActive: selectedGranthaId === vayuId,
              },
            ]
          : []),
      ],
    },
    {
      id: 'pancaratra_tantra',
      nameSa: 'पाञ्चरात्रम् व तन्त्रम्',
      nameEn: 'Pāñcarātra & Tantra',
      desc: 'वैष्णवागम-संहिता-तन्त्रशास्त्रम्',
      books: [
        ...(brahma
          ? [
              {
                id: 'brahma-samhita',
                titleSa: 'श्रीब्रह्मसंहिता',
                titleEn: 'Śrī Brahma-saṃhitā',
                path: '/brahma-samhita',
                badge: '६२ श्लोकाः',
                isAttested: true,
                grantha: brahma,
                isActive: selectedGranthaId === 'brahma-samhita',
              },
            ]
          : []),
        ...(garga
          ? [
              {
                id: 'garga-samhita',
                titleSa: 'श्रीगर्गसंहिता',
                titleEn: 'Śrī Garga Saṃhitā',
                path: '/garga-samhita',
                badge: '१०,४४६ श्लोकाः',
                isAttested: true,
                grantha: garga,
                isActive: selectedGranthaId === 'garga-samhita',
              },
            ]
          : []),
        ...(lakshmi
          ? [
              {
                id: lakshmiId,
                titleSa: 'श्रीमल्लक्ष्मीतन्त्रम्',
                titleEn: 'Śrī Lakṣmī Tantra',
                path: '/lakshmi-tantram',
                badge: '३,७२० श्लोकाः',
                isAttested: true,
                grantha: lakshmi,
                isActive: selectedGranthaId === lakshmiId,
              },
            ]
          : []),
        ...(narada
          ? [
              {
                id: naradaId,
                titleSa: 'श्रीनारदपाञ्चरात्रम्',
                titleEn: 'Śrī Nārada Pāñcarātra',
                path: '/naradiya-samhita',
                badge: '३,२१९ श्लोकाः',
                isAttested: true,
                grantha: narada,
                isActive: selectedGranthaId === naradaId,
              },
            ]
          : []),
        ...(satvata
          ? [
              {
                id: 'satvata',
                titleSa: 'सात्वतसंहिता',
                titleEn: 'Sātvata Saṃhitā',
                path: '/satvata',
                badge: '३,५०० श्लोकाः',
                grantha: satvata,
                isActive: selectedGranthaId === 'satvata',
              },
            ]
          : []),
        ...(vaikhanasa
          ? [
              {
                id: 'vaikhanasa',
                titleSa: 'वैखानसागमः',
                titleEn: 'Vaikhānasa Āgama',
                path: '/vaikhanasa',
                badge: '५,००० श्लोकाः',
                grantha: vaikhanasa,
                isActive: selectedGranthaId === 'vaikhanasa',
              },
            ]
          : []),
      ],
    },
    {
      id: 'rasashastra',
      nameSa: 'रसशास्त्रम् व धारा',
      nameEn: 'Rasa & Dhārā',
      desc: 'भक्तिरससिद्धान्तः, मञ्जरी-पदावली च',
      books: [
        ...(dhara
          ? [
              {
                id: dharaId,
                titleSa: 'श्रीराधातत्त्वातीतधारा',
                titleEn: 'Śrī Rādhā Dhārā',
                path: '/radha-tattvatita-dhara',
                badge: 'राध्यामालती',
                grantha: dhara,
                isActive: selectedGranthaId === dharaId,
              },
            ]
          : []),
        ...(rupa
          ? [
              {
                id: 'rupa-manjari-pada',
                titleSa: 'श्रीरूपमञ्जरीपदम्',
                titleEn: 'Śrī Rūpa Mañjarī',
                path: '/rupa-manjari-pada',
                badge: '१०८ श्लोकाः',
                grantha: rupa,
                isActive: selectedGranthaId === 'rupa-manjari-pada',
              },
            ]
          : []),
        ...(champaka
          ? [
              {
                id: 'champaka-manjari-padamala',
                titleSa: 'चम्पकमञ्जरीपदामला',
                titleEn: 'Campaka Mañjarī',
                path: '/champaka-manjari-padamala',
                badge: '७७ श्लोकाः',
                grantha: champaka,
                isActive: selectedGranthaId === 'champaka-manjari-padamala',
              },
            ]
          : []),
        ...(ananga
          ? [
              {
                id: 'ananga-manjari-samputika',
                titleSa: 'श्रीश्रीअनङ्गमञ्जरीसम्पुटिका',
                titleEn: 'Anaṅga-mañjarī-sampuṭikā · Śrī Rāmacandra Gosvāmī',
                path: '/ananga-manjari-samputika',
                badge: '१८४ श्लोकाः',
                grantha: ananga,
                isActive: selectedGranthaId === 'ananga-manjari-samputika',
              },
            ]
          : []),
        ...(bhaktiRasa
          ? [
              {
                id: 'bhakti-rasamrta-sindhu',
                titleSa: 'श्रीभक्तिरसामृतसिन्धुः',
                titleEn: 'Bhakti-rasāmṛta-sindhu',
                path: '/bhakti-rasamrta-sindhu',
                badge: '१,४२४ श्लोकाः',
                grantha: bhaktiRasa,
                isActive: selectedGranthaId === 'bhakti-rasamrta-sindhu',
              },
            ]
          : []),
        ...(ujjvala
          ? [
              {
                id: 'ujjvala-nilamani',
                titleSa: 'श्रीउज्ज्वलनीलमणिः',
                titleEn: 'Ujjvala-nīlamaṇi',
                path: '/ujjvala-nilamani',
                badge: '१,४५० श्लोकाः',
                grantha: ujjvala,
                isActive: selectedGranthaId === 'ujjvala-nilamani',
              },
            ]
          : []),
        ...(caitanya
          ? [
              {
                id: 'caitanya-caritamrta',
                titleSa: 'श्रीचैतन्यचरितामृतम्',
                titleEn: 'Caitanya Caritāmṛta',
                path: '/caitanya-caritamrta',
                badge: '११,३५९ पद्यानि',
                grantha: caitanya,
                isActive: selectedGranthaId === 'caitanya-caritamrta',
              },
            ]
          : []),
        ...(gitagovinda
          ? [
              {
                id: 'gita-govinda',
                titleSa: 'श्रीगीतगोविन्दम्',
                titleEn: 'Śrī Gīta-govinda',
                path: '/gita-govinda',
                badge: '२८९ श्लोकाः',
                grantha: gitagovinda,
                isActive: selectedGranthaId === 'gita-govinda',
              },
            ]
          : []),
        ...(madhava
          ? [
              {
                id: 'madhava-mahotsava',
                titleSa: 'श्रीमाधवमहोत्सवम्',
                titleEn: 'Śrī Mādhava-mahotsavam',
                path: '/madhava-mahotsava',
                badge: '१,१७२ श्लोकाः',
                grantha: madhava,
                isActive: selectedGranthaId === 'madhava-mahotsava',
              },
            ]
          : []),
        ...(lalita
          ? [
              {
                id: 'lalita-madhava',
                titleSa: 'श्रीललितमाधवनाटकम्',
                titleEn: 'Śrī Lalita-mādhava Nāṭakam',
                path: '/lalita-madhava',
                badge: '१० अङ्काः',
                grantha: lalita,
                isActive: selectedGranthaId === 'lalita-madhava',
              },
            ]
          : []),
        ...(upadesamrta
          ? [
              {
                id: 'upadesamrta',
                titleSa: 'श्रीउपदेशामृतम्',
                titleEn: 'Śrī Upadeśāmṛta',
                path: '/upadesamrta',
                badge: '११ श्लोकाः',
                grantha: upadesamrta,
                isActive: selectedGranthaId === 'upadesamrta',
              },
            ]
          : []),
      ],
    },
    ...((meeraSudha || meeraBp1 || meeraBp2)
      ? [
          {
            id: 'mirabai',
            nameSa: 'मीराँबाई',
            nameEn: 'Mīrābāī',
            desc: 'सन्तशिरोमणिमीराँबाईविरचिता भक्तिपदावली (२,१९० पदानि)',
            books: [
              ...(meeraSudha
                ? [
                    {
                      id: 'meera-sudha-sindhu',
                      titleSa: 'मीराँ-सुधा-सिन्धु',
                      titleEn: 'Mīrā-Sudhā-Sindhu',
                      path: '/meera-sudha-sindhu',
                      badge: '१,३१२ पदानि',
                      grantha: meeraSudha,
                      isActive: selectedGranthaId === 'meera-sudha-sindhu',
                    },
                  ]
                : []),
              ...(meeraBp1
                ? [
                    {
                      id: 'meera-brihat-padavali-1',
                      titleSa: 'मीराँ बृहत्पदावली (भाग १)',
                      titleEn: 'Mīrā Bṛhat Padāvalī (Part 1)',
                      path: '/meera-brihat-padavali-1',
                      badge: '६६३ पदानि',
                      grantha: meeraBp1,
                      isActive: selectedGranthaId === 'meera-brihat-padavali-1',
                    },
                  ]
                : []),
              ...(meeraBp2
                ? [
                    {
                      id: 'meera-brihat-padavali-2',
                      titleSa: 'मीराँ बृहत्पदावली (भाग २)',
                      titleEn: 'Mīrā Bṛhat Padāvalī (Part 2)',
                      path: '/meera-brihat-padavali-2',
                      badge: '२१५ पदानि',
                      grantha: meeraBp2,
                      isActive: selectedGranthaId === 'meera-brihat-padavali-2',
                    },
                  ]
                : []),
            ],
          },
        ]
      : []),
    {
      id: 'veda',
      nameSa: 'वेदः',
      nameEn: 'Veda',
      desc: 'ऋग्वेदः · सामवेदः · यजुर्वेदः · अथर्ववेदः',
      books: ['rgveda', 'samaveda', 'yajurveda', 'atharvaveda']
        .map((id) => vedas.find((v) => v.id === id))
        .filter((v): v is NonNullable<typeof v> => Boolean(v))
        .map((v) => ({
          id: v.id,
          titleSa: v.title,
          titleEn:
            v.id === 'rgveda'
              ? 'Ṛgveda'
              : v.id === 'samaveda'
              ? 'Sāmaveda'
              : v.id === 'yajurveda'
              ? 'Yajurveda · Śukla & Kṛṣṇa'
              : 'Atharvaveda',
          path: '/' + v.id,
          badge: v.totalVerses,
          isAttested: v.isAttested,
          grantha: v,
          isActive: selectedGranthaId === v.id,
        })),
    },
    {
      id: 'stotram',
      nameSa: 'स्तोत्राणि',
      nameEn: 'Stotram',
      desc: 'राधा, कृष्णः, युगलम्, शिवः, पार्वती, सरस्वती',
      books: [
        {
          id: 'stotram-all',
          titleSa: 'सर्वस्तोत्राणि',
          titleEn: 'All Stotrams',
          path: '/stotram',
          badge: '३४ स्तोत्राणि',
          open: () => onOpenStotram('/stotram'),
          isActive: isStotramActive,
        },
        {
          id: 'stotram-radha',
          titleSa: 'राधा',
          titleEn: 'Rādhā',
          path: '/stotram?group=radha',
          badge: '१६ स्तोत्राणि',
          open: () => onOpenStotram('/stotram?group=radha'),
        },
        {
          id: 'stotram-krishna',
          titleSa: 'कृष्णः',
          titleEn: 'Kṛṣṇa',
          path: '/stotram?group=krishna',
          badge: '९ स्तोत्राणि',
          open: () => onOpenStotram('/stotram?group=krishna'),
        },
        {
          id: 'stotram-yugala',
          titleSa: 'युगलम्',
          titleEn: 'Yugala',
          path: '/stotram?group=yugala',
          badge: '९ स्तोत्राणि',
          open: () => onOpenStotram('/stotram?group=yugala'),
        },
        {
          id: 'stotram-shiva',
          titleSa: 'शिवः',
          titleEn: 'Śiva',
          path: '/stotram?group=shiva',
          badge: 'शीघ्रम्',
          open: () => onOpenStotram('/stotram?group=shiva'),
        },
        {
          id: 'stotram-parvati',
          titleSa: 'पार्वती',
          titleEn: 'Pārvatī',
          path: '/stotram?group=parvati',
          badge: 'शीघ्रम्',
          open: () => onOpenStotram('/stotram?group=parvati'),
        },
        {
          id: 'stotram-sarasvati',
          titleSa: 'सरस्वती',
          titleEn: 'Sarasvatī',
          path: '/stotram?group=sarasvati',
          badge: 'शीघ्रम्',
          open: () => onOpenStotram('/stotram?group=sarasvati'),
        },
      ],
    },
  ];

  const handleBookClick = (book: NavBookItem, event: React.MouseEvent<HTMLAnchorElement>) => {
    followLink(event, () => {
      setOpenCategory(null);
      if (book.open) {
        book.open();
      } else if (book.grantha) {
        onSelectBook(book.grantha);
      }
    });
  };

  return (
    <header className="site-header">
      <div className="page-width header-inner">
        {/* Logo and Wordmark */}
        <a
          href="/"
          className="wordmark"
          onClick={(event) => followLink(event, onHomeClick)}
          aria-label="Yugala Shastra home"
        >
          <img
            className="wordmark-seal"
            src={new URL('../assets/shastra-seal.webp', import.meta.url).href}
            alt=""
            width="512"
            height="512"
          />
          <span>
            <span className="wordmark-title" lang="sa">
              युगलशास्त्रम्
            </span>
            <span className="wordmark-latin">Yugala Shastra</span>
          </span>
        </a>

        {/* Primary Shastric Canonical Category Navigation */}
        <nav className="shastra-category-nav" ref={navRef} aria-label="Canonical Scripture Categories">
          {categories.map((cat) => {
            const isOpen = openCategory === cat.id;
            const hasActiveBook = cat.books.some((b) => b.isActive);

            return (
              <div className="shastra-nav-group" key={cat.id}>
                <button
                  type="button"
                  className={`shastra-nav-trigger ${isOpen ? 'is-open' : ''} ${hasActiveBook ? 'has-active' : ''}`}
                  onClick={() => setOpenCategory(isOpen ? null : cat.id)}
                  aria-expanded={isOpen}
                  aria-haspopup="menu"
                >
                  <span className="cat-label-sa" lang="sa">
                    {cat.nameSa}
                  </span>
                  <span className="cat-label-en">{cat.nameEn}</span>
                  <ChevronDown size={14} className={`cat-chevron ${isOpen ? 'rotate' : ''}`} />
                </button>

                {isOpen && (
                  <div className="shastra-dropdown-card" role="menu">
                    <div className="dropdown-header">
                      <span className="dropdown-title-sa" lang="sa">
                        {cat.nameSa}
                      </span>
                      <span className="dropdown-desc">{cat.desc}</span>
                    </div>

                    <div className="dropdown-list">
                      {cat.books.map((book) => (
                        <a
                          key={book.id}
                          href={book.path}
                          className={`dropdown-item ${book.isActive ? 'is-selected' : ''}`}
                          onClick={(event) => handleBookClick(book, event)}
                          role="menuitem"
                        >
                          <div className="dropdown-item-names">
                            <span className="item-sa" lang="sa">
                              {book.titleSa}
                            </span>
                            <span className="item-en">{book.titleEn}</span>
                          </div>
                          <div className="dropdown-item-badges">
                            {book.isAttested && (
                              <span className="badge-attested" title="Post-Quantum Cryptographically Attested">
                                ★ Attested
                              </span>
                            )}
                            {book.badge && <span className="badge-count">{book.badge}</span>}
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Header Actions */}
        <div className="header-actions">
          <label className="theme-picker" title="Reading theme">
            <Sun size={18} aria-hidden="true" />
            <select
              aria-label="Reading theme"
              value={theme}
              onChange={(event) => onThemeChange(event.target.value as ReadingTheme)}
            >
              {Object.entries(readingThemes).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="icon-button"
            onClick={onOpenSaved}
            aria-label="Saved verses"
            title="Saved verses"
          >
            <Bookmark size={19} />
          </button>

          <button
            type="button"
            className="icon-button"
            onClick={onToggleDrone}
            aria-pressed={isDronePlaying}
            aria-label={isDronePlaying ? 'Stop tanpura' : 'Play tanpura'}
            title={isDronePlaying ? 'Stop tanpura' : 'Play tanpura'}
          >
            <Headphones size={19} />
          </button>
        </div>
      </div>
    </header>
  );
}
