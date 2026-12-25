import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { splitSpeakerLine, normalizeShastricPunctuation } from '../src/utils/versePresentation.mjs';

const origin = 'https://book.yugala.org';
const json = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const [template, verses, gitaChapters, archive, harivamshaParvas, vayu, vayuVerses, lakshmi, lakshmiVerses, naradaBook, naradaVerses, dhara, dharaPreface, manjariWorks, isavasyaData, upadesamrtaData, kathaData, brahmaData] = await Promise.all([
  readFile('dist/index.html', 'utf8'),
  json('../src/data/gita.json'),
  json('../src/data/chapters_18_attestation.json'),
  json('./archive-index.json'),
  json('../src/data/harivamsha-parvas.json'),
  json('../src/data/vayu-prakriyapada.json'),
  json('../src/data/vayu-prakriyapada-verses.json'),
  json('../src/data/lakshmi-tantram.json'),
  json('../src/data/lakshmi-tantram-verses.json'),
  json('../src/data/narada-book.json'),
  json('../src/data/narada-book-verses.json'),
  json('../src/data/radha-dhara/book.json'),
  json('../src/data/radha-dhara/preface.json'),
  json('../src/data/manjari-works/catalog.json'),
  json('../src/data/isavasya.json'),
  json('../src/data/upadesamrta.json'),
  json('../src/data/katha.json'),
  json('../src/data/brahma-samhita.json'),
]);
const books = {
  'rgveda': ['Ṛgveda', 'ऋग्वेदः', 'Rigveda'],
  'rgveda-sakala': ['Ṛgveda Saṁhitā · Śākala Śākhā', 'शाकलसंहिता (ऋग्वेदः)', 'Rigveda Shakala Samhita'],
  'samaveda': ['Sāmaveda', 'सामवेदः', 'Samaveda'],
  'yajurveda': ['Yajurveda (Śukla & Kṛṣṇa)', 'यजुर्वेदः', 'Yajurveda'],
  'atharvaveda': ['Atharvaveda', 'अथर्ववेदः', 'Atharvaveda'],
  'isavasya-up': ['Śrī Īśāvāsya Upaniṣad (Īśopaniṣad)', 'ईशावास्योपनिषत्', 'Isavasya Upanishad, Ishopanishad'],
  'katha-up': ['Śrī Kaṭhopaniṣad (Kaṭha Upaniṣad)', 'कठोपनिषद्', 'Kathopanisad, Katha Upanishad, Nachiketa'],
  'upadesamrta': ['Śrī Upadeśāmṛta', 'श्रीउपदेशामृतम्', 'Sri Upadesamrta, Nectar of Instruction'],
  'bhagavad-gita': ['Bhagavad Gītā', 'श्रीमद्भगवद्गीता', 'Bhagavad Gita'],
  mahabharata: ['Mahābhārata', 'श्रीमन्महाभारतम्', 'Mahabharata'],
  ramayana: ['Śrīmad Vālmīki Rāmāyaṇa', 'श्रीमद्वाल्मीकीयरामायणम्', 'Valmiki Ramayana, Ramayan, Adikavya'],
  'srimad-bhagavatam': ['Śrīmad Bhāgavatam', 'श्रीमद्भागवतमहापुराणम्', 'Srimad Bhagavatam'],
  'devi-bhagavatam': ['Śrīmad Devī Bhāgavatam Mahāpurāṇam', 'श्रीमद्देवीभागवतमहापुराणम्', 'Devi Bhagavatam, Srimad Devi Bhagavatam, Devi Gita, Prakritikhanda'],
  'shiva-purana': ['Śrī Śiva Mahāpurāṇam', 'शिवमहापुराणम्', 'Shiva Purana, Siva Purana, Shiva Mahapurana, Vidyeshvara, Rudra, Shatarudra, Kotirudra, Uma, Kailasa, Vayaviya'],
  'linga-purana': ['Śrī Liṅga Mahāpurāṇam', 'श्रीलिङ्गमहापुराणम्', 'Linga Purana, Linga Mahapurana, Purvabhaga, Uttarabhaga, Shaiva Purana'],
  'markandeya-purana': ['Śrī Mārkaṇḍeya Mahāpurāṇam', 'श्रीमार्कण्डेयमहापुराणम्', 'Markandeya Purana, Markandeya Mahapurana, Durga Saptashati, Devi Mahatmyam, Chandi Path, Aparajita Stuti'],
  'agni-purana': ['Śrī Agni Mahāpurāṇam', 'श्रीअग्निमहापुराणम्', 'Agni Purana, Agni Mahapurana, Agneya Purana, Srishti Prakarana, Markandeyopakhyana, Dhanurveda, Ayurveda, Yama Gita'],
  'brahmavaivarta-purana': ['Brahma-vaivarta Mahāpurāṇa', 'श्रीब्रह्मवैवर्तमहापुराणम्', 'Brahma-vaivarta Purana'],
  'narada-purana': ['Śrī Nāradīya Mahāpurāṇa', 'श्रीनारदीयमहापुराणम्', 'Narada Purana'],
  'garga-samhita': ['Śrī Garga Saṃhitā', 'श्रीगर्गसंहिता', 'Garga Samhita'],
  'brahma-samhita': ['Śrī Brahma-saṃhitā', 'श्रीब्रह्मसंहिता', 'Brahma Samhita, Govindam Adi Purusham'],
  'gita-govinda': ['Śrī Gīta-govinda', 'श्रीगीतगोविन्दम्', 'Gita Govinda, Gitagovinda, Jayadeva Goswami'],
  'lalita-madhava': ['Śrī Lalita-mādhava Nāṭakam', 'श्रीललितमाधवनाटकम्', 'Lalita Madhava Natakam, Rupa Goswami, Nataka'],
  'madhava-mahotsava': ['Śrī Mādhava-mahotsavam', 'श्रीमाधवमहोत्सवम्', 'Madhava Mahotsava, Jiva Goswami, Radhabhisheka'],
  'meera-sudha-sindhu': ['Mīrā-Sudhā-Sindhu', 'मीराँ-सुधा-सिन्धु', 'Meera Sudha Sindhu, Mirabai Padavali, 1312 Padas, Bhakti Poetry'],
  'meera-brihat-padavali-1': ['Mīrā Bṛhat Padāvalī (Part 1)', 'मीराँ बृहत्पदावली (भाग १)', 'Meera Brihat Padavali 1, Mira Brihat Padavali, 663 Padas, Raga, Tala, Mirabai'],
  'meera-brihat-padavali-2': ['Mīrā Bṛhat Padāvalī (Part 2)', 'मीराँ बृहत्पदावली (भाग २)', 'Meera Brihat Padavali 2, Mira Brihat Padavali Part 2, 215 Padas, Hastalikhita, Mirabai'],
  'padma-purana': ['Śrī Padma Mahāpurāṇa', 'श्रीपद्ममहापुराणम्', 'Padma Purana'],
  'visnu-purana': ['Śrī Viṣṇu Mahāpurāṇam', 'श्रीविष्णुमहापुराणम्', 'Vishnu Purana'],
  'vishnudharma': ['Śrī Viṣṇudharmāḥ', 'श्रीविष्णुधर्माः', 'Vishnudharma'],
  'brahma-purana': ['Śrī Brahma Mahāpurāṇam', 'श्रीब्रह्ममहापुराणम्', 'Brahma Purana, Brahma Mahapurana, Adibrahma, Gautami Mahatmya'],
  'matsya-purana': ['Śrī Matsya Mahāpurāṇam', 'श्रीमत्स्यमहापुराणम्', 'Matsya Purana, Matsya Mahapurana, Prayaga, Varanasi, Narmada, Vastu, Mahadana'],
  'ananga-manjari-samputika': ['Śrī-Śrī Anaṅga-Mañjarī-Sampuṭikā (Śrī Rāmacandra Gosvāmī)', 'श्रीश्रीअनङ्गमञ्जरीसम्पुटिका', 'Ananga Manjari Samputika'],
  'caitanya-caritamrta': ['Śrī Caitanya-caritāmṛta', 'श्रीचैतन्यचरितामृतम्', 'Caitanya Charitamrita, Chaitanya Charitamrita'],
  'kalisantaranopanisad': ['Śrī Kalisantaraṇopaniṣad', 'श्रीकलिसन्तरणोपनिषत्', 'Kalisantaranopanisad'],
};

const BOOK_COVERS = {
  'rgveda': '/book-art/rgveda-cover.webp',
  'rgveda-sakala': '/book-art/rgveda-cover.webp',
  'bhagavad-gita': '/book-art/bhagavad-gita-cover.webp',
  'mahabharata': '/book-art/mahabharata-cover.webp',
  'ramayana': '/book-art/ramayana-cover.webp',
  'srimad-bhagavatam': '/book-art/srimad-bhagavatam-cover.webp',
  'devi-bhagavatam': '/book-art/devi-bhagavatam-cover.webp',
  'shiva-purana': '/book-art/shiva-purana-cover.webp',
  'linga-purana': '/book-art/linga-purana-cover.webp',
  'markandeya-purana': '/book-art/markandeya-purana-cover.webp',
  'agni-purana': '/book-art/agni-purana-cover.webp',
  'brahmavaivarta-purana': '/book-art/brahmavaivarta-purana-cover.webp',
  'narada-purana': '/book-art/narada-purana-cover.webp',
  'garga-samhita': '/book-art/garga-samhita-cover.webp',
  'brahma-samhita': '/book-art/brahma-samhita-cover.webp',
  'gita-govinda': '/book-art/gita-govinda-cover.webp?v=2',
  'lalita-madhava': '/book-art/lalita-madhava-cover.webp',
  'madhava-mahotsava': '/book-art/madhava-mahotsava-cover.webp',
  'meera-sudha-sindhu': '/book-art/meera-sudha-sindhu-cover.webp',
  'meera-brihat-padavali-1': '/book-art/meera-brihat-padavali-1-cover.webp?v=2',
  'meera-brihat-padavali-2': '/book-art/meera-brihat-padavali-2-cover.webp?v=2',
  'padma-purana': '/book-art/padma-purana-cover.webp',
  'visnu-purana': '/book-art/visnu-purana-cover.webp?v=2',
  'vishnudharma': '/book-art/vishnudharma-cover.webp?v=2',
  'brahma-purana': '/book-art/brahma-purana-cover.webp?v=2',
  'matsya-purana': '/book-art/matsya-purana-cover.webp?v=3',
  'ananga-manjari-samputika': '/book-art/ananga-manjari-samputika-cover.webp?v=2',
  'caitanya-caritamrta': '/book-art/caitanya-caritamrta-cover.webp?v=3',
  'kalisantaranopanisad': '/book-art/kalisantaranopanisad-cover.webp',
  'katha-up': '/book-art/katha-up-cover.webp',
  'lakshmi-tantram': '/book-art/lakshmi-tantram-cover.jpg',
  'naradiya-samhita': '/book-art/narada-pancharatram-cover.jpg',
  'radha-tattvatita-dhara': '/book-art/radha-tattvatita-dhara-cover.webp?v=2',
  'vayu-purana': '/book-art/vayu-purana-cover.webp',
};

const sectionMetadata = {
  mahabharata: {
    1: { name: 'आदिपर्व', iast: 'Ādiparva', ascii: 'Adi Parva', summary: 'कुरुवंशोत्पत्तिः, पाण्डवधार्तराष्ट्रजन्म, लाक्षागृहप्रसङ्गः, द्रौपदीस्वयंवरश्च।' },
    2: { name: 'सभापर्व', iast: 'Sabhāparva', ascii: 'Sabha Parva', summary: 'इन्द्रप्रस्थनिर्माणम्, राजसूययज्ञः, द्यूतक्रीडा, पाण्डववनवासप्रतिज्ञा च।' },
    3: { name: 'अरण्यपर्व', iast: 'Araṇyaparva', ascii: 'Aranya Parva', summary: 'पाण्डवानां द्वादशवर्षीयः वनवासः, तीर्थयात्रा, नलोपाख्यानं, सावित्रीकथा च।' },
    4: { name: 'विराटपर्व', iast: 'Virāṭaparva', ascii: 'Virata Parva', summary: 'विराटनगरे पाण्डवानाम् अज्ञातवासः, कीचकवधः, गोहरणयुद्धं च।' },
    5: { name: 'उद्योगपर्व', iast: 'Udyogaparva', ascii: 'Udyoga Parva', summary: 'युद्धसन्नाहः, श्रीकृष्णस्य शान्तिदूतकार्यम्, सनत्सुजातगीता, सैन्यसङ्ग्रहश्च।' },
    6: { name: 'भीष्मपर्व', iast: 'Bhīṣmaparva', ascii: 'Bhishma Parva, Bhisma Parva', summary: 'कुरुक्षेत्रमहायुद्धारम्भः, अष्टादशाध्यायी श्रीमद्भगवद्गीता, भीष्मशरशय्या च।' },
    7: { name: 'द्रोणपर्व', iast: 'Droṇaparva', ascii: 'Drona Parva', summary: 'द्रोणाचार्यस्य सेनापतित्वम्, चक्रव्यूहः, अभिमन्युवधः, जयद्रथवधश्च।' },
    8: { name: 'कर्णपर्व', iast: 'Karṇaparva', ascii: 'Karna Parva', summary: 'कर्णस्य सेनापतित्वम्, दुःशासनवधः, कर्णार्जुनयोः महायुद्धं, कर्णवधश्च।' },
    9: { name: 'शल्यपर्व', iast: 'Śalyaparva', ascii: 'Shalya Parva, Salya Parva', summary: 'शल्यस्य सेनापतित्वम्, दुर्योधनस्य गदायुद्धं, भीमेन दुर्योधनसक्थिभङ्गश्च।' },
    10: { name: 'सौप्तिकपर्व', iast: 'Sauptikaparva', ascii: 'Sauptika Parva', summary: 'अश्वत्थाम्ना निशीथे पाण्डवशिबिरध्वंसः, द्रौपदीपुत्राणां वधः, ऐषीकास्त्रप्रयोगश्च।' },
    11: { name: 'स्त्रीपर्व', iast: 'Strīparva', ascii: 'Stri Parva', summary: 'हतवीराणां कृते गान्धारी-द्रौपदी-प्रभृतीनां विलापः, जलाञ्जलिविधानं च।' },
    12: { name: 'शान्तिपर्व', iast: 'Śāntiparva', ascii: 'Shanti Parva, Santi Parva', summary: 'युधिष्ठिरराज्याभिषेकः, भीष्मोपदेशाः, राजधर्मः, आपद्धर्मः, मोक्षधर्मश्च।' },
    13: { name: 'अनुशासनपर्व', iast: 'Anuśāsanaparva', ascii: 'Anushasana Parva, Anusasana Parva', summary: 'भीष्मपितामहस्य अन्तिमधर्मादेशाः, विष्णुसहस्रनामस्तोत्रं, भीष्मस्वर्गारोहणं च।' },
    14: { name: 'आश्वमेधिकपर्व', iast: 'Āśvamedhikaparva', ascii: 'Ashvamedhika Parva, Asvamedhika Parva', summary: 'युधिष्ठिरस्य अश्वमेधयज्ञः, अनुगीता, अर्जुनस्य दिग्विजयाभियानं च।' },
    15: { name: 'आश्रमवासिकपर्व', iast: 'Āśramavāsikaparva', ascii: 'Ashramavasika Parva, Asramavasika Parva', summary: 'धृतराष्ट्र-गान्धारी-कुन्तीनां वनप्रस्थानम्, तपश्चर्या, दावानले देहत्यागश्च।' },
    16: { name: 'मौसलपर्व', iast: 'Mausalaparva', ascii: 'Mausala Parva', summary: 'ऋषिशापाद् यदुवंशक्षयः, द्वारकामज्जनं, श्रीकृष्ण-बलरामयोः परमधामगमनम्।' },
    17: { name: 'महाप्रस्थानिकपर्व', iast: 'Mahāprasthānikaparva', ascii: 'Mahaprasthanika Parva', summary: 'पाण्डवानां द्रौपद्याश्च हिमालये महाप्रस्थानम्, युधिष्ठिरस्य सशरीरस्वर्गगमनम्।' },
    18: { name: 'स्वर्गारोहणपर्व', iast: 'Svargārohaṇaparva', ascii: 'Svargarohana Parva', summary: 'युधिष्ठिरस्य स्वर्गे भ्रातृदर्शनम्, भारतमाहात्म्यं, महाभारतफलश्रुतिश्च।' },
  },
  'srimad-bhagavatam': {
    1: { name: 'प्रथमस्कन्धः', iast: 'Prathama Skandha', ascii: 'Skandha 1, Canto 1', lila: 'अधिकारलीला (Adhikāra-līlā)', summary: 'सूतशौनकसंवादः, परीक्षित्प्रसङ्गः, नारदोपदेशः, व्यासविषादनिवृत्तिः, श्रीकृष्णपरमधामगमनम्।' },
    2: { name: 'द्वितीयस्कन्धः', iast: 'Dvitīya Skandha', ascii: 'Skandha 2, Canto 2', lila: 'ज्ञान/साधनलीला (Jñāna/Sādhana-līlā)', summary: 'विराड्रूपध्यानम्, धारणाविधिः, चतुःश्लोकी भागवतम्, सृष्टिवर्णनम्।' },
    3: { name: 'तृतीयस्कन्धः', iast: 'Tṛtīya Skandha', ascii: 'Skandha 3, Canto 3', lila: 'सर्गलीला (Sarga-līlā)', summary: 'विदुरमैत्रेयसंवादः, वराहावतारः, हिरण्याक्षवधः, कर्दम-देवहूतिसंवादः, कपिलदेवस्य सांख्ययोगोपदेशः।' },
    4: { name: 'चतुर्थस्कन्धः', iast: 'Caturtha Skandha', ascii: 'Skandha 4, Canto 4', lila: 'विसर्गलीला (Visarga-līlā)', summary: 'दक्षयज्ञध्वंसः, ध्रुवचरितम्, पृथुचरितम्, प्राचीनबर्हिषः पुरञ्जनोपाख्यानम्, प्रचेतसां मोक्षः।' },
    5: { name: 'पञ्चमस्कन्धः', iast: 'Pañcama Skandha', ascii: 'Skandha 5, Canto 5', lila: 'स्थानलीला (Sthāna-līlā)', summary: 'प्रियव्रतचरितम्, ऋषभावतारः, भरतोपाख्यानम्, जडभरतरहस्यम्, भूगोल-खगोल-नरकवर्णनम्।' },
    6: { name: 'षष्ठस्कन्धः', iast: 'Ṣaṣṭha Skandha', ascii: 'Skandha 6, Canto 6', lila: 'पोषणलीला (Poṣaṇa-līlā)', summary: 'अजामिलोपाख्यानम् (हरिनाममाहात्म्यम्), दक्षशापः, वृत्रासुरवधः, चित्रकेतूपाख्यानम्, पुंसवनव्रतम्।' },
    7: { name: 'सप्तमस्कन्धः', iast: 'Saptama Skandha', ascii: 'Skandha 7, Canto 7', lila: 'ऊतीलीला (Ūtī-līlā)', summary: 'प्रह्लादचरितम्, हिरण्यकशिपुवधः, नृसिंहावतारः, वर्णाश्रमधर्मः, भागवतधर्मनिरूपणम्।' },
    8: { name: 'अष्टमस्कन्धः', iast: 'Aṣṭama Skandha', ascii: 'Skandha 8, Canto 8', lila: 'मन्वन्तरलीला (Manvantara-līlā)', summary: 'गजेन्द्रमोक्षः, समुद्रमन्थनम्, मोहिनीअवतारः, वामनावतारः, बलिमोक्षः, मत्स्यावतारः।' },
    9: { name: 'नवमस्कन्धः', iast: 'Navama Skandha', ascii: 'Skandha 9, Canto 9', lila: 'ईशानुकथा (Īśānukathā)', summary: 'सूर्यवंश-चन्द्रवंशवर्णनम्, अम्बरीषचरितम्, सौभरिचरितम्, श्रीरामावतारचरितम्, यदुवंशकीर्तनम्।' },
    10: { name: 'दशमस्कन्धः', iast: 'Daśama Skandha', ascii: 'Skandha 10, Canto 10', lila: 'आश्रय/निरोधलीला (Āśraya/Nirodha-līlā)', summary: 'श्रीकृष्णप्राकट्यम्, बाल्य-पौगण्ड-कैशोरलीला, गोवर्धनोद्धारः, रासपञ्चाध्यायी, कंसवधः, द्वारकालीला।' },
    11: { name: 'एकादशस्कन्धः', iast: 'Ekādaśa Skandha', ascii: 'Skandha 11, Canto 11', lila: 'मुक्तिलीला (Mukti-līlā)', summary: 'नवयोगेन्द्रसंवादः, यदुवंशशापः, उद्धवगीता (श्रीकृष्णपरमोपदेशः), यदुवंशसंहारः, भगवद्धामगमनम्।' },
    12: { name: 'द्वादशस्कन्धः', iast: 'Dvādaśa Skandha', ascii: 'Skandha 12, Canto 12', lila: 'परमधाम/उपसंहारलीला (Paramadhāma-līlā)', summary: 'कलियुगदोषवर्णनम्, राजवंशावली, परीक्षित्मोक्षः, वेदानुक्रमणिका, मार्कण्डेयस्तवः, श्रीभागवतप्रशस्तिः।' },
  },
  'brahmavaivarta-purana': {
    1: { name: 'प्रथमखण्डः — ब्रह्मखण्डम्', iast: 'Brahma-khaṇḍa', ascii: 'Brahma Khanda', summary: 'सृष्टिनिरूपणम्, सौतिशौनकसंवादः, परमात्मस्वरूपम्, नारदोपाख्यानम्, जातिसम्बन्धनिर्णयश्च।' },
    2: { name: 'द्वितीयखण्डः — प्रकृतिखण्डम्', iast: 'Prakṛti-khaṇḍa', ascii: 'Prakriti Khanda', summary: 'मूलप्रकृतिस्वरूपम्, दुर्गा-लक्ष्मी-सरस्वती-सावित्री-राधाचरितम्, तुलसी-गङ्गा-मनसोपाख्यानम्, कर्मविपाकश्च।' },
    3: { name: 'तृतीयखण्डः — गणेशखण्डम्', iast: 'Gaṇeśa-khaṇḍa', ascii: 'Ganesha Khanda', summary: 'गणेशजन्म, परशुरामचरितम्, भृगु-गणेशसंवादः, सर्वतत्त्वनिरूपणं निगूढकवचस्तोत्राणि च।' },
    4: { name: 'चतुर्थखण्डः — श्रीकृष्णजन्मखण्डम्', iast: 'Śrīkṛṣṇa-janma-khaṇḍa', ascii: 'Krishna Janma Khanda', summary: 'गोलोकारोहणम्, श्रीकृष्ण-राधावतारः, वृन्दावनावलीला, रासमण्डलम्, उद्धवसम्वादः, कंसवधः, द्वारकाचरितं च।' },
  },
  'narada-purana': {
    1: { name: 'पूर्वभागः (चतुष्पादः)', iast: 'Pūrvabhāga', ascii: 'Purvabhaga', summary: 'सूतर्षिसंवादः, गङ्गामाहात्म्यम्, हरिभक्तिलक्षणम्, वेदाङ्गानि (शिक्षा-कल्प-व्याकरण-निरुक्त-ज्योतिष-छन्दः), सर्वपुराणानुक्रमणिका च।' },
    2: { name: 'उत्तरभागः (बृहदुपाख्यानम्)', iast: 'Uttarabhāga', ascii: 'Uttarabhaga', summary: 'रुक्माङ्गदचरितम्, एकादशीमाहात्म्यम्, वसुमोहिनीसंवादः, गया-काशी-पुरुषोत्तम-प्रयाग-मथुरा-वृन्दावनमाहात्म्यं च।' },
  },
  'garga-samhita': {
    1: { name: 'गोलोकखण्डम्', iast: 'Goloka-khaṇḍa', ascii: 'Goloka Khanda', summary: 'श्रीगोलोकधामवर्णनम्, भगवदवतारव्यवस्था, श्रीराधाकृष्णयोः प्राकट्यं बाल्यलीला च।' },
    2: { name: 'वृन्दावनखण्डम्', iast: 'Vṛndāvana-khaṇḍa', ascii: 'Vrindavana Khanda', summary: 'श्रीवृन्दावनलीला, गोवर्धनागमनम्, रासक्रीडा, होलिकोत्सवः, श्रीदामशापमोक्षश्च।' },
    3: { name: 'गिरिराजखण्डम्', iast: 'Girirāja-khaṇḍa', ascii: 'Giriraja Khanda', summary: 'श्रीगिरिराजमाहात्म्यम्, गोवर्धनपूजा, अन्नकूटमहोत्सवः, इन्द्रगर्वभङ्गश्च।' },
    4: { name: 'माधुर्यखण्डम्', iast: 'Mādhurya-khaṇḍa', ascii: 'Madhurya Khanda', summary: 'श्रीराधाकृष्णयोः माधुर्यलीलाः, यमुनामाहात्म्यम्, गोपीप्रेमरहस्यं च।' },
    5: { name: 'मथुराखण्डम्', iast: 'Mathurā-khaṇḍa', ascii: 'Mathura Khanda', summary: 'अक्रूरागमनम्, कंसवधः, उद्धव-गोपीसंवादः, राधा-माधवविरह-सन्देशश्च।' },
    6: { name: 'द्वारकाखण्डम्', iast: 'Dvārakā-khaṇḍa', ascii: 'Dvaraka Khanda', summary: 'द्वारकापुरीनिर्माणम्, रुक्मिणी-सत्यभामादिविवाहाः, स्यमन्तकोपाख्यानम्, सुदामाचरितं च।' },
    7: { name: 'विश्वजित्खण्डम्', iast: 'Viśvajit-khaṇḍa', ascii: 'Vishvajit Khanda', summary: 'प्रद्युम्नस्य दिग्विजयः, अनिरुद्ध-बलभद्रविजयः, राजसूययज्ञोत्सवश्च।' },
    8: { name: 'बलभद्रखण्डम्', iast: 'Balabhadra-khaṇḍa', ascii: 'Balabhadra Khanda', summary: 'श्रीबलदेवमहिमा, प्रलम्बवधः, यमुनाकर्षणम्, श्रीबलभद्रसहस्रनामस्तोत्रं च।' },
    9: { name: 'विज्ञानखण्डम्', iast: 'Vijñāna-khaṇḍa', ascii: 'Vijnana Khanda', summary: 'परमतत्त्वज्ञानम्, श्रीकृष्णभक्ति-सेवाविधिः, वैष्णवसदाचारः, ब्रह्मज्ञानं च।' },
    10: { name: 'अश्वमेधखण्डम्', iast: 'Aśvamedha-khaṇḍa', ascii: 'Ashvamedha Khanda', summary: 'वज्रनाभ-गर्गसंवादः, उग्रसेनस्य अश्वमेधयज्ञः, श्रीकृष्णसहस्रनाम, ब्रजवासिनां महामिलनम्, गोलोकारोहणं च।' },
  },
  'padma-purana': {
    1: { name: 'सृष्टिखण्डः', iast: 'Sṛṣṭi-khaṇḍa', ascii: 'Srishti Khanda', summary: 'सृष्टितत्त्वम्, पुष्करतीर्थमाहात्म्यम्, वंशानुचरितं पुण्यव्रतविधानानि च।' },
    2: { name: 'भूमिखण्डः', iast: 'Bhūmi-khaṇḍa', ascii: 'Bhumi Khanda', summary: 'भूविवरणम्, ययातिचरितम्, च्यवनप्रसङ्गः, सदाचारधर्मश्च।' },
    3: { name: 'स्वर्गखण्डः', iast: 'Svarga-khaṇḍa', ascii: 'Svarga Khanda', summary: 'स्वर्गलोकवर्णनम्, तीर्थमाहात्म्यम्, धर्माधर्मविचारश्च।' },
    4: { name: 'ब्रह्मखण्डः', iast: 'Brahma-khaṇḍa', ascii: 'Brahma Khanda', summary: 'विष्णुमाहात्म्यम्, मन्दिरसंमार्जनम्, एकादशीव्रतं, भगवद्भक्तिश्च।' },
    5: { name: 'पातालखण्डः', iast: 'Pātāla-khaṇḍa', ascii: 'Patala Khanda', summary: 'पाताललोकः, श्रीरामस्य अश्वमेधयज्ञः, वृन्दावनलीला च।' },
    6: { name: 'उत्तरखण्डः', iast: 'Uttara-khaṇḍa', ascii: 'Uttara Khanda', summary: 'परमरहस्यम्, गीतामाहात्म्यम्, भागवतमाहात्म्यम्, वैष्णवधर्माश्च।' },
    7: { name: 'क्रियायोगसारखण्डः', iast: 'Kriyāyogasāra-khaṇḍa', ascii: 'Kriyayogasara Khanda', summary: 'सप्तमः खण्डः — भक्तिसारः, गङ्गामाहात्म्यम्, क्रियायोगविधानम् च।' },
  },
  'visnu-purana': {
    1: { name: 'पूर्वभागः — प्रथमांशः', iast: 'Pūrvabhāga · Prathamāṃśa', ascii: 'Purvabhaga Prathamamsha', summary: 'सृष्टितत्त्वम्, ध्रुवचरितम्, प्रह्लादभक्तिः, श्रीविष्णुपारम्यं च।' },
    2: { name: 'पूर्वभागः — द्वितीयांशः', iast: 'Pūrvabhāga · Dvitīyāṃśa', ascii: 'Purvabhaga Dvitiyamsha', summary: 'जम्बूद्वीपादिभूगोलवर्णनम्, खगोलम्, भरतचरितम्, ऋभु-निदाघसंवादश्च।' },
    3: { name: 'पूर्वभागः — तृतीयांशः', iast: 'Pūrvabhāga · Tṛtīyāṃśa', ascii: 'Purvabhaga Tritiyamsha', summary: 'मन्वन्तरव्यवस्था, वेदव्यासशाखाविभागः, सदाचारः, श्राद्धकल्पश्च।' },
    4: { name: 'पूर्वभागः — चतुर्थांशः', iast: 'Pūrvabhāga · Caturthāṃśa', ascii: 'Purvabhaga Chaturthamsha', summary: 'सूर्यवंश-चन्द्रवंशविवरणम्, श्रीरामचरितम्, यदुवंशः, कलिधर्मनिरूपणं च।' },
    5: { name: 'पूर्वभागः — पञ्चमांशः', iast: 'Pūrvabhāga · Pañcamāṃśa', ascii: 'Purvabhaga Panchamamsha', summary: 'भगवतः श्रीकृष्णस्य गोकुल-वृन्दावन-मथुरा-द्वारकालीलाः सम्पूर्णचरितं च।' },
    6: { name: 'पूर्वभागः — षष्ठांशः', iast: 'Pūrvabhāga · Ṣaṣṭhāṃśa', ascii: 'Purvabhaga Shashthamsha', summary: 'चतुर्विधप्रलयवर्णनम्, खाण्डिक्य-केशिसंवादः, भगवद्ब्रह्मयोगश्च।' },
    7: { name: 'उत्तरभागः (विष्णुधर्मोत्तरम्) — प्रथमखण्डः', iast: 'Uttarabhāga · Viṣṇudharmottara Prathama-khaṇḍa', ascii: 'Uttarabhaga Vishnudharmottara Khanda 1', summary: 'वज्र-मार्कण्डेयसंवादे सृष्टि-भूगोल-संस्कार-तीर्थ-शङ्करगीता-इतिहासादि-निरूपणम्।' },
    8: { name: 'उत्तरभागः (विष्णुधर्मोत्तरम्) — द्वितीयखण्डः', iast: 'Uttarabhāga · Viṣṇudharmottara Dvitīya-khaṇḍa', ascii: 'Uttarabhaga Vishnudharmottara Khanda 2', summary: 'राजधर्मः, नीतिशास्त्रम्, आयुर्वेदः, ज्योतिःशास्त्रम्, धनुर्वेदः, आचारविधिश्च।' },
    9: { name: 'उत्तरभागः (विष्णुधर्मोत्तरम्) — तृतीयखण्डः', iast: 'Uttarabhāga · Viṣṇudharmottara Tṛtīya-khaṇḍa', ascii: 'Uttarabhaga Vishnudharmottara Khanda 3', summary: 'संस्कृतव्याकरण-छन्दः-काव्य-सङ्गीत-नाट्य-चित्रसूत्र-प्रतिमालक्षण-हंसगीता-मोक्षनिरूपणम्।' },
  },
  'vishnudharma': {
    1: { name: 'श्रीविष्णुधर्माः — शौनकशतानीकसंवादः', iast: 'Śrī Viṣṇudharmāḥ · Śaunaka-Śatānīka Saṃvāda', ascii: 'Sri Vishnudharma', summary: 'भगवद्भक्तिः, क्रियायोगः, एकादशी-मासादि-व्रतविधिः, स्तोत्र-ध्यान-मोक्षधर्माश्च।' },
  },
  'brahma-purana': {
    1: { name: 'सम्पूर्णं श्रीब्रह्ममहापुराणम् (आदिब्राह्मम्)', iast: 'Sampūrṇaṃ Śrī Brahma Mahāpurāṇam · Yugala Edition', ascii: 'Brahma Mahapuranam Adibrahma Yugala Edition', summary: 'युगलसंस्करणे २४६ अध्यायात्मकः सम्पूर्णः पाठः — आदिसर्गः, पुरुषोत्तमक्षेत्रमाहात्म्यं, गौतमीमाहात्म्यं (१०६ अध्यायाः), मोक्षधर्मश्च।' },
  },
  'matsya-purana': {
    1: { name: 'सम्पूर्णं श्रीमत्स्यमहापुराणम् (२९१ अध्यायाः)', iast: 'Sampūrṇaṃ Śrī Matsya Mahāpurāṇam · Yugala Edition · 14,000 Ślokas', ascii: 'Matsya Mahapuranam Yugala Edition 14000 Shlokas', summary: 'युगलसंस्करणे २९१ अध्यायात्मकः १४,००० श्लोकपरिमितः सम्पूर्णः पाठः — मनुमत्स्यसंवादः, सृष्टि-मन्वन्तर-पितृ-सोम-सूर्यवंशाः, पुराणसङ्ख्या, व्रत-दान-ग्रहशान्तयः, प्रयाग-वाराणसी-नर्मदामाहात्म्यानि, वास्तुविद्या, प्रतिमालक्षणं, षोडशमहादानानि (हेमधरादानसहितम्), ग्रन्थानुक्रमणी च।' },
  },
  'ananga-manjari-samputika': {
    1: { name: 'चतुर्लहरी — सम्पूर्णग्रन्थः', iast: 'Caturlaharī · Śrī Rāmacandra Gosvāmī', ascii: 'Ananga Manjari Samputika Caturlahari', summary: 'शक्तितत्त्वविचारः, रसकौतुकम्, यूथविवरणा, सम्प्रार्थना च (देवनागरी-बङ्गलिपि-रोमनलिपिषु)।' },
  },
  'kalisantaranopanisad': {
    1: { name: 'श्रीकलिसन्तरणोपनिषत् — सम्पूर्णपाठात्मकः खण्डः', iast: 'Kṛṣṇa-Yajurvedīya Śrī Kalisantaraṇopaniṣad', ascii: 'Kali Santarana Upanishad Kalisantaranopanisad', summary: 'नारद-ब्रह्मसंवादे कलिसन्तरणोपायः षोडशनाम-महामन्त्ररहस्यं च (मङ्गलाचरण-शान्तिपाठाभ्यां सहिता)।' },
  },
};

const formatCount = (count) => count.toLocaleString('en-US');

const escaped = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (text) => String(text).replace(/[&<>"']/g, (char) => escaped[char]);
const link = (path, label, sanskrit = false) => `<a class="verse-permalink" href="${escape(path)}"${sanskrit ? ' lang="sa"' : ''}>${escape(label)}</a>`;
const list = (items) => `<nav class="pre-render-index" aria-label="Contents"><ol>${items.map((item) => '<li>' + item + '</li>').join('')}</ol></nav>`;
const bookLinks = Object.entries(books).map(([slug, [label, sanskrit]]) => link('/' + slug, `${label} (${sanskrit})`));
const shelfBooks = [
  ['rgveda-sakala', 'Ṛgveda Saṁhitā · Śākala', 'शाकलसंहिता (ऋग्वेदः)', 'वेदः'],
  ['kalisantaranopanisad', 'Śrī Kalisantaraṇopaniṣad', 'श्रीकलिसन्तरणोपनिषत्', 'वेदः · कृष्णयजुर्वेदः'],
  ['bhagavad-gita', 'Bhagavad Gītā', 'श्रीमद्भगवद्गीता', 'इतिहासः'],
  ['mahabharata', 'Mahābhārata', 'श्रीमन्महाभारतम्', 'इतिहासः'],
  ['ramayana', 'Śrīmad Vālmīki Rāmāyaṇa', 'श्रीमद्वाल्मीकीयरामायणम्', 'इतिहासः · आदिकाव्यम्'],
  ['srimad-bhagavatam', 'Śrīmad Bhāgavatam', 'श्रीमद्भागवतमहापुराणम्', 'पुराणानि'],
  ['devi-bhagavatam', 'Śrīmad Devī Bhāgavatam Mahāpurāṇam', 'श्रीमद्देवीभागवतमहापुराणम्', 'पुराणानि'],
  ['shiva-purana', 'Śrī Śiva Mahāpurāṇam', 'शिवमहापुराणम्', 'पुराणानि'],
  ['linga-purana', 'Śrī Liṅga Mahāpurāṇam', 'श्रीलिङ्गमहापुराणम्', 'पुराणानि'],
  ['markandeya-purana', 'Śrī Mārkaṇḍeya Mahāpurāṇam', 'श्रीमार्कण्डेयमहापुराणम्', 'पुराणानि'],
  ['agni-purana', 'Śrī Agni Mahāpurāṇam', 'श्रीअग्निमहापुराणम्', 'पुराणानि'],
  ['brahmavaivarta-purana', 'Brahma-vaivarta Purāṇa', 'श्रीब्रह्मवैवर्तमहापुराणम्', 'पुराणानि'],
  ['narada-purana', 'Śrī Nāradīya Purāṇa', 'श्रीनारदीयमहापुराणम्', 'पुराणानि'],
  ['padma-purana', 'Śrī Padma Purāṇa', 'श्रीपद्ममहापुराणम्', 'पुराणानि'],
  ['visnu-purana', 'Śrī Viṣṇu Mahāpurāṇam', 'श्रीविष्णुमहापुराणम्', 'पुराणानि'],
  ['vishnudharma', 'Śrī Viṣṇudharmāḥ', 'श्रीविष्णुधर्माः', 'पुराणानि'],
  ['brahma-purana', 'Śrī Brahma Mahāpurāṇam', 'श्रीब्रह्ममहापुराणम्', 'पुराणानि'],
  ['matsya-purana', 'Śrī Matsya Mahāpurāṇam', 'श्रीमत्स्यमहापुराणम्', 'पुराणानि'],
  ['ananga-manjari-samputika', 'Anaṅga-Mañjarī-Sampuṭikā', 'श्रीश्रीअनङ्गमञ्जरीसम्पुटिका', 'रसशास्त्रम्'],
  ['gita-govinda', 'Śrī Gīta-govinda', 'श्रीगीतगोविन्दम्', 'रसशास्त्रम्'],
  ['lalita-madhava', 'Śrī Lalita-mādhava Nāṭakam', 'श्रीललितमाधवनाटकम्', 'रसशास्त्रम्'],
  ['madhava-mahotsava', 'Śrī Mādhava-mahotsavam', 'श्रीमाधवमहोत्सवम्', 'रसशास्त्रम्'],
  ['meera-sudha-sindhu', 'Mīrā-Sudhā-Sindhu', 'मीराँ-सुधा-सिन्धु', 'मीराँबाई'],
  ['meera-brihat-padavali-1', 'Mīrā Bṛhat Padāvalī (Part 1)', 'मीराँ बृहत्पदावली (भाग १)', 'मीराँबाई'],
  ['meera-brihat-padavali-2', 'Mīrā Bṛhat Padāvalī (Part 2)', 'मीराँ बृहत्पदावली (भाग २)', 'मीराँबाई'],
  ['garga-samhita', 'Śrī Garga Saṃhitā', 'श्रीगर्गसंहिता', 'पाञ्चरात्र-तन्त्रम्'],
  [lakshmi.id, lakshmi.name, lakshmi.title, 'पाञ्चरात्र-तन्त्रम्'],
  [naradaBook.id, naradaBook.name, naradaBook.title, 'पाञ्चरात्र-तन्त्रम्'],
  [dhara.id, dhara.name, dhara.title, 'रसशास्त्रम् व धारा'],
  [vayu.id, vayu.name, vayu.title, 'पुराणानि'],
];
const shelf = shelfBooks.map(([id, title, sa, cat]) =>
  `<div class="shelf-volume"><a href="/${id}"><span class="shelf-niche"><img width="360" height="540" src="/book-art/${id === 'rgveda-sakala' ? 'rgveda' : id}-shelf.webp" alt="${escape(title)}"></span><span class="shelf-titles"><span class="shelf-cat-tag">${escape(cat)}</span><span class="shelf-title-sa" lang="sa">${escape(sa)}</span><span class="shelf-title-en">${escape(title)}</span></span></a></div>`
).join('');
const entrance = `<section class="library-entrance"><div class="entrance-copy"><h1>Yugala Shastra Sanskrit Library</h1>
  <p>Read the sacred Vedic and Purāṇic scriptures in pure Devanāgarī, Vedic Svaras, and Latin IAST on book.yugala.org.</p></div>
  <nav class="edition-shelf" aria-label="Explore the canonical scriptures">${shelf}</nav></section>`;
const vayuPath = '/' + vayu.id;
const prakriyaPath = vayuPath + '/' + vayu.section.id;
const lakshmiPath = '/' + lakshmi.id;
const canonical = (path) => new URL(path, origin).href;
const pages = new Map();

function coverForPath(path, explicitImage) {
  if (explicitImage) return canonical(explicitImage);
  const seg = path.split('/').filter(Boolean)[0];
  return canonical((seg && BOOK_COVERS[seg]) || '/book-art/rgveda-cover.webp');
}

function foldLatin(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[śŚṣṢ]/g, 'sh')
    .replace(/ṛ/g, 'ri').replace(/Ṛ/g, 'Ri')
    .replace(/ṝ/g, 'ri').replace(/ḹ/g, 'li').replace(/ḷ/g, 'li')
    .replace(/ṃ|ṁ/g, 'm').replace(/ḥ/g, 'h').replace(/ṅ|ñ|ṇ/g, 'n')
    .replace(/ṭ/g, 't').replace(/ḍ/g, 'd')
    .replace(/[^a-zA-Z0-9\s\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function page(path, label, description, body, { sanskritTitle, index = true, textPage = false, breadcrumbs = [], keywords = '', image, priority, author, extraSchemas = [] } = {}) {
  if (pages.has(path)) throw new Error('Duplicate page ' + path);
  const title = label.includes('Yugala Shastra') ? label : label + ' | Yugala Shastra';
  const url = canonical(path);
  const imageUrl = coverForPath(path, image);
  const segs = path.split('/').filter(Boolean);
  const isRoot = path === '/';
  const isBookRoot = segs.length === 1;
  const pagePriority = priority || (isRoot ? '1.0' : isBookRoot ? '0.9' : segs.length === 2 ? '0.8' : '0.6');
  const foldedLabel = foldLatin(label);
  const autoKeywords = [
    keywords,
    sanskritTitle || '',
    label,
    foldedLabel && foldedLabel !== label ? foldedLabel : '',
    'Yugala Edition',
    'book.yugala.org',
    textPage ? 'Sanskrit Devanagari IAST' : '',
  ].filter(Boolean).join(', ');
  const parentBookSlug = !isRoot && !isBookRoot && segs[0] && books[segs[0]] ? segs[0] : null;
  const graph = [];
  if (isRoot) {
    graph.push({
      '@type': 'Organization',
      name: 'Yugala Shastra — Yugala Edition',
      alternateName: 'युगलसंस्करणम्',
      url: origin,
      logo: canonical('/app-icon-512.png'),
    });
    graph.push({
      '@type': 'WebSite',
      name: 'Yugala Shastra Sanskrit Scripture Library (Yugala Edition)',
      url: origin,
      inLanguage: ['sa', 'sa-Latn', 'en'],
      potentialAction: {
        '@type': 'SearchAction',
        target: origin + '/?q={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    });
    graph.push({
      '@type': 'CollectionPage',
      name: label,
      url: origin,
      description,
      inLanguage: ['sa', 'sa-Latn', 'en'],
      isAccessibleForFree: true,
    });
  } else {
    graph.push({
      '@type': isBookRoot ? ['WebPage', 'Book'] : (textPage && segs.length >= 3 ? ['WebPage', 'Chapter'] : 'WebPage'),
      name: label,
      ...(foldedLabel && foldedLabel !== label ? { alternateName: [sanskritTitle, foldedLabel].filter(Boolean) } : (sanskritTitle ? { alternateName: sanskritTitle } : {})),
      url,
      description,
      image: imageUrl,
      isAccessibleForFree: true,
      publisher: { '@type': 'Organization', name: 'Yugala Shastra — Yugala Edition', url: origin },
      ...(isBookRoot ? {
        bookEdition: 'Yugala Edition',
        bookFormat: 'https://schema.org/EBook',
        genre: 'Sanskrit Sacred Literature',
        license: 'https://creativecommons.org/publicdomain/mark/1.0/',
        ...(author ? { author: { '@type': 'Person', name: author } } : {}),
      } : {}),
      ...(parentBookSlug ? {
        isPartOf: {
          '@type': 'Book',
          name: books[parentBookSlug][0],
          alternateName: [books[parentBookSlug][1], books[parentBookSlug][2]],
          bookEdition: 'Yugala Edition',
          url: canonical('/' + parentBookSlug),
        },
      } : {}),
      ...(textPage ? { inLanguage: ['sa', 'sa-Latn'], keywords: autoKeywords } : {}),
    });
  }
  if (breadcrumbs.length) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [...breadcrumbs, [path, label]].map(([href, name], idx) => ({
        '@type': 'ListItem', position: idx + 1, name, item: canonical(href),
      })),
    });
  }
  if (extraSchemas?.length) {
    graph.push(...extraSchemas);
  }
  const structuredData = { '@context': 'https://schema.org', '@graph': graph };
  const html = template
    .replace(/<meta name="robots" content="[^"]*" \/>/, () => index
      ? '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />'
      : '<meta name="robots" content="noindex" />')
    .replace(/<title>.*?<\/title>/, () => '<title>' + escape(title) + '</title>')
    .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*(")/g,
      (_match, start, end) => start + escape(description) + end)
    .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(")/g,
      (_match, start, end) => start + escape(title) + end)
    .replace(/(<(?:link rel="canonical" href|meta property="og:url" content)=")[^"]*(")/g,
      (_match, start, end) => start + escape(url) + end)
    .replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*(")/g,
      (_match, start, end) => start + escape(imageUrl) + end)
    .replace(/(<meta property="og:image:alt" content=")[^"]*(")/,
      (_match, start, end) => start + escape(label) + end)
    .replace('<!-- page-metadata -->', () =>
      (autoKeywords ? `<meta name="keywords" content="${escape(autoKeywords)}" />` : '') +
      '<meta name="publisher" content="Yugala Edition · book.yugala.org" />' +
      '<script type="application/ld+json">' + JSON.stringify(structuredData).replace(/</g, '\\u003c') + '</script>')
    .replace('<div id="root"></div>', () => `<div id="root"><div class="site-shell"><main id="main-content" class="site-main page-width">
      <nav aria-label="Library">${link('/', 'Yugala Shastra')} · ${bookLinks.join(' · ')}</nav>
      ${path === '/' ? entrance : `<header class="text-view-heading"><p>${escape(label)}</p><h1${sanskritTitle ? ' lang="sa"' : ''}>${escape(sanskritTitle || label)}</h1></header>` }
      ${body}
    </main></div></div>`);
  pages.set(path, { html, index, priority: pagePriority });
}

const gita = '/bhagavad-gita';
const gitaLinks = gitaChapters.map(({ chapter, sanskritTitle, title }) => link(`${gita}/${chapter}`, `${chapter} · ${sanskritTitle} (${title})`, true));
const mahabharataIndexLinks = Object.entries(archive.mahabharata).map(([section, chapters]) => {
  const meta = sectionMetadata.mahabharata[section];
  const verseSum = chapters.reduce((sum, [, , count]) => sum + (count || 0), 0);
  return link(`/mahabharata/${section}`, `${section} · ${meta.name} (${meta.iast}) — ${chapters.length} Adhyāyas, ${formatCount(verseSum)} Ślokas`, true);
});
const harivamsha = '/mahabharata/harivamsha';
const harivamshaTotalVerses = harivamshaParvas.reduce((sum, parva) => sum + (parva.totalVerses || 0), 0);
mahabharataIndexLinks.push(link(harivamsha, `19 · हरिवंशपर्व (Harivaṃśaparva) — 3 Parvas · 318 Chapters · ${formatCount(harivamshaTotalVerses)} Ślokas`, true));
const bhagavatamIndexLinks = Object.entries(archive['srimad-bhagavatam']).map(([section, chapters]) => {
  const meta = sectionMetadata['srimad-bhagavatam'][section];
  const verseSum = chapters.reduce((sum, [, , count]) => sum + (count || 0), 0);
  return link(`/srimad-bhagavatam/${section}`, `${section} · ${meta.name} (${meta.iast}) — ${chapters.length} Adhyāyas, ${formatCount(verseSum)} Ślokas`, true);
});
const brahmavaivartaIndexLinks = Object.entries(archive['brahmavaivarta-purana']).map(([section, chapters]) => {
  const meta = sectionMetadata['brahmavaivarta-purana'][section];
  const verseSum = chapters.reduce((sum, [, , count]) => sum + (count || 0), 0);
  return link(`/brahmavaivarta-purana/${section}`, `${section} · ${meta.name} (${meta.iast}) — ${chapters.length} Adhyāyas, ${formatCount(verseSum)} Ślokas`, true);
});
const naradaPuranaIndexLinks = Object.entries(archive['narada-purana']).map(([section, chapters]) => {
  const meta = sectionMetadata['narada-purana'][section];
  const verseSum = chapters.reduce((sum, [, , count]) => sum + (count || 0), 0);
  return link(`/narada-purana/${section}`, `${section} · ${meta.name} (${meta.iast}) — ${chapters.length} Adhyāyas, ${formatCount(verseSum)} Ślokas`, true);
});
const gargaIndexLinks = Object.entries(archive['garga-samhita']).map(([section, chapters]) => {
  const meta = sectionMetadata['garga-samhita'][section];
  const verseSum = chapters.reduce((sum, [, , count]) => sum + (count || 0), 0);
  return link(`/garga-samhita/${section}`, `${section} · ${meta.name} (${meta.iast}) — ${chapters.length} Adhyāyas, ${formatCount(verseSum)} Ślokas`, true);
});
const padmaIndexLinks = Object.entries(archive['padma-purana'] || {}).map(([section, chapters]) => {
  const meta = sectionMetadata['padma-purana'][section];
  const verseSum = chapters.reduce((sum, [, , count]) => sum + (count || 0), 0);
  return link(`/padma-purana/${section}`, `${section} · ${meta.name} (${meta.iast}) — ${chapters.length} Adhyāyas, ${formatCount(verseSum)} Ślokas`, true);
});
const visnuIndexLinks = Object.entries(archive['visnu-purana'] || {}).map(([section, chapters]) => {
  const meta = sectionMetadata['visnu-purana'][section];
  const verseSum = chapters.reduce((sum, [, , count]) => sum + (count || 0), 0);
  return link(`/visnu-purana/${section}`, `${section} · ${meta.name} (${meta.iast}) — ${chapters.length} Adhyāyas, ${formatCount(verseSum)} Ślokas`, true);
});
const vishnudharmaIndexLinks = Object.entries(archive['vishnudharma'] || {}).map(([section, chapters]) => {
  const meta = sectionMetadata['vishnudharma'][section];
  const verseSum = chapters.reduce((sum, [, , count]) => sum + (count || 0), 0);
  return link(`/vishnudharma/${section}`, `${section} · ${meta.name} (${meta.iast}) — ${chapters.length} Adhyāyas, ${formatCount(verseSum)} Ślokas`, true);
});
const brahmaPuranaIndexLinks = Object.entries(archive['brahma-purana'] || {}).map(([section, chapters]) => {
  const meta = sectionMetadata['brahma-purana'][section];
  const verseSum = chapters.reduce((sum, [, , count]) => sum + (count || 0), 0);
  return link(`/brahma-purana/${section}`, `${section} · ${meta.name} (${meta.iast}) — ${chapters.length} Adhyāyas, ${formatCount(verseSum)} Ślokas`, true);
});
const matsyaPuranaIndexLinks = Object.entries(archive['matsya-purana'] || {}).map(([section, chapters]) => {
  const meta = sectionMetadata['matsya-purana'][section];
  const verseSum = chapters.reduce((sum, [, , count]) => sum + (count || 0), 0);
  return link(`/matsya-purana/${section}`, `${section} · ${meta.name} (${meta.iast}) — ${chapters.length} Adhyāyas, ${formatCount(verseSum)} Ślokas`, true);
});
const anangaIndexLinks = Object.entries(archive['ananga-manjari-samputika'] || {}).map(([section, chapters]) => {
  const meta = sectionMetadata['ananga-manjari-samputika'][section];
  const verseSum = chapters.reduce((sum, [, , count]) => sum + (count || 0), 0);
  return link(`/ananga-manjari-samputika/${section}`, `${section} · ${meta.name} (${meta.iast}) — ${chapters.length} Laharīs, ${formatCount(verseSum)} Ślokas`, true);
});
const kalisantaranaIndexLinks = Object.entries(archive['kalisantaranopanisad'] || {}).map(([section, chapters]) => {
  const meta = sectionMetadata['kalisantaranopanisad'][section];
  const verseSum = chapters.reduce((sum, [, , count]) => sum + (count || 0), 0);
  return link(`/kalisantaranopanisad/${section}`, `${section} · ${meta.name} (${meta.iast}) — ${chapters.length} Adhyāya, ${formatCount(verseSum)} Parts`, true);
});

page('/',
  'Yugala Shastra (Yugala Edition) — Ṛgveda, Gītā, Mahābhārata, Rāmāyaṇa, Purāṇas & Bhakti Texts in Sanskrit & IAST',
  'Read sacred Sanskrit scriptures in the authoritative Yugala Edition (युगलसंस्करणम्) in pure Devanāgarī, Vedic Svaras, Bengali script, and Latin IAST on book.yugala.org: Ṛgveda Śākala Saṃhitā (10,552 Ṛcs), Bhagavad Gītā, Mahābhārata + Harivaṃśa, Vālmīki Rāmāyaṇa, Śrīmad Bhāgavatam, Brahma, Padma, Viṣṇu, Nārada, Brahma-vaivarta & Matsya (14,000 ślokas) Mahāpurāṇas, Garga Saṃhitā, Caitanya-caritāmṛta, Gīta-govinda, and Mīrābāī Padāvalī.',
  '<h2>वेदः (Veda — Ṛgveda, Sāmaveda, Yajurveda, Atharvaveda)</h2>' + list([
    link('/rgveda', 'ऋग्वेदः (Ṛgveda — संहिता · उपनिषद् · आरण्यकम् · ब्राह्मणम् · खिलानि · परिशिष्टम्)', true),
    link('/rgveda-sakala', 'शाकलसंहिता · Ṛgveda Saṁhitā (10 Maṇḍalas · 1,028 Sūktas · 10,552 Ṛcs with Svaras)', true),
    link('/samaveda', 'सामवेदः (Sāmaveda)', true),
    link('/yajurveda', 'यजुर्वेदः (Śukla & Kṛṣṇa Yajurveda)', true),
    link('/isavasya-up', 'ईशावास्योपनिषत् (Śrī Īśāvāsya Upaniṣad · Īśopaniṣad)', true),
    link('/kalisantaranopanisad', 'श्रीकलिसन्तरणोपनिषत् (Śrī Kalisantaraṇopaniṣad)', true),
    link('/atharvaveda', 'अथर्ववेदः (Atharvaveda)', true),
  ]) +
  '<h2>Explore the library</h2>' + list([...bookLinks, link(vayuPath, vayu.name + ' · ' + vayu.section.name), link(lakshmiPath, `${lakshmi.name} (${lakshmi.title})`), link('/brahma-samhita', 'श्रीब्रह्मसंहिता (Śrī Brahma-saṃhitā · Adhyāya V, 62 Verses)', true), link('/gita-govinda', 'श्रीगीतगोविन्दम् (Śrī Gīta-govinda · 12 Sargas, 289 Verses)', true), link('/lalita-madhava', 'श्रीललितमाधवनाटकम् (Śrī Lalita-mādhava Nāṭakam · 10 Aṅkas, 1,700 Units)', true), link('/madhava-mahotsava', 'श्रीमाधवमहोत्सवम् (Śrī Mādhava-mahotsavam · 9 Ullāsas, 1,172 Ślokas)', true), link('/meera-sudha-sindhu', 'मीराँ-सुधा-सिन्धु (Mīrā-Sudhā-Sindhu · 16 Vibhāgas, 1,312 Padas)', true), link('/meera-brihat-padavali-1', 'मीराँ बृहत्पदावली भाग १ (Mīrā Bṛhat Padāvalī Part 1 · 7 Śatakas, 663 Padas)', true), link('/meera-brihat-padavali-2', 'मीराँ बृहत्पदावली भाग २ (Mīrā Bṛhat Padāvalī Part 2 · 3 Sections, 215 Padas)', true), link('/' + dhara.id, dhara.name), link('/caitanya-caritamrta', 'श्रीचैतन्यचरितामृतम् (Śrī Caitanya-caritāmṛta · 62 Chapters, 11,359 Verses)', true), link('/upadesamrta', 'श्रीउपदेशामृतम् (Śrī Upadeśāmṛta)', true), ...manjariWorks.map(work => link('/' + work.id, work.title, true))]) +
  '<h2>Śrī Padma Mahāpurāṇa Khaṇḍas (7 Khaṇḍas)</h2>' + list(padmaIndexLinks) +
  '<h2>Śrī Nāradīya Mahāpurāṇa Bhāgas (2 Bhāgas)</h2>' + list(naradaPuranaIndexLinks) +
  '<h2>Śrī Garga Saṃhitā Khaṇḍas (10 Khaṇḍas)</h2>' + list(gargaIndexLinks) +
  '<h2>Brahma-vaivarta Purāṇa Khaṇḍas (4 Khaṇḍas)</h2>' + list(brahmavaivartaIndexLinks) +
  '<h2>Śrīmad Bhāgavatam Skandhas (12 Skandhas)</h2>' + list(bhagavatamIndexLinks) +
  '<h2>Mahābhārata Parvas (18 Parvas + हरिवंशपर्व)</h2>' + list(mahabharataIndexLinks) +
  '<h2>Bhagavad Gītā chapters (18 Chapters)</h2>' + list(gitaLinks),
  {
    sanskritTitle: 'युगलशास्त्रम् · Yugala Shastra Sanskrit Scripture Library',
    keywords: 'Yugala Shastra, Yugala Edition, युगलसंस्करणम्, book.yugala.org, Rigveda Svara, Rgveda Shakala Samhita, Yajurveda, Samaveda, Atharvaveda, Bhagavad Gita, Mahabharata, Valmiki Ramayana, Srimad Bhagavatam, Brahma Purana, Matsya Purana, Padma Purana, Vishnu Purana, Narada Purana, Brahma-vaivarta Purana, Garga Samhita, Caitanya Caritamrta, Gita Govinda, Lalita Madhava, Madhava Mahotsava, Mirabai, Sanskrit Devanagari, IAST',
  });
page(gita,
  'श्रीमद्भगवद्गीता (Bhagavad Gītā · Bhagavad Gita) — 18 Chapters, 701 Ślokas',
  'Read all 18 Adhyāyas and 701 ślokas of Śrīmad Bhagavad Gītā (Mahābhārata Bhīṣmaparva, Adhyāyas 23–40) in pure Devanagari Sanskrit with Latin IAST transliteration on book.yugala.org.',
  list(gitaLinks),
  {
    sanskritTitle: books['bhagavad-gita'][1],
    textPage: true,
    breadcrumbs: [['/', 'Yugala Shastra']],
    keywords: 'श्रीमद्भगवद्गीता, Bhagavad Gītā, Bhagavad Gita, 701 Slokas, 18 Chapters, Sanskrit Devanagari, IAST',
  });

function renderVerse(text, transliteration) {
  const speech = splitSpeakerLine(text, transliteration);
  const heading = speech ? '<span class="verse-speaker">' + escape(speech.heading) + '</span>' : '';
  return heading + escape(normalizeShastricPunctuation(speech?.verse ?? text));
}

function gitaVerse(path, verse) {
  const number = escape(verse.verse_number);
  return `<article class="verse-entry"><div>${link(path, 'Verse ' + number)}</div>
    <p lang="sa" class="verse-text">${renderVerse(verse.text, verse.transliteration)}</p>
    ${verse.transliteration ? `<p class="verse-iast" lang="sa-Latn">${escape(verse.transliteration)}</p>` : ''}
  </article>`;
}

for (const { chapter, sanskritTitle, title: gitaTitle, englishTitle } of gitaChapters) {
  const path = `${gita}/${chapter}`;
  const chapterVerses = verses.filter((verse) => verse.chapter_number === chapter);
  const label = `Bhagavad Gītā ${chapter} · ${sanskritTitle} (${gitaTitle})`;
  const chapterLink = '<p>' + link(gita, 'Bhagavad Gītā chapter index') + '</p>';
  page(path, label, `Bhagavad Gītā (Bhagavad Gita) Chapter ${chapter}: ${sanskritTitle} (${gitaTitle} — ${englishTitle}) in pure Devanagari Sanskrit with Latin IAST transliteration.`,
    chapterLink + chapterVerses.map((verse) => gitaVerse(path + '/' + verse.verse_number, verse)).join(''),
    {
      sanskritTitle: `${sanskritTitle} (${gitaTitle})`,
      textPage: true,
      breadcrumbs: [['/', 'Yugala Shastra'], [gita, 'Bhagavad Gītā']],
      keywords: `Bhagavad Gita Chapter ${chapter}, ${sanskritTitle}, ${gitaTitle}, ${englishTitle}, श्रीमद्भगवद्गीता, Sanskrit, IAST`,
    });

  for (const [index, verse] of chapterVerses.entries()) {
    const reference = verse.verse_number;
    const versePath = `${path}/${reference}`;
    const next = chapterVerses[index + 1];
    const previous = chapterVerses[index - 1];
    const surrounding = [
      previous && link(path + '/' + previous.verse_number, 'Previous verse'),
      link(path, 'Read chapter ' + chapter),
      next && link(path + '/' + next.verse_number, 'Next verse'),
    ].filter(Boolean).join(' · ');
    page(versePath, `Bhagavad Gītā ${chapter}.${reference} · ${sanskritTitle}`,
      `Bhagavad Gītā (Bhagavad Gita) ${chapter}.${reference} from ${sanskritTitle} (${gitaTitle}). Read this śloka in Devanagari Sanskrit with Latin IAST transliteration.`,
      gitaVerse(versePath, verse) + '<p>' + surrounding + '</p>',
      {
        sanskritTitle: `श्रीमद्भगवद्गीता ${chapter}.${reference}`,
        textPage: true,
        breadcrumbs: [['/', 'Yugala Shastra'], [gita, 'Bhagavad Gītā'], [path, `Chapter ${chapter} · ${sanskritTitle}`]],
      });
  }
}

for (const [id, first, last] of [[1, 1, 18], [2, 1, 6], [3, 7, 12], [4, 13, 18]]) {
  page(gita + '/section/' + id, 'Bhagavad Gītā chapters ' + first + '–' + last,
    'Chapter index for Bhagavad Gītā ' + first + '–' + last + '.',
    list(gitaLinks.slice(first - 1, last)), { index: false });
}

async function publishSectionedBook(book, versesByChapter, intro, { showDirectChapters = false, coverHtml = '' } = {}) {
  const bookPath = '/' + book.id;
  const sectionPath = bookPath + '/' + book.section.id;
  const bookBreadcrumbs = [['/', 'Yugala Shastra'], [bookPath, book.name]];
  const sectionBreadcrumbs = [...bookBreadcrumbs, [sectionPath, book.section.name]];
  const chapterItems = list(book.chapters.map(chapter => link(sectionPath + '/' + chapter.id, `${chapter.id} · ${chapter.title} (${chapter.verseCount} ślokas)`, true)));

  page(bookPath, book.name + ' · ' + book.title, intro,
    '<p>' + escape(intro) + '</p>' + coverHtml + (showDirectChapters ? chapterItems : list([link(sectionPath, book.section.title, true)])),
    { sanskritTitle: book.title, textPage: true, breadcrumbs: bookBreadcrumbs.slice(0, 1) });
  page(sectionPath, book.section.name + ' · ' + book.name, intro,
    '<p>' + escape(intro) + '</p>' + chapterItems,
    { sanskritTitle: book.section.title, textPage: true, breadcrumbs: bookBreadcrumbs });

  const searchRows = [];
  for (const chapter of book.chapters) {
    const path = sectionPath + '/' + chapter.id;
    const verseHtml = [];
    for (const verse of versesByChapter[chapter.id]) {
      const versePath = path + '/' + verse.num;
      const locator = verse.label ?? 'Verse ' + verse.num;
      const ref = `${book.name} ${book.section.id}.${chapter.id}` + (verse.label ? ' · ' + verse.label : '.' + verse.num);
      const body = `<article class="verse-entry"><div>${link(versePath, locator)}</div>
      <p lang="sa" class="verse-text">${renderVerse(verse.shloka)}</p></article>`;
      page(versePath, ref, `${ref} in ${book.section.name}. Read the original Sanskrit in ${chapter.title}.`,
        body + '<p>' + link(path, 'Read chapter ' + chapter.id) + '</p>',
        { sanskritTitle: chapter.title, textPage: true, breadcrumbs: [...sectionBreadcrumbs, [path, 'Chapter ' + chapter.id]], index: verse.num !== 0 });
      verseHtml.push(body);
      searchRows.push([chapter.id, String(verse.num), verse.shloka, '', verse.label]);
    }
    page(path, `${book.name} · ${book.section.name} ${chapter.id} · ${chapter.title}`,
      `Read chapter ${chapter.id} of ${book.name}, ${chapter.title}, in the original Sanskrit.`,
      (chapter.ordinal ? '<p lang="sa">' + escape(chapter.ordinal) + ` (${chapter.verseCount} ślokas)</p>` : '') + verseHtml.join('') +
        '<footer lang="sa" class="source-colophon">' + escape(chapter.closing) + '</footer>',
      { sanskritTitle: chapter.title, textPage: true, breadcrumbs: showDirectChapters ? bookBreadcrumbs : sectionBreadcrumbs });
  }
  const searchFolder = join('dist', 'verse-search', book.id);
  await mkdir(searchFolder, { recursive: true });
  await writeFile(join(searchFolder, book.section.id + '.json'), JSON.stringify(searchRows));
}

await publishSectionedBook(
  vayu,
  vayuVerses,
  'Prakriyāpāda, the published section of Vāyu Purāṇa, contains six chapters in original Devanāgarī Sanskrit.',
);
await publishSectionedBook(
  lakshmi,
  lakshmiVerses,
  'Read all 56 chapters (3,720 ślokas) of Śrī Lakṣmī Tantra (लक्ष्मीतन्त्रम्) in original Devanāgarī Sanskrit.',
  {
    showDirectChapters: true,
    coverHtml: '<img src="/book-art/lakshmi-tantram-cover.jpg" width="724" height="1024" alt="Śrī Lakṣmī Tantram" style="max-height:24rem;width:auto;max-width:100%;object-fit:contain">',
  },
);

{
  const naradaPath = '/' + naradaBook.id;
  const naradaIntro = 'Read all 5 Rātras, 60 chapters, and 3,219 ślokas of Śrī Nārada Pāñcarātram (श्रीनारदपञ्चरात्रम्) in original Devanāgarī Sanskrit.';
  const naradaCoverHtml = '<img src="/book-art/narada-pancharatram-cover.jpg" width="768" height="1024" alt="Śrī Nārada Pāñcarātram" style="max-height:24rem;width:auto;max-width:100%;object-fit:contain">';
  const naradaBreadcrumbs = [['/', 'Yugala Shastra'], [naradaPath, naradaBook.name]];
  const ratraLinks = list(naradaBook.ratras.map((r) => link(`${naradaPath}/${r.id}`, `${r.name} · ${r.title}`, true)));
  page(naradaPath, `${naradaBook.name} · ${naradaBook.title}`, naradaIntro,
    '<p>' + escape(naradaIntro) + '</p>' + naradaCoverHtml + ratraLinks,
    { sanskritTitle: naradaBook.title, textPage: true, breadcrumbs: naradaBreadcrumbs.slice(0, 1) });
  page('/narada-pancharatra', `${naradaBook.name} · ${naradaBook.title}`, naradaIntro,
    '<p>' + escape(naradaIntro) + '</p>' + naradaCoverHtml + ratraLinks,
    { sanskritTitle: naradaBook.title, textPage: true, breadcrumbs: naradaBreadcrumbs.slice(0, 1), index: false });

  const searchFolder = join('dist', 'verse-search', naradaBook.id);
  await mkdir(searchFolder, { recursive: true });
  for (const ratra of naradaBook.ratras) {
    const sectionPath = `${naradaPath}/${ratra.id}`;
    const sectionBreadcrumbs = [...naradaBreadcrumbs, [sectionPath, ratra.name]];
    const chapterItems = list(ratra.chapters.map((ch) => link(`${sectionPath}/${ch.id}`, `${ch.id} · ${ch.title} (${ch.verseCount} ślokas)`, true)));
    page(sectionPath, `${ratra.name} · ${naradaBook.name}`, `${ratra.description}`,
      '<p>' + escape(ratra.description) + '</p>' + chapterItems,
      { sanskritTitle: ratra.title, textPage: true, breadcrumbs: naradaBreadcrumbs });
    const searchRows = [];
    for (const chapter of ratra.chapters) {
      const path = `${sectionPath}/${chapter.id}`;
      const verseHtml = [];
      for (const verse of naradaVerses[String(ratra.id)][String(chapter.id)]) {
        const versePath = `${path}/${verse.num}`;
        const locator = `Verse ${verse.num}`;
        const ref = `${naradaBook.name} ${ratra.id}.${chapter.id}.${verse.num}`;
        const body = `<article class="verse-entry"><div>${link(versePath, locator)}</div>
      <p lang="sa" class="verse-text">${renderVerse(verse.shloka)}</p></article>`;
        page(versePath, ref, `${ref} in ${ratra.name}. Read the original Sanskrit in ${chapter.title}.`,
          body + '<p>' + link(path, 'Read chapter ' + chapter.id) + '</p>',
          { sanskritTitle: chapter.title, textPage: true, breadcrumbs: [...sectionBreadcrumbs, [path, 'Chapter ' + chapter.id]] });
        verseHtml.push(body);
        searchRows.push([chapter.id, String(verse.num), verse.shloka, '', '']);
      }
      page(path, `${naradaBook.name} · ${ratra.name} · Chapter ${chapter.id}`,
        `Read chapter ${chapter.id} of ${ratra.name} in ${naradaBook.name}.`,
        verseHtml.join('') + (chapter.closing ? '<footer lang="sa" class="source-colophon">' + escape(chapter.closing) + '</footer>' : ''),
        { sanskritTitle: chapter.title, textPage: true, breadcrumbs: sectionBreadcrumbs });
    }
    await writeFile(join(searchFolder, `${ratra.id}.json`), JSON.stringify(searchRows));
  }
}

const dharaPath = '/' + dhara.id;
const dharaSection = dharaPath + '/' + dhara.section.id;
const dharaBreadcrumbs = [['/', 'Yugala Shastra'], [dharaPath, dhara.name]];
const mallikaBreadcrumbs = [...dharaBreadcrumbs, [dharaSection, dhara.section.name]];
const dharaScope = `${formatCount(dhara.totalShlokas)} ślokas in the complete work. ${formatCount(dhara.shlokasPerSection)} ślokas per Mallikā Dālā. ${dhara.status}.`;
const sectionArt = dhara.section.artwork;
const mallikaArt = `<img src="${escape(sectionArt.src)}" width="${sectionArt.width}" height="${sectionArt.height}" alt="${escape(sectionArt.alt)}">`;
const dharaChapters = list(dhara.chapters.map(chapter => link(dharaSection + '/' + chapter.id, chapter.id + ' · ' + chapter.title, true)));
const preface = '<details class="dhara-preface"><summary><span lang="sa">भूमिका</span><span>Preface and opening prayers</span></summary><div class="preface-pages">' +
  dharaPreface.trim().split(/\n[ \t]*\n+/).map((part, i) => `<p lang="${i < 2 ? 'hi' : 'sa'}">${escape(part)}</p>`).join('') + '</div></details>';
page(dharaPath, dhara.name + ' · ' + dhara.title, dharaScope + ' ' + dhara.dedication,
  '<p>' + escape(dharaScope) + '</p><p>' + escape(dhara.dedication) + '</p>' +
    '<img src="/book-art/radha-tattvatita-dhara-cover.jpg" width="248" height="317" alt="Devotional portrait of Śrīmatī Rādhārāṇī">' +
    preface + `<section><h2 lang="sa">मल्लिका-दाला</h2>
      <a class="mallika-panel mallika-link" href="${escape(dharaSection)}">
        <span class="mallika-frame">${mallikaArt}</span>
        <span class="mallika-details"><span class="mallika-name" lang="sa">${escape(dhara.section.title)}</span>
          <span class="mallika-latin">${escape(dhara.section.name)}</span>
          <span class="mallika-meta">${dhara.chapters.length} chapters available</span></span>
      </a></section>`,
  { sanskritTitle: dhara.title, textPage: true, breadcrumbs: dharaBreadcrumbs.slice(0, 1) });
const mallikaScope = `${formatCount(dhara.shlokasPerSection)} ślokas per Mallikā Dālā · ${dhara.chapters.length} chapters available`;
page(dharaSection, dhara.section.name + ' · ' + dhara.name, mallikaScope,
  `<div class="mallika-panel mallika-heading">
    <p class="mallika-meta">${escape(mallikaScope)}</p><span class="mallika-frame">${mallikaArt}</span>
  </div>` + dharaChapters,
  { sanskritTitle: dhara.section.title, textPage: true, breadcrumbs: dharaBreadcrumbs });

const dharaSearch = [];
for (const chapter of dhara.chapters) {
  const path = dharaSection + '/' + chapter.id;
  const records = await json('../src/data/radha-dhara/chapter-' + chapter.id + '.json');
  const verses = [];
  const label = dhara.name + ' · ' + dhara.section.name + ' · Chapter ' + chapter.id;
  for (const [index, verse] of records.entries()) {
    const versePath = path + '/' + verse.num;
    const verseLabel = verse.sourceMark ?? 'Unnumbered passage';
    const passageName = verse.sourceMark ? label + ' · ' + verse.label : label + ' · Unnumbered passage';
    const body = `<article class="verse-entry"><div>${link(versePath, verseLabel, Boolean(verse.sourceMark))}</div>
      <p lang="sa" class="verse-text">${escape(verse.sourceMark ? verse.shloka.slice(0, -verse.sourceMark.length).trimEnd() : verse.shloka)}</p></article>`;
    const prev = records[index - 1];
    const next = records[index + 1];
    const adjacent = [prev && link(path + '/' + prev.num, 'Previous passage'), link(path, 'Read chapter ' + chapter.id), next && link(path + '/' + next.num, 'Next passage')];
    page(versePath, passageName, 'Read the published Sanskrit text of ' + passageName + '.',
      body + '<p>' + adjacent.filter(Boolean).join(' · ') + '</p>',
      { sanskritTitle: chapter.title, textPage: true, breadcrumbs: [...mallikaBreadcrumbs, [path, label]], index: Boolean(verse.sourceMark) });
    verses.push(body);
    dharaSearch.push([chapter.id, verse.num, verse.shloka, '', verse.label]);
  }
  const opening = '<p lang="sa">' + escape(chapter.opening) + '</p>';
  page(path, label + ' · ' + chapter.title, 'Read chapter ' + chapter.id + ' of ' + dhara.name + ' in the original Sanskrit.',
    opening + '<div class="continuous-chapter">' + verses.join('') + '</div>' +
      (chapter.closing ? '<footer lang="sa" class="source-colophon">' + escape(chapter.closing) + '</footer>' : ''),
    { sanskritTitle: chapter.title, textPage: true, breadcrumbs: mallikaBreadcrumbs });
}
const dharaSearchFolder = join('dist', 'verse-search', dhara.id);
await mkdir(dharaSearchFolder, { recursive: true });
await writeFile(join(dharaSearchFolder, dhara.section.id + '.json'), JSON.stringify(dharaSearch));

for (const work of manjariWorks) {
  const root = '/' + work.id;
  const section = root + '/1';
  const path = section + '/1';
  const name = work.name;
  const text = await json('../src/data/manjari-works/' + work.id + '.json');
  const bookTrail = [['/', 'Yugala Shastra'], [root, name]];
  const cover = `<img src="${escape(work.cover.src)}" width="${work.cover.width}" height="${work.cover.height}" alt="${escape(work.cover.alt)}" style="max-height:24rem;width:auto;max-width:100%;object-fit:contain">`;
  const scope = `<p>${work.numberedCount} ślokas · One chapter</p>`;
  const opening = '<details class="dhara-preface manjari-preface" open><summary>Preface and opening prayers</summary><div class="preface-pages">' +
    text.preface.trim().split(/\n[ \t]*\n+/).map((part, index) =>
      `<p lang="${work.id === 'rupa-manjari-pada' && index === 0 ? 'hi' : 'sa'}">${escape(part)}</p>`).join('') + '</div></details>';
  const chapterLink = '<p>' + link(path, work.chapterTitle, true) + '</p>';
  page(root, name + ' · ' + work.title, work.description, scope + cover + opening + chapterLink,
    { sanskritTitle: work.title, textPage: true, breadcrumbs: bookTrail.slice(0, 1) });
  page(section, name + ' · Chapter index', work.description, scope + chapterLink,
    { sanskritTitle: work.title, textPage: true, breadcrumbs: bookTrail });
  const versesHtml = [];
  const rows = [];
  for (const verse of text.verses) {
    const versePath = path + '/' + verse.num;
    const verseName = name + ' · ' + verse.label;
    const body = `<article class="verse-entry"><div>${link(versePath, 'Link to passage')}</div><p lang="sa" class="verse-text">${escape(verse.shloka)}</p></article>`;
    page(versePath, verseName, 'Read the original passage from ' + name + '.',
      body + '<p>' + link(path, 'Read the full chapter') + '</p>',
      { sanskritTitle: work.title, textPage: true, breadcrumbs: [...bookTrail, [path, 'Chapter 1']] });
    versesHtml.push(body);
    rows.push([1, verse.num, verse.shloka, '', verse.label]);
  }
  page(path, name + ' · Chapter 1', work.description, scope + cover + opening + versesHtml.join('') +
      (work.closing ? '<footer lang="sa" class="source-colophon">' + escape(work.closing) + '</footer>' : ''),
    { sanskritTitle: work.chapterTitle, textPage: true, breadcrumbs: bookTrail });
  const search = join('dist', 'verse-search', work.id);
  await mkdir(search, { recursive: true });
  await writeFile(join(search, '1.json'), JSON.stringify(rows));
}

const mahabharataBreadcrumbs = [['/', 'Yugala Shastra'], ['/mahabharata', 'Mahābhārata']];
page(harivamsha, `हरिवंशपर्व (Harivaṃśaparva) · Mahābhārata Parva 19 — 3 Parvas, 318 Chapters, ${formatCount(harivamshaTotalVerses)} Ślokas`,
  `Read the complete Sanskrit हरिवंशपर्व (Harivaṃśaparva) in the Mahābhārata: 3 divisions (Harivaṃśaparva, Viṣṇuparva, Bhaviṣyaparva), 318 Adhyāyas, and ${formatCount(harivamshaTotalVerses)} Ślokas in pure Devanagari Sanskrit and Latin IAST.`,
  '<p>' + link('/mahabharata', 'Mahābhārata') + ` · 3 parvas · 318 chapters · ${formatCount(harivamshaTotalVerses)} ślokas</p>` +
    list(harivamshaParvas.map((parva) => link(harivamsha + '/' + parva.slug, `${parva.name} — ${parva.totalAdhyayas} Adhyāyas, ${formatCount(parva.totalVerses || 0)} Ślokas`, true))),
  {
    sanskritTitle: 'हरिवंशपर्व (Harivaṃśaparva)',
    breadcrumbs: mahabharataBreadcrumbs,
    keywords: 'हरिवंशपर्व, Harivamsha, Harivamsa, Harivaṃśaparva, Mahabharata Parva 19, Vishnuparva, Bhavishyaparva, 318 Chapters',
  });

const archiveDataDir = process.env.YUGALA_ARCHIVE_DATA_DIR || join(process.cwd(), 'public', 'data');
async function originalVerses(book, section, chapter, searchRows, urlPrefix) {
  if (!archiveDataDir) return '';
  const folder = book === 'mahabharata'
    ? `mahabharata/parva_${section}`
    : book === 'harivamsa-purana'
    ? `mahabharata/harivamsha_${section}`
    : book === 'brahmavaivarta-purana'
    ? `brahmavaivarta/khanda_${section}`
    : book === 'narada-purana'
    ? `naradapurana/khanda_${section}`
    : book === 'garga-samhita'
    ? `garga/khanda_${section}`
    : book === 'padma-purana'
    ? `padma/khanda_${section}`
    : book === 'visnu-purana'
    ? `vishnupurana/khanda_${section}`
    : book === 'vishnudharma'
    ? `vishnudharma/khanda_${section}`
    : book === 'brahma-purana'
    ? `brahma_purana/khanda_${section}`
    : book === 'matsya-purana'
    ? `matsya_purana/khanda_${section}`
    : book === 'brahmanda-purana'
    ? `brahmanda_purana/khanda_${section}`
    : book === 'devi-bhagavatam'
    ? `devi_bhagavatam/khanda_${section}`
    : book === 'shiva-purana'
    ? `shiva_purana/khanda_${section}`
    : book === 'linga-purana'
    ? `linga_purana/khanda_${section}`
    : book === 'markandeya-purana'
    ? `markandeya_purana/khanda_${section}`
    : book === 'agni-purana'
    ? `agni_purana/khanda_${section}`
    : book === 'vayu-purana'
    ? `vayu_purana/khanda_${section}`
    : book === 'ananga-manjari-samputika'
    ? `ananga_manjari/khanda_${section}`
    : book === 'kalisantaranopanisad'
    ? `kalisantaranopanisad/khanda_${section}`
    : `bhagavatam/skandha_${section}`;
  const file = join(archiveDataDir, folder, `adhyaya_${chapter}.json`);
  let content;
  try {
    content = JSON.parse(await readFile(file, 'utf8'));
  } catch {
    return '';
  }
  const verses = content.verses || [];
  const occurrences = new Map();
  return verses.map((verse, index) => {
    const reference = String(((book === 'mahabharata' || book === 'harivamsa-purana') ? verse.verse_number : verse.verse) ?? index + 1);
    const occurrence = (occurrences.get(reference) ?? 0) + 1;
    occurrences.set(reference, occurrence);
    const permalinkId = occurrence > 1 ? reference + '~' + occurrence : reference;
    const original = verse.sanskrit ?? verse.text;
    if (typeof original !== 'string') throw new Error('Missing original Sanskrit in ' + file);
    const searchText = verse.bengali ? `${original}\n${verse.bengali}` : original;
    searchRows.push([Number(chapter), permalinkId, searchText, verse.transliteration ?? '']);
    const path = (urlPrefix || '/' + book + '/' + section) + '/' + chapter + '/' + encodeURIComponent(permalinkId);
    return `<article class="verse-entry" id="verse-block-${escape(permalinkId)}">
      <div>${link(path, 'Verse ' + reference)}</div>
      <p lang="sa" class="verse-text">${renderVerse(original, verse.transliteration)}</p>
      ${verse.bengali ? `<p lang="bn" class="verse-bengali">${escape(verse.bengali)}</p>` : ''}
      ${verse.transliteration ? `<p lang="sa-Latn" class="verse-iast">${escape(verse.transliteration)}</p>` : ''}
    </article>`;
  }).join('');
}

for (const parva of harivamshaParvas) {
  const path = harivamsha + '/' + parva.slug;
  const searchRows = [];
  const hvVerses = parva.totalVerses || 0;
  page(path, `${parva.name} · Harivaṃśaparva · Mahābhārata (${parva.totalAdhyayas} Adhyāyas, ${formatCount(hvVerses)} Ślokas)`,
    `Read ${parva.name} (${parva.totalAdhyayas} Adhyāyas, ${formatCount(hvVerses)} Ślokas) in the Harivaṃśaparva of the Mahābhārata in pure Devanagari Sanskrit and Latin IAST.`,
    '<p>' + link(harivamsha, 'Harivaṃśaparva') + ` · ${parva.totalAdhyayas} Adhyāyas · ${formatCount(hvVerses)} Ślokas</p>` +
      list(Array.from({ length: parva.totalAdhyayas }, (_, index) => {
        const ch = index + 1;
        const vc = parva.chapterVerses?.[index] ?? 0;
        return link(path + '/' + ch, `अध्यायः ${ch}${vc ? ` (${vc} ślokas)` : ''}`, true);
      })),
    { sanskritTitle: parva.name, textPage: true, breadcrumbs: [...mahabharataBreadcrumbs, [harivamsha, 'Harivaṃśaparva']] });
  for (let ch = 1; ch <= parva.totalAdhyayas; ch++) {
    const vc = parva.chapterVerses?.[ch - 1] ?? 0;
    const adjacent = [
      ch > 1 && link(path + '/' + (ch - 1), 'Previous chapter'),
      link(path, `${parva.name} chapter index`),
      ch < parva.totalAdhyayas && link(path + '/' + (ch + 1), 'Next chapter'),
    ].filter(Boolean).join(' · ');
    page(`${path}/${ch}`, `${parva.name} · Adhyāya ${ch} — Harivaṃśaparva`,
      `Read ${parva.name} Chapter ${ch} (${vc} ślokas) in the Harivaṃśaparva of the Mahābhārata.`,
      '<p>' + adjacent + '</p>' + `<p>${vc} ślokas</p>` + await originalVerses('harivamsa-purana', parva.id, ch, searchRows, path),
      {
        sanskritTitle: `${parva.name} · अध्यायः ${ch}`,
        textPage: true,
        index: vc > 0,
        breadcrumbs: [...mahabharataBreadcrumbs, [harivamsha, 'Harivaṃśaparva'], [path, parva.name]],
      });
  }
  if (archiveDataDir) {
    const folder = join('dist', 'verse-search', 'harivamsa-purana');
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, parva.id + '.json'), JSON.stringify(searchRows));
  }
}

for (const [book, sections] of Object.entries(archive)) {
  const [label, sanskritTitle, asciiLabel] = books[book];
  const sectionLabel = book === 'mahabharata' ? 'Parva' : book === 'narada-purana' ? 'Bhāga' : (book === 'brahmavaivarta-purana' || book === 'garga-samhita' || book === 'padma-purana' || book === 'visnu-purana' || book === 'vishnudharma' || book === 'brahma-purana' || book === 'matsya-purana' || book === 'ananga-manjari-samputika' || book === 'kalisantaranopanisad') ? 'Khaṇḍa' : 'Skandha';
  const parvaLinks = book === 'mahabharata' ? mahabharataIndexLinks : book === 'brahmavaivarta-purana' ? brahmavaivartaIndexLinks : book === 'narada-purana' ? naradaPuranaIndexLinks : book === 'garga-samhita' ? gargaIndexLinks : book === 'padma-purana' ? padmaIndexLinks : book === 'visnu-purana' ? visnuIndexLinks : book === 'vishnudharma' ? vishnudharmaIndexLinks : book === 'brahma-purana' ? brahmaPuranaIndexLinks : book === 'matsya-purana' ? matsyaPuranaIndexLinks : book === 'ananga-manjari-samputika' ? anangaIndexLinks : book === 'kalisantaranopanisad' ? kalisantaranaIndexLinks : bhagavatamIndexLinks;
  const totalChapters = Object.values(sections).reduce((sum, chs) => sum + chs.length, 0);
  const totalVerses = Object.values(sections).reduce((sum, chs) => sum + chs.reduce((s, c) => s + (c[2] || 0), 0), 0);
  const sectionNamePlural = book === 'mahabharata' ? '18 Parvas + हरिवंशपर्व' : book === 'brahmavaivarta-purana' ? '4 Khaṇḍas' : book === 'narada-purana' ? '2 Bhāgas' : book === 'garga-samhita' ? '10 Khaṇḍas' : book === 'padma-purana' ? '7 Khaṇḍas' : book === 'visnu-purana' ? 'Pūrvabhāga (6 Aṃśas) + Uttarabhāga Viṣṇudharmottara (3 Khaṇḍas)' : book === 'vishnudharma' ? 'Śaunaka-Śatānīka Saṃvāda' : book === 'brahma-purana' ? 'Ādibrāhma · Yugala Edition' : book === 'matsya-purana' ? 'Yugala Edition · 14,000 Ślokas' : book === 'ananga-manjari-samputika' ? '4 Laharīs (by Śrī Rāmacandra Gosvāmī)' : book === 'kalisantaranopanisad' ? 'Complete Kṛṣṇa-Yajurvedīya Upaniṣad' : '12 Skandhas';
  const bookTitle = book === 'mahabharata'
    ? `${sanskritTitle} (${label} · ${asciiLabel}) — ${formatCount(totalVerses + harivamshaTotalVerses)} Ślokas · 18 Parvas + हरिवंशपर्व`
    : book === 'matsya-purana'
    ? `${sanskritTitle} (${label} · ${asciiLabel}) — Yugala Edition, ${formatCount(totalChapters)} Adhyāyas, 14,000 Ślokas`
    : `${sanskritTitle} (${label} · ${asciiLabel}) — ${sectionNamePlural}, ${formatCount(totalChapters)} Adhyāyas, ${formatCount(totalVerses)} Ślokas`;
  const bookDescription = book === 'mahabharata'
    ? `Read the complete Sanskrit Mahābhārata (Mahabharata with Harivaṃśa): 18 Parvas (${formatCount(totalChapters)} Adhyāyas, ${formatCount(totalVerses)} Ślokas) plus complete हरिवंशपर्व (Harivaṃśaparva, 318 Adhyāyas, ${formatCount(harivamshaTotalVerses)} Ślokas) totaling ${formatCount(totalVerses + harivamshaTotalVerses)} verses in pure Devanagari Sanskrit and Latin IAST on book.yugala.org.`
    : book === 'brahmavaivarta-purana'
    ? `Read the complete Śrī Brahma-vaivarta Mahāpurāṇa: 4 Khaṇḍas (Brahma-khaṇḍa, Prakṛti-khaṇḍa, Gaṇeśa-khaṇḍa, and Śrīkṛṣṇa-janma-khaṇḍa), ${formatCount(totalChapters)} Adhyāyas, and ${formatCount(totalVerses)} Ślokas in pure Devanagari Sanskrit and Latin IAST transliteration on book.yugala.org.`
    : book === 'narada-purana'
    ? `Read the complete Śrī Nāradīya Mahāpurāṇa: 2 Bhāgas (Pūrvabhāga 125 Adhyāyas + Uttarabhāga 82 Adhyāyas), ${formatCount(totalChapters)} Adhyāyas, and ${formatCount(totalVerses)} Ślokas in pure Devanagari Sanskrit and Latin IAST transliteration on book.yugala.org.`
    : book === 'garga-samhita'
    ? `Read the complete Śrī Garga Saṃhitā: 10 Khaṇḍas (Goloka through Aśvamedha), ${formatCount(totalChapters)} Adhyāyas, and ${formatCount(totalVerses)} Ślokas in pure Devanagari Sanskrit and Latin IAST transliteration on book.yugala.org.`
    : book === 'padma-purana'
    ? `Read the complete Śrī Padma Mahāpurāṇa: 7 Khaṇḍas (Sṛṣṭi, Bhūmi, Svarga, Brahma, Pātāla, Uttara, and Kriyāyogasāra), ${formatCount(totalChapters)} Adhyāyas, and ${formatCount(totalVerses)} Ślokas in pure Devanagari Sanskrit and Latin IAST transliteration on book.yugala.org.`
    : book === 'visnu-purana'
    ? `Read the complete Śrī Viṣṇu Mahāpurāṇam: Pūrvabhāga (6 Aṃśas, 126 Adhyāyas) and Uttarabhāga Viṣṇudharmottara (3 Khaṇḍas, 807 Adhyāyas), totaling ${formatCount(totalChapters)} Adhyāyas and ${formatCount(totalVerses)} Ślokas in pure Devanagari Sanskrit and Latin IAST transliteration on book.yugala.org.`
    : book === 'vishnudharma'
    ? `Read the complete Śrī Viṣṇudharmāḥ (Śaunaka-Śatānīka Saṃvāda): ${formatCount(totalChapters)} Adhyāyas and ${formatCount(totalVerses)} Ślokas in pure Devanagari Sanskrit and Latin IAST transliteration on book.yugala.org.`
    : book === 'brahma-purana'
    ? `Read the complete Śrī Brahma Mahāpurāṇam (Yugala Edition · Ādibrāhma, including Gautamī-Māhātmya): ${formatCount(totalChapters)} Adhyāyas and ${formatCount(totalVerses)} Ślokas in pure Devanagari Sanskrit and Latin IAST transliteration on book.yugala.org.`
    : book === 'matsya-purana'
    ? `Read the complete Śrī Matsya Mahāpurāṇam (Yugala Edition): ${formatCount(totalChapters)} Adhyāyas and 14,000 Ślokas (including Hemadharādāna Ch. 284 and full Anukramaṇikā Ch. 291) in pure Devanagari Sanskrit and Latin IAST transliteration on book.yugala.org.`
    : book === 'ananga-manjari-samputika'
    ? `Read the complete Śrī-Śrī Anaṅga-Mañjarī-Sampuṭikā composed by Śrī Rāmacandra Gosvāmī: 4 Laharīs and ${formatCount(totalVerses)} verses in Devanagari Sanskrit, Bengali script (বাংলা), and Latin IAST transliteration on book.yugala.org.`
    : book === 'kalisantaranopanisad'
    ? `Read the complete Kṛṣṇa-Yajurvedīya Śrī Kalisantaraṇopaniṣad (Nārada–Brahmā dialogue revealing the sixteen-name Mahāmantra), complete with traditional maṅgala & śāntipāṭhas, in pure Devanagari Sanskrit and Latin IAST on book.yugala.org.`
    : `Read the complete Śrīmad Bhāgavatam (Srimad Bhagavatam Mahāpurāṇam): 12 Skandhas, ${formatCount(totalChapters)} Adhyāyas, and ${formatCount(totalVerses)} Ślokas in pure Devanagari Sanskrit and Latin IAST transliteration on book.yugala.org.`;
  page('/' + book, bookTitle, bookDescription, list(parvaLinks), {
    sanskritTitle: `${sanskritTitle} (${label})`,
    textPage: true,
    breadcrumbs: [['/', 'Yugala Shastra']],
    keywords: `${sanskritTitle}, ${label}, ${asciiLabel}, Sanskrit Devanagari, IAST, book.yugala.org`,
  });

  for (const [section, chapters] of Object.entries(sections)) {
    const path = `/${book}/${section}`;
    const searchRows = [];
    const meta = sectionMetadata[book][section];
    const verseSum = chapters.reduce((sum, [, , count]) => sum + (count || 0), 0);
    const chapterCount = chapters.length;
    const partLabel = `${meta.name} (${meta.iast}) — ${label} ${sectionLabel} ${section} (${chapterCount} Adhyāyas, ${formatCount(verseSum)} Ślokas)`;
    const introPrefix = book === 'mahabharata' ? `Explore ${label} (${asciiLabel}) Parva ${section}: ` : book === 'narada-purana' ? `Explore ${label} (${asciiLabel}) Bhāga ${section}: ` : (book === 'brahmavaivarta-purana' || book === 'garga-samhita' || book === 'padma-purana' || book === 'visnu-purana' || book === 'vishnudharma' || book === 'brahma-purana' || book === 'matsya-purana' || book === 'ananga-manjari-samputika' || book === 'kalisantaranopanisad') ? `Explore ${label} (${asciiLabel}) Khaṇḍa ${section}: ` : `Explore ${label} (${asciiLabel}) Skandha ${section}: `;
    const partDescription = `${introPrefix}${meta.name} (${meta.iast}${meta.ascii ? `, ${meta.ascii}` : ''}) contains ${chapterCount} Adhyāyas and ${formatCount(verseSum)} Ślokas${meta.lila ? `. Lila: ${meta.lila}` : ''}. ${meta.summary} Pure Devanagari Sanskrit and Latin IAST transliteration on book.yugala.org.`;
    page(path, partLabel, partDescription,
      '<p>' + link('/' + book, `${label} ${sectionLabel} Index`) + ` · ${chapterCount} Adhyāyas · ${formatCount(verseSum)} Ślokas</p>` +
      list(chapters.map(([chapter, title, vc]) => link(`${path}/${chapter}`, `${title || 'Chapter ' + chapter}${vc ? ` (${vc} ślokas)` : ''}`, Boolean(title)))),
      {
        sanskritTitle: `${meta.name} (${meta.iast})`,
        textPage: true,
        breadcrumbs: [['/', 'Yugala Shastra'], ['/' + book, label]],
        keywords: `${label} ${sectionLabel} ${section}, ${asciiLabel} ${sectionLabel} ${section}, ${meta.name}, ${meta.iast}, ${meta.ascii}, Sanskrit Devanagari, IAST`,
      });
    for (const [index, [chapter, name, verseCount]] of chapters.entries()) {
      const chapterLabel = `${meta.name} (${meta.iast}) · Adhyāya ${chapter} — ${label} ${sectionLabel} ${section}`;
      const adjacent = [
        chapters[index - 1] && link(path + '/' + chapters[index - 1][0], 'Previous chapter'),
        link(path, `${meta.name} (${meta.iast}) chapter index`),
        chapters[index + 1] && link(path + '/' + chapters[index + 1][0], 'Next chapter'),
      ].filter(Boolean).join(' · ');
      page(`${path}/${chapter}`, chapterLabel,
        `Read ${label} (${asciiLabel}) ${sectionLabel} ${section}: ${meta.name} (${meta.iast}), Chapter ${chapter}${verseCount ? ` (${verseCount} ślokas)` : ''} in pure Devanagari Sanskrit and Latin IAST.`,
        '<p>' + adjacent + '</p>' + (verseCount ? `<p>${verseCount} ślokas</p>` : '<p>Text unavailable in this edition.</p>') +
          await originalVerses(book, section, chapter, searchRows),
        {
          sanskritTitle: `${meta.name} (${meta.iast}) · ${name || 'अध्यायः ' + chapter}`,
          textPage: true,
          index: verseCount > 0,
          breadcrumbs: [['/', 'Yugala Shastra'], ['/' + book, label], [path, `${meta.name} (${meta.iast})`]],
        });
    }
    if (archiveDataDir) {
      const folder = join('dist', 'verse-search', book);
      await mkdir(folder, { recursive: true });
      await writeFile(join(folder, section + '.json'), JSON.stringify(searchRows));
    }
  }
}

// Pre-render Veda & complete 10,552-Rc Svara Rigveda Samhita pages for SEO
const vedaDivisions = [
  [1, 'संहिता · Saṃhitā', 'Saṃhitā texts'],
  [2, 'उपनिषद् · Upaniṣad', 'Upaniṣads'],
  [3, 'आरण्यकम् · Āraṇyaka', 'Āraṇyakas'],
  [4, 'ब्राह्मणम् · Brāhmaṇa', 'Brāhmaṇas'],
  [5, 'खिलानि · Khilāni', 'Khilāni'],
  [6, 'परिशिष्टम् · Pariśiṣṭa', 'Pariśiṣṭas'],
];

for (const [vid, [vEn, vSa, vAscii]] of [
  ['rgveda', ['Ṛgveda', 'ऋग्वेदः', 'Rigveda']],
  ['samaveda', ['Sāmaveda', 'सामवेदः', 'Samaveda']],
  ['atharvaveda', ['Atharvaveda', 'अथर्ववेदः', 'Atharvaveda']],
]) {
  const vDesc = `Explore ${vEn} (${vSa} · ${vAscii}): संहिता (Saṃhitā), उपनिषद् (Upaniṣad), आरण्यकम् (Āraṇyaka), ब्राह्मणम् (Brāhmaṇa), खिलानि (Khilāni), and परिशिष्टम् (Pariśiṣṭa) on book.yugala.org.`;
  const vList = list([
    ...(vid === 'rgveda' ? [link('/rgveda-sakala', 'शाकलसंहिता · Śākala Saṃhitā (10 Maṇḍalas · 1,028 Sūktas · 10,552 Ṛcs with Svaras)', true)] : []),
    ...vedaDivisions.map(([did, dName]) => link(`/${vid}/${did}`, `${vSa} — ${dName}`, true)),
  ]);
  page('/' + vid, `${vSa} (${vEn} · ${vAscii}) — संहिता · उपनिषद् · आरण्यकम् · ब्राह्मणम् · खिलानि · परिशिष्टम्`, vDesc, vList, {
    sanskritTitle: vSa,
    textPage: true,
    breadcrumbs: [['/', 'Yugala Shastra']],
    keywords: `${vSa}, ${vEn}, ${vAscii}, Samhita, Upanishad, Aranyaka, Brahmana, Khilani, Parisista, Sanskrit Vedas`,
  });
  for (const [did, dName, dEn] of vedaDivisions) {
    page(`/${vid}/${did}`, `${dName} · ${vEn} (${vAscii})`,
      `Granthas in ${vEn} (${vSa}) — ${dName} (${dEn}) at Yugala Shastra (book.yugala.org).`,
      vid === 'rgveda' && did === 1
        ? list([link('/rgveda-sakala', 'शाकलसंहिता · Śākala Saṃhitā (10 Maṇḍalas · 1,028 Sūktas · 10,552 Ṛcs with Svaras)', true)])
        : `<p>${escape(vSa)} — ${escape(dName)}</p>`,
      {
        sanskritTitle: `${vSa} · ${dName}`,
        textPage: true,
        breadcrumbs: [['/', 'Yugala Shastra'], ['/' + vid, vEn]],
        keywords: `${vEn} ${dEn}, ${vSa}, ${dName}, ${vAscii}`,
      });
  }
}

page('/yajurveda', 'यजुर्वेदः (Yajurveda — शुक्लः कृष्णश्च · Śukla & Kṛṣṇa Yajurveda)',
  'Explore Śukla Yajurveda (शुक्लयजुर्वेदः) and Kṛṣṇa Yajurveda (कृष्णयजुर्वेदः), each divided into Saṃhitā, Upaniṣad, Āraṇyaka, Brāhmaṇa, Khilāni, and Pariśiṣṭa on book.yugala.org.',
  '<h2>शुक्लयजुर्वेदः · Śukla Yajurveda</h2>' +
    list([
      link('/isavasya-up', 'ईशावास्योपनिषत् · Śrī Īśāvāsya Upaniṣad (Īśopaniṣad · 18 Mantras)', true),
      ...vedaDivisions.map(([did, dName]) => link(`/yajurveda/${did}`, `शुक्लयजुर्वेदः — ${dName}`, true)),
    ]) +
    '<h2>कृष्णयजुर्वेदः · Kṛṣṇa Yajurveda</h2>' +
    list([
      link('/kalisantaranopanisad', 'श्रीकलिसन्तरणोपनिषत् · Śrī Kalisantaraṇopaniṣad (Kṛṣṇa Yajurveda Upaniṣad)', true),
      link('/katha-up', 'कठोपनिषद् · Śrī Kaṭhopaniṣad (Kṛṣṇa Yajurveda · 2 Adhyāyas, 6 Vallīs, 119 Mantras)', true),
      ...vedaDivisions.map(([did, dName]) => link(`/yajurveda/${did + 6}`, `कृष्णयजुर्वेदः — ${dName}`, true)),
    ]),
  {
    sanskritTitle: 'यजुर्वेदः (शुक्लः कृष्णश्च)',
    textPage: true,
    breadcrumbs: [['/', 'Yugala Shastra']],
    keywords: 'Yajurveda, Sukla Yajurveda, Krishna Yajurveda, यजुर्वेदः, शुक्लयजुर्वेदः, कृष्णयजुर्वेदः, Vājasaneyi, Taittirīya, Isavasya Upanishad, Ishopanishad, Kathopanisad, Katha Upanishad, Kalisantaraṇopaniṣad',
  });
for (const [did, dName, dEn] of vedaDivisions) {
  page(`/yajurveda/${did}`, `शुक्लयजुर्वेदः · ${dName} — Yajurveda`,
    `Śukla Yajurveda (${dName} · ${dEn}) at Yugala Shastra (book.yugala.org).`,
    did === 2 ? list([link('/isavasya-up', 'ईशावास्योपनिषत् · Śrī Īśāvāsya Upaniṣad (Īśopaniṣad · 18 Mantras)', true)]) : `<p>शुक्लयजुर्वेदः — ${escape(dName)}</p>`,
    { sanskritTitle: `शुक्लयजुर्वेदः · ${dName}`, textPage: true, breadcrumbs: [['/', 'Yugala Shastra'], ['/yajurveda', 'Yajurveda']] });
  page(`/yajurveda/${did + 6}`, `कृष्णयजुर्वेदः · ${dName} — Yajurveda`,
    `Kṛṣṇa Yajurveda (${dName} · ${dEn}) at Yugala Shastra (book.yugala.org).`,
    did === 2 ? list([
      link('/kalisantaranopanisad', 'श्रीकलिसन्तरणोपनिषत् · Śrī Kalisantaraṇopaniṣad', true),
      link('/katha-up', 'कठोपनिषद् · Śrī Kaṭhopaniṣad (2 Adhyāyas · 6 Vallīs · 119 Mantras)', true),
    ]) : `<p>कृष्णयजुर्वेदः — ${escape(dName)}</p>`,
    { sanskritTitle: `कृष्णयजुर्वेदः · ${dName}`, textPage: true, breadcrumbs: [['/', 'Yugala Shastra'], ['/yajurveda', 'Yajurveda']] });
}

// Pre-render Śrī Īśāvāsya Upaniṣad & Śrī Upadeśāmṛta (chapter + all individual mantra/śloka pages + search JSON)
for (const cfg of [
  {
    id: 'isavasya-up',
    titleSa: 'ईशावास्योपनिषत्',
    titleEn: 'Śrī Īśāvāsya Upaniṣad (Īśopaniṣad)',
    desc: 'Read the complete Śrī Īśāvāsya Upaniṣad (Śrī Īśopaniṣad, Śukla Yajurveda): Śāntipāṭha (ॐ पूर्णमदः पूर्णमिदं) and all 18 Mantras in pure Devanāgarī Sanskrit and Latin IAST on book.yugala.org.',
    keywords: 'Isavasya Upanishad, Ishopanishad, Sri Isopanisad, ईशावास्योपनिषत्, ईशावास्यमिदं सर्वम्, Om Purnamadah, Sukla Yajurveda, Upanishad Sanskrit IAST',
    chapterTitleSa: 'ईशावास्योपनिषत् (अष्टादश मन्त्राः)',
    unitLabel: 'Mantra',
    breadcrumbs: [['/', 'Yugala Shastra'], ['/yajurveda', 'Yajurveda']],
    data: isavasyaData,
    openingHtml: isavasyaData.invocation ? `<p lang="sa" class="source-heading">शान्तिपाठः — ${escape(isavasyaData.invocation)}</p>` : '',
    closingText: 'इति श्रीशुक्लयजुर्वेदीया ईशावास्योपनिषत् समाप्ता ॥ ॐ शान्तिः शान्तिः शान्तिः ॥',
  },
  {
    id: 'upadesamrta',
    titleSa: 'श्रीउपदेशामृतम्',
    titleEn: 'Śrī Upadeśāmṛta (Nectar of Instruction)',
    author: 'Śrīla Rūpa Gosvāmī',
    desc: 'Read all 11 Sanskrit ślokas of Śrī Upadeśāmṛta composed by Śrīla Rūpa Gosvāmī in pure Devanāgarī Sanskrit and Latin IAST transliteration on book.yugala.org.',
    keywords: 'Sri Upadesamrta, Upadesamrita, Rupa Goswami, Nectar of Instruction, श्रीउपदेशामृतम्, Vaco Vegam, Radha Kunda, Bhakti Rasashastra Sanskrit IAST',
    chapterTitleSa: 'श्रीउपदेशामृतम् (एकादश श्लोकाः)',
    unitLabel: 'Śloka',
    breadcrumbs: [['/', 'Yugala Shastra']],
    data: upadesamrtaData,
    openingHtml: '',
    closingText: 'इति श्रीमद्रूपगोस्वामिप्रभुपादविरचितं श्रीउपदेशामृतं सम्पूर्णम् ॥',
  },
  {
    id: 'brahma-samhita',
    titleSa: 'श्रीब्रह्मसंहिता',
    titleEn: 'Śrī Brahma-saṃhitā (Pañcamādhyāya)',
    author: 'Śrī Brahmā (Pañcarātra Āgama)',
    desc: 'Read all 62 Sanskrit ślokas of Śrī Brahma-saṃhitā (Chapter 5 — Govinda-stuti & Pañca-ślokī) in pure Devanāgarī Sanskrit and Latin IAST transliteration on book.yugala.org.',
    keywords: 'Sri Brahma Samhita, Brahma-samhita, Govindam Adi Purusham, Isvarah Paramah Krsnah, Chintamani Prakara Sadmasu, Pancaratra, श्रीब्रह्मसंहिता, Sanskrit IAST',
    chapterTitleSa: 'पञ्चमोऽध्यायः — गोविन्दस्तुतिः (ब्रह्मसंहिता)',
    unitLabel: 'Śloka',
    breadcrumbs: [['/', 'Yugala Shastra']],
    data: brahmaData,
    openingHtml: '<p lang="sa" class="source-heading">॥ श्रीब्रह्मसंहिता · पञ्चमोऽध्यायः ॥</p>',
    closingText: 'इति श्रीब्रह्मसंहितायां पञ्चमोऽध्यायः सम्पूर्णः ॥',
  },
]) {
  const bPath = '/' + cfg.id;
  const sPath = bPath + '/1';
  const cPath = sPath + '/1';
  const bCrumbs = [...cfg.breadcrumbs, [bPath, cfg.titleEn]];
  const sCrumbs = [...bCrumbs, [sPath, 'Complete Text']];
  const chapterLinkHtml = '<p>' + link(cPath, cfg.chapterTitleSa, true) + ` (${cfg.data.verses.length} ${cfg.unitLabel}s)</p>`;
  page(bPath, `${cfg.titleSa} (${cfg.titleEn}) — ${cfg.data.verses.length} ${cfg.unitLabel}s`, cfg.desc,
    `<p>${escape(cfg.desc)}</p>${cfg.openingHtml}${chapterLinkHtml}`,
    { sanskritTitle: cfg.titleSa, textPage: true, breadcrumbs: cfg.breadcrumbs, keywords: cfg.keywords, priority: '0.9', author: cfg.author });
  page(sPath, `${cfg.titleEn} · Complete Index`, cfg.desc, chapterLinkHtml,
    { sanskritTitle: cfg.titleSa, textPage: true, breadcrumbs: bCrumbs, keywords: cfg.keywords, priority: '0.8' });

  const searchRows = [];
  const verseArticles = [];
  for (const [idx, v] of cfg.data.verses.entries()) {
    const vPath = `${cPath}/${v.verse}`;
    const prev = cfg.data.verses[idx - 1];
    const next = cfg.data.verses[idx + 1];
    const adj = [
      prev && link(`${cPath}/${prev.verse}`, `Previous ${cfg.unitLabel}`),
      link(cPath, `Read complete ${cfg.titleEn}`),
      next && link(`${cPath}/${next.verse}`, `Next ${cfg.unitLabel}`),
    ].filter(Boolean).join(' · ');
    const article = `<article class="verse-entry" id="verse-block-${v.verse}"><div>${link(vPath, `${cfg.unitLabel} ${v.verse}`)}</div>
      <p lang="sa" class="verse-text">${renderVerse(v.text, v.transliteration)}</p>
      ${v.transliteration ? `<p class="verse-iast" lang="sa-Latn">${escape(v.transliteration)}</p>` : ''}
    </article>`;
    verseArticles.push(article);
    searchRows.push([1, String(v.verse), v.text, v.transliteration || '']);
    page(vPath, `${cfg.titleEn} · ${cfg.unitLabel} ${v.verse} (${cfg.titleSa})`,
      `Read ${cfg.titleEn} ${cfg.unitLabel} ${v.verse} in pure Devanāgarī Sanskrit and Latin IAST: ${(v.transliteration || '').replace(/\s+/g, ' ').slice(0, 140)}`,
      article + `<p>${adj}</p>`,
      {
        sanskritTitle: `${cfg.titleSa} · ${v.label || v.verse}`,
        textPage: true,
        breadcrumbs: [...sCrumbs, [cPath, cfg.chapterTitleSa]],
        keywords: `${cfg.keywords}, ${cfg.titleEn} ${v.verse}`,
        priority: '0.7',
      });
  }
  page(cPath, `${cfg.titleSa} (${cfg.titleEn}) — Complete Sanskrit & IAST Text`, cfg.desc,
    `${cfg.openingHtml}${verseArticles.join('')}<footer lang="sa" class="source-colophon">${escape(cfg.closingText)}</footer>`,
    { sanskritTitle: cfg.chapterTitleSa, textPage: true, breadcrumbs: sCrumbs, keywords: cfg.keywords, priority: '0.85' });
  const sFolder = join('dist', 'verse-search', cfg.id);
  await mkdir(sFolder, { recursive: true });
  await writeFile(join(sFolder, '1.json'), JSON.stringify(searchRows));
}

// Pre-render Śrī Kaṭhopaniṣad (2 Adhyāyas · 6 Vallīs · 119 Mantras + verse search JSON)
{
  const kPath = '/katha-up';
  const kDesc = 'Read the complete Śrī Kaṭhopaniṣad (कठोपनिषद् · Kṛṣṇa Yajurveda · Kaṭha Śākhā): 2 Adhyāyas, 6 Vallīs, and all 119 Mantras with Śāntipāṭha (ॐ सह नाववतु) in pure Devanāgarī Sanskrit and Latin IAST on book.yugala.org.';
  const kKeywords = 'Kathopanisad, Katha Upanishad, कठोपनिषद्, Nachiketa, Yama, Krishna Yajurveda, Uttisthata Jagrata, Upanishad Sanskrit IAST';
  const kCrumbs = [['/', 'Yugala Shastra'], ['/yajurveda', 'Yajurveda']];
  const adhyayaLinks = kathaData.khandas.map((k) =>
    link(`${kPath}/${k.khanda}`, `${k.name} (${k.iast}) — ${k.chapters.length} Vallīs`, true)
  );
  page(kPath, 'कठोपनिषद् (Śrī Kaṭhopaniṣad · Kaṭha Upaniṣad) — 2 Adhyāyas · 6 Vallīs · 119 Mantras', kDesc,
    `<p>${escape(kDesc)}</p><img src="/book-art/katha-up-cover.webp" width="768" height="1024" alt="Śrī Kaṭhopaniṣad cover" style="max-height:24rem;width:auto;max-width:100%;object-fit:contain">` +
    (kathaData.invocation ? `<p lang="sa" class="source-heading">शान्तिपाठः — ${escape(kathaData.invocation)}</p>` : '') +
    list(adhyayaLinks),
    { sanskritTitle: 'कठोपनिषद् (कृष्णयजुर्वेदः)', textPage: true, breadcrumbs: kCrumbs, keywords: kKeywords, priority: '0.9' });

  const vsDir = join('dist', 'verse-search', 'katha-up');
  await mkdir(vsDir, { recursive: true });
  for (const kh of kathaData.khandas) {
    const sPath = `${kPath}/${kh.khanda}`;
    const sCrumbs = [...kCrumbs, [kPath, 'Śrī Kaṭhopaniṣad']];
    const vLinks = kh.chapters.map((ch) =>
      link(`${sPath}/${ch.adhyaya}`, `${ch.title} (${ch.titleIast}) — ${ch.totalVerses} Mantras`, true)
    );
    page(sPath, `${kh.name} · Śrī Kaṭhopaniṣad`, kDesc, list(vLinks),
      { sanskritTitle: kh.name, textPage: true, breadcrumbs: sCrumbs, keywords: kKeywords, priority: '0.85' });

    const sRows = [];
    for (const ch of kh.chapters) {
      const cPath = `${sPath}/${ch.adhyaya}`;
      const cCrumbs = [...sCrumbs, [sPath, kh.name]];
      const articles = [];
      for (const [idx, v] of ch.verses.entries()) {
        const vPath = `${cPath}/${v.verse}`;
        const prev = ch.verses[idx - 1];
        const next = ch.verses[idx + 1];
        const adj = [
          prev && link(`${cPath}/${prev.verse}`, 'Previous Mantra'),
          link(cPath, `Read ${ch.titleIast}`),
          next && link(`${cPath}/${next.verse}`, 'Next Mantra'),
        ].filter(Boolean).join(' · ');
        const article = `<article class="verse-entry" id="verse-block-${v.verse}"><div>${link(vPath, `Mantra ${v.verse}`)}</div>
          <p lang="sa" class="verse-text">${renderVerse(v.text, v.transliteration)}</p>
          ${v.transliteration ? `<p class="verse-iast" lang="sa-Latn">${escape(v.transliteration)}</p>` : ''}
        </article>`;
        articles.push(article);
        sRows.push([ch.adhyaya, String(v.verse), v.text, v.transliteration || '']);
        page(vPath, `Śrī Kaṭhopaniṣad ${kh.khanda}.${ch.adhyaya}.${v.verse} (कठोपनिषद्)`,
          `Read Śrī Kaṭhopaniṣad ${kh.khanda}.${ch.adhyaya}.${v.verse} in Devanāgarī Sanskrit & IAST: ${(v.transliteration || '').replace(/\s+/g, ' ').slice(0, 140)}`,
          article + `<p>${adj}</p>`,
          {
            sanskritTitle: `${ch.title} · ${v.label || v.verse}`,
            textPage: true,
            breadcrumbs: [...cCrumbs, [cPath, ch.title]],
            keywords: `${kKeywords}, Katha Upanishad ${kh.khanda}.${ch.adhyaya}.${v.verse}`,
            priority: '0.75',
          });
      }
      const openHtml = ch.sourceHeading ? `<p lang="sa" class="source-heading">${escape(ch.sourceHeading)}</p>` : '';
      const closeHtml = ch.sourceClosing ? `<footer lang="sa" class="source-colophon">${escape(ch.sourceClosing)}</footer>` : '';
      page(cPath, `${ch.title} · Śrī Kaṭhopaniṣad (${ch.titleIast})`, kDesc,
        `${openHtml}${articles.join('')}${closeHtml}`,
        { sanskritTitle: ch.title, textPage: true, breadcrumbs: cCrumbs, keywords: kKeywords, priority: '0.85' });
    }
    await writeFile(join(vsDir, `${kh.khanda}.json`), JSON.stringify(sRows));
  }
}

try {
  const rvRaw = JSON.parse(await readFile('../satya-kasturi/public/editions/rigveda.sanskrit.json', 'utf8'));
  const rvBookPath = '/rgveda-sakala';
  const rvSectionPath = '/rgveda-sakala/1';
  const rvBreadcrumbs = [['/', 'Yugala Shastra'], ['/rgveda', 'Ṛgveda'], [rvBookPath, 'Śākala Saṃhitā']];
  const mandalaLinks = rvRaw.khandas.map((k) =>
    link(`${rvSectionPath}/${k.khanda}`, `${k.name} — ${k.totalSuktas} Sūktas, ${formatCount(k.totalVerses)} Ṛcs (With Vedic Svaras)`, true)
  );
  const rvDesc = 'Read the complete authentic Ṛgveda Śākala Saṁhitā (ऋग्वेदसंहिता · शाकलशाखा): 10 Maṇḍalas, 1,028 Sūktas, and 10,552 Ṛcs in pure Devanāgarī Sanskrit with complete traditional Vedic Svaras (udātta, anudātta, svarita), verified on KasturiChain Mantra v4.';
  page(rvBookPath, 'ऋग्वेदसंहिता · शाकलशाखा (Rigveda Shakala Samhita with Svara) — 10 Maṇḍalas, 1,028 Sūktas, 10,552 Ṛcs',
    rvDesc,
    '<p>' + escape(rvDesc) + '</p><img src="/book-art/rgveda-cover.webp" width="768" height="1024" alt="Ṛgveda Saṁhitā · Śākala Śākhā" style="max-height:24rem;width:auto;max-width:100%;object-fit:contain">' + list(mandalaLinks),
    {
      sanskritTitle: 'ऋग्वेदसंहिता · शाकलशाखा (सस्वरपाठः)',
      textPage: true,
      breadcrumbs: [['/', 'Yugala Shastra'], ['/rgveda', 'Ṛgveda']],
      keywords: 'Rigveda, Rgveda, Rigveda Samhita, Rigveda with Svara, Shakala Shakha, ऋग्वेदः, ऋग्वेदसंहिता, सस्वर ऋग्वेद, Agni Sukta, Gayatri Mantra, Purusha Sukta, Nasadiya Sukta, Vedanidhi',
      priority: '0.9',
    });
  page(rvSectionPath, 'दश मण्डलानि (10 Maṇḍalas) · Ṛgveda Śākala Saṁhitā',
    rvDesc,
    list(mandalaLinks),
    {
      sanskritTitle: 'दश मण्डलानि (१–१०) · शाकलसंहिता',
      textPage: true,
      breadcrumbs: rvBreadcrumbs,
      keywords: 'Rigveda 10 Mandalas, Rigveda Suktas, 10552 Rcs, Vedic Svara, ऋग्वेद मण्डल',
      priority: '0.8',
    });
  for (const k of rvRaw.khandas) {
    const m = k.khanda;
    const mPath = `${rvSectionPath}/${m}`;
    const adj = [
      m > 1 && link(`${rvSectionPath}/${m - 1}`, `Previous: Maṇḍala ${m - 1}`),
      link(rvBookPath, 'Śākala Saṁhitā index'),
      m < 10 && link(`${rvSectionPath}/${m + 1}`, `Next: Maṇḍala ${m + 1}`),
    ].filter(Boolean).join(' · ');
    const suktasHtml = k.chapters.map((ch) => {
      const versesBlock = ch.verses.map((v) =>
        `<article class="verse-entry" id="verse-block-${escape(v.verseId)}"><div>${escape(v.verseId)}</div><p lang="sa" class="verse-text">${escape(v.text)}</p></article>`
      ).join('');
      return `<section><h2>${escape(ch.title)}</h2>${ch.anukramani ? `<p lang="sa" class="source-heading">${escape(ch.anukramani)}</p>` : ''}${versesBlock}</section>`;
    }).join('');
    page(mPath,
      `${k.name} (Rigveda Maṇḍala ${m}) — ${k.totalSuktas} Sūktas, ${formatCount(k.totalVerses)} Ṛcs with Vedic Svara`,
      `Read complete Ṛgveda Maṇḍala ${m} (${k.name}): ${k.totalSuktas} Sūktas and ${formatCount(k.totalVerses)} Ṛcs with complete Vedic Svaras (udātta, anudātta, svarita) and traditional Anukramaṇī on book.yugala.org.`,
      `<p>${adj}</p><p>${k.totalSuktas} Sūktas · ${formatCount(k.totalVerses)} Ṛcs · Full Vedic Svara</p>` + suktasHtml + `<p>${adj}</p>`,
      {
        sanskritTitle: `${k.name} · शाकलसंहिता`,
        textPage: true,
        breadcrumbs: rvBreadcrumbs,
        keywords: `Rigveda Mandala ${m}, Rgveda Mandala ${m}, ${k.name}, Rigveda Svara, Sanskrit Vedas${m === 1 ? ', Agni Sukta, 1.1.1' : m === 3 ? ', Gayatri Mantra, 3.62.10, Visvamitra' : m === 10 ? ', Purusha Sukta, 10.90, Nasadiya Sukta, 10.129, Hiranyagarbha, Vak Sukta, Samjnana Sukta' : ''}`,
        priority: '0.8',
      });
  }
} catch {}

// Pre-render Śrī Caitanya-caritāmṛta (3 Līlās, 62 Chapters, 11,359 Verses)
try {
  const ccDir = process.env.YUGALA_CC_DATA_DIR || '/home/radhar/.gemini/antigravity/brain/4a2580f4-91f9-4337-b8c3-ceb041d12727/scratch/cc_data';
  const ccSummaries = await Promise.all([1, 2, 3].map(async (k) => JSON.parse(await readFile(join(ccDir, `khanda_${k}_summary.json`), 'utf8'))));
  const ccPath = '/caitanya-caritamrta';
  const ccTotalVerses = ccSummaries.reduce((sum, s) => sum + (s.total_verses || 0), 0);
  const ccTotalChapters = ccSummaries.reduce((sum, s) => sum + (s.total_adhyayas || 0), 0);
  const ccDesc = `Read the complete Śrī Caitanya-caritāmṛta (Chaitanya Charitamrita) composed by Śrīla Kṛṣṇadāsa Kavirāja Gosvāmī: Ādi-līlā (17 Chapters), Madhya-līlā (25 Chapters), and Antya-līlā (20 Chapters) totaling ${ccTotalChapters} Chapters and ${formatCount(ccTotalVerses)} verses in Bengali script (বাংলা), Devanāgarī Sanskrit, and Latin IAST on book.yugala.org.`;
  const ccLilaLinks = ccSummaries.map((s) =>
    link(`${ccPath}/${s.khanda_number}`, `${s.khanda_number} · ${s.name_sa} (${s.name_iast}) — ${s.total_adhyayas} Adhyāyas, ${formatCount(s.total_verses)} Verses`, true)
  );
  page(ccPath,
    `श्रीचैतन्यचरितामृतम् (Śrī Caitanya-caritāmṛta · Chaitanya Charitamrita) — 3 Līlās, ${ccTotalChapters} Chapters, ${formatCount(ccTotalVerses)} Verses`,
    ccDesc,
    `<p>${escape(ccDesc)}</p>${list(ccLilaLinks)}`,
    {
      sanskritTitle: 'श्रीचैतन्यचरितामृतम् (श्रीकृष्णदासकविराजगोस्वामिविरचितम्)',
      textPage: true,
      author: 'Śrīla Kṛṣṇadāsa Kavirāja Gosvāmī',
      breadcrumbs: [['/', 'Yugala Shastra']],
      keywords: 'Caitanya Caritamrta, Chaitanya Charitamrita, Sri Chaitanya Charitamrita, श्रीचैतन्यचरितामृतम्, শ্রীচৈতন্যচরিতামৃত, Adi Lila, Madhya Lila, Antya Lila, Krishnadasa Kaviraja Goswami, Bengali, Devanagari, IAST',
      priority: '0.9',
    });

  const ccSearchDir = join('dist', 'verse-search', 'caitanya-caritamrta');
  await mkdir(ccSearchDir, { recursive: true });
  for (const s of ccSummaries) {
    const k = s.khanda_number;
    const sPath = `${ccPath}/${k}`;
    const sCrumbs = [['/', 'Yugala Shastra'], [ccPath, 'Śrī Caitanya-caritāmṛta']];
    const chLinks = s.adhyayas.map((a) =>
      link(`${sPath}/${a.adhyaya}`, `${a.adhyaya} · ${a.title} (${a.titleIast}) — ${formatCount(a.totalVerses)} verses`, true)
    );
    page(sPath,
      `${s.name_sa} (${s.name_iast}) — Śrī Caitanya-caritāmṛta (${s.total_adhyayas} Chapters, ${formatCount(s.total_verses)} Verses)`,
      `Read ${s.name_iast} (${s.name_sa}) of Śrī Caitanya-caritāmṛta: ${s.total_adhyayas} Chapters and ${formatCount(s.total_verses)} verses in original Bengali script (বাংলা), Devanāgarī, and Latin IAST on book.yugala.org.`,
      `<p>${link(ccPath, 'Śrī Caitanya-caritāmṛta Index')} · ${s.total_adhyayas} Chapters · ${formatCount(s.total_verses)} Verses</p>${list(chLinks)}`,
      {
        sanskritTitle: `${s.name_sa} (${s.name_iast})`,
        textPage: true,
        breadcrumbs: sCrumbs,
        keywords: `Caitanya Caritamrta ${s.name_iast}, ${s.name_sa}, Chaitanya Charitamrita, Bengali, Devanagari, IAST`,
        priority: '0.8',
      });

    const searchRows = [];
    for (const [idx, a] of s.adhyayas.entries()) {
      const ch = a.adhyaya;
      const chPath = `${sPath}/${ch}`;
      const chData = JSON.parse(await readFile(join(ccDir, `khanda_${k}`, `adhyaya_${ch}.json`), 'utf8'));
      const adj = [
        s.adhyayas[idx - 1] && link(`${sPath}/${s.adhyayas[idx - 1].adhyaya}`, 'Previous chapter'),
        link(sPath, `${s.name_iast} chapter index`),
        s.adhyayas[idx + 1] && link(`${sPath}/${s.adhyayas[idx + 1].adhyaya}`, 'Next chapter'),
      ].filter(Boolean).join(' · ');
      const chVersesHtml = (chData.verses || []).map((v) => {
        const refId = String(v.verse);
        const searchBody = v.bengali ? `${v.text}\n${v.bengali}` : v.text;
        searchRows.push([ch, refId, searchBody, v.transliteration || '']);
        return `<article class="verse-entry" id="verse-block-${escape(refId)}"><div>${link(`${chPath}/${refId}`, `Verse ${v.label || refId}`)}</div>
          <p lang="sa" class="verse-text">${renderVerse(v.text, v.transliteration)}</p>
          ${v.bengali ? `<p lang="bn" class="verse-bengali">${escape(v.bengali)}</p>` : ''}
          ${v.transliteration ? `<p class="verse-iast" lang="sa-Latn">${escape(v.transliteration)}</p>` : ''}
        </article>`;
      }).join('');
      page(chPath,
        `${s.name_iast} ${a.titleIast} — Śrī Caitanya-caritāmṛta (${s.name_sa} · अध्यायः ${ch})`,
        `Read ${s.name_iast} ${a.titleIast} (${formatCount(chData.total_verses || 0)} verses) of Śrī Caitanya-caritāmṛta in original Bengali script (বাংলা), Devanāgarī, and Latin IAST on book.yugala.org.`,
        `<p>${adj}</p><p>${formatCount(chData.total_verses || 0)} verses</p>${chVersesHtml}<p>${adj}</p>`,
        {
          sanskritTitle: `${a.title} · ${a.titleIast}`,
          textPage: true,
          breadcrumbs: [...sCrumbs, [sPath, `${s.name_sa} (${s.name_iast})`]],
          keywords: `Caitanya Caritamrta ${s.name_iast} Chapter ${ch}, ${a.titleIast}, ${s.name_sa}, Chaitanya Charitamrita`,
          priority: '0.8',
        });
    }
    await writeFile(join(ccSearchDir, `${k}.json`), JSON.stringify(searchRows));
  }
} catch {}

// Pre-render Śrī Gīta-govinda (12 Sargas, 24 Prabandhas, 289 Ślokas)
try {
  const ggDir = process.env.YUGALA_GG_DATA_DIR || '/home/radhar/.gemini/antigravity/brain/4a2580f4-91f9-4337-b8c3-ceb041d12727/scratch/gita_govinda_upload';
  const ggSummary = JSON.parse(await readFile(join(ggDir, 'khanda_1_summary.json'), 'utf8'));
  const ggPath = '/gita-govinda';
  const ggSPath = '/gita-govinda/1';
  const ggTotalVerses = (ggSummary.adhyayas || []).reduce((sum, a) => sum + (a.totalVerses || 0), 0);
  const ggDesc = `Read the complete Śrī Gīta-govinda (श्रीगीतगोविन्दम्) composed by Mahākavi Śrī Jayadeva Gosvāmī: all 12 Sargas, 24 Prabandhas, and ${formatCount(ggTotalVerses)} ślokas in pure Devanāgarī Sanskrit and Latin IAST on book.yugala.org.`;
  const sargaLinks = (ggSummary.adhyayas || []).map((a) =>
    link(`${ggSPath}/${a.adhyaya}`, `${a.adhyaya} · ${a.title} (${a.titleIast})`, true)
  );
  page(ggPath,
    `श्रीगीतगोविन्दम् (Śrī Gīta-govinda · Gitagovinda) — 12 Sargas, ${formatCount(ggTotalVerses)} Ślokas`,
    ggDesc,
    `<p>${escape(ggDesc)}</p>${list(sargaLinks)}`,
    {
      sanskritTitle: 'श्रीगीतगोविन्दम् (महाकविश्रीजयदेवगोस्वामिविरचितम्)',
      textPage: true,
      author: 'Mahākavi Śrī Jayadeva Gosvāmī',
      breadcrumbs: [['/', 'Yugala Shastra']],
      keywords: 'Gita Govinda, Gitagovinda, Sri Gita-govinda, Jayadeva Goswami, Ashtapadi, श्रीगीतगोविन्दम्, गीतगोविन्दम्, Sanskrit Devanagari, IAST',
      priority: '0.9',
    });
  page(ggSPath,
    `द्वादशसर्गात्मकं श्रीगीतगोविन्दम् — Śrī Gīta-govinda (12 Sargas, ${formatCount(ggTotalVerses)} Ślokas)`,
    ggDesc,
    `<p>${link(ggPath, 'Śrī Gīta-govinda Index')} · 12 Sargas · ${formatCount(ggTotalVerses)} Ślokas</p>${list(sargaLinks)}`,
    {
      sanskritTitle: 'द्वादशसर्गात्मकं श्रीगीतगोविन्दम्',
      textPage: true,
      breadcrumbs: [['/', 'Yugala Shastra'], [ggPath, 'Śrī Gīta-govinda']],
      keywords: 'Gita Govinda Sargas, Jayadeva Ashtapadi, Sanskrit Devanagari, IAST',
      priority: '0.8',
    });
  const ggSearchDir = join('dist', 'verse-search', 'gita-govinda');
  await mkdir(ggSearchDir, { recursive: true });
  const ggSearchRows = [];
  for (const [idx, a] of (ggSummary.adhyayas || []).entries()) {
    const ch = a.adhyaya;
    const chPath = `${ggSPath}/${ch}`;
    const chData = JSON.parse(await readFile(join(ggDir, 'khanda_1', `adhyaya_${ch}.json`), 'utf8'));
    const adj = [
      ggSummary.adhyayas[idx - 1] && link(`${ggSPath}/${ggSummary.adhyayas[idx - 1].adhyaya}`, 'Previous Sarga'),
      link(ggSPath, 'Śrī Gīta-govinda Sarga Index'),
      ggSummary.adhyayas[idx + 1] && link(`${ggSPath}/${ggSummary.adhyayas[idx + 1].adhyaya}`, 'Next Sarga'),
    ].filter(Boolean).join(' · ');
    const chVersesHtml = (chData.verses || []).map((v) => {
      const refId = String(v.verse);
      ggSearchRows.push([ch, refId, v.text, v.transliteration || '']);
      return `<article class="verse-entry" id="verse-block-${escape(refId)}"><div>${link(`${chPath}/${refId}`, `Śloka ${v.label || refId}`)}</div>
        <p lang="sa" class="verse-text">${renderVerse(v.text, v.transliteration)}</p>
        ${v.transliteration ? `<p class="verse-iast" lang="sa-Latn">${escape(v.transliteration)}</p>` : ''}
      </article>`;
    }).join('');
    page(chPath,
      `${a.titleIast} — Śrī Gīta-govinda (${a.title})`,
      `Read ${a.titleIast} (${a.title}) of Mahākavi Śrī Jayadeva Gosvāmī’s Śrī Gīta-govinda in pure Devanāgarī Sanskrit and Latin IAST on book.yugala.org.`,
      `<p>${adj}</p><p>${formatCount(chData.total_verses || 0)} ślokas</p>${chVersesHtml}<p>${adj}</p>`,
      {
        sanskritTitle: `${a.title} · ${a.titleIast}`,
        textPage: true,
        breadcrumbs: [['/', 'Yugala Shastra'], [ggPath, 'Śrī Gīta-govinda'], [ggSPath, '12 Sargas']],
        keywords: `Gita Govinda Sarga ${ch}, ${a.titleIast}, ${a.title}, Jayadeva, Sanskrit Devanagari, IAST`,
        priority: '0.8',
      });
  }
  await writeFile(join(ggSearchDir, '1.json'), JSON.stringify(ggSearchRows));
} catch {}

// Pre-render Śrīmad Vālmīki Rāmāyaṇa (6 Kāṇḍas, 534 Sargas, 18,262 Ślokas)
try {
  const ramDir = process.env.YUGALA_RAMAYANA_DATA_DIR || '/home/radhar/.gemini/antigravity/brain/4a2580f4-91f9-4337-b8c3-ceb041d12727/scratch/ramayana_upload';
  const ramMeta = [
    [1, 'बालकाण्डः', 'Bāla-kāṇḍa'],
    [2, 'अयोध्याकाण्डः', 'Ayodhyā-kāṇḍa'],
    [3, 'अरण्यकाण्डः', 'Araṇya-kāṇḍa'],
    [4, 'किष्किन्धाकाण्डः', 'Kiṣkindhā-kāṇḍa'],
    [5, 'सुन्दरकाण्डः', 'Sundara-kāṇḍa'],
    [6, 'युद्धकाण्डः', 'Yuddha-kāṇḍa'],
  ];
  const ramSummaries = await Promise.all(
    ramMeta.map(async ([k, saName, iastName]) => ({
      k,
      saName,
      iastName,
      summary: JSON.parse(await readFile(join(ramDir, `khanda_${k}_summary.json`), 'utf8')),
    })),
  );
  const ramPath = '/ramayana';
  const ramTotalSargas = ramSummaries.reduce((sum, s) => sum + (s.summary.adhyayas || []).length, 0);
  const ramTotalVerses = ramSummaries.reduce(
    (sum, s) => sum + (s.summary.adhyayas || []).reduce((sv, a) => sv + (a.totalVerses || 0), 0),
    0,
  );
  const ramDesc = `Read the complete Ṣaṭ-kāṇḍātmaka Śrīmad Vālmīki Rāmāyaṇa (श्रीमद्वाल्मीकीयरामायणम्) composed by Mahākavi Śrī Vālmīki: all 6 Kāṇḍas (${ramTotalSargas} Sargas, ${formatCount(ramTotalVerses)} ślokas) in pure Devanāgarī Sanskrit and Latin IAST on book.yugala.org.`;
  const ramKandaLinks = ramSummaries.map((s) => {
    const kVerses = (s.summary.adhyayas || []).reduce((sv, a) => sv + (a.totalVerses || 0), 0);
    return link(`${ramPath}/${s.k}`, `${s.k} · ${s.saName} (${s.iastName}) — ${(s.summary.adhyayas || []).length} Sargas, ${formatCount(kVerses)} Ślokas`, true);
  });
  page(ramPath,
    `श्रीमद्वाल्मीकीयरामायणम् (Śrīmad Vālmīki Rāmāyaṇa · Adikāvya) — 6 Kāṇḍas, ${ramTotalSargas} Sargas, ${formatCount(ramTotalVerses)} Ślokas`,
    ramDesc,
    `<p>${escape(ramDesc)}</p>${list(ramKandaLinks)}`,
    {
      sanskritTitle: 'श्रीमद्वाल्मीकीयरामायणम् (महर्षिश्रीवाल्मीकिविरचितम्)',
      textPage: true,
      author: 'Mahākavi Śrī Vālmīki',
      breadcrumbs: [['/', 'Yugala Shastra']],
      keywords: 'Valmiki Ramayana, Srimad Valmiki Ramayana, Ramayan, Bala Kanda, Ayodhya Kanda, Aranya Kanda, Kishkindha Kanda, Sundara Kanda, Yuddha Kanda, श्रीमद्वाल्मीकीयरामायणम्, रामायणम्, Sanskrit Devanagari, IAST',
      priority: '0.9',
    });

  const ramSearchDir = join('dist', 'verse-search', 'ramayana');
  await mkdir(ramSearchDir, { recursive: true });
  for (const { k, saName, iastName, summary } of ramSummaries) {
    const sPath = `${ramPath}/${k}`;
    const sCrumbs = [['/', 'Yugala Shastra'], [ramPath, 'Śrīmad Vālmīki Rāmāyaṇa']];
    const sargas = summary.adhyayas || [];
    const kVerses = sargas.reduce((sv, a) => sv + (a.totalVerses || 0), 0);
    const chLinks = sargas.map((a) =>
      link(`${sPath}/${a.adhyaya}`, `${a.adhyaya} · ${a.title} (${a.titleIast}) — ${formatCount(a.totalVerses)} ślokas`, true)
    );
    page(sPath,
      `${saName} (${iastName}) — Śrīmad Vālmīki Rāmāyaṇa (${sargas.length} Sargas, ${formatCount(kVerses)} Ślokas)`,
      `Read ${iastName} (${saName}) of Śrīmad Vālmīki Rāmāyaṇa: ${sargas.length} Sargas and ${formatCount(kVerses)} ślokas in pure Devanāgarī Sanskrit and Latin IAST on book.yugala.org.`,
      `<p>${link(ramPath, 'Śrīmad Vālmīki Rāmāyaṇa Index')} · ${sargas.length} Sargas · ${formatCount(kVerses)} Ślokas</p>${list(chLinks)}`,
      {
        sanskritTitle: `${saName} (${iastName})`,
        textPage: true,
        breadcrumbs: sCrumbs,
        keywords: `Valmiki Ramayana ${iastName}, ${saName}, Ramayan Sarga, Sanskrit Devanagari, IAST`,
        priority: '0.8',
      });

    const searchRows = [];
    for (const [idx, a] of sargas.entries()) {
      const ch = a.adhyaya;
      const chPath = `${sPath}/${ch}`;
      const chData = JSON.parse(await readFile(join(ramDir, `khanda_${k}`, `adhyaya_${ch}.json`), 'utf8'));
      const adj = [
        sargas[idx - 1] && link(`${sPath}/${sargas[idx - 1].adhyaya}`, 'Previous Sarga'),
        link(sPath, `${iastName} Sarga Index`),
        sargas[idx + 1] && link(`${sPath}/${sargas[idx + 1].adhyaya}`, 'Next Sarga'),
      ].filter(Boolean).join(' · ');
      const chVersesHtml = (chData.verses || []).map((v) => {
        const refId = String(v.verse);
        searchRows.push([ch, refId, v.text, v.transliteration || '']);
        return `<article class="verse-entry" id="verse-block-${escape(refId)}"><div>${link(`${chPath}/${refId}`, `Śloka ${v.label || refId}`)}</div>
          <p lang="sa" class="verse-text">${renderVerse(v.text, v.transliteration)}</p>
          ${v.transliteration ? `<p class="verse-iast" lang="sa-Latn">${escape(v.transliteration)}</p>` : ''}
        </article>`;
      }).join('');
      page(chPath,
        `${iastName} Sarga ${ch} — Śrīmad Vālmīki Rāmāyaṇa (${a.title})`,
        `Read ${iastName} ${a.titleIast} (${formatCount(chData.total_verses || 0)} ślokas) of Śrīmad Vālmīki Rāmāyaṇa in pure Devanāgarī Sanskrit and Latin IAST on book.yugala.org.`,
        `<p>${adj}</p><p>${formatCount(chData.total_verses || 0)} ślokas</p>${chVersesHtml}<p>${adj}</p>`,
        {
          sanskritTitle: `${a.title} · ${a.titleIast}`,
          textPage: true,
          breadcrumbs: [...sCrumbs, [sPath, `${saName} (${iastName})`]],
          keywords: `Valmiki Ramayana ${iastName} Sarga ${ch}, ${a.titleIast}, ${saName}, Sanskrit Devanagari, IAST`,
          priority: '0.8',
        });
    }
    await writeFile(join(ramSearchDir, `${k}.json`), JSON.stringify(searchRows));
  }
} catch {}

// Pre-render Śrī Mādhava-mahotsavam (9 Ullāsas, 1,172 Ślokas)
try {
  const mmDir = process.env.YUGALA_MM_DATA_DIR || '/home/radhar/.gemini/antigravity/brain/4a2580f4-91f9-4337-b8c3-ceb041d12727/scratch/madhava_mahotsava_upload';
  const mmSummary = JSON.parse(await readFile(join(mmDir, 'khanda_1_summary.json'), 'utf8'));
  const mmPath = '/madhava-mahotsava';
  const mmSPath = '/madhava-mahotsava/1';
  const mmTotalVerses = (mmSummary.adhyayas || []).reduce((sum, a) => sum + (a.totalVerses || 0), 0);
  const mmDesc = `Read the complete Śrī Mādhava-mahotsavam (श्रीमाधवमहोत्सवम्) composed by Śrīla Jīva Gosvāmīpāda: all 9 Ullāsas and ${formatCount(mmTotalVerses)} ślokas in pure Devanāgarī Sanskrit and Latin IAST on book.yugala.org.`;
  const ullasaLinks = (mmSummary.adhyayas || []).map((a) =>
    link(`${mmSPath}/${a.adhyaya}`, `${a.adhyaya} · ${a.title} (${a.titleIast})`, true)
  );
  page(mmPath,
    `श्रीमाधवमहोत्सवम् (Śrī Mādhava-mahotsavam) — 9 Ullāsas, ${formatCount(mmTotalVerses)} Ślokas`,
    mmDesc,
    `<p>${escape(mmDesc)}</p>${list(ullasaLinks)}`,
    {
      sanskritTitle: 'श्रीमाधवमहोत्सवम् (श्रीश्रीलजीवगोस्वामिपादविरचितम्)',
      textPage: true,
      author: 'Śrīla Jīva Gosvāmīpāda',
      breadcrumbs: [['/', 'Yugala Shastra']],
      keywords: 'Madhava Mahotsava, Sri Madhava Mahotsavam, Jiva Goswami, Radhabhisheka, श्रीमाधवमहोत्सवम्, जीवगोस्वामी, Sanskrit Devanagari, IAST',
      priority: '0.9',
    });
  page(mmSPath,
    `नवोल्लासात्मकं श्रीमाधवमहोत्सवम् — Śrī Mādhava-mahotsavam (9 Ullāsas, ${formatCount(mmTotalVerses)} Ślokas)`,
    mmDesc,
    `<p>${link(mmPath, 'Śrī Mādhava-mahotsavam Index')} · 9 Ullāsas · ${formatCount(mmTotalVerses)} Ślokas</p>${list(ullasaLinks)}`,
    {
      sanskritTitle: 'नवोल्लासात्मकं श्रीमाधवमहोत्सवम्',
      textPage: true,
      breadcrumbs: [['/', 'Yugala Shastra'], [mmPath, 'Śrī Mādhava-mahotsavam']],
      keywords: 'Madhava Mahotsava Ullasas, Jiva Goswami, Sanskrit Devanagari, IAST',
      priority: '0.8',
    });
  const mmSearchDir = join('dist', 'verse-search', 'madhava-mahotsava');
  await mkdir(mmSearchDir, { recursive: true });
  const mmSearchRows = [];
  for (const [idx, a] of (mmSummary.adhyayas || []).entries()) {
    const ch = a.adhyaya;
    const chPath = `${mmSPath}/${ch}`;
    const chData = JSON.parse(await readFile(join(mmDir, 'khanda_1', `adhyaya_${ch}.json`), 'utf8'));
    const adj = [
      mmSummary.adhyayas[idx - 1] && link(`${mmSPath}/${mmSummary.adhyayas[idx - 1].adhyaya}`, 'Previous Ullāsa'),
      link(mmSPath, 'Śrī Mādhava-mahotsavam Ullāsa Index'),
      mmSummary.adhyayas[idx + 1] && link(`${mmSPath}/${mmSummary.adhyayas[idx + 1].adhyaya}`, 'Next Ullāsa'),
    ].filter(Boolean).join(' · ');
    const chVersesHtml = (chData.verses || []).map((v) => {
      const refId = String(v.verse);
      mmSearchRows.push([ch, refId, v.text, v.transliteration || '']);
      return `<article class="verse-entry" id="verse-block-${escape(refId)}"><div>${link(`${chPath}/${refId}`, `Śloka ${v.label || refId}`)}</div>
        <p lang="sa" class="verse-text">${renderVerse(v.text, v.transliteration)}</p>
        ${v.transliteration ? `<p class="verse-iast" lang="sa-Latn">${escape(v.transliteration)}</p>` : ''}
      </article>`;
    }).join('');
    page(chPath,
      `${a.titleIast} — Śrī Mādhava-mahotsavam (${a.title})`,
      `Read ${a.titleIast} (${a.title}) of Śrīla Jīva Gosvāmīpāda’s Śrī Mādhava-mahotsavam in pure Devanāgarī Sanskrit and Latin IAST on book.yugala.org.`,
      `<p>${adj}</p><p>${formatCount(chData.total_verses || 0)} ślokas</p>${chVersesHtml}<p>${adj}</p>`,
      {
        sanskritTitle: `${a.title} · ${a.titleIast}`,
        textPage: true,
        breadcrumbs: [['/', 'Yugala Shastra'], [mmPath, 'Śrī Mādhava-mahotsavam'], [mmSPath, '9 Ullāsas']],
        keywords: `Madhava Mahotsava Ullasa ${ch}, ${a.titleIast}, ${a.title}, Jiva Goswami, Sanskrit Devanagari, IAST`,
        priority: '0.8',
      });
  }
  await writeFile(join(mmSearchDir, '1.json'), JSON.stringify(mmSearchRows));
} catch {}

// Pre-render Śrī Lalita-mādhava Nāṭakam (10 Aṅkas, 1,700 Units)
try {
  const lmDir = process.env.YUGALA_LM_DATA_DIR || '/home/radhar/.gemini/antigravity/brain/4a2580f4-91f9-4337-b8c3-ceb041d12727/scratch/lalita_madhava_upload';
  const lmSummary = JSON.parse(await readFile(join(lmDir, 'khanda_1_summary.json'), 'utf8'));
  const lmPath = '/lalita-madhava';
  const lmSPath = '/lalita-madhava/1';
  const lmTotalVerses = (lmSummary.adhyayas || []).reduce((sum, a) => sum + (a.totalVerses || 0), 0);
  const lmDesc = `Read the complete Śrī Lalita-mādhava Nāṭakam (श्रीललितमाधवनाटकम्) composed by Śrīla Rūpa Gosvāmīpāda: all 10 Aṅkas and ${formatCount(lmTotalVerses)} dramatic/poetic units in pure Devanāgarī Sanskrit, Prākṛta with Chāyā, and Latin IAST on book.yugala.org.`;
  const ankaLinks = (lmSummary.adhyayas || []).map((a) =>
    link(`${lmSPath}/${a.adhyaya}`, `${a.adhyaya} · ${a.title} (${a.titleIast})`, true)
  );
  page(lmPath,
    `श्रीललितमाधवनाटकम् (Śrī Lalita-mādhava Nāṭakam) — 10 Aṅkas, ${formatCount(lmTotalVerses)} Units`,
    lmDesc,
    `<p>${escape(lmDesc)}</p>${list(ankaLinks)}`,
    {
      sanskritTitle: 'श्रीललितमाधवनाटकम् (श्रीलारूपगोस्वामिपादप्रणीतम्)',
      textPage: true,
      author: 'Śrīla Rūpa Gosvāmīpāda',
      breadcrumbs: [['/', 'Yugala Shastra']],
      keywords: 'Lalita Madhava, Sri Lalita Madhava Natakam, Rupa Goswami, श्रीललितमाधवनाटकम्, रूपगोस्वामी, Sanskrit Devanagari, IAST',
      priority: '0.9',
    });
  page(lmSPath,
    `दशाङ्कात्मकं श्रीललितमाधवनाटकम् — Śrī Lalita-mādhava Nāṭakam (10 Aṅkas, ${formatCount(lmTotalVerses)} Units)`,
    lmDesc,
    `<p>${link(lmPath, 'Śrī Lalita-mādhava Nāṭakam Index')} · 10 Aṅkas · ${formatCount(lmTotalVerses)} Units</p>${list(ankaLinks)}`,
    {
      sanskritTitle: 'दशाङ्कात्मकं श्रीललितमाधवनाटकम्',
      textPage: true,
      breadcrumbs: [['/', 'Yugala Shastra'], [lmPath, 'Śrī Lalita-mādhava Nāṭakam']],
      keywords: 'Lalita Madhava Ankas, Rupa Goswami, Sanskrit Devanagari, IAST',
      priority: '0.8',
    });
  const lmSearchDir = join('dist', 'verse-search', 'lalita-madhava');
  await mkdir(lmSearchDir, { recursive: true });
  const lmSearchRows = [];
  for (const [idx, a] of (lmSummary.adhyayas || []).entries()) {
    const ch = a.adhyaya;
    const chPath = `${lmSPath}/${ch}`;
    const chData = JSON.parse(await readFile(join(lmDir, 'khanda_1', `adhyaya_${ch}.json`), 'utf8'));
    const adj = [
      lmSummary.adhyayas[idx - 1] && link(`${lmSPath}/${lmSummary.adhyayas[idx - 1].adhyaya}`, 'Previous Aṅka'),
      link(lmSPath, 'Śrī Lalita-mādhava Nāṭakam Aṅka Index'),
      lmSummary.adhyayas[idx + 1] && link(`${lmSPath}/${lmSummary.adhyayas[idx + 1].adhyaya}`, 'Next Aṅka'),
    ].filter(Boolean).join(' · ');
    const chVersesHtml = (chData.verses || []).map((v) => {
      const refId = String(v.verse);
      lmSearchRows.push([ch, refId, v.text, v.transliteration || '']);
      return `<article class="verse-entry" id="verse-block-${escape(refId)}"><div>${link(`${chPath}/${refId}`, `Unit ${v.label || refId}`)}</div>
        <p lang="sa" class="verse-text">${renderVerse(v.text, v.transliteration)}</p>
        ${v.transliteration ? `<p class="verse-iast" lang="sa-Latn">${escape(v.transliteration)}</p>` : ''}
      </article>`;
    }).join('');
    page(chPath,
      `${a.titleIast} — Śrī Lalita-mādhava Nāṭakam (${a.title})`,
      `Read ${a.titleIast} (${a.title}) of Śrīla Rūpa Gosvāmīpāda’s Śrī Lalita-mādhava Nāṭakam in pure Devanāgarī Sanskrit and Latin IAST on book.yugala.org.`,
      `<p>${adj}</p><p>${formatCount(chData.total_verses || 0)} units</p>${chVersesHtml}<p>${adj}</p>`,
      {
        sanskritTitle: `${a.title} · ${a.titleIast}`,
        textPage: true,
        breadcrumbs: [['/', 'Yugala Shastra'], [lmPath, 'Śrī Lalita-mādhava Nāṭakam'], [lmSPath, '10 Aṅkas']],
        keywords: `Lalita Madhava Anka ${ch}, ${a.titleIast}, ${a.title}, Rupa Goswami, Sanskrit Devanagari, IAST`,
        priority: '0.8',
      });
  }
  await writeFile(join(lmSearchDir, '1.json'), JSON.stringify(lmSearchRows));
} catch {}

// Pre-render Mīrā-Sudhā-Sindhu (16 Vibhāgas, 1,312 Individual Pada Pages with Devanāgarī + IAST + Schema.org Poem JSON-LD)
async function renderMirabaiCollection({
  slug,
  dataFolder,
  envDirVar,
  titleSa,
  titleEn,
  unitPlural,
  unitCount,
  keywordsEn,
  sectionIndexSa,
}) {
  try {
    const dataDir = process.env[envDirVar] || new URL(`../public/data/${dataFolder}`, import.meta.url).pathname;
    const summary = JSON.parse(await readFile(join(dataDir, 'khanda_1_summary.json'), 'utf8'));
    const allPadas = JSON.parse(await readFile(join(dataDir, 'padas_index.json'), 'utf8'));
    const basePath = `/${slug}`;
    const sectionBasePath = `/${slug}/1`;
    const totalVerses = (summary.adhyayas || []).reduce((sum, a) => sum + (a.totalVerses || 0), 0);
    const desc = `Read all ${formatCount(totalVerses)} authentic bhakti padas of Saint-Poetess Mīrābāī’s ${titleEn} (${titleSa}) across ${unitCount} ${unitPlural} in pure Devanāgarī and Latin IAST on book.yugala.org.`;
    const sectionLinks = (summary.adhyayas || []).map((a) =>
      link(`${sectionBasePath}/${a.adhyaya}`, `${a.adhyaya} · ${a.title} (${a.titleIast})`, true)
    );

    page(basePath,
      `${titleSa} (${titleEn}) — ${unitCount} ${unitPlural}, ${formatCount(totalVerses)} Padas`,
      desc,
      `<p>${escape(desc)}</p><h2>${unitCount} ${unitPlural}</h2>${list(sectionLinks)}<h2>प्रथमपदानि (Opening Padas)</h2>${list(allPadas.slice(0, 32).map((p) => link(`${basePath}/${p.padaSlug}`, `Pada ${p.globalPada} · ${p.incipit} (${p.incipitIast})`, true)))}`,
      {
        sanskritTitle: `${titleSa} (सन्तशिरोमणि मीराँबाई)`,
        textPage: true,
        author: 'Mīrābāī',
        breadcrumbs: [['/', 'Yugala Shastra']],
        keywords: `${keywordsEn}, ${titleEn}, ${titleSa}, Mirabai, Meera Bai, मीराँबाई, Bhakti Padas, Devanagari, IAST, Sri Radha Krishna`,
        priority: '0.9',
      });

    page(sectionBasePath,
      `${titleSa} — ${titleEn} (${unitCount} ${unitPlural}, ${formatCount(totalVerses)} Padas)`,
      desc,
      `<p>${link(basePath, `${titleEn} Index`)} · ${unitCount} ${unitPlural} · ${formatCount(totalVerses)} Padas</p>${list(sectionLinks)}`,
      {
        sanskritTitle: sectionIndexSa,
        textPage: true,
        breadcrumbs: [['/', 'Yugala Shastra'], [basePath, titleEn]],
        keywords: `${keywordsEn}, ${titleEn}, Mirabai Padavali, Devanagari, IAST`,
        priority: '0.8',
      });

    const searchDir = join('dist', 'verse-search', slug);
    await mkdir(searchDir, { recursive: true });
    const searchRows = [];

    for (const [idx, a] of (summary.adhyayas || []).entries()) {
      const ch = a.adhyaya;
      const chPath = `${sectionBasePath}/${ch}`;
      const chData = JSON.parse(await readFile(join(dataDir, 'khanda_1', `adhyaya_${ch}.json`), 'utf8'));
      const adj = [
        summary.adhyayas[idx - 1] && link(`${sectionBasePath}/${summary.adhyayas[idx - 1].adhyaya}`, 'Previous Section'),
        link(sectionBasePath, `${titleEn} Index`),
        summary.adhyayas[idx + 1] && link(`${sectionBasePath}/${summary.adhyayas[idx + 1].adhyaya}`, 'Next Section'),
      ].filter(Boolean).join(' · ');
      const chIastBase = String(a.titleIast || '').split('·')[0].trim();

      const chVersesHtml = (chData.verses || []).map((v) => {
        const refId = String(v.verse);
        const padaPath = `${basePath}/${v.padaSlug}`;
        searchRows.push([ch, refId, v.text, v.transliteration || '', v.label || '', v.searchKeywords || '']);
        return `<article class="verse-entry" id="verse-block-${escape(refId)}"><div>${link(padaPath, `Pada ${v.globalPada} · ${v.label || refId}`)}</div>
          <p lang="sa" class="verse-text">${renderVerse(v.text, v.transliteration)}</p>
          ${v.transliteration ? `<p class="verse-iast" lang="sa-Latn">${escape(v.transliteration)}</p>` : ''}
        </article>`;
      }).join('');

      page(chPath,
        `${a.titleIast} — ${titleEn} (${a.title})`,
        `Read ${a.titleIast} (${a.title}) of Saint-Poetess Mīrābāī’s ${titleEn} in Devanāgarī and Latin IAST on book.yugala.org.`,
        `<p>${adj}</p><p>${formatCount(chData.total_verses || 0)} padas</p>${chVersesHtml}<p>${adj}</p>`,
        {
          sanskritTitle: `${a.title} · ${a.titleIast}`,
          textPage: true,
          breadcrumbs: [['/', 'Yugala Shastra'], [basePath, titleEn], [sectionBasePath, `${unitCount} ${unitPlural}`]],
          keywords: `${keywordsEn}, ${titleEn}, ${chIastBase}, ${a.title}, Mirabai, Bhakti Poetry, Devanagari, IAST`,
          priority: '0.8',
        });

      for (const v of (chData.verses || [])) {
        const gp = v.globalPada;
        const padaPath = `${basePath}/${v.padaSlug}`;
        const prevPada = gp > 1 ? allPadas[gp - 2] : null;
        const nextPada = gp < allPadas.length ? allPadas[gp] : null;
        const padaAdj = [
          prevPada && link(`${basePath}/${prevPada.padaSlug}`, `← Pada ${prevPada.globalPada}`),
          link(chPath, `${a.title} (${chIastBase})`),
          link(basePath, `All ${formatCount(totalVerses)} Padas`),
          nextPada && link(`${basePath}/${nextPada.padaSlug}`, `Pada ${nextPada.globalPada} →`),
        ].filter(Boolean).join(' · ');

        const musicalDesc = v.raga
          ? (v.tala ? `Rāga ${v.ragaIast} · Tāla ${v.talaIast} (राग ${v.raga})` : `Rāga ${v.ragaIast} (राग ${v.raga})`)
          : `${v.bhavaIast} · ${chIastBase}`;
        const padaTitle = `${v.incipit} (${v.incipitIast}) — ${musicalDesc} · Mīrābāī Pada ${gp}`;
        const padaMetaDesc = `Read Mīrābāī’s pada "${v.incipit}" (${v.incipitIast}) — ${musicalDesc} (${a.title}, Pada ${gp} of ${formatCount(totalVerses)}) dedicated to Śrī Rādhā-Kṛṣṇa in authentic Devanāgarī and IAST on book.yugala.org.`;
        const colloquialList = v.searchKeywords ? String(v.searchKeywords).split(/\s+/).filter(Boolean).slice(0, 24) : [];
        const colloquialLead = colloquialList.slice(0, 8).join(' ');
        const padaKeywords = Array.from(new Set([
          v.incipit,
          v.incipitIast,
          ...colloquialList,
          v.raga ? `Raga ${v.ragaIast}` : '',
          v.raga ? `राग ${v.raga}` : '',
          v.tala ? `Tala ${v.talaIast}` : '',
          v.tala ? `ताल ${v.tala}` : '',
          v.bhava,
          v.bhavaIast,
          a.title,
          chIastBase,
          'Mīrābāī',
          'Mirabai',
          'Meera Bai',
          'मीराँबाई',
          titleEn,
          titleSa,
          'Śrī Rādhā-Kṛṣṇa',
          'Giridhara Gopāla',
          'Girdhar Gopal',
          'Devanagari',
          'IAST',
        ].filter(Boolean))).join(', ');

        const metaLine = [
          `Pada ${gp} / ${totalVerses}`,
          `${a.title} (${chIastBase})`,
          `${v.bhava} (${v.bhavaIast})`,
          v.raga ? `Rāga ${v.ragaIast} (राग ${v.raga})` : '',
          v.tala ? `Tāla ${v.talaIast} (ताल ${v.tala})` : '',
          v.langTag ? v.langTag : '',
        ].filter(Boolean).join(' · ');

        const padaBody = `<p>${padaAdj}</p>
          <p class="verse-meta-summary">${escape(metaLine)}</p>
          <article class="verse-entry" id="verse-block-${escape(String(v.verse))}">
            <p lang="sa" class="verse-text">${renderVerse(v.text, v.transliteration)}</p>
            ${v.transliteration ? `<p class="verse-iast" lang="sa-Latn">${escape(v.transliteration)}</p>` : ''}
          </article>
          <p>${padaAdj}</p>`;

        page(padaPath, padaTitle, padaMetaDesc, padaBody, {
          sanskritTitle: `${v.incipit} · ${v.label || `पद ${gp}`}`,
          textPage: true,
          author: 'Mīrābāī',
          breadcrumbs: [
            ['/', 'Yugala Shastra'],
            [basePath, titleEn],
            [chPath, `${a.title} (${chIastBase})`],
          ],
          keywords: padaKeywords,
          priority: '0.7',
          extraSchemas: [
            {
              '@type': ['Poem', 'CreativeWork'],
              name: v.incipit,
              alternateName: [v.incipitIast, `${titleEn} Pada ${gp}`, ...(colloquialLead ? [colloquialLead] : [])],
              keywords: padaKeywords,
              url: canonical(padaPath),
              position: gp,
              author: {
                '@type': 'Person',
                name: 'Mīrābāī',
                alternateName: ['मीराँबाई', 'Mirabai', 'Meera Bai'],
              },
              about: [
                {
                  '@type': 'Thing',
                  name: 'Śrī Rādhā-Kṛṣṇa',
                  alternateName: ['श्रीराधाकृष्ण', 'Śrī Giridhara Gopāla', 'Radha Krishna', 'Girdhar Gopal'],
                },
                {
                  '@type': 'Thing',
                  name: v.raga ? `Rāga ${v.ragaIast} (${v.raga})` : `${v.bhavaIast} (${v.bhava})`,
                },
              ],
              genre: ['Bhakti Poetry', a.title, chIastBase, ...(v.raga ? [`Rāga ${v.ragaIast}`] : [])],
              inLanguage: ['hi', 'bra', 'sa-Latn'],
              isAccessibleForFree: true,
              isPartOf: {
                '@type': 'Book',
                name: `${titleEn} (${titleSa})`,
                url: canonical(basePath),
              },
              text: `${v.text}\n\n${v.transliteration}`,
            },
          ],
        });
      }
    }
    await writeFile(join(searchDir, '1.json'), JSON.stringify(searchRows));
  } catch (err) {
    console.error(`${titleEn} build error:`, err);
  }
}

await renderMirabaiCollection({
  slug: 'meera-sudha-sindhu',
  dataFolder: 'meera_sudha_sindhu',
  envDirVar: 'YUGALA_MSS_DATA_DIR',
  titleSa: 'मीराँ-सुधा-सिन्धु',
  titleEn: 'Mīrā-Sudhā-Sindhu',
  unitPlural: 'Vibhāgas',
  unitCount: 16,
  keywordsEn: 'Meera Sudha Sindhu, Mira Sudha Sindhu, Mirabai Padavali',
  sectionIndexSa: 'षोडशविभागात्मिका सम्पूर्णपदावली',
});

await renderMirabaiCollection({
  slug: 'meera-brihat-padavali-1',
  dataFolder: 'meera_brihat_padavali_1',
  envDirVar: 'YUGALA_BP1_DATA_DIR',
  titleSa: 'मीराँ बृहत्पदावली (भाग १)',
  titleEn: 'Mīrā Bṛhat Padāvalī (Part 1)',
  unitPlural: 'Śatakas',
  unitCount: 7,
  keywordsEn: 'Meera Brihat Padavali Part 1, Mira Brihat Padavali 1, Acharya Parashuram Chaturvedi, Raga Tala',
  sectionIndexSa: 'सप्तशतकात्मिका बृहत्पदावली (भाग १)',
});

await renderMirabaiCollection({
  slug: 'meera-brihat-padavali-2',
  dataFolder: 'meera_brihat_padavali_2',
  envDirVar: 'YUGALA_BP2_DATA_DIR',
  titleSa: 'मीराँ बृहत्पदावली (भाग २)',
  titleEn: 'Mīrā Bṛhat Padāvalī (Part 2)',
  unitPlural: 'Sections',
  unitCount: 3,
  keywordsEn: 'Meera Brihat Padavali Part 2, Mira Brihat Padavali 2, Hastalikhita Mulapatha',
  sectionIndexSa: 'त्रिखण्डात्मिका बृहत्पदावली (भाग २)',
});

// Stotram Library SEO pages (/stotram + all individual /stotram/<slug> pages)
const stotramCatalog = await json('../public/data/stotram/catalog.json');
const stotramGroupMap = new Map(stotramCatalog.groups.map(g => [g.id, g]));
const stotramListHtml = stotramCatalog.groups.map(g => {
  const items = stotramCatalog.prayers.filter(p => p.group === g.id);
  return `<section><h2><span lang="sa">${escape(g.sanskrit)}</span> · ${escape(g.title)}</h2>` +
    (items.length
      ? '<ol>' + items.map(p => `<li>${link('/stotram/' + p.id, `${p.titleSanskrit} — ${p.titleTranslit}`)} (${p.verseCount} verses${p.author ? ' · ' + escape(p.author) : ''})</li>`).join('') + '</ol>'
      : `<p>Verified ${escape(g.title)} stotrams are queued for this section.</p>`) +
    '</section>';
}).join('\n');

page(
  '/stotram',
  'Stotram Library (स्तोत्रसङ्ग्रहः) — Rādhā, Kṛṣṇa, Yugala, Śiva, Pārvatī & Sarasvatī',
  `Read ${stotramCatalog.totalPrayers} authentic Sanskrit stotrams, kavacas, aṣṭakams, sahasranāmas, and daily prayers in Devanāgarī and IAST — organized for Rādhā, Kṛṣṇa, Yugala, Śiva, Pārvatī, and Sarasvatī.`,
  `<p>${stotramCatalog.totalPrayers} sacred prayers (${stotramCatalog.totalVerses} verses & passages) in pure Devanāgarī Sanskrit and IAST transliteration.</p>` + stotramListHtml,
  {
    sanskritTitle: 'स्तोत्रसङ्ग्रहः',
    priority: '0.95',
    keywords: 'Stotram, Stotra, Sanskrit prayers, Radha Stotram, Radha Kripa Kataksha, Radha Sahasranama, Krishna Stotram, Damodarashtakam, Madhurashtakam, Yugala Ashtakam, Shiva Stotram, Parvati Stotram, Sarasvati Stotram, Vishnu Sahasranama, Narasimha Kavacham, Sanskrit hymns, Devanagari IAST',
    breadcrumbs: [['/', 'Yugala Shastra']],
    extraSchemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Stotram Library (स्तोत्रसङ्ग्रहः)',
        url: canonical('/stotram'),
        inLanguage: ['sa', 'en'],
        hasPart: stotramCatalog.prayers.map((p, idx) => ({
          '@type': 'CreativeWork',
          position: idx + 1,
          name: `${p.titleTranslit} (${p.titleSanskrit})`,
          url: canonical('/stotram/' + p.id),
        })),
      },
    ],
  },
);

for (const meta of stotramCatalog.prayers) {
  const detail = await json(`../public/data/stotram/prayers/${meta.id}.json`);
  const g = stotramGroupMap.get(meta.group);
  const versesHtml = detail.verses.map((v, i) => {
    if (!v.sanskrit && !v.translation && v.heading) return `<h2>${escape(v.heading)}</h2>`;
    if (!v.sanskrit && v.translation) return `<section><p>${escape(v.translation).replace(/\n/g, '<br>')}</p></section>`;
    const num = String(v.num ?? i + 1);
    return `<section id="verse-${escape(num.replace(/[^\p{L}\p{N}.-]/gu, '-'))}">` +
      `<h3>${v.heading ? escape(v.heading) + ' · ' : ''}Śloka ${escape(num)}</h3>` +
      `<p lang="sa">${escape(v.sanskrit).replace(/\n/g, '<br>')}</p>` +
      (v.transliteration ? `<p><em>${escape(v.transliteration).replace(/\n/g, '<br>')}</em></p>` : '') +
      (v.translation ? `<p>${escape(v.translation)}</p>` : '') +
      '</section>';
  }).join('\n');
  const desc = detail.metadataEnglish ||
    `Read ${detail.titleTranslit} (${detail.titleSanskrit}) — ${detail.verseCount} verses in Devanāgarī Sanskrit and IAST transliteration${detail.author ? ', ' + detail.author : ''}.`;
  const creditsHtml = detail.audioCredits
    ? `<section><h2>Official Recitation Credits · ${escape(detail.audioCredits.song)}</h2><p>` +
      [
        detail.audioCredits.singer ? `Singer: ${escape(detail.audioCredits.singer)}` : '',
        detail.audioCredits.lyrics ? `Lyrics: ${escape(detail.audioCredits.lyrics)}` : '',
        detail.audioCredits.music ? `Music: ${escape(detail.audioCredits.music)}` : '',
        detail.audioCredits.recordingAndMixing ? `Recording &amp; Mixing: ${escape(detail.audioCredits.recordingAndMixing)}` : '',
        detail.audioCredits.label ? `Music Label: ${escape(detail.audioCredits.label)}` : '',
        detail.audioCredits.presentedBy ? `Presented by: ${escape(detail.audioCredits.presentedBy)}` : '',
      ].filter(Boolean).join(' · ') +
      '</p>' +
      (detail.audioCredits.links?.length
        ? '<p>Stream on: ' + detail.audioCredits.links.map(l => `<a href="${escape(l.url)}" rel="noopener noreferrer">${escape(l.label)}</a>`).join(' · ') + '</p>'
        : '') +
      '</section>'
    : '';
  page(
    `/stotram/${detail.id}`,
    `${detail.titleTranslit} (${detail.titleSanskrit})`,
    desc,
    `<p>${g ? escape(`${g.sanskrit} · ${g.title}`) + ' · ' : ''}${detail.verseCount} verses${detail.author ? ' · ' + escape(detail.author) : ''}</p>` +
      (detail.youtubeUrl ? `<p><a href="${escape(detail.youtubeUrl)}" rel="noopener noreferrer">Listen to recitation on YouTube ↗</a></p>` : '') +
      creditsHtml +
      versesHtml,
    {
      sanskritTitle: detail.titleSanskrit,
      textPage: true,
      priority: '0.85',
      author: detail.author || undefined,
      keywords: [
        detail.titleTranslit,
        foldLatin(detail.titleTranslit),
        detail.titleSanskrit,
        g ? `${g.title} Stotram` : '',
        g ? g.sanskrit : '',
        detail.author || '',
        'Stotram, Sanskrit prayer, Devanagari, IAST',
      ].filter(Boolean).join(', '),
      breadcrumbs: [['/', 'Yugala Shastra'], ['/stotram', 'Stotram Library']],
      extraSchemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: detail.titleTranslit,
          alternateName: detail.titleSanskrit,
          url: canonical(`/stotram/${detail.id}`),
          inLanguage: detail.hasTranslation ? ['sa', 'en'] : ['sa'],
          genre: 'Sanskrit Stotram',
          ...(detail.author ? { author: { '@type': 'Person', name: detail.author } } : {}),
          ...(detail.youtubeUrl ? {
            associatedMedia: {
              '@type': 'VideoObject',
              name: `${detail.titleTranslit} — Recitation`,
              contentUrl: detail.youtubeUrl,
              embedUrl: detail.youtubeId ? `https://www.youtube-nocookie.com/embed/${detail.youtubeId}` : undefined,
            },
          } : {}),
          isPartOf: {
            '@type': 'CollectionPage',
            name: 'Stotram Library (स्तोत्रसङ्ग्रहः)',
            url: canonical('/stotram'),
          },
        },
      ],
    },
  );
}

const updates = await json('../public/library-updates.json');
page('/updates', 'New in the library — Yugala Shastra',
  'Published additions and source updates in the Yugala Sanskrit scripture library.',
  '<p>Dates record publication indexing. Indexed entries mark the initial catalog import.</p>' +
  '<ol>' + updates.map(item => '<li><time datetime="' + escape(item.date) + '">' + escape(item.date.slice(0,10)) + '</time> · ' + escape(item.type) + ' · ' + link(item.path, item.title) + ' · ' + item.verses + (item.path.startsWith(dharaPath + '/') ? ' passages</li>' : ' verses</li>')).join('') + '</ol>',
  { breadcrumbs: [['/', 'Yugala Shastra']] });
const todayIso = new Date().toISOString().slice(0, 10);
const index = [];
for (const [path, { html, index: include, priority }] of pages) {
  const destination = path === '/' ? 'dist/index.html' : 'dist' + path + '.html';
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, html);
  if (include) index.push({ loc: canonical(path), priority });
}

await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  index.map(({ loc, priority }) => `  <url><loc>${escape(loc)}</loc><lastmod>${todayIso}</lastmod><priority>${priority}</priority></url>`).join('\n') + '\n</urlset>\n');
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ' + origin + '/sitemap.xml\n');
await writeFile('dist/llms.txt', `# Yugala Shastra — Sacred Sanskrit Scripture Library (${origin})

> Pure original Sanskrit & Bengali scriptures (Devanāgarī, Vedic Svara, Bengali script, and IAST) without modern commentary distortions.

## Veda (वेदः)
- [Ṛgveda Śākala Saṃhitā (10 Maṇḍalas, 1,028 Sūktas, 10,552 Ṛcs with Vedic Svaras)](${origin}/rgveda-sakala)
- [Ṛgveda Divisions](${origin}/rgveda)
- [Yajurveda (Śukla & Kṛṣṇa)](${origin}/yajurveda)
- [Śrī Īśāvāsya Upaniṣad (Īśopaniṣad · Śukla Yajurveda, 18 Mantras)](${origin}/isavasya-up)
- [Śrī Kalisantaraṇopaniṣad (Kṛṣṇa Yajurveda Upaniṣad)](${origin}/kalisantaranopanisad)
- [Śrī Kaṭhopaniṣad (Kṛṣṇa Yajurveda · 2 Adhyāyas, 6 Vallīs, 119 Mantras)](${origin}/katha-up)
- [Sāmaveda Divisions](${origin}/samaveda)
- [Atharvaveda Divisions](${origin}/atharvaveda)

## Itihāsa & Purāṇa
- [Bhagavad Gītā (18 Chapters, 701 Ślokas)](${origin}/bhagavad-gita)
- [Mahābhārata (18 Parvas + Harivaṃśaparva)](${origin}/mahabharata)
- [Śrīmad Vālmīki Rāmāyaṇa (6 Kāṇḍas, 534 Sargas, 18,262 Ślokas)](${origin}/ramayana)
- [Śrīmad Bhāgavatam (12 Skandhas)](${origin}/srimad-bhagavatam)
- [Śrīmad Devī Bhāgavatam Mahāpurāṇam (Yugala Edition · 12 Skandhas + Māhātmyam, 323 Adhyāyas, 18,992 Ślokas)](${origin}/devi-bhagavatam)
- [Śrī Śiva Mahāpurāṇam (Yugala Edition · 7 Saṃhitās + Māhātmyam, 464 Adhyāyas, 24,866 Ślokas)](${origin}/shiva-purana)
- [Śrī Liṅga Mahāpurāṇam (Yugala Edition · Pūrvabhāga + Uttarabhāga, 163 Adhyāyas, 9,275 Ślokas)](${origin}/linga-purana)
- [Śrī Mārkaṇḍeya Mahāpurāṇam (Yugala Edition · 134 Adhyāyas incl. Durgā Saptaśatī Ch. 81–93, 6,767 Ślokas)](${origin}/markandeya-purana)
- [Śrī Agni Mahāpurāṇam (Yugala Edition · 389 Adhyāyas across Prathamabhāga & Dvitīyabhāga, 11,363 Ślokas)](${origin}/agni-purana)
- [Śrī Padma Mahāpurāṇa (7 Khaṇḍas)](${origin}/padma-purana)
- [Śrī Viṣṇu Mahāpurāṇam + Viṣṇudharmottara](${origin}/visnu-purana)
- [Śrī Brahma-vaivarta Mahāpurāṇa](${origin}/brahmavaivarta-purana)
- [Śrī Nāradīya Mahāpurāṇa](${origin}/narada-purana)
- [Śrī Viṣṇudharmāḥ](${origin}/vishnudharma)
- [Śrī Brahma Mahāpurāṇam (Yugala Edition · 246 Adhyāyas, 13,821 Ślokas)](${origin}/brahma-purana)
- [Śrī Matsya Mahāpurāṇam (Yugala Edition · 291 Adhyāyas, 14,000 Ślokas)](${origin}/matsya-purana)
- [Śrī Brahmāṇḍa Mahāpurāṇam (Yugala Edition · 162 Adhyāyas, 14,240 Ślokas)](${origin}/brahmanda-purana)
- [Śrī Vāyu Mahāpurāṇam (Yugala Edition · 406 Adhyāyas, 24,553 Ślokas)](${origin}/vayu-purana)

## Pāñcarātra & Rasaśāstra
- [Śrī Brahma-saṃhitā (Adhyāya V, 62 Ślokas)](${origin}/brahma-samhita)
- [Śrī Garga Saṃhitā](${origin}/garga-samhita)
- [Śrī Lakṣmī Tantram](${origin}/lakshmi-tantram)
- [Śrī Nārada Pāñcarātram](${origin}/naradiya-samhita)
- [Śrī Caitanya-caritāmṛta (Śrīla Kṛṣṇadāsa Kavirāja Gosvāmī · 62 Chapters, 11,359 Verses)](${origin}/caitanya-caritamrta)
- [Śrī Gīta-govinda (Mahākavi Śrī Jayadeva Gosvāmī · 12 Sargas, 24 Prabandhas, 289 Ślokas)](${origin}/gita-govinda)
- [Śrī Mādhava-mahotsavam (Śrīla Jīva Gosvāmīpāda · 9 Ullāsas, 1,172 Ślokas)](${origin}/madhava-mahotsava)
- [Śrī Lalita-mādhava Nāṭakam (Śrīla Rūpa Gosvāmīpāda · 10 Aṅkas, 1,700 Units)](${origin}/lalita-madhava)
- [Śrī Upadeśāmṛta (Śrīla Rūpa Gosvāmī, 11 Verses)](${origin}/upadesamrta)
- [Śrī-Śrī Anaṅga-Mañjarī-Sampuṭikā (Śrī Rāmacandra Gosvāmī)](${origin}/ananga-manjari-samputika)
- [Śrī Rādhā-Tattvātīta-Dhārā](${origin}/radha-tattvatita-dhara)

## Mīrābāī (मीराँबाई)
- [Mīrā-Sudhā-Sindhu (Saint-Poetess Mīrābāī · 16 Vibhāgas, 1,312 Padas)](${origin}/meera-sudha-sindhu)
- [Mīrā Bṛhat Padāvalī Part 1 (Saint-Poetess Mīrābāī · 7 Śatakas, 663 Padas with Rāga & Tāla)](${origin}/meera-brihat-padavali-1)
- [Mīrā Bṛhat Padāvalī Part 2 (Saint-Poetess Mīrābāī · 3 Sections, 215 Main Padas)](${origin}/meera-brihat-padavali-2)

## Stotram Library (स्तोत्रसङ्ग्रहः)
- [All Stotrams (${stotramCatalog.totalPrayers} Sacred Sanskrit Prayers in Devanāgarī & IAST — Rādhā, Kṛṣṇa, Yugala, Śiva, Pārvatī & Sarasvatī)](${origin}/stotram)
${stotramCatalog.prayers.map(p => `- [${p.titleTranslit} (${p.titleSanskrit})](${origin}/stotram/${p.id})`).join('\n')}

## Machine Discovery
- Full XML Sitemap: ${origin}/sitemap.xml
`);
console.log(`Search pages: ${index.length} canonical URLs (${verses.length} Bhagavad Gītā + 10 Ṛgveda Maṇḍalas + Īśāvāsya Upaniṣad + Upadeśāmṛta).`);
