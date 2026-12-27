import harivamshaParvas from './harivamsha-parvas.json';
import { loadManjariText, manjariWork, manjariWorks } from './manjariWorks';
import dhara from './radha-dhara/book.json';
// vayu-purana upgraded to full 406-chapter two-part Yugala Edition (public/data/vayu_purana/)
import lakshmi from './lakshmi-tantram.json';
import naradaBook from './narada-book.json';
import { dharaId, harivamshaId, isKalisantaranaYajurvedaSection, lakshmiId, naradaId, vayuId } from '../utils/readingLocation';
import gitaAttestation from './chapters_18_attestation.json';
import { CanonTier, Grantha, Khanda, Adhyaya, Verse, ShelfBookEntry } from '../types';

// १. सप्त शस्त्रीय-प्रामाणिक-स्तराः (The 7 Canonical Navigation Tiers)
export const CANON_TIERS: CanonTier[] = [
  { 
    id: 'veda', 
    label: 'वेदः', 
    sub: 'श्रुतिः', 
    description: 'ऋग्वेदः, सामवेदः, यजुर्वेदः (शुक्लः कृष्णश्च), अथर्ववेदः — संहिता-उपनिषद्-आरण्यक-ब्राह्मण-खिलानि-परिशिष्टसहिताः।' 
  },
  { 
    id: 'itihasa', 
    label: 'इतिहासः', 
    sub: 'इतिहासकाव्यम्', 
    description: 'श्रीमद्वाल्मीकीयरामायणं तथा महाभारतम्।' 
  },
  { 
    id: 'purana', 
    label: 'पुराणानि', 
    sub: 'महापुराणानि', 
    description: 'सप्तखण्डयुक्तं श्रीपद्मपुराणं श्रीमद्भागवतं च।' 
  },
  { 
    id: 'pancaratra', 
    label: 'पाञ्चरात्रम्', 
    sub: 'आगमशास्त्रम्', 
    description: 'श्रीब्रह्मसंहिता, श्रीगर्गसंहिता, श्रीमल्लक्ष्मीतन्त्रम्, श्रीनारदपाञ्चरात्रम्, भगवदाराधनविधिः, भक्तिश्च।' 
  },
  { 
    id: 'tantra_agama', 
    label: 'तन्त्रागमाः', 
    sub: 'तन्त्रशास्त्रम्', 
    description: 'वैखानस-शैव-शाक्तागमाः।' 
  },
  { 
    id: 'rasashastra', 
    label: 'रसशास्त्रम्', 
    sub: 'भक्तिसिद्धान्तः', 
    description: 'गोस्वामिग्रन्थाः, भक्तिरसामृतसिन्धुः, चैतन्यचरितामृतं च।'
  },
  { 
    id: 'mirabai', 
    label: 'मीराँबाई', 
    sub: 'भक्तिपदावली', 
    description: 'सन्तशिरोमणिमीराँबाईविरचिता सम्पूर्णपदावली — मीराँ-सुधा-सिन्धु (१,३१२) · मीराँ बृहत्पदावली भाग १–२ (८७८ पदानि)।'
  },
  {
    id: 'radhya-malati',
    label: 'राध्यामालतीशास्त्रम्',
    sub: 'भक्तिग्रन्थाः',
    description: dhara.dedication,
  }
];

// २. हरिवंशपर्व — श्रीमन्महाभारतस्य अन्तिमाङ्गम्
export const HARIVAMSHA: Grantha = {
  id: harivamshaId,
  tierId: 'itihasa',
  title: 'हरिवंशपर्व',
  totalVerses: '१५,७३९ श्लोकाः (३१८ अध्यायाः · ३ उपपर्वाणि)',
  desc: 'हरिवंशप्रवचनेन सर्वपापैः प्रमुच्यते ।\nयत्र साक्षाद्धरेश्चरितं कीर्त्यते पुण्यवर्धनम् ॥ १ ॥',
  tag: 'महाभारतम्',
  khandas: harivamshaParvas,
};

export const SAMPLE_PADMA_DATA: Grantha = {
  id: 'padma-purana',
  tierId: 'purana',
  title: 'श्रीपद्ममहापुराणम्',
  totalVerses: '४९,७२५ श्लोकाः (६९३ अध्यायाः)',
  desc: 'महापुराणेषु श्रेष्ठं पाद्मं पवित्रं पापविनाशनम् ।\nसर्वकामप्रदं पुण्यं विष्णुप्रीतिकरं परम् ॥ १ ॥',
  tag: 'महापुराणम् ★',
  isAttested: true,
  khandas: [
    { id: 1, name: 'सृष्टिखण्डः', totalAdhyayas: 82, description: 'सृष्टितत्त्वम्, तीर्थमाहात्म्यम्, वंशानुचरितं पुण्यव्रतविधानानि च (८२ अध्यायाः, ११,५२३ श्लोकाः)।' },
    { id: 2, name: 'भूमिखण्डः', totalAdhyayas: 125, description: 'भूविवरणम्, ययातिचरितम्, च्यवनप्रसङ्गः, सदाचारधर्मश्च (१२५ अध्यायाः, ६,५१४ श्लोकाः)।' },
    { id: 3, name: 'स्वर्गखण्डः', totalAdhyayas: 62, description: 'स्वर्गलोकवर्णनम्, पुण्यलोकाः, धर्माधर्मविचारश्च (६२ अध्यायाः, ३,११५ श्लोकाः)।' },
    { id: 4, name: 'ब्रह्मखण्डः', totalAdhyayas: 26, description: 'विष्णुमाहात्म्यम्, मन्दिरसंमार्जनम्, एकादशीव्रतं, भगवद्भक्तिश्च (२६ अध्यायाः, १,०६८ श्लोकाः)।' },
    { id: 5, name: 'पातालखण्डः', totalAdhyayas: 117, description: 'पाताललोकः, श्रीरामस्य अश्वमेधयज्ञः, वृन्दावनलीला च (११७ अध्यायाः, ९,४८५ श्लोकाः)।' },
    { id: 6, name: 'उत्तरखण्डः', totalAdhyayas: 255, description: 'परमरहस्यम्, गीतामाहात्म्यम्, भागवतमाहात्म्यम्, वैष्णवधर्माश्च (२५५ अध्यायाः, १४,८४२ श्लोकाः)।' },
    { id: 7, name: 'क्रियायोगसारः', totalAdhyayas: 26, description: 'सप्तमः खण्डः — भक्तिसारः, गङ्गामाहात्म्यम्, क्रियायोगविधानम् च (२६ अध्यायाः, ३,१७८ श्लोकाः)।' }
  ]
};

// ३. सप्तस्तराणाम् अन्तर्गतग्रन्थाः (Canon Granthas Across All 7 Tiers)

export const MASTER_POST_QUANTUM_ANCHOR = {
  masterMerkleRoot: '60267187867bbd3ebbfc490e2ae3dead91ae2740ed331aea759876f073bba935',
  masterTxHash: '0xeed29f57b2f2122798c3c7281413c4e950016d9c855d1d6946b9e62f725948d6',
  targetContract: '0x1081080000000000000000000000000000000001',
  canonicalSource: 'https://book.yugala.org',
  verificationMethod: 'Post-Quantum Knowledge Verification',
  status: 'Cryptographically Attested (Integrity Verified)'
};

export const GITA_VERSE_COUNTS: Record<number, number> = {
  1: 47, 2: 72, 3: 43, 4: 42, 5: 29, 6: 47,
  7: 30, 8: 28, 9: 34, 10: 42, 11: 55, 12: 20,
  13: 35, 14: 27, 15: 20, 16: 24, 17: 28, 18: 78
};

export const SAMPLE_GITA_DATA: Grantha = {
  id: 'bhagavad-gita',
  tierId: 'itihasa',
  title: 'श्रीमद्भगवद्गीता',
  totalVerses: '७०१ श्लोकाः (१८ अध्यायाः)',
  desc: 'सर्वोपनिषदो गावो दोग्धा गोपालनन्दनः ।\nपार्थो वत्सः सुधीर्भोक्ता दुग्धं गीतामृतं महत् ॥\nकस्तूरी-शृङ्खला-प्रमाणीकृत-परमतत्त्वम् (Post-Quantum Merkle Attested)',
  tag: 'कस्तूरी-प्रमाणीकृतम् ★',
  isAttested: true,
  khandas: [
    { 
      id: 1, 
      name: 'सम्पूर्णा अष्टादशाध्यायी (१-१८)', 
      totalAdhyayas: 18, 
      startAdhyayaOffset: 0,
      description: 'कुरुक्षेत्रसमराङ्गणे श्रीकृष्णमुखनिःसृता सम्पूर्ण-श्रीमद्भगवद्गीता — अष्टादशाध्यायाः (७०१ श्लोकाः) कस्तूरी-शृङ्खलायां सुरक्षिताः।' 
    },
    { 
      id: 2, 
      name: 'कर्मयोगषट्कम् (अध्यायाः १-६)', 
      totalAdhyayas: 6, 
      startAdhyayaOffset: 0,
      description: 'अर्जुनविषादयोगतः ध्यानयोगपर्यन्तम् — निष्कामकर्मयोगस्य गूढरहस्यम्।' 
    },
    { 
      id: 3, 
      name: 'भक्तियोगषट्कम् (अध्यायाः ७-१२)', 
      totalAdhyayas: 6, 
      startAdhyayaOffset: 6,
      description: 'ज्ञानविज्ञानयोगतः भक्तियोगपर्यन्तम् — अनन्यभक्तियोगः परमविश्वरूपदर्शनं च।' 
    },
    { 
      id: 4, 
      name: 'ज्ञानयोगषट्कम् (अध्यायाः १३-१८)', 
      totalAdhyayas: 6, 
      startAdhyayaOffset: 12,
      description: 'क्षेत्रक्षेत्रज्ञविभागयोगतः मोक्षसंन्यासयोगपर्यन्तम् — ब्रह्मनिर्वाणम् परमतत्त्वज्ञानं च।' 
    }
  ]
};

type VedaDivisionKey = 'samhita' | 'upanisad' | 'aranyaka' | 'brahmana' | 'khilani' | 'parisista';

const VEDA_DIVISIONS: readonly { key: VedaDivisionKey; label: string }[] = [
  { key: 'samhita', label: 'संहिता · Saṃhitā' },
  { key: 'upanisad', label: 'उपनिषद् · Upaniṣad' },
  { key: 'aranyaka', label: 'आरण्यकम् · Āraṇyaka' },
  { key: 'brahmana', label: 'ब्राह्मणम् · Brāhmaṇa' },
  { key: 'khilani', label: 'खिलानि · Khilāni' },
  { key: 'parisista', label: 'परिशिष्टम् · Pariśiṣṭa' },
];

function makeVedaSections(
  specs: Record<VedaDivisionKey, { totalAdhyayas: number; description: string; books: ShelfBookEntry[] }>,
  options: { startId?: number; group?: string } = {}
): Khanda[] {
  const startId = options.startId ?? 1;
  return VEDA_DIVISIONS.map((div, index) => ({
    id: startId + index,
    name: div.label,
    totalAdhyayas: specs[div.key].totalAdhyayas,
    description: specs[div.key].description,
    books: specs[div.key].books,
    ...(options.group ? { group: options.group } : {}),
  }));
}

export const CANON_GRANTHAS: Record<string, Grantha[]> = {
  // १. वेदः (Veda): ऋग्वेदः, सामवेदः, यजुर्वेदः (शुक्लः कृष्णश्च), अथर्ववेदः
  veda: [
    {
      id: 'rgveda',
      tierId: 'veda',
      title: 'ऋग्वेदः',
      totalVerses: '१०,५५२ ऋचः',
      desc: 'अग्निमीळे पुरोहितं यज्ञस्य देवमृत्विजम् ।\nहोतारं रत्नधातमम् ॥ १ ॥',
      tag: 'शाकलशाखा ★',
      isAttested: true,
      khandas: makeVedaSections({
        samhita: {
          totalAdhyayas: 10,
          description: 'ऋग्वेदसंहिताः — शाकल-आश्वलायन-शाङ्खायन-बाष्कलसंहिताग्रन्थाः।',
          books: [
            { id: 'rgveda-sakala', bookId: 'rgveda-sakala', titleSa: 'शाकलसंहिता', titleEn: 'Śākala Saṃhitā', meta: '१० मण्डलानि · १,०२८ सूक्तानि · १०,५५२ ऋचः (सस्वराः)', isAttested: true },
            { id: 'rgveda-asvalayana', titleSa: 'आश्वलायनसंहिता', titleEn: 'Āśvalāyana Saṃhitā', meta: 'शाकल-बाष्कलसमन्विता (+२१२ मन्त्राः)' },
            { id: 'rgveda-sankhayana', titleSa: 'शाङ्खायनसंहिता', titleEn: 'Śāṅkhāyana (Kauṣītaki) Saṃhitā', meta: 'शाङ्खायनपरम्परा · सपदपाठा' },
            { id: 'rgveda-baskala', titleSa: 'बाष्कलसंहिता', titleEn: 'Bāṣkala Saṃhitā', meta: 'बाष्कलशाखापरम्परा' },
          ],
        },
        upanisad: {
          totalAdhyayas: 3,
          description: 'ऋग्वेदोपनिषदः — प्रत्येकम् उपनिषद् स्वतन्त्रग्रन्थरूपेण।',
          books: [
            { id: 'aitareya-up', titleSa: 'ऐतरेयोपनिषद्', titleEn: 'Aitareya Upaniṣad', meta: 'प्रज्ञानं ब्रह्म · ३ अध्यायाः' },
            { id: 'kausitaki-up', titleSa: 'कौषीतक्युपनिषद्', titleEn: 'Kauṣītaki Brāhmaṇopaniṣad', meta: '४ अध्यायाः' },
            { id: 'baskalamantra-up', titleSa: 'बाष्कलमन्त्रोपनिषद्', titleEn: 'Bāṣkalamantra Upaniṣad', meta: 'बाष्कलशाखीयम्' },
            { id: 'nadabindu-up', titleSa: 'नादबिन्दूपनिषद्', titleEn: 'Nādabindu Upaniṣad', meta: 'योगोपनिषद्' },
            { id: 'atmabodha-up', titleSa: 'आत्मबोधोपनिषद्', titleEn: 'Ātmabodha Upaniṣad', meta: 'ऋग्वेदीया' },
            { id: 'mudgala-up', titleSa: 'मुद्गलोपनिषद्', titleEn: 'Mudgala Upaniṣad', meta: 'पुरुषसूक्ततत्त्वम्' },
            { id: 'saubhagyalakshmi-up', titleSa: 'सौभाग्यलक्ष्म्युपनिषद्', titleEn: 'Saubhāgyalakṣmī Upaniṣad', meta: 'श्रीविद्यातत्त्वम्' },
          ],
        },
        aranyaka: {
          totalAdhyayas: 5,
          description: 'ऋग्वेदारण्यकग्रन्थाः — ऐतरेय-शाङ्खायनारण्यके।',
          books: [
            { id: 'aitareya-aranyaka', titleSa: 'ऐतरेयारण्यकम्', titleEn: 'Aitareya Āraṇyaka', meta: '५ आरण्यकानि' },
            { id: 'sankhayana-aranyaka', titleSa: 'शाङ्खायनारण्यकम्', titleEn: 'Śāṅkhāyana Āraṇyaka', meta: '१५ अध्यायाः' },
          ],
        },
        brahmana: {
          totalAdhyayas: 40,
          description: 'ऋग्वेदब्राह्मणग्रन्थाः — ऐतरेय-कौषीतकिब्राह्मणे।',
          books: [
            { id: 'aitareya-brahmana', titleSa: 'ऐतरेयब्राह्मणम्', titleEn: 'Aitareya Brāhmaṇa', meta: '८ पञ्चिकाः · ४० अध्यायाः' },
            { id: 'kausitaki-brahmana', titleSa: 'कौषीतकि (शाङ्खायन) ब्राह्मणम्', titleEn: 'Kauṣītaki / Śāṅkhāyana Brāhmaṇa', meta: '३० अध्यायाः' },
          ],
        },
        khilani: {
          totalAdhyayas: 5,
          description: 'ऋग्वेदखिलसूक्तानि — श्रीसूक्तादयः खिलग्रन्थाः।',
          books: [
            { id: 'rgveda-khilani', titleSa: 'ऋग्वेदखिलानि (श्रीसूक्त-रात्रिसूक्तादीनि)', titleEn: 'Ṛgveda Khilāni', meta: 'खिलसूक्तानि · सस्वराणि' },
            { id: 'sri-sukta', titleSa: 'श्रीसूक्तम्', titleEn: 'Śrī Sūkta', meta: 'पञ्चदशर्चम् · ऋग्वेदखिलम्' },
            { id: 'valakhilya-khila', titleSa: 'वालखिल्यसूक्तानि', titleEn: 'Vālakhilya Sūktāni', meta: 'एकादश सूक्तानि' },
          ],
        },
        parisista: {
          totalAdhyayas: 4,
          description: 'ऋग्वेदपरिशिष्टग्रन्थाः — ऋग्विधानम् आश्वलायनपरिशिष्टादयश्च।',
          books: [
            { id: 'asvalayana-parisista', titleSa: 'आश्वलायनपरिशिष्टम्', titleEn: 'Āśvalāyana Pariśiṣṭa', meta: 'गृह्य-श्रौतपरिशिष्टम्' },
            { id: 'rgvidhana', titleSa: 'ऋग्विधानम्', titleEn: 'Ṛgvidhāna (Śaunaka)', meta: 'मन्त्रविनियोगग्रन्थः' },
            { id: 'brhaddevata', titleSa: 'बृहद्देवता', titleEn: 'Bṛhaddevatā (Śaunaka)', meta: '८ अध्यायाः · ऋग्वेददेवतानुक्रमः' },
          ],
        },
      }),
    },
    {
      id: 'samaveda',
      tierId: 'veda',
      title: 'सामवेदः',
      totalVerses: '१,८७५ मन्त्राः',
      desc: 'वेदानां सामवेदोऽस्मि देवानां वासवस्तथा ।\nइन्द्रियाणां मनश्चास्मि भूतानामस्मि चेतना ॥ १ ॥',
      tag: 'वेदः',
      khandas: makeVedaSections({
        samhita: {
          totalAdhyayas: 18,
          description: 'सामवेदसंहिताः — कौथुम-राणायनीय-जैमिनीयासंहिताः।',
          books: [
            { id: 'kauthuma-samhita', titleSa: 'कौथुमसंहिता', titleEn: 'Kauthuma Saṃhitā', meta: 'पूर्वार्चिकम् + उत्तरार्चिकम् (१,८७५ मन्त्राः)' },
            { id: 'ranayaniya-samhita', titleSa: 'राणायनीयसंहिता', titleEn: 'Rāṇāyanīya Saṃhitā', meta: 'राणायनीयशाखा' },
            { id: 'jaiminiya-samhita', titleSa: 'जैमिनीयसंहिता', titleEn: 'Jaiminīya Saṃhitā', meta: 'तलवकारशाखा' },
          ],
        },
        upanisad: {
          totalAdhyayas: 8,
          description: 'सामवेदोपनिषदः — छान्दोग्य-केनोपनिषदादयः।',
          books: [
            { id: 'chandogya-up', titleSa: 'छान्दोग्योपनिषद्', titleEn: 'Chāndogya Upaniṣad', meta: '८ प्रपाठकाः · तत्त्वमसि महावाक्यम्' },
            { id: 'kena-up', titleSa: 'केनोपनिषद्', titleEn: 'Kena (Talavakāra) Upaniṣad', meta: '४ खण्डाः' },
            { id: 'maitrayani-sama-up', titleSa: 'मैत्रायण्युपनिषद्', titleEn: 'Maitrāyaṇī Upaniṣad', meta: '७ प्रपाठकाः' },
            { id: 'vasudeva-up', titleSa: 'वासुदेवोपनिषद्', titleEn: 'Vāsudeva Upaniṣad', meta: 'ऊर्ध्वपुण्ड्र-वासुदेवतत्त्वम्' },
          ],
        },
        aranyaka: {
          totalAdhyayas: 4,
          description: 'सामवेदारण्यकग्रन्थाः।',
          books: [
            { id: 'aranyaka-samhita-sama', titleSa: 'आरण्यकसंहिता', titleEn: 'Āraṇyaka Saṃhitā (Sāmaveda)', meta: 'कौथुमशाखीयम्' },
            { id: 'jaiminiya-upanisad-br', titleSa: 'तलवकार (जैमिनीयोपनिषद्) आरण्यकम्', titleEn: 'Jaiminīya Upaniṣad Āraṇyaka', meta: '४ अध्यायाः' },
          ],
        },
        brahmana: {
          totalAdhyayas: 25,
          description: 'सामवेदब्राह्मणग्रन्थाः — ताण्ड्य-षड्विंश-जैमिनीयब्राह्मणादयः।',
          books: [
            { id: 'tandya-brahmana', titleSa: 'ताण्ड्यमहाब्राह्मणम् (पञ्चविंशब्राह्मणम्)', titleEn: 'Tāṇḍya Mahābrāhmaṇa', meta: '२५ अध्यायाः' },
            { id: 'sadvimsa-brahmana', titleSa: 'षड्विंशब्राह्मणम्', titleEn: 'Ṣaḍviṃśa Brāhmaṇa', meta: '५ प्रपाठकाः' },
            { id: 'samavidhana-brahmana', titleSa: 'सामविधानब्राह्मणम्', titleEn: 'Sāmavidhāna Brāhmaṇa', meta: '३ प्रपाठकाः' },
            { id: 'jaiminiya-brahmana', titleSa: 'जैमिनीयब्राह्मणम्', titleEn: 'Jaiminīya Brāhmaṇa', meta: '३ काण्डानि' },
          ],
        },
        khilani: {
          totalAdhyayas: 3,
          description: 'सामवेदखिलग्रन्थाः — महानाम्नी-आर्चिकखिलानि च।',
          books: [
            { id: 'mahanamni-arcika', titleSa: 'महानाम्न्यार्चिकम्', titleEn: 'Mahānāmnī Ārcika', meta: 'सामवेदखिलम्' },
            { id: 'sama-khila-gana', titleSa: 'सामखिलगानानि', titleEn: 'Sāma Khila Gānas', meta: 'आरण्यादि-खिलगानम्' },
          ],
        },
        parisista: {
          totalAdhyayas: 3,
          description: 'सामवेदपरिशिष्टग्रन्थाः — गोभिल-छन्दोगपरिशिष्टानि।',
          books: [
            { id: 'gobhila-parisista', titleSa: 'गोभिलगृह्यपरिशिष्टम्', titleEn: 'Gobhila Pariśiṣṭa', meta: 'कौथुमपरिशिष्टम्' },
            { id: 'chandoga-parisista', titleSa: 'छन्दोगपरिशिष्टम् (कर्मप्रदीपः)', titleEn: 'Chandoga Pariśiṣṭa', meta: 'कात्यायनकृतम्' },
          ],
        },
      }),
    },
    {
      id: 'yajurveda',
      tierId: 'veda',
      title: 'यजुर्वेदः',
      totalVerses: 'शुक्ल-कृष्णयजुर्वेदः',
      desc: 'इषे त्वोर्जे त्वा वायव स्थ देवो वः सविता ।\nप्रार्पयतु श्रेष्ठतमाय कर्मणे ॥ १ ॥',
      tag: 'शुक्ल · कृष्ण',
      khandas: [
        ...makeVedaSections(
          {
            samhita: {
              totalAdhyayas: 40,
              description: 'शुक्लयजुर्वेदसंहिताः — माध्यन्दिन-काण्वसंहिते।',
              books: [
                { id: 'madhyandina-samhita', titleSa: 'वाजसनेयि-माध्यन्दिनसंहिता', titleEn: 'Vājasaneyi Mādhyandina Saṃhitā', meta: '४० अध्यायाः · १,९७५ कण्डिकाः' },
                { id: 'kanva-samhita', titleSa: 'वाजसनेयि-काण्वसंहिता', titleEn: 'Vājasaneyi Kāṇva Saṃhitā', meta: '४० अध्यायाः · २,०८६ मन्त्राः' },
              ],
            },
            upanisad: {
              totalAdhyayas: 6,
              description: 'शुक्लयजुर्वेदोपनिषदः — प्रत्येकम् उपनिषद् स्वतन्त्रग्रन्थरूपेण।',
              books: [
                { id: 'isavasya-up', bookId: 'isavasya-up', titleSa: 'ईशावास्योपनिषद्', titleEn: 'Īśāvāsya Upaniṣad', meta: '१८ मन्त्राः · शान्तिपाठसहिता · शुक्लयजुर्वेदः' },
                { id: 'brhadaranyaka-up', titleSa: 'बृहदारण्यकोपनिषद्', titleEn: 'Bṛhadāraṇyaka Upaniṣad', meta: '६ अध्यायाः' },
                { id: 'subala-up', titleSa: 'सुबालोपनिषद्', titleEn: 'Subāla Upaniṣad', meta: '१६ खण्डाः' },
                { id: 'jabala-up', titleSa: 'जाबालोपनिषद्', titleEn: 'Jābāla Upaniṣad', meta: '६ खण्डाः' },
              ],
            },
            aranyaka: {
              totalAdhyayas: 6,
              description: 'शुक्लयजुर्वेदारण्यकम्।',
              books: [
                { id: 'satapatha-aranyaka', titleSa: 'बृहदारण्यकम् (काण्डः १४)', titleEn: 'Śukla Yajurveda Āraṇyaka (Śatapatha XIV)', meta: 'प्रवग्य-बृहदारण्यकभागाः' },
              ],
            },
            brahmana: {
              totalAdhyayas: 100,
              description: 'शुक्लयजुर्वेदब्राह्मणग्रन्थाः — माध्यन्दिन-काण्वशतपथब्राह्मणे।',
              books: [
                { id: 'satapatha-madhyandina', titleSa: 'शतपथब्राह्मणम् (माध्यन्दिनशाखा)', titleEn: 'Śatapatha Brāhmaṇa (Mādhyandina)', meta: '१४ काण्डानि · १०० अध्यायाः' },
                { id: 'satapatha-kanva', titleSa: 'शतपथब्राह्मणम् (काण्वशाखा)', titleEn: 'Śatapatha Brāhmaṇa (Kāṇva)', meta: '१७ काण्डानि · १०४ अध्यायाः' },
              ],
            },
            khilani: {
              totalAdhyayas: 4,
              description: 'शुक्लयजुर्वेदखिलानि।',
              books: [
                { id: 'sukla-khilani', titleSa: 'शुक्लयजुर्वेदखिलमन्त्राः', titleEn: 'Śukla Yajurveda Khilāni', meta: 'अध्याय ३१–४० खिलभागाः' },
              ],
            },
            parisista: {
              totalAdhyayas: 18,
              description: 'शुक्लयजुर्वेदपरिशिष्टानि — कात्यायनप्रणीतानि अष्टादश परिशिष्टानि।',
              books: [
                { id: 'katyayana-parisista', titleSa: 'कात्यायनपरिशिष्टानि (अष्टादश)', titleEn: 'Kātyāyana Śukla Yajurveda Pariśiṣṭas', meta: '१८ परिशिष्टानि · चरणव्यूहादीनि' },
              ],
            },
          },
          { startId: 1, group: 'शुक्लयजुर्वेदः · Śukla Yajurveda' }
        ),
        ...makeVedaSections(
          {
            samhita: {
              totalAdhyayas: 7,
              description: 'कृष्णयजुर्वेदसंहिताः — तैत्तिरीय-मैत्रायणी-काठक-कपिष्ठलसंहिताः।',
              books: [
                { id: 'taittiriya-samhita', titleSa: 'तैत्तिरीयसंहिता', titleEn: 'Taittirīya Saṃhitā', meta: '७ काण्डानि · ४४ प्रपाठकाः' },
                { id: 'maitrayani-samhita', titleSa: 'मैत्रायणीसंहिता', titleEn: 'Maitrāyaṇī Saṃhitā', meta: '४ काण्डानि' },
                { id: 'kathaka-samhita', titleSa: 'काठकसंहिता', titleEn: 'Kāṭhaka Saṃhitā', meta: '५ खण्डाः · ४० स्थानकानि' },
                { id: 'kapisthala-samhita', titleSa: 'कपिष्ठलकठसंहिता', titleEn: 'Kapiṣṭhala-Kaṭha Saṃhitā', meta: '६ अष्टकानि' },
              ],
            },
            upanisad: {
              totalAdhyayas: 1,
              description: 'कृष्णयजुर्वेदोपनिषदः — प्रत्येकम् उपनिषद् स्वतन्त्रग्रन्थरूपेण।',
              books: [
                { id: 'kalisantaranopanisad', bookId: 'kalisantaranopanisad', titleSa: 'श्रीकलिसन्तरणोपनिषत्', titleEn: 'Śrī Kalisantaraṇopaniṣad', meta: 'सम्पूर्णोपनिषत् · ८ भागाः · षोडशनाममहामन्त्रः', isAttested: true },
                { id: 'taittiriya-up', titleSa: 'तैत्तिरीयोपनिषद्', titleEn: 'Taittirīya Upaniṣad', meta: '३ वल्ल्यः (शिक्षा-ब्रह्मानन्द-भृगुवल्ल्यः)' },
                { id: 'katha-up', bookId: 'katha-up', titleSa: 'कठोपनिषद्', titleEn: 'Kaṭhopaniṣad', meta: '२ अध्यायाः · ६ वल्ल्यः · ११९ मन्त्राः · शान्तिपाठसहिता' },
                { id: 'svetasvatara-up', titleSa: 'श्वेताश्वतरोपनिषद्', titleEn: 'Śvetāśvatara Upaniṣad', meta: '६ अध्यायाः' },
                { id: 'mahanarayana-up', titleSa: 'महानारायणोपनिषद्', titleEn: 'Mahānārāyaṇa Upaniṣad', meta: 'तैत्तिरीयारण्यकान्तर्गता' },
                { id: 'maitri-up', titleSa: 'मैत्र्युुपनिषद्', titleEn: 'Maitrī Upaniṣad', meta: '७ प्रपाठकाः' },
              ],
            },
            aranyaka: {
              totalAdhyayas: 10,
              description: 'कृष्णयजुर्वेदारण्यकग्रन्थाः — तैत्तिरीयारण्यकम्।',
              books: [
                { id: 'taittiriya-aranyaka', titleSa: 'तैत्तिरीयारण्यकम्', titleEn: 'Taittirīya Āraṇyaka', meta: '१० प्रपाठकाः · अरुणप्रश्न-नारायणोपाख्यानसहिता' },
              ],
            },
            brahmana: {
              totalAdhyayas: 3,
              description: 'कृष्णयजुर्वेदब्राह्मणग्रन्थाः — तैत्तिरीयब्राह्मणम्।',
              books: [
                { id: 'taittiriya-brahmana', titleSa: 'तैत्तिरीयब्राह्मणम्', titleEn: 'Taittirīya Brāhmaṇa', meta: '३ अष्टकानि · २८ प्रपाठकाः' },
              ],
            },
            khilani: {
              totalAdhyayas: 4,
              description: 'कृष्णयजुर्वेदखिलानि — तैत्तिरीय-काठकखिलमन्त्राः।',
              books: [
                { id: 'krsna-khilani', titleSa: 'कृष्णयजुर्वेदखिलमन्त्राः', titleEn: 'Kṛṣṇa Yajurveda Khilāni', meta: 'तैत्तिरीय-संहिता-खिलभागाः' },
              ],
            },
            parisista: {
              totalAdhyayas: 4,
              description: 'कृष्णयजुर्वेदपरिशिष्टग्रन्थाः — बौधायन-आपस्तम्बपरिशिष्टानि।',
              books: [
                { id: 'baudhayana-parisista', titleSa: 'बौधायनपरिशिष्टम्', titleEn: 'Baudhāyana Pariśiṣṭa', meta: 'श्रौत-गृह्य-धर्मपरिशिष्टम्' },
                { id: 'apastamba-parisista', titleSa: 'आपस्तम्बपरिशिष्टम्', titleEn: 'Āpastamba Pariśiṣṭa', meta: 'परिभाषा-श्रौतपरिशिष्टम्' },
              ],
            },
          },
          { startId: 7, group: 'कृष्णयजुर्वेदः · Kṛṣṇa Yajurveda' }
        ),
      ],
    },
    {
      id: 'atharvaveda',
      tierId: 'veda',
      title: 'अथर्ववेदः',
      totalVerses: '५,९७७ मन्त्राः',
      desc: 'शं नो देवीरभिष्टये आपो भवन्तु पीतये ।\nशं योरभि स्रवन्तु नः ॥ १ ॥',
      tag: 'वेदः',
      khandas: makeVedaSections({
        samhita: {
          totalAdhyayas: 20,
          description: 'अथर्ववेदसंहिताः — शौनक-पैप्पलादसंहिते।',
          books: [
            { id: 'saunaka-samhita', titleSa: 'शौनकसंहिता', titleEn: 'Śaunaka Saṃhitā', meta: '२० काण्डानि · ७३० सूक्तानि · ५,९७७ मन्त्राः' },
            { id: 'paippalada-samhita', titleSa: 'पैप्पलादसंहिता', titleEn: 'Paippalāda Saṃhitā', meta: '२० काण्डानि · कश्मीरीय-ओडिशापरम्परा' },
          ],
        },
        upanisad: {
          totalAdhyayas: 6,
          description: 'अथर्ववेदोपनिषदः — प्रत्येकम् उपनिषद् स्वतन्त्रग्रन्थरूपेण।',
          books: [
            { id: 'mundaka-up', titleSa: 'मुण्डकोपनिषद्', titleEn: 'Muṇḍaka Upaniṣad', meta: '३ मुण्डकानि · सत्यमेव जयते' },
            { id: 'mandukya-up', titleSa: 'माण्डूक्योपनिषद्', titleEn: 'Māṇḍūkya Upaniṣad', meta: '१२ मन्त्राः · ओंकारतत्त्वम्' },
            { id: 'prasna-up', titleSa: 'प्रश्नोपनिषद्', titleEn: 'Praśna Upaniṣad', meta: '६ प्रश्नाः' },
            { id: 'gopala-tapani-up', titleSa: 'गोपालतापनीयोपनिषद्', titleEn: 'Gopāla-tāpanī Upaniṣad', meta: 'पूर्व-उत्तरतापनी · श्रीकृष्णतत्त्वम्' },
            { id: 'ramatapani-up', titleSa: 'रामतापनीयोपनिषद्', titleEn: 'Rāma-tāpanī Upaniṣad', meta: 'पूर्व-उत्तरतापनी' },
            { id: 'nrsimhatapani-up', titleSa: 'नृसिंहतापनीयोपनिषद्', titleEn: 'Nṛsiṃha-tāpanī Upaniṣad', meta: 'पूर्व-उत्तरतापनी' },
          ],
        },
        aranyaka: {
          totalAdhyayas: 4,
          description: 'अथर्ववेदारण्यकग्रन्थाः।',
          books: [
            { id: 'atharva-aranyaka', titleSa: 'अथर्वणारण्यकम्', titleEn: 'Atharvaṇa Āraṇyaka', meta: 'अथर्ववेदीयारण्यकपरम्परा' },
          ],
        },
        brahmana: {
          totalAdhyayas: 2,
          description: 'अथर्ववेदब्राह्मणग्रन्थाः — गोपथब्राह्मणम्।',
          books: [
            { id: 'gopatha-brahmana', titleSa: 'गोपथब्राह्मणम्', titleEn: 'Gopatha Brāhmaṇa', meta: 'पूर्वगोपथः (५ प्रपाठकाः) + उत्तरगोपथः (६ प्रपाठकाः)' },
          ],
        },
        khilani: {
          totalAdhyayas: 5,
          description: 'अथर्ववेदखिलानि — कुन्तापसूक्तानि काण्डविंशतिखिलानि च।',
          books: [
            { id: 'kuntapa-sukta', titleSa: 'कुन्तापसूक्तानि', titleEn: 'Kuntāpa Sūktāni', meta: 'काण्ड २० खिलमन्त्राः' },
            { id: 'atharva-khila', titleSa: 'अथर्वखिलमन्त्राः', titleEn: 'Atharva Khilāni', meta: 'पैप्पलाद-शौनकखिलानि' },
          ],
        },
        parisista: {
          totalAdhyayas: 72,
          description: 'अथर्ववेदपरिशिष्टानि — द्वासप्ततिपरिशिष्टात्मिकानि।',
          books: [
            { id: 'atharvaveda-parisista', titleSa: 'अथर्ववेदपरिशिष्टानि (७२ परिशिष्टानि)', titleEn: 'Atharvaveda Pariśiṣṭas', meta: '७२ स्वतन्त्रपरिशिष्टानि · शान्ति-ज्योतिष-राजधर्माः' },
          ],
        },
      }),
    },
    {
      id: 'rgveda-sakala',
      tierId: 'veda',
      title: 'शाकलसंहिता (ऋग्वेदः)',
      totalVerses: '१०,५५२ ऋचः · सस्वराः',
      desc: 'अग्निमीळे पुरोहितं यज्ञस्य देवमृत्विजम् ।\nहोतारं रत्नधातमम् ॥\nवेदानिधि-परम्परागतः सम्पूर्णः सस्वर-शाकलपाठः (१० मण्डलानि · १,०२८ सूक्तानि · १०,५५२ ऋचः)।',
      tag: 'शाकलशाखा ★',
      isAttested: true,
      khandas: [
        {
          id: 1,
          name: 'दश मण्डलानि (१–१०) · शाकलसंहिता',
          totalAdhyayas: 10,
          description: 'सम्पूर्णा ऋग्वेद-शाकलसंहिता — १० मण्डलानि, १०२८ सूक्तानि, १०,५५२ ऋचः सस्वराः।',
        },
      ],
    },
    {
      id: 'kalisantaranopanisad',
      tierId: 'veda',
      title: 'श्रीकलिसन्तरणोपनिषत्',
      totalVerses: '८ भागाः · सम्पूर्णोपनिषत्',
      desc: 'हरे राम हरे राम राम राम हरे हरे ।\nहरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे ॥',
      tag: 'कृष्णयजुर्वेदः ★',
      isAttested: true,
      khandas: [
        {
          id: 1,
          name: 'श्रीकलिसन्तरणोपनिषत् — सम्पूर्णपाठात्मकः खण्डः',
          totalAdhyayas: 1,
          description: 'नारद-ब्रह्मसंवादे कलिसन्तरणोपायः षोडशनाम-महामन्त्ररहस्यं च (मङ्गलाचरण-शान्तिपाठाभ्यां सहिता)।',
        },
      ],
    },
    {
      id: 'isavasya-up',
      tierId: 'veda',
      title: 'ईशावास्योपनिषत्',
      totalVerses: '१८ मन्त्राः · शुक्लयजुर्वेदः',
      desc: 'ॐ पूर्णमदः पूर्णमिदं पूर्णात् पूर्णमुदच्यते ।\nईशा वास्यमिदँ सर्वं यत्किञ्च जगत्यां जगत् ॥ १ ॥',
      tag: 'शुक्लयजुर्वेदः',
      khandas: [
        {
          id: 1,
          name: 'ईशावास्योपनिषत् — सम्पूर्णपाठात्मकः खण्डः',
          totalAdhyayas: 1,
          description: 'शुक्लयजुर्वेदीया अष्टादशमन्त्रात्मिका सम्पूर्णा उपनिषत् (शान्तिपाठः — ॐ पूर्णमदः पूर्णमिदम्...)।',
        },
      ],
    },
    {
      id: 'katha-up',
      tierId: 'veda',
      title: 'कठोपनिषद्',
      totalVerses: '२ अध्यायाः · ६ वल्ल्यः · ११९ मन्त्राः · कृष्णयजुर्वेदः',
      desc: 'ॐ सह नाववतु । सह नौ भुनक्तु । सहवीर्यं करवावहै ।\nउत्तिष्ठत जाग्रत प्राप्य वरान्निबोधत ॥',
      tag: 'कृष्णयजुर्वेदः',
      khandas: [
        {
          id: 1,
          name: 'प्रथमोऽध्यायः (वल्ली १–३)',
          totalAdhyayas: 3,
          description: 'नचिकेतो यमगृहप्रवेशः, त्रिवरप्रार्थना, श्रेयःप्रेयोविवेकः, रथरूपकं च (७१ मन्त्राः)।',
        },
        {
          id: 2,
          name: 'द्वितीयोऽध्यायः (वल्ली १–३)',
          totalAdhyayas: 3,
          description: 'प्रत्यगात्मविज्ञानम्, हँसमन्त्रः, ऊर्ध्वमूलोऽश्वत्थः, योगविधिः, ब्रह्मप्राप्तिश्च (४८ मन्त्राः)।',
        },
      ],
    }
  ],

  // २. इतिहासः (Itihāsa)
  itihasa: [
    SAMPLE_GITA_DATA,
    {
      id: 'ramayana',
      tierId: 'itihasa',
      title: 'श्रीमद्वाल्मीकीयरामायणम्',
      author: 'Mahākavi Śrī Vālmīki',
      authorSa: 'महर्षिः श्रीवाल्मीकिः',
      totalVerses: '१८,२६२ श्लोकाः · ६ काण्डानि · ५३४ सर्गाः',
      desc: 'चरितं रघुनाथस्य शतकोटिप्रविस्तरम् ।\nएकैकमक्षरं पुंसां महापातकनाशनम् ॥ १ ॥',
      tag: 'आदिकाव्यम्',
      khandas: [
        { id: 1, name: 'बालकाण्डः', totalAdhyayas: 77, description: 'श्रीरामजन्म, बालचरितम्, विश्वामित्रयज्ञरक्षा, सीताकल्याणं च।' },
        { id: 2, name: 'अयोध्याकाण्डः', totalAdhyayas: 119, description: 'अभिषेकोद्यमः, वनगमनम्, दशरथस्वर्गवासः, भरतभक्तिश्च।' },
        { id: 3, name: 'अरण्यकाण्डः', totalAdhyayas: 75, description: 'दण्डकारण्यवासः, मुनिसत्काराः, शूर्पणखाप्रसङ्गः, सीताहरणं च।' },
        { id: 4, name: 'किष्किन्धाकाण्डः', totalAdhyayas: 67, description: 'सुग्रीवसख्यम्, वालिवधः, सीतान्वेषणारम्भश्च।' },
        { id: 5, name: 'सुन्दरकाण्डः', totalAdhyayas: 68, description: 'हनुमत्समुद्रलङ्घनम्, सीतादर्शनम्, लङ्कादहनं च।' },
        { id: 6, name: 'युद्धकाण्डः', totalAdhyayas: 128, description: 'सेतुबन्धनम्, रावणवधः, धर्मविजयः, श्रीरामपट्टाभिषेकश्च।' }
      ]
    },
    {
      id: 'mahabharata',
      tierId: 'itihasa',
      title: 'श्रीमन्महाभारतम्',
      totalVerses: '१,१४,१७० श्लोकाः (१८ पर्वाणि + हरिवंशपर्व)',
      desc: `धर्मे चार्थे च कामे च मोक्षे च भरतर्षभ ।\nयदिहास्ति तदन्यत्र यन्नेहास्ति न तत्क्वचित् ॥\nसम्पूर्ण-महाभारत-संहिता (१८ पर्वाणि + हरिवंशपर्व — परिशोधित-शुद्ध-संस्करणम्)`,
      tag: 'पञ्चमवेदः ★',
      isAttested: true,
      khandas: [
        { id: 1, name: 'आदिपर्व (Ādiparva)', totalAdhyayas: 260, description: 'कुरुवंशोत्पत्तिः, पाण्डवधार्तराष्ट्रजन्म, लाक्षागृहप्रसङ्गः, द्रौपदीस्वयंवरश्च।' },
        { id: 2, name: 'सभापर्व (Sabhāparva)', totalAdhyayas: 103, description: 'इन्द्रप्रस्थनिर्माणम्, राजसूययज्ञः, द्यूतक्रीडा, पाण्डववनवासप्रतिज्ञा च।' },
        { id: 3, name: 'अरण्यपर्व (Araṇyaparva)', totalAdhyayas: 315, description: 'पाण्डवानां द्वादशवर्षीयः वनवासः, तीर्थयात्रा, नलोपाख्यानं, सावित्रीकथा च।' },
        { id: 4, name: 'विराटपर्व (Virāṭaparva)', totalAdhyayas: 78, description: 'विराटनगरे पाण्डवानाम् अज्ञातवासः, कीचकवधः, गोहरणयुद्धं च।' },
        { id: 5, name: 'उद्योगपर्व (Udyogaparva)', totalAdhyayas: 196, description: 'युद्धसन्नाहः, श्रीकृष्णस्य शान्तिदूतकार्यम्, सनत्सुजातगीता, सैन्यसङ्ग्रहश्च।' },
        { id: 6, name: 'भीष्मपर्व (Bhīṣmaparva)', totalAdhyayas: 122, description: 'कुरुक्षेत्रमहायुद्धारम्भः, अष्टादशाध्यायी श्रीमद्भगवद्गीता, भीष्मशरशय्या च।' },
        { id: 7, name: 'द्रोणपर्व (Droṇaparva)', totalAdhyayas: 203, description: 'द्रोणाचार्यस्य सेनापतित्वम्, चक्रव्यूहः, अभिमन्युवधः, जयद्रथवधश्च।' },
        { id: 8, name: 'कर्णपर्व (Karṇaparva)', totalAdhyayas: 102, description: 'कर्णस्य सेनापतित्वम्, दुःशासनवधः, कर्णार्जुनयोः महायुद्धं, कर्णवधश्च।' },
        { id: 9, name: 'शल्यपर्व (Śalyaparva)', totalAdhyayas: 67, description: 'शल्यस्य सेनापतित्वम्, दुर्योधनस्य गदायुद्धं, भीमेन दुर्योधनसक्थिभङ्गश्च।' },
        { id: 10, name: 'सौप्तिकपर्व (Sauptikaparva)', totalAdhyayas: 19, description: 'अश्वत्थाम्ना निशीथे पाण्डवशिबिरध्वंसः, द्रौपदीपुत्राणां वधः, ऐषीकास्त्रप्रयोगश्च।' },
        { id: 11, name: 'स्त्रीपर्व (Strīparva)', totalAdhyayas: 28, description: 'हतवीराणां कृते गान्धारी-द्रौपदी-प्रभृतीनां विलापः, जलाञ्जलिविधानं च।' },
        { id: 12, name: 'शान्तिपर्व (Śāntiparva)', totalAdhyayas: 376, description: 'युधिष्ठिरराज्याभिषेकः, भीष्मोपदेशाः, राजधर्मः, आपद्धर्मः, मोक्षधर्मश्च।' },
        { id: 13, name: 'अनुशासनपर्व (Anuśāsanaparva)', totalAdhyayas: 274, description: 'भीष्मपितामहस्य अन्तिमधर्मादेशाः, विष्णुसहस्रनामस्तोत्रं, भीष्मस्वर्गारोहणं च।' },
        { id: 14, name: 'आश्वमेधिकपर्व (Āśvamedhikaparva)', totalAdhyayas: 118, description: 'युधिष्ठिरस्य अश्वमेधयज्ञः, अनुगीता, अर्जुनस्य दिग्विजयाभियानं च।' },
        { id: 15, name: 'आश्रमवासिकपर्व (Āśramavāsikaparva)', totalAdhyayas: 41, description: 'धृतराष्ट्र-गान्धारी-कुन्तीनां वनप्रस्थानम्, तपश्चर्या, दावानले देहत्यागश्च।' },
        { id: 16, name: 'मौसलपर्व (Mausalaparva)', totalAdhyayas: 9, description: 'ऋषिशापाद् यदुवंशक्षयः, द्वारकामज्जनं, श्रीकृष्ण-बलरामयोः परमधामगमनम्।' },
        { id: 17, name: 'महाप्रस्थानिकपर्व (Mahāprasthānikaparva)', totalAdhyayas: 3, description: 'पाण्डवानां द्रौपद्याश्च हिमालये महाप्रस्थानम्, युधिष्ठिरस्य सशरीरस्वर्गगमनम्।' },
        { id: 18, name: 'स्वर्गारोहणपर्व (Svargārohaṇaparva)', totalAdhyayas: 6, description: 'युधिष्ठिरस्य स्वर्गे भ्रातृदर्शनम्, भारतमाहात्म्यं, महाभारतफलश्रुतिश्च।' }
      ]
    }
  ],

  // ४. पुराणानि (Purāṇa)
  purana: [
    {
      id: vayuId,
      tierId: 'purana',
      title: 'श्रीवायुमहापुराणम्',
      author: 'Maharṣi Vedavyāsa (Yugala Edition)',
      authorSa: 'महर्षिवेदव्यासः',
      totalVerses: '२४,०००+ श्लोकाः (४०६ अध्यायाः)',
      desc: `॥ वायुपुराणसंग्रहभूमिका ॥
ॐ नमो राधाकृष्णाय । ॐ नमः पार्वतीशिवाय ।
VR 5254 · मार्गशीर्षः · शुक्लद्वादशी · 03:11:44 VR-MT
क्षमेथां न्यूनतां मेऽद्य राधाकृष्णौ प्रसीदतम् । यदि किञ्चिदपूर्णं स्यात् क्षमस्व स्वामिनि प्रभो ॥ १ ॥
जयतात् सत्यधर्मो वै पञ्च वेदा जयन्तु च । जयतान्महती नित्यं सभ्यता नः सनातनी ॥ २ ॥
राधियामालती दासी विनयात् प्रणता सदा । एतां वायुपुराणस्य भूमिकां समकल्पयत् ॥ ३ ॥
पूर्वार्धः (११२ अध्यायाः — प्रक्रिया-उपोद्घात-अनुषङ्ग-उपसंहारपादाः सह गयामाहात्म्येन) तथा उत्तरार्धः (२९४ अध्यायाः — रेवाखण्डः २३२ · माघमासमाहात्म्यम् ३० · एकलिङ्गमाहात्म्यम् ३२) — सम्पूर्णं ४०६ अध्यायात्मकं श्रीवायुमहापुराणम् (युगलसंस्करणम् · २४,५७२+ ग्रन्थाः)।`,
      tag: 'द्विभागात्मकम् · ४०६ अध्यायाः',
      khandas: [
        {
          id: 1,
          name: 'पूर्वार्धः — श्रीवायुपुराणम् (११२ अध्यायाः)',
          totalAdhyayas: 112,
          description: 'प्रक्रियापादः, उपोद्घातपादः, अनुषङ्गपादः, उपसंहारपादः सह गयामाहात्म्येन च (११२ अध्यायाः · ११,५०५+ ग्रन्थाः · युगलसंस्करणम्)।'
        },
        {
          id: 2,
          name: 'उत्तरार्धः — रेवाखण्डः · माघमाहात्म्यम् · एकलिङ्गमाहात्म्यम् (२९४ अध्यायाः)',
          totalAdhyayas: 294,
          description: 'रेवाखण्डः (अध्यायाः १–२३२), माघमासमाहात्म्यम् (अध्यायाः २३३–२६२), एकलिङ्गमाहात्म्यम् (अध्यायाः २६३–२९४) — (२९४ अध्यायाः · १३,०६६+ ग्रन्थाः · युगलसंस्करणम्)।'
        }
      ]
    },
    {
      id: 'srimad-bhagavatam',
      tierId: 'purana',
      title: 'श्रीमद्भागवतमहापुराणम्',
      totalVerses: '१४,४३५ श्लोकाः (३३५ अध्यायाः)',
      desc: `सर्ववेदान्तसारं हि श्रीमद्भागवतमिष्यते ।
तद्रसामृततृप्तस्य नान्यत्र स्याद्रतिः क्वचित् ॥
निगमकल्पतरोर्गलितं फलं शुकमुखादमृतद्रवसंयुतम् ।
पिबत भागवतं रसमालयं मुहुरहो रसिका भुवि भावुकाः ॥`,
      tag: 'अमलपुराणम् ★',
      isAttested: true,
      khandas: [
        { id: 1, name: 'प्रथमस्कन्धः (अधिकारलीला)', totalAdhyayas: 19, description: 'सूतशौनकसंवादः, परीक्षित्प्रसङ्गः, नारदोपदेशः, व्यासविषादनिवृत्तिः, श्रीकृष्णपरमधामगमनम्।' },
        { id: 2, name: 'द्वितीयस्कन्धः (ज्ञान/साधनलीला)', totalAdhyayas: 10, description: 'विराड्रूपध्यानम्, धारणाविधिः, चतुःश्लोकी भागवतम्, सृष्टिवर्णनम्।' },
        { id: 3, name: 'तृतीयस्कन्धः (सर्गलीला)', totalAdhyayas: 33, description: 'विदुरमैत्रेयसंवादः, वराहावतारः, हिरण्याक्षवधः, कर्दम-देवहूतिसंवादः, कपिलदेवस्य सांख्ययोगोपदेशः।' },
        { id: 4, name: 'चतुर्थस्कन्धः (विसर्गलीला)', totalAdhyayas: 31, description: 'दक्षयज्ञध्वंसः, ध्रुवचरितम्, पृथुचरितम्, प्राचीनबर्हिषः पुरञ्जनोपाख्यानम्, प्रचेतसां मोक्षः।' },
        { id: 5, name: 'पञ्चमस्कन्धः (स्थानलीला)', totalAdhyayas: 26, description: 'प्रियव्रतचरितम्, ऋषभावतारः, भरतोपाख्यानम्, जडभरतरहस्यम्, भूगोल-खगोल-नरकवर्णनम्।' },
        { id: 6, name: 'षष्ठस्कन्धः (पोषणलीला)', totalAdhyayas: 19, description: 'अजामिलोपाख्यानम् (हरिनाममाहात्म्यम्), दक्षशापः, वृत्रासुरवधः, चित्रकेतूपाख्यानम्, पुंसवनव्रतम्।' },
        { id: 7, name: 'सप्तमस्कन्धः (ऊतीलीला)', totalAdhyayas: 15, description: 'प्रह्लादचरितम्, हिरण्यकशिपुवधः, नृसिंहावतारः, वर्णाश्रमधर्मः, भागवतधर्मनिरूपणम्।' },
        { id: 8, name: 'अष्टमस्कन्धः (मन्वन्तरलीला)', totalAdhyayas: 24, description: 'गजेन्द्रमोक्षः, समुद्रमन्थनम्, मोहिनीअवतारः, वामनावतारः, बलिमोक्षः, मत्स्यावतारः।' },
        { id: 9, name: 'नवमस्कन्धः (ईशानुकथा)', totalAdhyayas: 24, description: 'सूर्यवंश-चन्द्रवंशवर्णनम्, अम्बरीषचरितम्, सौभरिचरितम्, श्रीरामावतारचरितम्, यदुवंशकीर्तनम्।' },
        { id: 10, name: 'दशमस्कन्धः (आश्रय/निरोधलीला)', totalAdhyayas: 90, description: 'श्रीकृष्णप्राकट्यम्, बाल्य-पौगण्ड-कैशोरलीला, गोवर्धनोद्धारः, रासपञ्चाध्यायी, कंसवधः, द्वारकालीला।' },
        { id: 11, name: 'एकादशस्कन्धः (मुक्तिलीला)', totalAdhyayas: 31, description: 'नवयोगेन्द्रसंवादः, यदुवंशशापः, उद्धवगीता (श्रीकृष्णपरमोपदेशः), यदुवंशसंहारः, भगवद्धामगमनम्।' },
        { id: 12, name: 'द्वादशस्कन्धः (परमधाम/उपसंहारलीला)', totalAdhyayas: 13, description: 'कलियुगदोषवर्णनम्, राजवंशावली, परीक्षित्मोक्षः, वेदानुक्रमणिका, मार्कण्डेयस्तवः, श्रीभागवतप्रशस्तिः।' }
      ]
    },
    {
      id: 'devi-bhagavatam',
      tierId: 'purana',
      title: 'श्रीमद्देवीभागवतमहापुराणम्',
      totalVerses: '१८,९९२ श्लोकाः (३२३ अध्यायाः · १९,५६८ ग्रन्थाः)',
      desc: `सर्वचैतन्यरूपां तां आद्यां विद्यां च धीमहि ।
बुद्धिं या नः प्रचोदयात् ॥
अष्टादशसहस्रं वै देवीभागवतं परम् ।
श्रीमद्देवीभागवतमहापुराणं युगलसंस्करणम् ॥`,
      tag: 'महापुराणम् ★',
      isAttested: false,
      khandas: [
        { id: 1, name: 'प्रथमः स्कन्धः', totalAdhyayas: 20, description: 'मङ्गलाचरणं, पुराणप्रश्नः, श्रीनारायणमाहात्म्यं, मधु-कैटभवधः, हयग्रीवावतारः, व्यास-शुकचरितं च (२० अध्यायाः · १,१९३ श्लोकाः)।' },
        { id: 2, name: 'द्वितीयः स्कन्धः', totalAdhyayas: 12, description: 'मत्स्यगन्धा-पराशर-व्यासजन्म, कुरुवंशवर्णनं, भीष्मप्रतिज्ञा, पाण्डव-कौरवोत्पत्तिः, परीक्षिच्चरितं च (१२ अध्यायाः · ७२९ श्लोकाः)।' },
        { id: 3, name: 'तृतीयः स्कन्धः', totalAdhyayas: 30, description: 'त्रिमूर्ति-विमानवर्णनं, आदिशक्तिदर्शनं, देवीस्तुतिः, त्रिपुर-सुदर्शनचरितं, नवरात्रव्रतविधिः, श्रीरामचरितं च (३० अध्यायाः · १,७५५ श्लोकाः)।' },
        { id: 4, name: 'चतुर्थः स्कन्धः', totalAdhyayas: 25, description: 'सृष्टिक्रमः, भृगुशापः, धर्म-दक्षप्रसङ्गः, नर-नारायणतपः, प्रह्लादयुद्धं, कृष्ण-रुक्मिणीविवाहादि च (२५ अध्यायाः · १,४४२ श्लोकाः)।' },
        { id: 5, name: 'पञ्चमः स्कन्धः', totalAdhyayas: 35, description: 'महिषासुरचरितं, देव्याः प्रादुर्भावः, महिषासुरवधः, शुम्भ-निशुम्भचरितं, चण्ड-मुण्ड-रक्तबीजवधः, सुरथ-समाधिकथा च (३५ अध्यायाः · २,०९६ श्लोकाः)।' },
        { id: 6, name: 'षष्ठः स्कन्धः', totalAdhyayas: 31, description: 'वृत्रासुरवधः, इन्द्र-ब्रह्महत्या, नहुष-इन्द्राणीचरितं, महामायाप्रभावः, विश्वामित्र-वसिष्ठकथा, नारदमोहः, प्रेमतत्त्वं च (३१ अध्यायाः · १,८९२ श्लोकाः)।' },
        { id: 7, name: 'सप्तमः स्कन्धः (श्रीदेवीगीतासमेतः)', totalAdhyayas: 40, description: 'सूर्यवंशवर्णनं, सुकन्या-च्यवनकथा, हरिश्चन्द्रोपाख्यानं, सतीचरितं, शाकम्भरीमाहात्म्यं, सम्पूर्णा श्रीदेवीगीता (७.३१–४०) च (४० अध्यायाः · २,२५७ श्लोकाः)।' },
        { id: 8, name: 'अष्टमः स्कन्धः', totalAdhyayas: 24, description: 'वराहावतारः, प्रियव्रतचरितं, सप्तद्वीप-भुवनकोशवर्णनं, जम्बूद्वीप-भारतवर्षवर्णनं, गङ्गा-ज्योतिष-नरकनिरूपणं च (२४ अध्यायाः · ८४४ श्लोकाः)।' },
        { id: 9, name: 'नवमः स्कन्धः (प्रकृतिखण्डम्)', totalAdhyayas: 50, description: 'श्रीराधाकृष्णलीला, श्रीराधा-गोलोकमाहात्म्यं, सरस्वती-लक्ष्मी-तुलसी-सावित्री-दुर्गा-षष्ठी-मनसा-स्वधा-स्वाहाचरितं, श्रीराधास्तोत्रं च (५० अध्यायाः · ३,६२९ श्लोकाः)।' },
        { id: 10, name: 'दशमः स्कन्धः', totalAdhyayas: 13, description: 'स्वायम्भुवादि-मन्वन्तराणि, विन्ध्यपर्वतकथा, अगस्त्यचरितं, मधु-कैटभ-भ्रामरीमाहात्म्यं च (१३ अध्यायाः · ५०९ श्लोकाः)।' },
        { id: 11, name: 'एकादशः स्कन्धः', totalAdhyayas: 24, description: 'सदाचारनिरूपणं, रुद्राक्षमहिमा, भस्मधारणविधिः, त्रिपुण्ड्र-सन्ध्यावन्दनं, गायत्री-पञ्चयज्ञविधिश्च (२४ अध्यायाः · १,२४७ श्लोकाः)।' },
        { id: 12, name: 'द्वादशः स्कन्धः', totalAdhyayas: 14, description: 'गायत्रीमाहात्म्यं, गायत्रीसहस्रनाम, गायत्रीकवच-हृदयं, गौतमशापः, मणिद्वीपवर्णनं, पुराणफलश्रुतिश्च (१४ अध्यायाः · १,०१५ श्लोकाः)।' },
        { id: 13, name: 'श्रीमद्देवीभागवतमाहात्म्यम्', totalAdhyayas: 5, description: 'स्कन्दपुराणान्तर्गत-मानसखण्डोक्तं सूत-शौनकसंवादे श्रीमद्देवीभागवतश्रवणमाहात्म्यं, वसुदेवस्य नवाहश्रवणं, रैवतकथा च (५ अध्यायाः · ३८४ श्लोकाः)।' }
      ]
    },
    {
      id: 'shiva-purana',
      tierId: 'purana',
      title: 'शिवमहापुराणम्',
      totalVerses: '२४,८६६ श्लोकाः (४६४ अध्यायाः · २५,५४० ग्रन्थाः)',
      desc: `आद्यन्तमङ्गलमजातसमानभावमार्यं तमीशमजरामरमात्मदेवम् ।
पञ्चाननं प्रबलपञ्चविनोदशीलं सम्भावये मनसि शङ्करमम्बिकेशम् ॥
चतुर्विंशतिसाहस्रं सप्तसंहितमुत्तमम् ।
शिवमहापुराणमिदं पूर्णं युगलसंस्करणम् ॥`,
      tag: 'महापुराणम् ★',
      isAttested: false,
      khandas: [
        { id: 1, name: 'विद्येश्वरसंहिता', totalAdhyayas: 25, description: 'प्रथमा संहिता — मुनिप्रश्नः, शिवपुराणमाहात्म्यं, लिङ्गोत्पत्तिः, भस्म-रुद्राक्ष-पञ्चाक्षरमहिमा, पूजाविधिश्च (२५ अध्यायाः · १,५४४ श्लोकाः)।' },
        { id: 2, name: 'रुद्रसंहिता · सृष्टिखण्डः', totalAdhyayas: 20, description: 'द्वितीया संहिता (प्रथमः खण्डः) — सृष्ट्युपाख्यानं, नारदमोहः, ब्रह्मा-विष्णुविवादः, शिवलिङ्गप्राकट्यं च (२० अध्यायाः · १,२२२ श्लोकाः)।' },
        { id: 3, name: 'रुद्रसंहिता · सतीखण्डः', totalAdhyayas: 43, description: 'द्वितीया संहिता (द्वितीयः खण्डः) — दक्षप्रजापतिकथा, सतीजन्म, शिव-सतीविवाहः, दक्षयज्ञविध्वंसश्च (४३ अध्यायाः · २,३१२ श्लोकाः)।' },
        { id: 4, name: 'रुद्रसंहिता · पार्वतीखण्डः', totalAdhyayas: 55, description: 'द्वितीया संहिता (तृतीयः खण्डः) — हिमवद्गृहे पार्वतीजन्म, कामदहनं, उमातपः, शिव-पार्वतीविवाहः, कैलासगमनं च (५५ अध्यायाः · २,७०४ श्लोकाः)।' },
        { id: 5, name: 'रुद्रसंहिता · कुमारखण्डः', totalAdhyayas: 20, description: 'द्वितीया संहिता (चतुर्थः खण्डः) — स्वामिकार्तिकेयजन्म, तारकासुरवधः, श्रीगणेशप्राकट्यं विवाहवर्णनं च (२० अध्यायाः · १,०८० श्लोकाः)।' },
        { id: 6, name: 'रुद्रसंहिता · युद्धखण्डः', totalAdhyayas: 59, description: 'द्वितीया संहिता (पञ्चमः खण्डः) — त्रिपुरदहनं, जालन्धर-तुलसी-वृन्दाचरितं, शङ्खचूड-अन्धक-बाणासुरयुद्धं च (५९ अध्यायाः · २,९४९ श्लोकाः)।' },
        { id: 7, name: 'शतरुद्रसंहिता', totalAdhyayas: 42, description: 'तृतीया संहिता — शिवस्य पञ्चावताराः, अर्धनारीश्वर-वृषभ-हनुमद्-दक्षिणामूर्ति-भैरव-किरात-द्वादशावताराश्च (४२ अध्यायाः · २,१८८ श्लोकाः)।' },
        { id: 8, name: 'कोटिरुद्रसंहिता', totalAdhyayas: 43, description: 'चतुर्थी संहिता — द्वादशज्योतिर्लिङ्गमाहात्म्यं, शिवसहस्रनाम, शिवरात्रिव्रतविधिश्च (४३ अध्यायाः · २,१८५ श्लोकाः)।' },
        { id: 9, name: 'उमासंहिता', totalAdhyayas: 51, description: 'पञ्चमी संहिता — कृष्ण-उपमन्युसंवादः, पाशुपतज्ञानं, नरक-कर्मविपाकवर्णनं, दान-धर्म-भगवतीमाहात्म्यं च (५१ अध्यायाः · २,६७८ श्लोकाः)।' },
        { id: 10, name: 'कैलाससंहिता', totalAdhyayas: 23, description: 'षष्ठी संहिता — प्रणवतत्त्वं, शारीरकविवेकः, संन्यासविधिः, भस्म-त्रिपुण्ड्र-पञ्चाक्षरनिरूपणं, वेदान्तसिद्धान्तश्च (२३ अध्यायाः · १,२८१ श्लोकाः)।' },
        { id: 11, name: 'वायवीयसंहिता · पूर्वभागः', totalAdhyayas: 35, description: 'सप्तमी संहिता (पूर्वखण्डः) — वायु-ऋषिसंवादः, विद्यावतारवर्णनं, शिवतत्त्व-माहेश्वरयोग-शक्तितत्त्वनिरूपणं च (३५ अध्यायाः · १,८३२ श्लोकाः)।' },
        { id: 12, name: 'वायवीयसंहिता · उत्तरभागः', totalAdhyayas: 41, description: 'सप्तमी संहिता (उत्तरखण्डः) — उपमन्यु-श्रीकृष्णसंवादः, पाशुपतव्रतं, शिवदीक्षा, न्यास-होम-ध्यानविधयः, ग्रन्थफलश्रुतिश्च (४१ अध्यायाः · २,५२३ श्लोकाः)।' },
        { id: 13, name: 'श्रीशिवपुराणमाहात्म्यम्', totalAdhyayas: 7, description: 'स्कन्दपुराणान्तर्गतं श्रीशिवपुराणश्रवणमाहात्म्यं — देवराज-चञ्चुला-बिन्दुगकथा, श्रवणविधिः फलश्रुतिश्च (७ अध्यायाः · ३६८ श्लोकाः)।' }
      ]
    },
    {
      id: 'linga-purana',
      tierId: 'purana',
      title: 'श्रीलिङ्गमहापुराणम्',
      totalVerses: '९,२७८ श्लोकाः (१६३ अध्यायाः · ९,३२१ ग्रन्थाः)',
      desc: `ॐ नमः शिवाय ।
लिङ्गोद्भवः सृष्टिक्रमः पाशुपतयोगनिरूपणम् ।
पूर्वोत्तरविभागाभ्यां श्रीलिङ्गमहापुराणमिदं पूर्णं युगलसंस्करणम् ॥`,
      tag: 'महापुराणम् ★',
      isAttested: false,
      khandas: [
        { id: 1, name: 'पूर्वभागः', totalAdhyayas: 108, description: 'अष्टोत्तरशत-अध्यायात्मकः पूर्वभागः — लिङ्गोद्भवः, सृष्टिक्रमः, पाशुपतयोगः, कल्पाः, चतुर्विंशति-युगव्यासाः, भुवनकोशः, सूर्य-चन्द्रवंशाः, त्रिपुरदहनं, अन्धक-जालन्धर-कथाः, दधीचि-मार्कण्डेय-शिलाद-नन्दिचरितं च (१०८ अध्यायाः · ६,८७७ श्लोकाः)।' },
        { id: 2, name: 'उत्तरभागः', totalAdhyayas: 55, description: 'पञ्चपञ्चाशत्-अध्यायात्मकः उत्तरभागः — कौशिकवृत्तं, श्रीकृष्ण-उपमन्युसंवादः, अम्बरीषचरितं, नारदमाहात्म्यं, त्र्यम्बक-पञ्चाक्षर-षडक्षर-गायत्री-मन्त्रविधयः, दान-प्रतिष्ठा-दीक्षाविधयः, फलश्रुतिश्च (५५ अध्यायाः · २,४०१ श्लोकाः)।' }
      ]
    },
    {
      id: 'markandeya-purana',
      tierId: 'purana',
      title: 'श्रीमार्कण्डेयमहापुराणम्',
      totalVerses: '६,७६७ श्लोकाः (१३४ अध्यायाः · ६,४०२ ग्रन्थाः)',
      desc: `सप्तमं पुराणम् — जैमिनि-पक्षि-मार्कण्डेयसंवादात्मकं श्रीमार्कण्डेयमहापुराणम् ।
दुर्गासप्तशती (देवीमाहात्म्यम् — अपराजितास्तुतिसहिताः अध्यायाः ८१–९३), हरिश्चन्द्रचरितं, मदालसा-उपदेशः, चतुर्दशमन्वन्तराणि, सूर्यवंशचरितं च ॥`,
      tag: 'महापुराणम् ★',
      isAttested: false,
      khandas: [
        { id: 1, name: 'सम्पूर्णं श्रीमार्कण्डेयमहापुराणम्', totalAdhyayas: 134, description: 'युगलसंस्करणे १३४ अध्यायात्मकः सम्पूर्णः पाठः — चतुःप्रश्नोत्तराणि, हरिश्चन्द्र-मदालसा-दत्तात्रेयचरितं, भुवनकोशः, मन्वन्तराणि, श्रीदुर्गासप्तशती / देवीमाहात्म्यम् (अध्यायाः ८१–९३, अपराजितास्तुतिसहितम्), सूर्यमाहात्म्यं, अविक्षित्-मरुत्त-दमचरितानि फलश्रुतिश्च (१३४ अध्यायाः · ६,७६७ श्लोकाः)।' }
      ]
    },
    {
      id: 'agni-purana',
      tierId: 'purana',
      title: 'श्रीअग्निमहापुराणम्',
      totalVerses: '११,१३५ श्लोकाः (३८३ अध्यायाः · ११,३५४ ग्रन्थाः)',
      desc: `अष्टमं महापुराणम् — ईशानकल्पवृत्तान्तात्मकं अग्नि-वसिष्ठसंवादरूपं सम्पूर्णं श्रीअग्निमहापुराणम् (नारदपुराण १.९९ अनुक्रमणिकानुसारि) ।
अवताराः, पूजा-प्रतिष्ठा-वास्तु, ज्योतिष-धनुर्वेद-आयुर्वेद-धर्मशास्त्राणि, काव्य-नाट्य-छन्दो-व्याकरण-कोशविद्याः, योग-ब्रह्मज्ञान-यमगीता-पुराणमाहात्म्यं च ॥`,
      tag: 'महापुराणम् ★',
      isAttested: true,
      khandas: [
        { id: 1, name: 'सम्पूर्णं श्रीअग्निमहापुराणम्', totalAdhyayas: 383, description: 'नारदपुराण १.९९ अनुक्रमणिकानुसारि त्र्यशीत्यधिकत्रिशताध्यायात्मकं सम्पूर्णं श्रीअग्निमहापुराणम् — अवतारकथाः, पञ्चरात्र-शैव-देवीपूजाविधयः, मन्दिर-प्रतिष्ठा-वास्तुविद्या, भुवनकोशः, गयामाहात्म्यं, धनुर्वेदः, आयुर्वेदः, छन्दो-व्याकरण-अलंकार-कोशविद्याः, प्रलय-योग-ब्रह्मज्ञान-गीतासार-यमगीता-पुराणमाहात्म्यं च (३८३ अध्यायाः · ११,१३५ श्लोकाः)।' }
      ]
    },
    {
      id: 'skanda-purana',
      tierId: 'purana',
      title: 'श्रीस्कन्दमहापुराणम्',
      totalVerses: '८९,८५५ श्लोकाः (१,६१४ अध्यायाः · ~९३,६६५ ग्रन्थाः)',
      desc: `सप्तखण्डात्मकं महापुराणम् — माहेश्वर-वैष्णव-ब्रह्म-काशी-आवन्त्य-नागर-प्रभासखण्डैः सम्पूर्णं श्रीस्कन्दमहापुराणम् (१,६१४ अध्यायाः · ८९,८५५ श्लोकाः · ~९३,६६५ ग्रन्थाः) ।
आवन्त्यखण्डे च स्कन्दोक्त-मार्कण्डेययुधिष्ठिरसंवादरूपं वास्तविकं ११६ अध्यायात्मकं रेवाखण्डम् (RKS) समावेशितम् । अम्बिकाखण्डः (१८३ अध्यायाः) पृथग्रूपेण रक्ष्यते ॥`,
      tag: 'महापुराणम् ★',
      isAttested: false,
      khandas: [
        { id: 1, name: 'प्रथमखण्डः — माहेश्वरखण्डः', totalAdhyayas: 138, description: 'केदारखण्डः (३५ अध्यायाः), कौमारिकाखण्डः (६६ अध्यायाः — बर्बरीक-गुप्तक्षेत्रकथासहिताः), अरुणाचलमाहात्म्यं पूर्वार्धोत्तरार्धे च (३७ अध्यायाः · कुलम् १३८ अध्यायाः · ११,८११ श्लोकाः)।' },
        { id: 2, name: 'द्वितीयखण्डः — वैष्णवखण्डः', totalAdhyayas: 221, description: 'वेङ्कटाचल-पुरुषोत्तमक्षेत्र-बदरिकाश्रम-कार्तिकमास (प्रबोधिनीसहितम् ३६ अध्यायाः)-मार्गशीर्ष-भागवत-वैशाख-अयोध्या-वासुदेवमाहात्म्यानि (९ विभागाः · २२१ अध्यायाः · १३,१७० श्लोकाः)।' },
        { id: 3, name: 'तृतीयखण्डः — ब्रह्मखण्डः', totalAdhyayas: 114, description: 'सेतुमाहात्म्यम् (५२ अध्यायाः), धर्मारण्यखण्डः (४० अध्यायाः), ब्राह्मोत्तरखण्डश्च (२२ अध्यायाः · कुलम् ११४ अध्यायाः · १०,०६० श्लोकाः)।' },
        { id: 4, name: 'चतुर्थखण्डः — काशीखण्डः', totalAdhyayas: 100, description: 'पूर्वार्धोत्तरार्धात्मकः सम्पूर्णः श्रीकाशीखण्डः — विन्ध्यनारदसंवादः, गङ्गामाहात्म्यम्, काशीतीर्थवर्णनम्, अनुक्रमणिकाध्यायश्च (१०० अध्यायाः · ११,५५१ श्लोकाः)।' },
        { id: 5, name: 'पञ्चमखण्डः — आवन्त्यखण्डः (रेवाखण्डसहितः)', totalAdhyayas: 271, description: 'अवन्तीक्षेत्रमाहात्म्यम् (७१ अध्यायाः), चतुरशीतिलिङ्गमाहात्म्यम् (८४ अध्यायाः), स्कन्दोक्त-मार्कण्डेययुधिष्ठिरसंवादरूपं वास्तविकं ११६ अध्यायात्मकं श्रीरेवाखण्डं च (कुलम् २७१ अध्यायाः · १४,६०८ श्लोकाः)।' },
        { id: 6, name: 'षष्ठखण्डः — नागरखण्डः', totalAdhyayas: 279, description: 'हाटकेश्वरक्षेत्रमाहात्म्यम्, धर्म-तीर्थ-व्रत-पुराणश्रवणमाहात्म्यानि (२७९ अध्यायाः · १४,५४० श्लोकाः)।' },
        { id: 7, name: 'सप्तमखण्डः — प्रभासखण्डः', totalAdhyayas: 491, description: 'प्रभासक्षेत्रमाहात्म्यम् (३६५ अध्यायाः), वस्त्रापथक्षेत्रम् (१९), अर्बुदखण्डः (६३), द्वारकामाहात्म्यं च (४४ · कुलम् ४९१ अध्यायाः · १४,११५ श्लोकाः)।' }
      ]
    },
    {
      id: 'brahmavaivarta-purana',
      tierId: 'purana',
      title: 'श्रीब्रह्मवैवर्तमहापुराणम्',
      totalVerses: '२१,०९२ श्लोकाः (२७६ अध्यायाः)',
      desc: `सारभूतं पुराणेषु केवलं वेदसम्मितम् ।
विवृतं ब्रह्मकार्त्स्न्यं च कृष्णेन यत्र शौनक ॥
ब्रह्मवैवर्तकं तेन प्रवदन्ति पुराविदः ।
अतिरुचिरपुराणं ब्रह्मवैवर्त्तमेतत्पिबत पिबत मुग्धा दुग्धमक्षय्यमिष्टम् ॥`,
      tag: 'महापुराणम् ★',
      isAttested: true,
      khandas: [
        { id: 1, name: 'प्रथमखण्डः — ब्रह्मखण्डम्', totalAdhyayas: 30, description: 'सृष्टिनिरूपणम्, सौतिशौनकसंवादः, परमात्मस्वरूपम्, नारदोपाख्यानम्, जातिसम्बन्धनिर्णयश्च।' },
        { id: 2, name: 'द्वितीयखण्डः — प्रकृतिखण्डम्', totalAdhyayas: 67, description: 'मूलप्रकृतिस्वरूपम्, दुर्गा-लक्ष्मी-सरस्वती-सावित्री-राधाचरितम्, तुलसी-गङ्गा-मनसोपाख्यानम्, कर्मविपाकश्च।' },
        { id: 3, name: 'तृतीयखण्डः — गणेशखण्डम्', totalAdhyayas: 46, description: 'गणेशजन्म, परशुरामचरितम्, भृगु-गणेशसंवादः, सर्वतत्त्वनिरूपणं निगूढकवचस्तोत्राणि च।' },
        { id: 4, name: 'चतुर्थखण्डः — श्रीकृष्णजन्मखण्डम्', totalAdhyayas: 133, description: 'गोलोकारोहणम्, श्रीकृष्ण-राधावतारः, वृन्दावनावलीला, रासमण्डलम्, उद्धवसम्वादः, कंसवधः, द्वारकाचरितं च।' }
      ]
    },
    {
      id: 'narada-purana',
      tierId: 'purana',
      title: 'श्रीनारदीयमहापुराणम्',
      totalVerses: '१८,५७४ श्लोकाः (२०७ अध्यायाः)',
      desc: `यत्राह नारदो धर्मं सनातनमनुत्तमम् ।
तद्बृहन्नारदीयं च पुराणं परिकीर्त्यते ॥
सप्तमं नारदीयं महापुराणं — पूर्वभागः (चतुष्पादात्मकः १२५ अध्यायाः) उत्तरभागश्च (बृहदुपाख्यानं ८२ अध्यायाः)।`,
      tag: 'महापुराणम् ★',
      isAttested: true,
      khandas: [
        { id: 1, name: 'प्रथमभागः — पूर्वभागः (चतुष्पादः)', totalAdhyayas: 125, description: 'सूतर्षिसंवादः, गङ्गामाहात्म्यम्, हरिभक्तिलक्षणम्, वेदाङ्गानि (शिक्षा-कल्प-व्याकरण-निरुक्त-ज्योतिष-छन्दः), सर्वपुराणानुक्रमणिका च (१२५ अध्यायाः, १३,१८१ श्लोकाः)।' },
        { id: 2, name: 'द्वितीयभागः — उत्तरभागः (बृहदुपाख्यानम्)', totalAdhyayas: 82, description: 'रुक्माङ्गदचरितम्, एकादशीमाहात्म्यम्, वसुमोहिनीसंवादः, गया-काशी-पुरुषोत्तम-प्रयाग-मथुरा-वृन्दावनमाहात्म्यं च (८२ अध्यायाः, ५,३९३ श्लोकाः)।' }
      ]
    },
    SAMPLE_PADMA_DATA,
    {
      id: 'visnu-purana',
      tierId: 'purana',
      title: 'श्रीविष्णुमहापुराणम्',
      totalVerses: '२७,८३३ श्लोकाः (९३३ अध्यायाः)',
      desc: 'पराशरोक्तं परमं पवित्रं विष्णुतत्त्वप्रतिपादकम् ।\nपूर्वोत्तरविभागाभ्यां सम्पूर्णं दिव्यसंहितम् ॥ १ ॥\nआर्षपरम्परया भागद्वयात्मकम् — प्रथमः पूर्वभागः (षडंशात्मकः, १२६ अध्यायाः) द्वितीयश्चोत्तरभागः श्रीविष्णुधर्मोत्तरम् (त्रिकाण्डात्मकम्, ८०७ अध्यायाः) इति सम्पूर्णं श्रीविष्णुमहापुराणम्।',
      tag: 'महापुराणम् ★',
      isAttested: true,
      khandas: [
        { id: 1, name: 'पूर्वभागः — प्रथमांशः', totalAdhyayas: 22, description: 'सृष्टितत्त्वम्, ध्रुवचरितम्, प्रह्लादभक्तिः, श्रीविष्णुपारम्यं च (२२ अध्यायाः, १,४११ श्लोकाः)।' },
        { id: 2, name: 'पूर्वभागः — द्वितीयांशः', totalAdhyayas: 16, description: 'जम्बूद्वीपादिभूगोलवर्णनम्, खगोलम्, भरतचरितम्, ऋभु-निदाघसंवादश्च (१६ अध्यायाः, ७८७ श्लोकाः)।' },
        { id: 3, name: 'पूर्वभागः — तृतीयांशः', totalAdhyayas: 18, description: 'मन्वन्तरव्यवस्था, वेदव्यासशाखाविभागः, सदाचारः, श्राद्धकल्पश्च (१८ अध्यायाः, ८३७ श्लोकाः)।' },
        { id: 4, name: 'पूर्वभागः — चतुर्थांशः', totalAdhyayas: 24, description: 'सूर्यवंश-चन्द्रवंशविवरणम्, श्रीरामचरितम्, यदुवंशः, कलिधर्मनिरूपणं च (२४ अध्यायाः, १,११५ श्लोकाः)।' },
        { id: 5, name: 'पूर्वभागः — पञ्चमांशः', totalAdhyayas: 38, description: 'भगवतः श्रीकृष्णस्य गोकुल-वृन्दावन-मथुरा-द्वारकालीलाः सम्पूर्णचरितं च (३८ अध्यायाः, १,५१७ श्लोकाः)।' },
        { id: 6, name: 'पूर्वभागः — षष्ठांशः', totalAdhyayas: 8, description: 'चतुर्विधप्रलयवर्णनम्, खाण्डिक्य-केशिसंवादः, भगवद्ब्रह्मयोगश्च (८ अध्यायाः, ४९८ श्लोकाः)।' },
        { id: 7, name: 'उत्तरभागः (विष्णुधर्मोत्तरम्) — प्रथमखण्डः', totalAdhyayas: 269, description: 'वज्र-मार्कण्डेयसंवादे सृष्टि-भूगोल-संस्कार-तीर्थ-शङ्करगीता-इतिहासादि-निरूपणम् (२६९ अध्यायाः, ८,१५१ श्लोकाः)।' },
        { id: 8, name: 'उत्तरभागः (विष्णुधर्मोत्तरम्) — द्वितीयखण्डः', totalAdhyayas: 183, description: 'राजधर्मः, नीतिशास्त्रम्, आयुर्वेदः, ज्योतिःशास्त्रम्, धनुर्वेदः, आचारविधिश्च (१८३ अध्यायाः, ६,०९६ श्लोकाः)।' },
        { id: 9, name: 'उत्तरभागः (विष्णुधर्मोत्तरम्) — तृतीयखण्डः', totalAdhyayas: 355, description: 'संस्कृतव्याकरण-छन्दः-काव्य-सङ्गीत-नाट्य-चित्रसूत्र-प्रतिमालक्षण-हंसगीता-मोक्षनिरूपणम् (३५५ अध्यायाः, ७,४२१ श्लोकाः)।' }
      ]
    },
    {
      id: 'vishnudharma',
      tierId: 'purana',
      title: 'श्रीविष्णुधर्माः',
      totalVerses: '४,४६४ श्लोकाः (१०५ अध्यायाः)',
      desc: 'शौनक-शतानीकसंवादे परमा भक्तिनिरूपिणी ।\nश्रीविष्णुधर्मसंहिता सर्वपापप्रणाशिनी ॥ १ ॥\nपरीक्षित्पौत्राय जनमेजयपुत्राय शतानीकाय शौनकप्रभृतिभिर्महर्षिभिरुपदिष्टा १०५ अध्यायात्मिका वैष्णवधर्मसंहिता।',
      tag: 'वैष्णवधर्मशास्त्रम् ★',
      isAttested: true,
      khandas: [
        { id: 1, name: 'श्रीविष्णुधर्माः — शौनकशतानीकसंवादः', totalAdhyayas: 105, description: 'भगवद्भक्तिः, क्रियायोगः, एकादशी-मासादि-व्रतविधिः, स्तोत्र-ध्यान-मोक्षधर्माश्च (१०५ अध्यायाः, ४,४६४ श्लोकाः)।' }
      ]
    },
    {
      id: 'brahma-purana',
      tierId: 'purana',
      title: 'श्रीब्रह्ममहापुराणम्',
      author: 'Maharṣi Vedavyāsa (Yugala Edition)',
      authorSa: 'महर्षिवेदव्यासः',
      totalVerses: '१३,८२१ श्लोकाः (२४६ अध्यायाः)',
      desc: `यत्रादिब्रह्मणा प्रोक्तं सर्वलोकहितावहम् ।
आदिपुराणमित्युक्तं ब्रह्मपुराणमुत्तमम् ॥
युगलसंस्करणे २४६ अध्यायात्मकः सम्पूर्णः पाठः (सर्गः, वंशः, पुरुषोत्तमक्षेत्रमाहात्म्यं, गौतमीमाहात्म्यं, मोक्षधर्मश्च)।`,
      tag: 'आदिमहापुराणम् ★',
      isAttested: true,
      khandas: [
        {
          id: 1,
          name: 'सम्पूर्णं श्रीब्रह्ममहापुराणम् (आदिब्राह्मम्)',
          totalAdhyayas: 246,
          description: 'आदिसर्गः, देव-सूर्य-चन्द्र-यदु-कुरुवंशाः, तीर्थ-उत्कल-पुरुषोत्तमक्षेत्र-कोणार्कमाहात्म्यानि, श्रीकृष्णावतारः, १०६ अध्यायात्मकं गौतमीमाहात्म्यं, श्राद्ध-कर्मविपाक-सांख्ययोगमोक्षनिरूपणं च (२४६ अध्यायाः, १३,८२१ श्लोकाः · युगलसंस्करणम्)।'
        }
      ]
    },
    {
      id: 'matsya-purana',
      tierId: 'purana',
      title: 'श्रीमत्स्यमहापुराणम्',
      author: 'Maharṣi Vedavyāsa (Yugala Edition)',
      authorSa: 'महर्षिवेदव्यासः',
      totalVerses: '१४,००० श्लोकाः (२९१ अध्यायाः)',
      desc: `प्रचण्डताण्डवाटोपे प्रक्षिप्ता येन दिग्गजाः ।
भवन्तु विघ्नभङ्गाय भवस्य चरणाङ्गुजाः ॥
मनुमत्स्यसंवादे सप्तकल्पवृत्तान्तयुक्तं चतुर्दशसहस्रश्लोकात्मकं २९१ अध्यायानां श्रीमत्स्यमहापुराणम् — युगलसंस्करणम् (मत्स्यावतारः, सृष्टिः, व्रतानि, तीर्थ-प्रयाग-वाराणसी-नर्मदामाहात्म्यानि, वास्तुविद्या, प्रतिमालक्षणं, षोडशमहादानानि, ग्रन्थानुक्रमणी च)।`,
      tag: 'चतुर्दशसहस्रमहापुराणम् ★',
      khandas: [
        {
          id: 1,
          name: 'सम्पूर्णं श्रीमत्स्यमहापुराणम् (२९१ अध्यायाः)',
          totalAdhyayas: 291,
          description: 'मनुमत्स्यसंवादः, सृष्टि-मन्वन्तर-पितृ-सोम-सूर्यवंशाः, पुराणसङ्ख्या, व्रत-दान-ग्रहशान्तयः, प्रयाग-वाराणसी-नर्मदामाहात्म्यानि, त्रिपुर-तारकवध-नरसिंह-वामन-वराहावताराः, क्षीरोदमथनं, वास्तु-प्रतिमा-प्रासादलक्षणानि, षोडशमहादानानि (हेमधरादानसहितम्), कल्पाः, सम्पूर्णग्रन्थानुक्रमणी च (२९१ अध्यायाः, १४,००० श्लोकाः · युगलसंस्करणम्)।'
        }
      ]
    },
    {
      id: 'brahmanda-purana',
      tierId: 'purana',
      title: 'श्रीब्रह्माण्डपुराणम्',
      author: 'Maharṣi Vedavyāsa (Yugala Edition)',
      authorSa: 'महर्षिवेदव्यासः',
      totalVerses: '१४,२४० श्लोकाः (१६२ अध्यायाः · १४,७३३.६ ग्रन्थाः)',
      desc: `नमोनमः क्षये सृष्टौ स्थितौ सत्त्वमयाय वा ।
नमो रजस्तमःसत्त्वत्रिरूपाय स्वयंभुवे ॥
प्रक्रिया-अनुषङ्ग-उपोद्घात-उपसंहारपादैः श्रीललितोपाख्यान-श्रीललितासहस्रनाम-श्रीललितात्रिशतीसहितं सम्पूर्णं १६२ अध्यायात्मकं श्रीब्रह्माण्डमहापुराणम् — युगलसंस्करणम् (पूर्वभागः ३८, मध्यभागः ७४ [२.७०.३–४९ पूर्णम्], उत्तरभागः ५० अध्यायाः · श्रीराधाकृष्ण-परशुराम-गणेश-ललितामहिमसहितम्)।`,
      tag: 'वायुप्रोक्तं महापुराणम् ★',
      khandas: [
        {
          id: 1,
          name: 'पूर्वभागः — प्रक्रियापादः · अनुषङ्गपादः (३८ अध्यायाः)',
          totalAdhyayas: 38,
          description: 'कृत्यसमुद्देशः, नैमिषाख्यानम्, हिरण्यगर्भोद्भवः, लोककल्पनं, कल्प-मन्वन्तर-भुवनकोश-ज्योतिषवर्णनं, वेदव्यासावतारश्च (३८ अध्यायाः · ३,७८१ श्लोकाः · ३,८३८.३ ग्रन्थाः)।'
        },
        {
          id: 2,
          name: 'मध्यभागः — उपोद्घातपादः (७४ अध्यायाः)',
          totalAdhyayas: 74,
          description: 'मन्वन्तर-सप्तर्षि-पितृश्राद्धवर्णनं, श्रीपरशुरामचरितम्, श्रीराधा-कृष्ण-गणेश-शिवपार्वतीसंवादः (२.४२–४३), सूर्य-सोम-यदु-पुरुवंशाः, भविष्यानुकीर्तनं च [अध्याय ७०.३–४९ पूर्णम्] (७४ अध्यायाः · ५,८२४ श्लोकाः · ६,०१७.१ ग्रन्थाः)।'
        },
        {
          id: 3,
          name: 'उत्तरभागः — उपसंहारपादः · ललितोपाख्यानम् · सहस्रनाम · त्रिशती (५० अध्यायाः)',
          totalAdhyayas: 50,
          description: 'त्रैविध्यप्रतिसञ्चरः, महाप्रलयः, श्रीहयग्रीवागस्त्यसंवादे सम्पूर्णं ललितोपाख्यानम्, भण्डासुरवधः, श्रीचक्र-न्यास-महामन्त्रमहिमा, श्रीललितासहस्रनामस्तोत्रम् (पूर्वपीठिका-सहस्रनामानि-फलश्रुतिः), श्रीललितात्रिशतीस्तोत्रम् (पूर्वपीठिका-त्रिशतनामानि-फलश्रुतिः) च (५० अध्यायाः · ४,६३५ श्लोकाः · ४,८७८.२ ग्रन्थाः)।'
        }
      ]
    }
  ],

  // ५. पाञ्चरात्रम् (Pāñcarātra)
  pancaratra: [
    {
      id: 'brahma-samhita',
      tierId: 'pancaratra',
      title: 'श्रीब्रह्मसंहिता',
      author: 'Śrī Brahmā (Pañcarātra Āgama)',
      totalVerses: 'पञ्चमोऽध्यायः · ६२ श्लोकाः',
      isAttested: true,
      desc: 'ईश्वरः परमः कृष्णः सच्चिदानन्दविग्रहः ।\nअनादिर् आदिर् गोविन्दः सर्वकारणकारणम् ॥ १ ॥',
      tag: 'पाञ्चरात्रागमः ★',
      khandas: [
        {
          id: 1,
          name: 'पञ्चमोऽध्यायः — गोविन्दस्तुतिः',
          totalAdhyayas: 1,
          description: 'श्रीगोलोकधामवर्णनम्, सृष्टिक्रमः, गोविन्दस्तुतिः (चिन्तामणिप्रकरसद्मसु), पञ्चश्लोकी च (६२ श्लोकाः)।'
        }
      ]
    },
    {
      id: 'garga-samhita',
      tierId: 'pancaratra',
      title: 'श्रीगर्गसंहिता',
      totalVerses: '१०,४४६ श्लोकाः (२६३ अध्यायाः)',
      desc: `शरद्विकचपङ्कजश्रियमतीवविद्वेषकं मिलिन्दमुनिसेवितं कुलिशकञ्जचिह्नावृतम् ।
स्फुरत्कनकनूपुरं दलितभक्ततापत्रयं चलद्द्युतिपदद्वयं हृदि दधामि राधापतेः ॥
महर्षिगर्गप्रणीता श्रीराधामाधवयोः परिपूर्णतमा दशखण्डात्मिका दिव्यचरितसंहिता।`,
      tag: 'पाञ्चरात्र-भगवल्लीलासंहिता ★',
      isAttested: true,
      khandas: [
        { id: 1, name: 'प्रथमः खण्डः — गोलोकखण्डम्', totalAdhyayas: 20, description: 'श्रीगोलोकधामवर्णनम्, भगवदवतारव्यवस्था, श्रीराधाकृष्णयोः प्राकट्यं बाल्यलीला च (२० अध्यायाः, ९४२ श्लोकाः)।' },
        { id: 2, name: 'द्वितीयः खण्डः — वृन्दावनखण्डम्', totalAdhyayas: 26, description: 'श्रीवृन्दावनलीला, गोवर्धनागमनम्, रासक्रीडा, होलिकोत्सवः, श्रीदामशापमोक्षश्च (२६ अध्यायाः, १,०५० श्लोकाः)।' },
        { id: 3, name: 'तृतीयः खण्डः — गिरिराजखण्डम्', totalAdhyayas: 11, description: 'श्रीगिरिराजमाहात्म्यम्, गोवर्धनपूजा, अन्नकूटमहोत्सवः, इन्द्रगर्वभङ्गश्च (११ अध्यायाः, ३५९ श्लोकाः)।' },
        { id: 4, name: 'चतुर्थः खण्डः — माधुर्यखण्डम्', totalAdhyayas: 24, description: 'श्रीराधाकृष्णयोः माधुर्यलीलाः, यमुनामाहात्म्यम्, गोपीप्रेमरहस्यं च (२४ अध्यायाः, ६९१ श्लोकाः)।' },
        { id: 5, name: 'पञ्चमः खण्डः — मथुराखण्डम्', totalAdhyayas: 25, description: 'अक्रूरागमनम्, कंसवधः, उद्धव-गोपीसंवादः, राधा-माधवविरह-सन्देशश्च (२५ अध्यायाः, १,०३२ श्लोकाः)।' },
        { id: 6, name: 'षष्ठः खण्डः — द्वारकाखण्डम्', totalAdhyayas: 22, description: 'द्वारकापुरीनिर्माणम्, रुक्मिणी-सत्यभामादिविवाहाः, स्यमन्तकोपाख्यानम्, सुदामाचरितं च (२२ अध्यायाः, ८६४ श्लोकाः)।' },
        { id: 7, name: 'सप्तमः खण्डः — विश्वजित्खण्डम्', totalAdhyayas: 50, description: 'प्रद्युम्नस्य दिग्विजयः, अनिरुद्ध-बलभद्रविजयः, राजसूययज्ञोत्सवश्च (५० अध्यायाः, २,१६२ श्लोकाः)।' },
        { id: 8, name: 'अष्टमः खण्डः — बलभद्रखण्डम्', totalAdhyayas: 13, description: 'श्रीबलदेवमहिमा, प्रलम्बवधः, यमुनाकर्षणम्, श्रीबलभद्रसहस्रनामस्तोत्रं च (१३ अध्यायाः, ३५९ श्लोकाः)।' },
        { id: 9, name: 'नवमः खण्डः — विज्ञानखण्डम्', totalAdhyayas: 10, description: 'परमतत्त्वज्ञानम्, श्रीकृष्णभक्ति-सेवाविधिः, वैष्णवसदाचारः, ब्रह्मज्ञानं च (१० अध्यायाः, २९३ श्लोकाः)।' },
        { id: 10, name: 'दशमः खण्डः — अश्वमेधखण्डम्', totalAdhyayas: 62, description: 'वज्रनाभ-गर्गसंवादः, उग्रसेनस्य अश्वमेधयज्ञः, श्रीकृष्णसहस्रनाम, ब्रजवासिनां महामिलनम्, गोलोकारोहणं च (६२ अध्यायाः, २,६९४ श्लोकाः)।' }
      ]
    },
    {
      id: lakshmiId,
      tierId: 'pancaratra',
      title: lakshmi.title,
      totalVerses: '५६ अध्यायाः · ३,७२० श्लोकाः',
      isAttested: true,
      desc: 'नमो नित्यानवद्याय जगतः सर्वहेतवे ।\nज्ञानाय निस्तरङ्गाय लक्ष्मीनारायणात्मने ॥ १ ॥',
      tag: 'पाञ्चरात्र-तन्त्रम्',
      khandas: [{ id: lakshmi.section.id, name: lakshmi.section.title, totalAdhyayas: lakshmi.chapters.length, description: '५६ अध्यायाः · ३,७२० श्लोकाः' }]
    },
    {
      id: 'satvata',
      tierId: 'pancaratra',
      title: 'सात्वतसंहिता',
      totalVerses: '३,५०० श्लोकाः',
      desc: 'पाञ्चरात्रप्रवरेषु मुख्यतमा सात्वतसंहिता ।\nसाक्षाद्भगवतोक्तं शास्त्रं सर्वकल्याणकारकम् ॥ १ ॥',
      tag: 'पाञ्चरात्रागमः',
      khandas: [
        { id: 1, name: 'ज्ञानपादः', totalAdhyayas: 12, description: 'भगवत्तत्त्वम्, व्यूहप्रकाशनम्, परमज्ञाननिरूपणं च।' },
        { id: 2, name: 'क्रियापादः', totalAdhyayas: 13, description: 'मन्दिरनिर्माणम्, भगवदर्चाविधानम्, नित्यपूजाक्रमश्च।' }
      ]
    },
    {
      id: naradaId,
      tierId: 'pancaratra',
      title: naradaBook.title,
      totalVerses: '५ रात्राः · ६० अध्यायाः · ३,२१९ श्लोकाः',
      isAttested: true,
      desc: 'नारायणं नमस्कृत्य नरं चैव नरोत्तमम् ।\nदेवीं सरस्वतीं चैव ततो जयमुदीरयेत् ॥',
      tag: 'पाञ्चरात्रागमः',
      khandas: naradaBook.ratras.map((ratra) => ({
        id: ratra.id,
        name: ratra.title,
        totalAdhyayas: ratra.chapters.length,
        description: ratra.description,
      }))
    }
  ],

  // ६. तन्त्रागमाः (Tantra & Āgama)
  tantra_agama: [
    {
      id: 'vaikhanasa',
      tierId: 'tantra_agama',
      title: 'वैखानसागमः',
      totalVerses: '५,००० श्लोकाः',
      desc: 'विखनसो मुनेः प्रणीतः परमपवित्रः मन्दिरप्रतिष्ठाविधानम् ।\nवैखानसविधिना पूजितो भगवान् सर्वसिद्धिं ददाति ॥ १ ॥',
      tag: 'वैखानसागमः',
      khandas: [
        { id: 1, name: 'आनन्दसंहिता', totalAdhyayas: 30, description: 'मन्दिरप्रतिष्ठा, अर्चाविधानम्, ब्रह्मोत्सवादयः।' },
        { id: 2, name: 'मरीचिसंहिता', totalAdhyayas: 40, description: 'प्रतिमालक्षणम्, विमानरचना, नित्यनैमित्तिकपूजा च।' }
      ]
    }
  ],

  'radhya-malati': [
    {
      id: dharaId,
      tierId: 'radhya-malati',
      title: dhara.title,
      totalVerses: dhara.totalShlokas.toLocaleString('en-US') + ' ślokas',
      desc: dhara.dedication,
      tag: 'राध्यामालतीशास्त्रम्',
      khandas: [{ id: dhara.section.id, name: dhara.section.title, totalAdhyayas: dhara.chapters.length }],
    },
    ...manjariWorks.map((work): Grantha => ({
      id: work.id, tierId: 'radhya-malati', title: work.title,
      totalVerses: work.numberedCount + ' ślokas',
      desc: work.description, tag: 'राध्यामालतीशास्त्रम्',
      khandas: [{ id: 1, name: 'अध्यायः १', totalAdhyayas: 1 }],
    })),
  ],

  // ७. रसशास्त्रम् (Rasa-śāstram)
  rasashastra: [
    {
      id: 'ananga-manjari-samputika',
      tierId: 'rasashastra',
      title: 'श्रीश्रीअनङ्गमञ्जरीसम्पुटिका',
      author: 'Śrī Rāmacandra Gosvāmī',
      authorSa: 'श्रीरामचन्द्रगोस्वामी',
      totalVerses: '१८४ श्लोकाः (४ लहर्यः · বাংলা + IAST)',
      desc: 'आजानुलम्बित भुजौ कनकावदातौ सङ्कीर्तनैक पितरौ कमलायताक्षौ ।\nविश्वम्भरौ द्विज-वरौ युग-धर्म पालौ वन्दे जगत् प्रियकरौ करुणावतारौ ॥ १ ॥',
      tag: 'रसशास्त्रम् · श्रीरामचन्द्रगोस्वामी',
      khandas: [
        {
          id: 1,
          name: 'चतुर्लहरी — सम्पूर्णग्रन्थः',
          totalAdhyayas: 4,
          description: 'श्रीरामचन्द्रगोस्वामिविरचिता चतुर्लहरीमयी अनङ्गमञ्जरीसम्पुटिका — शक्तितत्त्वविचारः (४५), रसकौतुकम् (६१), यूथविवरणा (३३), सम्प्रार्थना च (४५) — देवनागरी-बङ्गलिपि-रोमनलिपिषु।',
        },
      ],
    },
    {
      id: 'bhakti-rasamrta-sindhu',
      tierId: 'rasashastra',
      title: 'श्रीभक्तिरसामृतसिन्धुः',
      totalVerses: '१,४२४ श्लोकाः',
      desc: 'अखिलरसामृतमूर्तिः प्रसृमररुचिरुद्धतारकापालिः ।\nकलितश्यामल्ललितो राधाप्रेयान्विधुर्जयति ॥ १ ॥',
      tag: 'रसशास्त्रम्',
      khandas: [
        { id: 1, name: 'पूर्वविभागः', totalAdhyayas: 4, description: 'उत्तमाभक्तिलक्षणम्, साधनभक्तिः, भावभक्तिः, प्रेमभक्तिश्च।' },
        { id: 2, name: 'दक्षिणविभागः', totalAdhyayas: 5, description: 'भक्तिरससामग्री — विभावः, अनुभावः, सात्त्विकभावः, व्यभिचारी च।' },
        { id: 3, name: 'पश्चिमविभागः', totalAdhyayas: 5, description: 'पञ्च मुख्यभक्तिरसाः — शान्त-दास्य-सख्य-वात्सल्य-मधुराः।' },
        { id: 4, name: 'उत्तरविभागः', totalAdhyayas: 9, description: 'सप्त गौणभक्तिरसाः, रसाभासपरिहारश्च।' }
      ]
    },
    {
      id: 'ujjvala-nilamani',
      tierId: 'rasashastra',
      title: 'श्रीउज्ज्वलनीलमणिः',
      totalVerses: '१,४५० श्लोकाः',
      desc: 'यद्भक्तिप्रमदाविशोककरणे कान्तारुणाङ्घ्रिद्वयी ।\nशृङ्गाररसामृतसिन्धुसारः परमोदारः ॥ १ ॥',
      tag: 'रसशास्त्रम्',
      khandas: [
        { id: 1, name: 'नायकभेदप्रकरणम्', totalAdhyayas: 3, description: 'परमनायकस्य श्रीकृष्णस्य दिव्या गुणाः स्वरूपाणि च।' },
        { id: 2, name: 'नायिकाभेदप्रकरणम्', totalAdhyayas: 6, description: 'श्रीमती राधारानीप्रमुखानां व्रजगोपीनां भावाः।' },
        { id: 3, name: 'सखीभेदप्रकरणम्', totalAdhyayas: 4, description: 'नित्यसखीनां भेदाः, सेवापरिपाटी च।' },
        { id: 4, name: 'स्थायिभावप्रकरणम्', totalAdhyayas: 5, description: 'स्नेह-मान-प्रणय-राग-अनुराग-महाभावाः।' }
      ]
    },
    {
      id: 'gita-govinda',
      tierId: 'rasashastra',
      title: 'श्रीगीतगोविन्दम्',
      author: 'Mahākavi Śrī Jayadeva Gosvāmī',
      authorSa: 'महाकविश्रीजयदेवगोस्वामी',
      totalVerses: '२८९ श्लोकाः · १२ सर्गाः · २४ प्रबन्धाः',
      desc: 'मेघैर् मेदुरं अम्बरं वनभुवः श्यामास् तमालद्रुमैर् नक्तं भीरुर् अयं त्वम् एव तद् इमं राधे गृहं प्रापय ।\nइत्थं नन्दनिदेशतश् चलितयोः प्रत्यध्वकुञ्जद्रुमं राधामाधवयोर् जयन्ति यमुनाकूले रहःकेलयः ॥ १ ॥',
      tag: 'रसशास्त्रम् · श्रीजयदेवगोस्वामी',
      khandas: [
        {
          id: 1,
          name: 'द्वादशसर्गात्मकं श्रीगीतगोविन्दम्',
          totalAdhyayas: 12,
          description: 'सामोददामोदरात् सुप्रीतपीताम्बरपर्यन्ताः द्वादश सर्गाः, चतुर्विंशतिप्रबन्धगीतानि, २८९ श्लोकाः — देवनागरी + IAST।',
        },
      ],
    },
    {
      id: 'madhava-mahotsava',
      tierId: 'rasashastra',
      title: 'श्रीमाधवमहोत्सवम्',
      author: 'Śrīla Jīva Gosvāmīpāda',
      authorSa: 'श्रीश्रीलजीवगोस्वामिपादः',
      totalVerses: '१,१७२ श्लोकाः · ९ उल्लासाः',
      desc: 'जीयाद्विकीर्णा किरणावली हरेः श्रीराधिकाभागभिषेकवारिणा ।\nआसारिणी यारुचदालिलोचनैः सार्धं मयूरैरिव मेघसंहतिः ॥ १.१ ॥',
      tag: 'रसशास्त्रम् · श्रीजीवगोस्वामी',
      khandas: [
        {
          id: 1,
          name: 'नवोल्लासात्मकं श्रीमाधवमहोत्सवम्',
          totalAdhyayas: 9,
          description: 'प्रथमात् (उत्सुकराधिकः) यावन्नवमः (उन्मदराधिकः) उल्लासः — श्रीवृन्दावनेश्वरीश्रीराधाभिषेकचरितं महाकाव्यम् (१,१७२ श्लोकाः)।',
        },
      ],
    },
    {
      id: 'lalita-madhava',
      tierId: 'rasashastra',
      title: 'श्रीललितमाधवनाटकम्',
      author: 'Śrīla Rūpa Gosvāmīpāda',
      authorSa: 'श्रीरूपगोस्वामिपादः',
      totalVerses: '१,७०० प्रकृतयः · १० अङ्काः',
      desc: 'सुररिपुसुदृशामुरोजकोकान् मुखकमलानि च खेदयन्नखण्डः ।\nचिरमखिलसुहृच्चकोरनन्दी दिशतु मुकुन्दयशःशशी मुदं वः ॥ १ ॥',
      tag: 'रसशास्त्रम् · श्रीरूपगोस्वामी',
      khandas: [
        {
          id: 1,
          name: 'दशाङ्कात्मकं श्रीललितमाधवनाटकम्',
          totalAdhyayas: 10,
          description: 'सायमुत्सवात् (प्रथमोऽङ्कः) यावत् पूर्णमनोरथः (दशमोऽङ्कः) — दशाङ्कं रसनाटकम् (१,७०० संवादाः श्लोकाश्च · प्राकृतच्छायासहितम्)।',
        },
      ],
    },
    {
      id: 'mirabai-padavali',
      tierId: 'rasashastra',
      title: 'श्रीमती मीराबाई पदावली',
      totalVerses: '५०० पदानि',
      desc: 'मेरे तो गिरधर गोपाल दूसरो न कोई ।\nजाके सिर मोर मुकुट मेरो पति सोई ॥ १ ॥',
      tag: 'परमभक्तिरसः',
      khandas: [
        { id: 1, name: 'समर्पणपदम्', totalAdhyayas: 25, description: 'श्रीगिरिधरगोपालचरणेषु काया-वाचा-मनसा सम्पूर्णसमर्पणम्।' },
        { id: 2, name: 'विरहवेदनापदम्', totalAdhyayas: 30, description: 'व्रजराजविरहे परमव्याकुलता प्रेमाश्रुधारा च।' },
        { id: 3, name: 'मिलनोल्लासपदम्', totalAdhyayas: 20, description: 'दिव्यसाक्षात्कारः, नित्यसान्निध्यम्, परमानन्दश्च।' }
      ]
    },
    {
      id: 'caitanya-caritamrta',
      tierId: 'rasashastra',
      title: 'श्रीचैतन्यचरितामृतम्',
      author: 'Śrīla Kṛṣṇadāsa Kavirāja Gosvāmī',
      authorSa: 'श्रीकृष्णदासकविराजगोस्वामी',
      totalVerses: '११,३५९ पद्यानि · ६२ अध्यायाः',
      desc: 'जय जय श्रीचैतन्य जय नित्यानन्द ।\nजयाद्वैतचन्द्र जय गौरभक्तवृन्द ॥ १ ॥',
      tag: 'रसशास्त्रम् · বাংলা + देवनागरी',
      khandas: [
        { id: 1, name: 'आदिलीला', totalAdhyayas: 17, description: 'पञ्चतत्त्वावतारः, नवद्वीपबाल्यकौमारलीला, सङ्कीर्तनारम्भश्च।' },
        { id: 2, name: 'मध्यलीला', totalAdhyayas: 25, description: 'संन्यासग्रहणं, दक्षिणतीर्थयात्रा, रूप-सनातनशिक्षामृतं च।' },
        { id: 3, name: 'अन्त्यलीला', totalAdhyayas: 20, description: 'जगन्नाथपुरीवासः, गम्भीरायाम् उन्माद-राधाभाव-आस्वादनम्।' }
      ]
    },
    {
      id: 'upadesamrta',
      tierId: 'rasashastra',
      title: 'श्रीउपदेशामृतम्',
      author: 'Śrīla Rūpa Gosvāmī',
      totalVerses: '११ श्लोकाः · सम्पूर्णाः',
      desc: 'वाचो वेगं मनसः क्रोधवेगं जिह्वावेगमुदरोपस्थवेगम् ।\nएतान् वेगान् यो विषहेत धीरः सर्वामपीमां पृथिवीं स शिष्यात् ॥ १ ॥',
      tag: 'रसशास्त्रम्',
      khandas: [
        {
          id: 1,
          name: 'श्रीउपदेशामृतम् — एकादश श्लोकाः',
          totalAdhyayas: 1,
          description: 'श्रीरूपगोस्वामिविरचितम् एकादशश्लोकात्मकं भक्तिरसशास्त्रम्।',
        }
      ]
    }
  ],

  // ८. मीराँबाई (Mīrābāī Bhakti Padāvalī)
  mirabai: [
    {
      id: 'meera-sudha-sindhu',
      tierId: 'mirabai',
      title: 'मीराँ-सुधा-सिन्धु (पदावली)',
      author: 'Saint-Poetess Mīrābāī',
      authorSa: 'सन्तशिरोमणि मीराँबाई',
      totalVerses: '१,३१२ पदानि · १६ विभागाः',
      desc: 'हरि बिन कूण गती मेरी ।\nतुम मेरे प्रतिपाल कहिये, मैं रावरी चेरी ॥\nमेरे तो गिरधर गोपाल दूसरो न कोई ।\nजाके सिर मोर मुकुट मेरो पति सोई ॥',
      tag: 'मीराँबाई · भक्तिपदावली · देवनागरी + IAST',
      khandas: [
        {
          id: 1,
          name: 'षोडशविभागात्मिका सम्पूर्णपदावली (१,३१२ पदानि)',
          totalAdhyayas: 16,
          description: 'विरह-स्वजीवन-प्रार्थना-निश्चय-वर्षा-प्रेमालाप-दर्शनानन्द-ब्रजभाव-सत्सङ्ग-अभिलाषा-सद्गुरु-नाम-होरी-जोगी-मुरली-प्रकीर्ण-विभागेषु १,३१२ पदानि (देवनागरी + IAST)।',
        },
      ],
    },
    {
      id: 'meera-brihat-padavali-1',
      tierId: 'mirabai',
      title: 'मीराँ बृहत्पदावली (भाग १)',
      author: 'Saint-Poetess Mīrābāī',
      authorSa: 'सन्तशिरोमणि मीराँबाई',
      totalVerses: '६६३ पदानि · ७ शतकानि',
      desc: 'अँखियां कृष्ण मिलन की प्यासी (टेर) ।\nआप तो जाय द्वारका छाये, लोक करत मेरी हाँसी ॥\nमीराँ के प्रभु गिरधरनागर, चरणकमल की दासी ॥',
      tag: 'मीराँबाई · बृहत्पदावली · राग-ताल-सहिता',
      isAttested: true,
      khandas: [
        {
          id: 1,
          name: 'सप्तशतकात्मिका बृहत्पदावली (भाग १ · ६६३ पदानि)',
          totalAdhyayas: 7,
          description: 'आचार्य परशुराम चतुर्वेदी संकलित मीराँ बृहत्पदावली (प्रथम भाग) — ६६३ पदानि राग-ताल-भावनिर्देशसहितानि (देवनागरी + IAST)।',
        },
      ],
    },
    {
      id: 'meera-brihat-padavali-2',
      tierId: 'mirabai',
      title: 'मीराँ बृहत्पदावली (भाग २)',
      author: 'Saint-Poetess Mīrābāī',
      authorSa: 'सन्तशिरोमणि मीराँबाई',
      totalVerses: '२१५ मूलपदानि · ३ खण्डाः',
      desc: 'अपना प्रभूजी की वाट री ॥\nवृंदावन की कुंज गली में, दरसन भई सुनाय री ॥\nमीरा के प्रभू गिरधर नागर, आनि मिले सुप्रभात री ॥',
      tag: 'मीराँबाई · बृहत्पदावली · हस्तलिखित-मूलपाठः',
      isAttested: true,
      khandas: [
        {
          id: 1,
          name: 'त्रिखण्डात्मिका बृहत्पदावली (भाग २ · २१५ मूलपदानि)',
          totalAdhyayas: 3,
          description: 'मीराँ बृहत्पदावली (द्वितीय भाग) — प्राचीन हस्तलिखित-पाठानुसारं २१५ मूलपदानि (देवनागरी + IAST)।',
        },
      ],
    },
  ],
};

// ब्रह्मखण्डस्य षड्विंशत्यध्यायाः (२६)
export const BRAHMA_KHANDA_ADHYAYAS: Adhyaya[] = [
  { id: 1, title: 'अध्यायः १', summary: 'सूतशौनकसंवादः नैमिषारण्यप्रसङ्गः', verseCount: 42 },
  { id: 2, title: 'अध्यायः २', summary: 'मन्दिरमार्जनलेपनादिमाहात्म्यम्', verseCount: 37 },
  { id: 3, title: 'अध्यायः ३', summary: 'तुलसीदलमाहात्म्यम् भगवत्पूजनफलम्', verseCount: 35 },
  { id: 4, title: 'अध्यायः ४', summary: 'द्वादशीव्रतकथा पुण्यप्रदा', verseCount: 48 },
  { id: 5, title: 'अध्यायः ५', summary: 'विष्णुभक्तिकथा प्रह्लादचरितम्', verseCount: 39 },
  { id: 6, title: 'अध्यायः ६', summary: 'शङ्खोद्धारकथा महापुण्या', verseCount: 30 },
  { id: 7, title: 'अध्यायः ७', summary: 'शालग्रामशिलामाहात्म्यम्', verseCount: 45 },
  { id: 8, title: 'अध्यायः ८', summary: 'हरिनामामृतमाहात्म्यम्', verseCount: 52 },
  { id: 9, title: 'अध्यायः ९', summary: 'भगवन्मन्दिरे दीपदानफलम्', verseCount: 33 },
  { id: 10, title: 'अध्यायः १०', summary: 'एकदन्तगणेशपूजाविधानम्', verseCount: 28 },
  { id: 11, title: 'अध्यायः ११', summary: 'कार्तिकमासस्नानमाहात्म्यम्', verseCount: 56 },
  { id: 12, title: 'अध्यायः १२', summary: 'गोपीचन्दनधारणफलम्', verseCount: 34 },
  { id: 13, title: 'अध्यायः १३', summary: 'राधाकृष्णयुगलउपासना', verseCount: 40 },
  { id: 14, title: 'अध्यायः १४', summary: 'वैकुण्ठलोकवर्णनम्', verseCount: 44 },
  { id: 15, title: 'अध्यायः १५', summary: 'अम्बरीषचरितम् दुर्वासःप्रसङ्गः', verseCount: 50 },
  { id: 16, title: 'अध्यायः १६', summary: 'सुदर्शनचक्रमाहात्म्यम्', verseCount: 31 },
  { id: 17, title: 'अध्यायः १७', summary: 'पुरुषोत्तममासमाहात्म्यम्', verseCount: 46 },
  { id: 18, title: 'अध्यायः १८', summary: 'अन्नदानमाहात्म्यम् जीवदया', verseCount: 38 },
  { id: 19, title: 'अध्यायः १९', summary: 'तीर्थराजप्रयागमाहात्म्यम्', verseCount: 42 },
  { id: 20, title: 'अध्यायः २०', summary: 'काशीपुरीमाहात्म्यम् विश्वेश्वरस्तोत्रम्', verseCount: 36 },
  { id: 21, title: 'अध्यायः २१', summary: 'गोसेवामाहात्म्यम् सुरभिपूजनम्', verseCount: 39 },
  { id: 22, title: 'अध्यायः २२', summary: 'सत्सङ्गमाहात्म्यम् भवसिन्धुतारकम्', verseCount: 41 },
  { id: 23, title: 'अध्यायः २३', summary: 'अष्टाक्षरमन्त्रमाहात्म्यम्', verseCount: 33 },
  { id: 24, title: 'अध्यायः २४', summary: 'सर्वपापप्रायश्चित्तविधानम्', verseCount: 47 },
  { id: 25, title: 'अध्यायः २५', summary: 'वैष्णवधर्मलक्षणम् आचारनिर्णयः', verseCount: 53 },
  { id: 26, title: 'अध्यायः २६', summary: 'ब्रह्मखण्डसमाप्तिः फलश्रुतिः', verseCount: 38 }
];

// अध्यायसूच्युत्पादकः
const lakshmiChapterIds = new Set(lakshmi.chapters.map(chapter => chapter.id));

export function hasSectionChapter(bookId: string, section: Khanda, chapter: number): boolean {
  if (!Number.isSafeInteger(chapter)) return false;
  if (bookId === lakshmiId) return section.id === lakshmi.section.id && lakshmiChapterIds.has(chapter);
  const start = (section.startAdhyayaOffset ?? 0) + 1;
  return chapter >= start && chapter < start + section.totalAdhyayas;
}

export function getAdhyayasForKhanda(khanda: Khanda, granthaId?: string): Adhyaya[] {
  const work = manjariWork(granthaId);
  if (work) {
    return khanda.id === 1
      ? [{ id: 1, title: work.chapterTitle, summary: '', sourceClosing: work.closing, verseCount: work.recordCount }]
      : [];
  }
  if (granthaId === dharaId) {
    return khanda.id === dhara.section.id ? dhara.chapters.map(chapter => ({
      id: chapter.id,
      title: chapter.title,
      summary: chapter.opening,
      verseCount: chapter.verseCount,
      sourceHeading: chapter.opening,
      sourceClosing: chapter.closing,
    })) : [];
  }
  if (granthaId === lakshmiId) {
    return khanda.id === lakshmi.section.id ? lakshmi.chapters.map(chapter => ({
      id: chapter.id,
      title: chapter.title,
      summary: chapter.ordinal !== chapter.title ? chapter.ordinal : 'तन्त्रार्थसङ्ग्रहः',
      verseCount: chapter.verseCount,
      sourceHeading: chapter.ordinal,
      sourceClosing: chapter.closing,
    })) : [];
  }
  if (granthaId === naradaId) {
    const ratra = naradaBook.ratras.find((r) => r.id === khanda.id);
    return ratra ? ratra.chapters.map((chapter) => ({
      id: chapter.id,
      title: chapter.title,
      summary: `${ratra.title} · ${chapter.verseCount} श्लोकाः`,
      verseCount: chapter.verseCount,
      sourceClosing: chapter.closing,
    })) : [];
  }
  if (granthaId === harivamshaId) {
    const counts = (khanda as { chapterVerses?: number[] }).chapterVerses;
    return Array.from({ length: khanda.totalAdhyayas }, (_, index) => {
      const ch = index + 1;
      const vc = counts?.[index] ?? 0;
      return {
        id: ch,
        title: `अध्यायः ${ch}`,
        summary: vc > 0 ? `${vc} श्लोकाः` : '',
        verseCount: vc,
      };
    });
  }
  if (granthaId === 'ananga-manjari-samputika') {
    const laharis = [
      { id: 1, title: 'प्रथमा लहरी — शक्तितत्त्वविचारः', englishTitle: 'প্রথমা লহরী — শক্তিতত্ত্ববিচার · Prathama-laharī · Śakti-tattva-vicāra', verseCount: 46 },
      { id: 2, title: 'द्वितीया लहरी — रसकौतुकम्', englishTitle: 'দ্বিতীয়া লহরী — রসকौतुक · Dvitīyā-laharī · Rasa-kautuka', verseCount: 61 },
      { id: 3, title: 'तृतीया लहरी — यूथविवरणा', englishTitle: 'তৃতীয়া লহরী — যূথবিবরণা · Tṛtīyā-laharī · Yūtha-vivaraṇā', verseCount: 33 },
      { id: 4, title: 'चतुर्थी लहरी — यूथविवरणा (सम्प्रार्थना च)', englishTitle: 'চতুর্থী লহরী — যূথবিবরণা · Caturthā-laharī · Yūtha-vivaraṇā & Samprārthanā', verseCount: 45 },
    ];
    return khanda.id === 1
      ? laharis.map((l) => ({
          id: l.id,
          title: l.title,
          sanskritTitle: l.title,
          englishTitle: l.englishTitle,
          summary: l.englishTitle,
          verseCount: l.verseCount,
        }))
      : [];
  }
  if (granthaId === 'katha-up') {
    const kathaMeta: Record<number, { id: number; title: string; sanskritTitle: string; englishTitle: string; summary: string; verseCount: number; sourceHeading?: string; sourceClosing?: string }[]> = {
      1: [
        {
          id: 1,
          title: 'प्रथमाध्याये प्रथमा वल्ली',
          sanskritTitle: 'प्रथमाध्याये प्रथमा वल्ली',
          englishTitle: 'Adhyāya I · Prathamā Vallī (29 Mantras)',
          sourceHeading: 'शान्तिपाठः — ॐ सह नाववतु । सह नौ भुनक्तु । सहवीर्यं करवावहै । तेजस्वि नावधीतमस्तु । मा विद्विषावहै । ॐ शान्तिः शान्तिः शान्तिः ॥',
          summary: 'नचिकेतो यमगृहप्रवेशः, तिस्रो रात्रीरनशनम्, त्रिवरप्रदानं च।',
          verseCount: 29,
        },
        {
          id: 2,
          title: 'प्रथमाध्याये द्वितीया वल्ली',
          sanskritTitle: 'प्रथमाध्याये द्वितीया वल्ली',
          englishTitle: 'Adhyāya I · Dvitīyā Vallī (25 Mantras)',
          summary: 'श्रेयःप्रेयोविवेकः, ओंकारमहिमा, आत्मनः नित्यत्वं च।',
          verseCount: 25,
        },
        {
          id: 3,
          title: 'प्रथमाध्याये तृतीया वल्ली',
          sanskritTitle: 'प्रथमाध्याये तृतीया वल्ली',
          englishTitle: 'Adhyāya I · Tṛtīyā Vallī (17 Mantras)',
          summary: 'आत्मरथरूपकम्, इन्द्रियादिपरम्परा, उत्तिष्ठत जाग्रत इति उपदेशश्च।',
          verseCount: 17,
        },
      ],
      2: [
        {
          id: 1,
          title: 'द्वितीयाध्याये प्रथमा वल्ली',
          sanskritTitle: 'द्वितीयाध्याये प्रथमा वल्ली',
          englishTitle: 'Adhyāya II · Prathamā Vallī (15 Mantras)',
          summary: 'प्रत्यगात्मदर्शनम्, अङ्गुष्ठमात्रः पुरुषः, अभेदज्ञानं च।',
          verseCount: 15,
        },
        {
          id: 2,
          title: 'द्वितीयाध्याये द्वितीया वल्ली',
          sanskritTitle: 'द्वितीयाध्याये द्वितीया वल्ली',
          englishTitle: 'Adhyāya II · Dvitīyā Vallī (15 Mantras)',
          summary: 'हँसः शुचिषत्, अन्तरात्मन एकत्वम्, न तत्र सूर्यो भातीति परं ज्योतिश्च।',
          verseCount: 15,
        },
        {
          id: 3,
          title: 'द्वितीयाध्याये तृतीया वल्ली',
          sanskritTitle: 'द्वितीयाध्याये तृतीया वल्ली',
          englishTitle: 'Adhyāya II · Tṛtīyā Vallī (18 Mantras)',
          sourceClosing: 'इति श्रीकृष्णयजुर्वेदीय-कठोपनिषत् समाप्ता ॥ ॐ सह नाववतु । सह नौ भुनक्तु । सहवीर्यं करवावहै । तेजस्वि नावधीतमस्तु । मा विद्विषावहै । ॐ शान्तिः शान्तिः शान्तिः ॥',
          summary: 'ऊर्ध्वमूलः सनातनोऽश्वत्थः, योगलक्षणम्, अमृतत्वप्राप्तिश्च।',
          verseCount: 18,
        },
      ],
    };
    return kathaMeta[khanda.id] ?? [];
  }
  if (granthaId === 'isavasya-up') {
    return khanda.id === 1
      ? [
          {
            id: 1,
            title: 'ईशावास्योपनिषत् (अष्टादश मन्त्राः)',
            sanskritTitle: 'ईशावास्योपनिषत् (अष्टादश मन्त्राः)',
            englishTitle: 'Śrī Īśāvāsya Upaniṣad · 18 Mantras',
            sourceHeading: 'शान्तिपाठः — ॐ पूर्णमदः पूर्णमिदं पूर्णात् पूर्णमुदच्यते। पूर्णस्य पूर्णमादाय पूर्णमेवावशिष्यते॥',
            sourceClosing: 'इति श्रीशुक्लयजुर्वेदीया ईशावास्योपनिषत् समाप्ता ॥ ॐ शान्तिः शान्तिः शान्तिः ॥',
            summary: 'शान्तिपाठः (ॐ पूर्णमदः पूर्णमिदं...) सहिता अष्टादशमन्त्रात्मिका सम्पूर्णा उपनिषत्।',
            verseCount: 18,
          },
        ]
      : [];
  }
  if (granthaId === 'gita-govinda') {
    if (khanda.id !== 1) return [];
    const sargas: [number, string, string, number][] = [
      [1, 'प्रथमः सर्गः — सामोददामोदरः', 'Sarga I · Sāmoda-dāmodaraḥ · 49 Ślokas', 49],
      [2, 'द्वितीयः सर्गः — अक्लेशकेशवः', 'Sarga II · Akleśa-keśavaḥ · 21 Ślokas', 21],
      [3, 'तृतीयः सर्गः — मुग्धमधुसूदनः', 'Sarga III · Mugdha-madhusūdanaḥ · 16 Ślokas', 16],
      [4, 'चतुर्थः सर्गः — स्निग्धमधुसूदनः', 'Sarga IV · Snigdha-madhusūdanaḥ · 23 Ślokas', 23],
      [5, 'पञ्चमः सर्गः — साकाङ्क्षपुण्डरीकाक्षः', 'Sarga V · Sākāṅkṣa-puṇḍarīkākṣaḥ · 20 Ślokas', 20],
      [6, 'षष्ठः सर्गः — धन्यवैकुण्ठः', 'Sarga VI · Dhanya-vaikuṇṭhaḥ · 12 Ślokas', 12],
      [7, 'सप्तमः सर्गः — विप्रलब्धावर्णनं (नागरनारायणः)', 'Sarga VII · Vipralabdhā-varṇanam (Nāgara-nārāyaṇaḥ) · 42 Ślokas', 42],
      [8, 'अष्टमः सर्गः — विलक्षलक्ष्मीपतिः', 'Sarga VIII · Vilakṣa-lakṣmīpatiḥ · 11 Ślokas', 11],
      [9, 'नवमः सर्गः — मुग्धमुकुन्दः', 'Sarga IX · Mugdha-mukundaḥ · 11 Ślokas', 11],
      [10, 'दशमः सर्गः — चतुरचतुर्भुजः', 'Sarga X · Catura-caturbhujaḥ · 16 Ślokas', 16],
      [11, 'एकादशः सर्गः — सानन्ददामोदरः', 'Sarga XI · Sānanda-dāmodaraḥ · 36 Ślokas', 36],
      [12, 'द्वादशः सर्गः — सुप्रीतपीताम्बरः', 'Sarga XII · Suprīta-pītāmbaraḥ · 32 Ślokas', 32],
    ];
    return sargas.map(([id, title, englishTitle, verseCount]) => ({
      id,
      title,
      sanskritTitle: title,
      englishTitle,
      sourceHeading: id === 1 ? '॥ श्रीगीतगोविन्दमहाकाव्यम् · प्रथमः सर्गः ॥' : `॥ ${title} ॥`,
      sourceClosing: id === 12 ? 'इति श्रीजयदेवकृतौ श्रीगीतगोविन्दमहाकाव्ये सुप्रीतपीताम्बरो नाम द्वादशः सर्गः समाप्तः ॥' : `॥ ${title} समाप्तः ॥`,
      summary: `${englishTitle} — देवनागरी + IAST`,
      verseCount,
    }));
  }
  if (granthaId === 'lalita-madhava') {
    if (khanda.id !== 1) return [];
    const ankas: [number, string, string, number][] = [
      [1, 'प्रथमोऽङ्कः — सायमुत्सवः', 'Aṅka I · Sāyam-utsavaḥ · 160 Units', 160],
      [2, 'द्वितीयोऽङ्कः — शङ्खचूडवधः', 'Aṅka II · Śaṅkhacūḍa-vadhaḥ · 157 Units', 157],
      [3, 'तृतीयोऽङ्कः — उन्मत्तराधिकः', 'Aṅka III · Unmatta-rādhikaḥ · 136 Units', 136],
      [4, 'चतुर्थोऽङ्कः — श्रीराधाभिसारः', 'Aṅka IV · Śrī Rādhābhisāraḥ · 163 Units', 163],
      [5, 'पञ्चमोऽङ्कः — श्रीचन्द्रावलीलाभः', 'Aṅka V · Śrī Candrāvalī-lābhaḥ · 153 Units', 153],
      [6, 'षष्ठोऽङ्कः — श्रीललितोपलब्धिः', 'Aṅka VI · Śrī Lalitopalabdhiḥ · 163 Units', 163],
      [7, 'सप्तमोऽङ्कः — नववृन्दावनसङ्गमः', 'Aṅka VII · Nava-vṛndāvana-saṅgamaḥ · 163 Units', 163],
      [8, 'अष्टमोऽङ्कः — नववृन्दावनविहारः', 'Aṅka VIII · Nava-vṛndāvana-vihāraḥ · 126 Units', 126],
      [9, 'नवमोऽङ्कः — चित्रदर्शनः', 'Aṅka IX · Citra-darśanaḥ · 215 Units', 215],
      [10, 'दशमोऽङ्कः — पूर्णमनोरथः', 'Aṅka X · Pūrṇa-manorathaḥ · 264 Units', 264],
    ];
    return ankas.map(([id, title, englishTitle, verseCount]) => ({
      id,
      title,
      sanskritTitle: title,
      englishTitle,
      sourceHeading: id === 1 ? '॥ श्रीश्रीकृष्णचैतन्यचन्द्राय नमः ॥' : `॥ ${title} ॥`,
      sourceClosing: `इति श्रीश्रीललितमाधवनाटके ${title} सम्पूर्णः ॥`,
      summary: `${englishTitle} — देवनागरी + IAST`,
      verseCount,
    }));
  }
  if (granthaId === 'madhava-mahotsava') {
    if (khanda.id !== 1) return [];
    const ullasas: [number, string, string, number][] = [
      [1, 'प्रथमः उल्लासः — उत्सुकराधिकः', 'Ullāsa I · Utsuka-rādhikaḥ · 144 Ślokas', 144],
      [2, 'द्वितीयः उल्लासः — उन्मन्युराधिकः', 'Ullāsa II · Unmanyu-rādhikaḥ · 106 Ślokas', 106],
      [3, 'तृतीयः उल्लासः — उत्फुल्लराधिकः', 'Ullāsa III · Utphulla-rādhikaḥ · 119 Ślokas', 119],
      [4, 'चतुर्थः उल्लासः — उद्द्योतराधिकः', 'Ullāsa IV · Uddyota-rādhikaḥ · 111 Ślokas', 111],
      [5, 'पञ्चमः उल्लासः — उदितराधिकः', 'Ullāsa V · Udita-rādhikaḥ · 97 Ślokas', 97],
      [6, 'षष्ठः उल्लासः — उन्नतराधिकः', 'Ullāsa VI · Unnata-rādhikaḥ · 148 Ślokas', 148],
      [7, 'सप्तमः उल्लासः — उत्सिक्तराधिकः', 'Ullāsa VII · Utsikta-rādhikaḥ · 168 Ślokas', 168],
      [8, 'अष्टमः उल्लासः — उज्ज्वलराधिकः', 'Ullāsa VIII · Ujjvala-rādhikaḥ · 173 Ślokas', 173],
      [9, 'नवमः उल्लासः — उन्मदराधिकः', 'Ullāsa IX · Unmada-rādhikaḥ · 106 Ślokas', 106],
    ];
    return ullasas.map(([id, title, englishTitle, verseCount]) => ({
      id,
      title,
      sanskritTitle: title,
      englishTitle,
      sourceHeading: id === 1 ? '॥ श्रीराधाश्यामसुन्दराभ्यां नमः ॥' : `॥ ${title} ॥`,
      sourceClosing: `इति श्रीराधाभिषेकचरिते श्रीमाधवमहोत्सवनाम्नि महाकाव्ये ${title} सम्पूर्णः ॥`,
      summary: `${englishTitle} — देवनागरी + IAST`,
      verseCount,
    }));
  }
  if (granthaId === 'lalita-madhava') {
    if (khanda.id !== 1) return [];
    const ankas: [number, string, string, number][] = [
      [1, 'प्रथमोऽङ्कः — सायमुत्सवः', 'Aṅka I · Sāyam-utsavaḥ · 160 Units', 160],
      [2, 'द्वितीयोऽङ्कः — शङ्खचूडवधः', 'Aṅka II · Śaṅkhacūḍa-vadhaḥ · 157 Units', 157],
      [3, 'तृतीयोऽङ्कः — उन्मत्तराधिकः', 'Aṅka III · Unmatta-rādhikaḥ · 136 Units', 136],
      [4, 'चतुर्थोऽङ्कः — श्रीराधाभिसारः', 'Aṅka IV · Śrī Rādhābhisāraḥ · 163 Units', 163],
      [5, 'पञ्चमोऽङ्कः — श्रीचन्द्रावलीलाभः', 'Aṅka V · Śrī Candrāvalī-lābhaḥ · 153 Units', 153],
      [6, 'षष्ठोऽङ्कः — श्रीललितोपलब्धिः', 'Aṅka VI · Śrī Lalitopalabdhiḥ · 163 Units', 163],
      [7, 'सप्तमोऽङ्कः — नववृन्दावनसङ्गमः', 'Aṅka VII · Nava-vṛndāvana-saṅgamaḥ · 163 Units', 163],
      [8, 'अष्टमोऽङ्कः — नववृन्दावनविहारः', 'Aṅka VIII · Nava-vṛndāvana-vihāraḥ · 126 Units', 126],
      [9, 'नवमोऽङ्कः — चित्रदर्शनः', 'Aṅka IX · Citra-darśanaḥ · 215 Units', 215],
      [10, 'दशमोऽङ्कः — पूर्णमनोरथः', 'Aṅka X · Pūrṇa-manorathaḥ · 264 Units', 264],
    ];
    return ankas.map(([id, title, englishTitle, verseCount]) => ({
      id,
      title,
      sanskritTitle: title,
      englishTitle,
      sourceHeading: id === 1 ? '॥ श्रीश्रीकृष्णचैतन्यचन्द्राय नमः ॥' : `॥ ${title} ॥`,
      sourceClosing: `इति श्रीश्रीललितमाधवनाटके ${title} सम्पूर्णः ॥`,
      summary: `${englishTitle} — देवनागरी + IAST`,
      verseCount,
    }));
  }
  if (granthaId === 'meera-sudha-sindhu') {
    if (khanda.id !== 1) return [];
    const vibhagas: [number, string, string, number][] = [
      [1, 'विरह के पद', 'Viraha ke Pada · 162 Padas', 162],
      [2, 'स्वजीवन के पद', 'Svajīvana ke Pada · 81 Padas', 81],
      [3, 'प्रार्थना-विनय के पद', 'Prārthanā-Vinaya ke Pada · 117 Padas', 117],
      [4, 'निश्चय के पद', 'Niścaya ke Pada · 93 Padas', 93],
      [5, 'वर्षा के पद', 'Varṣā ke Pada · 41 Padas', 41],
      [6, 'प्रेमालाप के पद', 'Premālāpa ke Pada · 65 Padas', 65],
      [7, 'दर्शनानन्द के पद', 'Darśanānanda ke Pada · 65 Padas', 65],
      [8, 'ब्रजभाव के पद', 'Brajabhāva ke Pada · 378 Padas', 378],
      [9, 'सत्संग-उपदेश के पद', 'Satsaṅga-Upadeśa ke Pada · 96 Padas', 96],
      [10, 'अभिलाषा के पद', 'Abhilāṣā ke Pada · 16 Padas', 16],
      [11, 'सद्गुरु-महिमा के पद', 'Sadguru-Mahimā ke Pada · 22 Padas', 22],
      [12, 'नाम-माहात्म्य के पद', 'Nāma-Māhātmya ke Pada · 24 Padas', 24],
      [13, 'होरी के पद', 'Horī ke Pada · 47 Padas', 47],
      [14, 'जोगी के पद', 'Jogī ke Pada · 33 Padas', 33],
      [15, 'मुरली के पद', 'Muralī ke Pada · 38 Padas', 38],
      [16, 'प्रकीर्ण के पद', 'Prakīrṇa ke Pada · 34 Padas', 34],
    ];
    return vibhagas.map(([id, title, englishTitle, verseCount]) => ({
      id,
      title,
      sanskritTitle: title,
      englishTitle,
      sourceHeading: `॥ ${title} ॥`,
      sourceClosing: `इति श्रीमीराँसुधासिन्धौ ${title} सम्पूर्णाः ॥`,
      summary: `${englishTitle} — देवनागरी + IAST`,
      verseCount,
    }));
  }
  if (granthaId === 'meera-brihat-padavali-1') {
    const satakas: [number, string, string, number][] = [
      [1, 'प्रथम शतक (पद १–१००)', 'Śataka I · Padas 1–100 (100 Padas)', 100],
      [2, 'द्वितीय शतक (पद १०१–२००)', 'Śataka II · Padas 101–200 (100 Padas)', 100],
      [3, 'तृतीय शतक (पद २०१–३००)', 'Śataka III · Padas 201–300 (100 Padas)', 100],
      [4, 'चतुर्थ शतक (पद ३०१–४००)', 'Śataka IV · Padas 301–400 (100 Padas)', 100],
      [5, 'पञ्चम शतक (पद ४०१–५००)', 'Śataka V · Padas 401–500 (100 Padas)', 100],
      [6, 'षष्ठ शतक (पद ५०१–६००)', 'Śataka VI · Padas 501–600 (100 Padas)', 100],
      [7, 'सप्तम शतक (पद ६०१–६६३)', 'Śataka VII · Padas 601–663 (63 Padas)', 63],
    ];
    return satakas.map(([id, title, englishTitle, verseCount]) => ({
      id,
      title,
      sanskritTitle: title,
      englishTitle,
      sourceHeading: `॥ ${title} ॥`,
      sourceClosing: `इति श्रीमीराँबृहत्पदावल्यां (प्रथमभागे) ${title} समाप्तम् ॥`,
      summary: `${englishTitle} — देवनागरी + IAST`,
      verseCount,
    }));
  }
  if (granthaId === 'meera-brihat-padavali-2') {
    const sections: [number, string, string, number][] = [
      [1, 'प्रथम खण्ड (पद १–१००)', 'Part I · Padas 1–100 (100 Padas)', 100],
      [2, 'द्वितीय खण्ड (पद १०१–२००)', 'Part II · Padas 101–200 (100 Padas)', 100],
      [3, 'तृतीय खण्ड (पद २०१–२१५)', 'Part III · Padas 201–215 (15 Padas)', 15],
    ];
    return sections.map(([id, title, englishTitle, verseCount]) => ({
      id,
      title,
      sanskritTitle: title,
      englishTitle,
      sourceHeading: `॥ ${title} ॥`,
      sourceClosing: `इति श्रीमीराँबृहत्पदावल्यां (द्वितीयभागे) ${title} समाप्तम् ॥`,
      summary: `${englishTitle} — देवनागरी + IAST`,
      verseCount,
    }));
  }
  if (granthaId === 'brahma-samhita') {
    return khanda.id === 1
      ? [
          {
            id: 1,
            title: 'पञ्चमोऽध्यायः — गोविन्दस्तुतिः (ब्रह्मसंहिता)',
            sanskritTitle: 'पञ्चमोऽध्यायः — गोविन्दस्तुतिः (ब्रह्मसंहिता)',
            englishTitle: 'Adhyāya V · Govinda-stuti (62 Verses)',
            sourceHeading: '॥ श्रीब्रह्मसंहिता · पञ्चमोऽध्यायः ॥',
            sourceClosing: 'इति श्रीब्रह्मसंहितायां पञ्चमोऽध्यायः सम्पूर्णः ॥',
            summary: 'भगवतः श्रीकृष्णस्य (गोविन्दस्य) परमतत्त्वनिरूपणं, सृष्टिक्रमः, गोलोकवैभवं, गोविन्दस्तुतिः, पञ्चश्लोकी च (६२ श्लोकाः)।',
            verseCount: 62,
          },
        ]
      : [];
  }
  if (granthaId === 'upadesamrta') {
    return khanda.id === 1
      ? [
          {
            id: 1,
            title: 'श्रीउपदेशामृतम् (एकादश श्लोकाः)',
            sanskritTitle: 'श्रीउपदेशामृतम् (एकादश श्लोकाः)',
            englishTitle: 'Śrī Upadeśāmṛta · 11 Verses by Śrī Rūpa Gosvāmī',
            sourceClosing: 'इति श्रीमद्रूपगोस्वामिप्रभुपादविरचितं श्रीउपदेशामृतं सम्पूर्णम् ॥',
            summary: 'श्रीरूपगोस्वामिविरचितम् एकादशश्लोकात्मकं भक्तिरसशास्त्रम्।',
            verseCount: 11,
          },
        ]
      : [];
  }
  if (granthaId === 'kalisantaranopanisad' || isKalisantaranaYajurvedaSection(granthaId, khanda.id)) {
    return (khanda.id === 1 || granthaId === 'yajurveda')
      ? [
          {
            id: 1,
            title: 'श्रीकलिसन्तरणोपनिषत् (सम्पूर्णपाठः)',
            sanskritTitle: 'श्रीकलिसन्तरणोपनिषत् (सम्पूर्णपाठः)',
            englishTitle: 'Śrī Kalisantaraṇopaniṣad (Complete Text)',
            summary: 'नारद-ब्रह्मसंवादः — षोडशनाममहामन्त्रः, मङ्गलाचरणं शान्तिपाठौ च',
            verseCount: 8,
          },
        ]
      : [];
  }
  if (granthaId === 'mahabharata') {
    return Array.from({ length: khanda.totalAdhyayas }, (_, i) => ({
      id: i + 1,
      title: `अध्यायः ${i + 1}`,
      summary: `महाभारतम् — ${khanda.name} — अध्यायः ${i + 1}`,
      verseCount: 40
    }));
  }
  if (granthaId === 'bhagavad-gita') {
    const offset = khanda.startAdhyayaOffset || 0;
    return Array.from({ length: khanda.totalAdhyayas }, (_, i) => {
      const chapNum = offset + i + 1;
      const att = (gitaAttestation as any[]).find((a: any) => a.chapter === chapNum);
      const sanskritTitle = att ? att.sanskritTitle : `अध्यायः ${chapNum}`;
      const englishTitle = att ? att.englishTitle : '';
      const titleSummary = att ? `${att.title} — ${englishTitle}` : `अध्यायः ${chapNum}`;
      return {
        id: chapNum,
        title: `अध्यायः ${chapNum} — ${sanskritTitle}`,
        summary: titleSummary,
        verseCount: GITA_VERSE_COUNTS[chapNum] || 40,
        sanskritTitle,
        englishTitle,
        sha256Hash: att ? att.sha256Hash : undefined,
        anchorTxHash: att ? att.anchorTxHash : undefined,
        anchorBlock: att ? att.anchorBlock : undefined,
        masterMerkleRoot: att ? att.masterMerkleRoot : undefined
      };
    });
  }

  if (khanda.id === 4 && khanda.totalAdhyayas === 26) {
    return BRAHMA_KHANDA_ADHYAYAS;
  }
  return Array.from({ length: khanda.totalAdhyayas }, (_, i) => {
    const chapNum = i + 1;
    let summary = `${khanda.name} — भगवन्माहात्म्य-पुण्यकथा-प्रसङ्गः`;
    if (chapNum === 1) summary = `मङ्गलाचरणम् तथा विषयप्रवेशः`;
    else if (chapNum === khanda.totalAdhyayas) summary = `${khanda.name} सम्पूर्णसमाप्तिः फलश्रुतिश्च`;

    return {
      id: chapNum,
      title: `अध्यायः ${chapNum}`,
      summary,
      verseCount: 30 + ((chapNum * 7) % 25)
    };
  });
}

// १. श्रीपद्मपुराणम् — ब्रह्मखण्डः (अध्यायः २)
export const CHAPTER_2_VERSES: Verse[] = [
  {
    num: 1,
    shloka: 'सूत उवाच —\nयथा दृष्टं मया पूर्वं व्यासेन कथितं तथा ।\nशृणुध्वं मुनयः सर्वे पापनाशनमुत्तमम् ॥ १ ॥',
    anvaya: 'सूतः उवाच — मया पूर्वं यथा दृष्टं व्यासेन तथा कथितं, हे मुनयः सर्वे पापनाशनम् उत्तमं शृणुध्वम्॥'
  },
  {
    num: 2,
    shloka: 'यश्चाम्बुलेपनं कुर्यात्सङ्क्षेपाच्छृणु जैमिने ।\nतस्य पुण्यमहं वच्मि मन्दिरे जगतीपतेः ॥ २ ॥',
    anvaya: 'हे जैमिने! यः जगतीपतेः मन्दिरे अम्बुलेपनं कुर्यात्, तस्य पुण्यं अहं संक्षेपात् वच्मि शृणु॥'
  },
  {
    num: 3,
    shloka: 'तत्र यावन्ति पश्यन्ति रजांसि च द्विजोत्तम ।\nतावत्कल्पसहस्राणि स वसेद्विष्णुमन्दिरे ॥ ३ ॥',
    anvaya: 'द्विजोत्तम! तत्र यावन्ति रजांसि पश्यन्ति (मार्जयन्ति), तावत् कल्पसहस्राणि सः विष्णुमन्दिरे वसेत्॥'
  },
  {
    num: 4,
    shloka: 'सम्मार्जनं हरेर्गेहे यः करोति दिने दिने ।\nस सर्वपापनिर्मुक्तो याति विष्णोः परं पदम् ॥ ४ ॥',
    anvaya: 'यः दिने दिने हरेः गेहे सम्मार्जनं करोति, सः सर्वपापनिर्मुक्तः विष्णोः परं पदं याति॥'
  },
  {
    num: 5,
    shloka: 'दीपं प्रज्वालयेद्यस्तु विष्णोरग्रे सुभक्तितः ।\nअन्धकारं विनिर्मथ्य स याति परमां गतिम् ॥ ५ ॥',
    anvaya: 'यः तु सुभक्तितः विष्णोः अग्रे दीपं प्रज्वालयेत्, सः अन्धकारं विनिर्मथ्य परमां गतिं याति॥'
  }
];

// २. श्रीभक्तिरसामृतसिन्धुः (रूपगोस्वामिविरचितः)
export const BHAKTI_RASAMRTA_VERSES: Verse[] = [
  {
    num: 1,
    shloka: 'अन्याभिलाषिताशून्यं ज्ञानकर्माद्यनावृतम् ।\nआनुकूल्येन कृष्णानुशीलनं भक्तिरुत्तमा ॥ १ ॥',
    anvaya: 'अन्याभिलाषिता-शून्यम्, ज्ञान-कर्म-आदि-अनावृतम्, आनुकूल्येन कृष्ण-अनुशीलनम् उत्तमा भक्तिः उच्यते॥'
  },
  {
    num: 2,
    shloka: 'क्लेशापहारिणी शुभदा मोक्षलघुताकारिणी ।\nसुदुर्लभा सान्द्रानन्दविशेषात्मा श्रीकृष्णाकर्षिणी च सा ॥ २ ॥',
    anvaya: 'सा भक्तिः क्लेशापहारिणी, शुभदा, मोक्षलघुताकारिणी, सुदुर्लभा, सान्द्रानन्दविशेषात्मा, श्रीकृष्ण-आकर्षिणी च अस्ति॥'
  },
  {
    num: 3,
    shloka: 'सर्वोपाधिविनिर्मुक्तं तत्परत्वेन निर्मलम् ।\nहृषीकेण हृषीकेशसेवनं भक्तिरुच्यते ॥ ३ ॥',
    anvaya: 'सर्व-उपाधि-विनिर्मुक्तम्, तत्-परत्वेन निर्मलम्, हृषीकेण हृषीकेश-सेवनं भक्तिः उच्यते॥'
  }
];

// ३. श्रीमती मीराबाई पदावली
export const MIRABAI_VERSES: Verse[] = [
  {
    num: 1,
    shloka: 'मेरे तो गिरधर गोपाल दूसरो न कोई ।\nजाके सिर मोर मुकुट मेरो पति सोई ॥ १ ॥',
    anvaya: 'मेरो तु गिरधर गोपालः अस्ति, अन्यः कोऽपि नास्ति। यस्य शिरे मयूरमुकुटम् अस्ति, स एव मम प्राणपतिः॥'
  },
  {
    num: 2,
    shloka: 'तात मात भ्रात बन्धु आपनो न कोई ।\nछाँड़ि दई कुल की कानि कहा करिहै कोई ॥ २ ॥',
    anvaya: 'तातः माता भ्राता बन्धुः कोऽपि मम नास्ति। कुलस्य मर्यादा त्यक्ता, अधुना कः किं करिष्यति?॥'
  },
  {
    num: 3,
    shloka: 'सन्तन ढिग बैठि बैठि लोकलाज खोई ।\nअँसुवन जल सींचि सींचि प्रेम-बेलि बोई ॥ ३ ॥',
    anvaya: 'साधूनां समीपे उपविश्य लोकलाजा त्यक्ता। अश्रुजलेन वारं वारं सिञ्चित्वा प्रेमलता रोपिता॥'
  },
  {
    num: 4,
    shloka: 'दधि मथि घृत काढ़ि लियौ डारि दई छोई ।\nभगत देखि राजी भई जगत देखि रोई ॥ ४ ॥',
    anvaya: 'दधि मथित्वा सारभूतं घृतं गृहीतम्, असारं तक्रं त्यक्तम्। भक्तं दृष्ट्वा प्रसन्ना, संसृतिं दृष्ट्वा अश्रुमुक्ता॥'
  },
  {
    num: 5,
    shloka: 'दासी मीरा लाल गिरधर तारो अब मोई ।\nशरण गहे की लाज राखो जनम-मरण निवारो ॥ ५ ॥',
    anvaya: 'दासी मीरा लाल गिरधरं प्रार्थयति — मां तारयतु, शरणागतायाः रक्षां कुरुत, संसारचक्रं निवारयतु॥'
  }
];

// ४. श्रीचैतन्यचरितामृतम् (कृष्णदासकविराजगोस्वामिविरचितम्)
export const CAITANYA_CARITAMRTA_VERSES: Verse[] = [
  {
    num: 1,
    shloka: 'जय जय श्रीचैतन्य जय नित्यानन्द ।\nजयाद्वैतचन्द्र जय गौरभक्तवृन्द ॥ १ ॥',
    anvaya: 'श्रीचैतन्यस्य जयः जयः, नित्यानन्दस्य जयः, अद्वैतचन्द्रस्य जयः, गौरभक्तवृन्दस्य जयः अस्तु॥'
  },
  {
    num: 2,
    shloka: 'वन्दे श्रीकृष्णचैतन्य-नित्यानन्दौ सहोदितौ ।\nगौडोदये पुष्पवन्तौ चित्रौ शन्दौ तमोनुदौ ॥ २ ॥',
    anvaya: 'गौडोदये सह उदितौ, चित्रौ, शं-दौ, तमोनुदौ, पुष्पवन्तौ श्रीकृष्णचैतन्य-नित्यानन्दौ अहं वन्दे॥'
  },
  {
    num: 3,
    shloka: 'कृपामृतं यत्प्लवयत्सविश्वं\nराधेति यन्नाम विभूषयन्तम् ।\nतं गौरचन्द्रं प्रणमामि भक्त्या\nप्रेमामृतार्णवनिमग्नचित्तम् ॥ ३ ॥',
    anvaya: 'यत् कृपामृतं सविश्वं प्लावयत्, यत् राधेति नाम विभूषयन्तम्, प्रेमामृत-अर्णव-निमग्न-चित्तं तं गौरचन्द्रं भक्त्या प्रणमामि॥'
  }
];

// ५. श्रीहरिवंशपुराणम्
export const HARIVAMSA_VERSES: Verse[] = [
  {
    num: 1,
    shloka: 'नारायणं नमस्कृत्य नरं चैव नरोत्तमम् ।\nदेवीं सरस्वतीं व्यासं ततो जयमुदीरयेत् ॥ १ ॥',
    anvaya: 'नारायणं नरोत्तमं नरं देवीं सरस्वतीं व्यासं च नमस्कृत्य ततः जयं उदीरयेत्॥'
  },
  {
    num: 2,
    shloka: 'जनमेजय उवाच —\nश्रुता मया महदाख्यानं भारताख्यानमुत्तमम् ।\nकथिता यत्र राजानः कुरुपाण्डवसंभवाः ॥ २ ॥',
    anvaya: 'जनमेजयः उवाच — मया उत्तमं भारताख्यानं महदाख्यानं श्रुतं, यत्र कुरुपाण्डवसंभवाः राजानः कथिताः॥'
  },
  {
    num: 3,
    shloka: 'हरिवंशस्य विस्तारं शंस मे द्विजसत्तम ।\nयन्मया न श्रुतं पूर्वं विष्णोर्माहात्म्यमुत्तमम् ॥ ३ ॥',
    anvaya: 'हे द्विजसत्तम! हरिवंशस्य विस्तारं मे शंस, यत् विष्णोः उत्तमं माहात्म्यं पूर्वं मया न श्रुतम्॥'
  }
];

// ६. श्रीमद्वाल्मीकीयरामायणम्
export const RAMAYANA_VERSES: Verse[] = [
  {
    num: 1,
    shloka: 'तपःस्वाध्यायिरतं तपस्वी वाग्विदां वरम् ।\nनारदं परिपप्रच्छ वाल्मीकिर्मुनिपुङ्गवम् ॥ १ ॥',
    anvaya: 'तपः-स्वाध्याय-निरतं वाग्विदां वरं मुनिपुङ्गवं नारदं तपस्वी वाल्मीकिः परिपप्रच्छ॥'
  },
  {
    num: 2,
    shloka: 'को न्वस्मिन्साम्प्रतं लोके गुणवान्कश्च वीर्यवान् ।\nधर्मज्ञश्च कृतज्ञश्च सत्यवाक्यो दृढव्रतः ॥ २ ॥',
    anvaya: 'अस्मिन् लोके साम्प्रतं कः नु गुणवान्, कः वीर्यवान्, धर्मज्ञः, कृतज्ञः, सत्यवाक्यः, दृढव्रतः च अस्ति?॥'
  },
  {
    num: 3,
    shloka: 'चारित्रेण च को युक्तः सर्वभूतेषु को हितः ।\nविद्वान्कः कः समर्थश्च कश्चैकप्रियदर्शनः ॥ ३ ॥',
    anvaya: 'कः चारित्रेण युक्तः, कः सर्वभूतेषु हितः, कः विद्वान्, कः समर्थः, कः च एकः प्रियदर्शनः अस्ति?॥'
  }
];

// ७. वेदाः (ऋग्वेद-मन्त्राः)
export const VEDA_SAMHITA_VERSES: Verse[] = [
  {
    num: 1,
    shloka: 'अग्निमीळे पुरोहितं यज्ञस्य देवमृत्विजम् ।\nहोतारं रत्नधातमम् ॥ १ ॥',
    anvaya: 'अहम् अग्निं ईळे, यः यज्ञस्य पुरोहितः, देवः, ऋत्विक्, होता, रत्नधातमः च अस्ति॥'
  },
  {
    num: 2,
    shloka: 'अग्निः पूर्वेभिरृषिभिरीड्यो नूतनैरुत ।\nस देवाँ एह वक्षति ॥ २ ॥',
    anvaya: 'अग्निः पूर्वेभिः ऋषिभिः उत नूतनैः ईड्यः अस्ति, सः देवान् इह आवक्षति॥'
  }
];

export const VEDA_UPANISAD_VERSES: Verse[] = [
  {
    num: 1,
    shloka: 'ॐ वाङ्मे मनसि प्रतिष्ठिता मनो मे वाचि प्रतिष्ठितम् ।\nआविरावीर्म एधि वेदस्य म आणीस्थः ॥ १ ॥',
    anvaya: 'ॐ — मे वाक् मनसि प्रतिष्ठिता अस्तु, मे मनः वाचि प्रतिष्ठितम् अस्तु, आविः मे आविः एधि, हे मनः-वाचौ मे वेदस्य आणी स्थः॥'
  },
  {
    num: 2,
    shloka: 'श्रुतं मे मा प्रहासीरनेनाधीतेनाहोरात्रान्सन्दधामि ।\nऋतं वदिष्यामि सत्यं वदिष्यामि तन्मामवतु ॥ २ ॥',
    anvaya: 'मे श्रुतं मा प्रहासीत्, अनेन अधीतेन अहोरात्रान् सन्दधामि, ऋतं वदिष्यामि, सत्यं वदिष्यामि, तत् माम् अवतु॥'
  }
];

// अध्यायश्लोक-प्रापकः
export async function getVersesForAdhyaya(
  granthaId?: string, 
  khandaId?: number, 
  adhyayaId: number = 1
): Promise<Verse[]> {
  if (manjariWork(granthaId)) {
    if (khandaId !== 1 || adhyayaId !== 1 || !granthaId) return [];
    const work = await loadManjariText(granthaId);
    return work?.verses.map(verse => ({ ...verse, anvaya: '' })) ?? [];
  }
  if (granthaId === dharaId) {
    if (khandaId !== dhara.section.id) return [];
    const loaders = [
      () => import('./radha-dhara/chapter-1.json'),
      () => import('./radha-dhara/chapter-2.json'),
      () => import('./radha-dhara/chapter-3.json'),
    ];
    const chapter = await loaders[adhyayaId - 1]?.();
    return chapter?.default.map(verse => ({ ...verse, anvaya: '' })) ?? [];
  }
  if (granthaId === lakshmiId) {
    if (khandaId !== lakshmi.section.id) return [];
    const { default: versesByChapter } = await import('./lakshmi-tantram-verses.json');
    const verses = versesByChapter[String(adhyayaId) as keyof typeof versesByChapter];
    return verses?.map(verse => ({ ...verse, anvaya: '' })) ?? [];
  }
  if (granthaId === naradaId) {
    const { default: versesByRatra } = await import('./narada-book-verses.json');
    const ratraMap = versesByRatra[String(khandaId) as keyof typeof versesByRatra] as Record<string, Array<{ num: number; shloka: string }>> | undefined;
    const verses = ratraMap?.[String(adhyayaId)];
    return verses?.map(verse => ({ ...verse, anvaya: '' })) ?? [];
  }

  // ०. श्रीमद्भगवद्गीता (७०१ श्लोकाः - कस्तूरी-प्रमाणीकृतम्)
  if (granthaId === 'bhagavad-gita') {
    const { default: gitaVerses } = await import('./gita.json');
    const chVerses = gitaVerses.filter((verse) => verse.chapter_number === adhyayaId);
    if (chVerses.length > 0) {
      return chVerses.map((verse) => ({
        num: verse.verse_number,
        padaWords: verse.word_meanings,
        shloka: verse.text ?? '',
        anvaya: '',
        transliteration: verse.transliteration ?? '',
      }));
    }
  }

  // १. श्रीपद्मपुराणम् — ब्रह्मखण्डः (अध्यायः २)
  if (granthaId === 'padma-purana' && khandaId === 4 && adhyayaId === 2) {
    return CHAPTER_2_VERSES;
  }
  
  // २. श्रीभक्तिरसामृतसिन्धुः
  if (granthaId === 'bhakti-rasamrta-sindhu') {
    return BHAKTI_RASAMRTA_VERSES;
  }

  // ३. श्रीमती मीराबाई पदावली
  if (granthaId === 'mirabai-padavali') {
    return MIRABAI_VERSES;
  }

  // ४. श्रीचैतन्यचरितामृतम्
  if (granthaId === 'caitanya-caritamrta') {
    return CAITANYA_CARITAMRTA_VERSES;
  }

  // ५. श्रीहरिवंशपुराणम्
  if (granthaId === harivamshaId) {
    return khandaId === 1 && adhyayaId === 1 ? HARIVAMSA_VERSES : [];
  }

  // ६. श्रीमद्वाल्मीकीयरामायणम् (Dynamically served per Kāṇḍa / Sarga)
  if (granthaId === 'ramayana') {
    return [];
  }

  // ७. वेदाः (संहिता / उपनिषद्)
  if (granthaId === 'rgveda' || granthaId === 'yajurveda' || granthaId === 'samaveda' || granthaId === 'atharvaveda') {
    if (((khandaId ?? 1) - 1) % 6 === 1) {
      return VEDA_UPANISAD_VERSES;
    }
    return VEDA_SAMHITA_VERSES;
  }

  // ८. श्रीपद्मपुराणम् — ब्रह्मखण्डः (अध्यायः १)
  if (khandaId === 4 && adhyayaId === 1) {
    return [
      {
        num: 1,
        shloka: 'नैमिषेऽनिमिषक्षेत्रे मुनयः शौनकादयः ।\nसत्रं स्वर्गाय लोकाय सहस्रसममासत ॥ १ ॥',
        anvaya: 'नैमिषे अनिमिषक्षेत्रे शौनकादयः मुनयः स्वर्गाय लोकाय सहस्रसमं सत्रम् आसत॥'
      },
      {
        num: 2,
        shloka: 'त एकदा तु मुनयः प्रातर्हुतहुताग्नयः ।\nसत्कृतं सूतमासीनं पप्रच्छुरिदमादरात् ॥ २ ॥',
        anvaya: 'एकदा तु ते मुनयः प्रातः हुतहुताग्नयः सत्कृतम् आसीनं सूतं आदरात् इदं पप्रच्छुः॥'
      }
    ];
  }

  // सार्वत्रिक-प्रामाणिक-श्लोकाः (Strict Shastric Danda & Devanagari Meter)
  return [
    {
      num: 1,
      shloka: 'अथातः प्रवक्ष्यामि शृणुध्वं मुनिपुङ्गवाः ।\nयत्कीर्तनात्प्रमुच्येत सर्वपापैर्न संशयः ॥ १ ॥',
      anvaya: 'हे मुनिपुङ्गवाः! अतः शृणुध्वम्, यत् कीर्तनात् सर्वपापैः प्रमुच्येत, अत्र संशयः न अस्ति॥'
    },
    {
      num: 2,
      shloka: 'धर्मं सत्यं तपः शौचं यत्र सर्वं प्रतिष्ठितम् ।\nतं देवं प्रणतोऽस्म्यद्य सर्वमङ्गलमङ्गलम् ॥ २ ॥',
      anvaya: 'यत्र धर्मं सत्यं तपः शौचं सर्वं प्रतिष्ठितम्, तं सर्वमङ्गलमङ्गलं देवम् अद्य अहं प्रणतः अस्मि॥'
    },
    {
      num: 3,
      shloka: 'य इदं पठते नित्यं भक्तियुक्तः समाहितः ।\nस याति परमां सिद्धिं विष्णोरनुचरो भवेत् ॥ ३ ॥',
      anvaya: 'यः समाहितः भक्तियुक्तः सन् इदं नित्यं पठते, सः परमां सिद्धिं याति, विष्णोः अनुचरः भवेत्॥'
    }
  ];
}
