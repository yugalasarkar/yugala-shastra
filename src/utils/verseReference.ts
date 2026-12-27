import { hasSectionChapter } from '../data/shastraData';
import { manjariWork } from '../data/manjariWorks';
import type { Grantha } from '../types';
import { dharaId, harivamshaId, lakshmiId, vayuId, libraryOrigin, readLibraryPath, type LibraryLocation } from './readingLocation';
import { searchKey } from './search';

const names: Record<string, string> = {
  'bhagavad-gita': 'Bhagavad Gītā',
  mahabharata: 'Mahābhārata',
  ramayana: 'Śrīmad Vālmīki Rāmāyaṇa',
  'lalita-madhava': 'Śrī Lalita-mādhava Nāṭakam',
  'madhava-mahotsava': 'Śrī Mādhava-mahotsavam',
  'meera-sudha-sindhu': 'Mīrā-Sudhā-Sindhu',
  'meera-brihat-padavali-1': 'Mīrā Bṛhat Padāvalī (Part 1)',
  'meera-brihat-padavali-2': 'Mīrā Bṛhat Padāvalī (Part 2)',
  'srimad-bhagavatam': 'Bhāgavatam',
  'devi-bhagavatam': 'Devī Bhāgavatam',
  'shiva-purana': 'Śiva Mahāpurāṇam',
  'linga-purana': 'Liṅga Mahāpurāṇam',
  'markandeya-purana': 'Mārkaṇḍeya Mahāpurāṇam',
  'agni-purana': 'Agni Mahāpurāṇam',
  'skanda-purana': 'Skanda Mahāpurāṇam',
  'brahmavaivarta-purana': 'Brahma-vaivarta',
  'narada-purana': 'Nāradīya Purāṇa',
  'garga-samhita': 'Garga Saṃhitā',
  'padma-purana': 'Padma Purāṇa',
  'visnu-purana': 'Viṣṇu Mahāpurāṇa',
  'vishnudharma': 'Śrī Viṣṇudharmāḥ',
  'brahma-purana': 'Brahma Mahāpurāṇam',
  'matsya-purana': 'Matsya Mahāpurāṇam',
  'brahmanda-purana': 'Brahmāṇḍa Mahāpurāṇam',
  'kalisantaranopanisad': 'Śrī Kalisantaraṇopaniṣad',
  [vayuId]: 'Vāyu Purāṇa',
  [lakshmiId]: 'Lakṣmī Tantra',
  [dharaId]: 'Śrī Rādhā Tattvātīta Dhārā',
  [harivamshaId]: 'Harivaṃśaparva',
};

const aliases: Record<string, string[]> = {
  [dharaId]: ['Radha Dhara', 'Radha Tattvatita Dhara', 'Shri Radha Tattvatita Dhara'],
  [vayuId]: ['Vayu', 'Vayu Purana', 'Prakriyapada'],
  [lakshmiId]: ['Lakshmi Tantra', 'Lakshmi Tantram', 'Lakṣmī Tantram', 'लक्ष्मीतन्त्रम्', 'श्रीलक्ष्मीतन्त्रम्'],
  'bhagavad-gita': ['Gita', 'BG', 'Srimad Bhagavad Gita'],
  mahabharata: ['MBH', 'Mahabharat'],
  ramayana: ['Valmiki Ramayana', 'Ramayana', 'Ramayan', 'VR', 'रामायणम्', 'श्रीमद्वाल्मीकीयरामायणम्', 'वाल्मीकिरामायणम्'],
  'lalita-madhava': ['Lalita Madhava', 'Lalita Madhava Natakam', 'श्रीललितमाधवनाटकम्', 'ललितमाधवनाटकम्'],
  'madhava-mahotsava': ['Madhava Mahotsava', 'Madhava Mahotsavam', 'श्रीमाधवमहोत्सवम्', 'माधवमहोत्सवम्'],
  'meera-sudha-sindhu': ['Meera Sudha Sindhu', 'Mira Sudha Sindhu', 'Mirabai Padavali', 'मीराँ सुधा सिन्धु', 'मीरा सुधा सिन्धु', 'मीराबाई पदावली'],
  'meera-brihat-padavali-1': ['Meera Brihat Padavali 1', 'Mira Brihat Padavali 1', 'Brihat Padavali 1', 'मीराँ बृहत्पदावली १', 'मीरा बृहत्पदावली १'],
  'meera-brihat-padavali-2': ['Meera Brihat Padavali 2', 'Mira Brihat Padavali 2', 'Brihat Padavali 2', 'मीराँ बृहत्पदावली २', 'मीरा बृहत्पदावली २'],
  'srimad-bhagavatam': ['Srimad Bhagavatam', 'Bhagavata Purana', 'SB'],
  'devi-bhagavatam': ['Devi Bhagavatam', 'Srimad Devi Bhagavatam', 'Devi Bhagavata Purana', 'Devi Bhagavatam Mahapuranam', 'Devī Bhāgavatam', 'Śrīmad Devī Bhāgavatam', 'Devī Gītā', 'Devi Gita', 'DBP', 'देवीभागवतम्', 'श्रीमद्देवीभागवतम्', 'श्रीमद्देवीभागवतमहापुराणम्', 'देवीगीता'],
  'shiva-purana': ['Shiva Purana', 'Siva Purana', 'Shiva Mahapurana', 'Siva Mahapuranam', 'Śiva Purāṇa', 'Śiva Mahāpurāṇam', 'Shivapurana', 'SP', 'शिवपुराणम्', 'शिवमहापुराणम्', 'श्रीशिवमहापुराणम्', 'विद्येश्वरसंहिता', 'रुद्रसंहिता', 'शतरुद्रसंहिता', 'कोटिरुद्रसंहिता', 'उमासंहिता', 'कैलाससंहिता', 'वायवीयसंहिता'],
  'linga-purana': ['Linga Purana', 'Linga Mahapurana', 'Liṅga Purāṇa', 'Liṅga Mahāpurāṇam', 'LP', 'लिङ्गपुराणम्', 'लिङ्गमहापुराणम्', 'श्रीलिङ्गमहापुराणम्'],
  'markandeya-purana': ['Markandeya Purana', 'Markandeya Mahapurana', 'Mārkaṇḍeya Purāṇa', 'Mārkaṇḍeya Mahāpurāṇam', 'Durga Saptashati', 'Durgā Saptaśatī', 'Devi Mahatmyam', 'Chandi Path', 'MP', 'MkP', 'मार्कण्डेयपुराणम्', 'मार्कण्डेयमहापुराणम्', 'श्रीमार्कण्डेयमहापुराणम्', 'दुर्गासप्तशती', 'देवीमाहात्म्यम्'],
  'agni-purana': ['Agni Purana', 'Agni Mahapurana', 'Agneya Purana', 'Agni Purāṇa', 'Agni Mahāpurāṇam', 'Āgneya Purāṇa', 'AgP', 'AP', 'अग्निपुराणम्', 'अग्निमहापुराणम्', 'श्रीअग्निमहापुराणम्', 'आग्नेयपुराणम्'],
  'skanda-purana': ['Skanda Purana', 'Skanda Mahapurana', 'Skandapurana', 'Skanda Purāṇa', 'Skanda Mahāpurāṇam', 'SkP', 'स्कन्दपुराणम्', 'स्कन्दमहापुराणम्', 'श्रीस्कन्दमहापुराणम्'],
  'brahmavaivarta-purana': ['Brahma-vaivarta', 'Brahma Vaivarta Purana', 'BVP', 'Brahmavaivarta', 'ब्रह्मवैवर्त'],
  'narada-purana': ['Narada Purana', 'Naradiya Purana', 'Nārada Purāṇa', 'Nāradīya Purāṇa', 'Brihannaradiya', 'NP', 'नारदपुराणम्', 'नारदीयपुराणम्'],
  'garga-samhita': ['Garga Samhita', 'Garga Saṃhitā', 'Sri Garga Samhita', 'GS', 'गर्गसंहिता', 'श्रीगर्गसंहिता'],
  'padma-purana': ['Padma Purana', 'Padma Mahapurana', 'Padma Purāṇa', 'Padma Mahāpurāṇa', 'PP', 'पद्मपुराणम्', 'पद्ममहापुराणम्', 'श्रीपद्ममहापुराणम्'],
  'visnu-purana': ['Vishnu Purana', 'Visnu Purana', 'Vishnu Mahapurana', 'Visnu Mahapurana', 'Viṣṇu Purāṇa', 'Viṣṇu Mahāpurāṇa', 'Vishnudharmottara', 'Viṣṇudharmottara', 'VP', 'विष्णुपुराणम्', 'श्रीविष्णुपुराणम्', 'विष्णुमहापुराणम्', 'श्रीविष्णुमहापुराणम्', 'विष्णुधर्मोत्तरम्'],
  'vishnudharma': ['Vishnudharma', 'Vishnudharmah', 'Visnudharma', 'Viṣṇudharma', 'Viṣṇudharmāḥ', 'विष्णुधर्मः', 'विष्णुधर्माः', 'श्रीविष्णुधर्माः'],
  'brahma-purana': ['Brahma Purana', 'Brahma Mahapurana', 'Brahma Purāṇa', 'Brahma Mahāpurāṇam', 'Adibrahma', 'Adi Brahma Purana', 'BrP', 'ब्रह्मपुराणम्', 'श्रीब्रह्ममहापुराणम्', 'ब्रह्ममहापुराणम्', 'आदिब्राह्मम्', 'गौतमीमाहात्म्यम्'],
  'matsya-purana': ['Matsya Purana', 'Matsya Mahapurana', 'Matsya Purāṇa', 'Matsya Mahāpurāṇam', 'Matsya', 'MP', 'मत्स्यपुराणम्', 'श्रीमत्स्यमहापुराणम्', 'मत्स्यमहापुराणम्'],
  'brahmanda-purana': ['Brahmanda Purana', 'Brahmanda Mahapurana', 'Brahmāṇḍa Purāṇa', 'Brahmāṇḍa Mahāpurāṇam', 'Brahmanda', 'BndP', 'ब्रह्माण्डपुराणम्', 'श्रीब्रह्माण्डपुराणम्', 'ब्रह्माण्डमहापुराणम्', 'ललितोपाख्यानम्'],
  'kalisantaranopanisad': ['Kalisantaranopanisad', 'Kalisantaraṇopaniṣad', 'Kalisantarana Upanishad', 'Kali Santarana Upanisad', 'कलिसन्तरणोपनिषत्', 'कलिसन्तरणोपनिषद्', 'श्रीकलिसन्तरणोपनिषत्'],
  [harivamshaId]: ['Harivamsa', 'Harivamsha', 'Harivamshaparva', 'Harivamsha Purana', 'Harivansh'],
};

export function referenceBookName(book: Grantha) {
  return names[book.id] || manjariWork(book.id)?.name || book.title;
}

export function formatVerseReference(book: Grantha, part: number, chapter: number, verse: string) {
  const chapterRef = (book.id === 'bhagavad-gita' ? '' : part + '.') + chapter;
  return referenceBookName(book) + ' ' + chapterRef + (/^[\d०-९]/.test(verse) ? '.' : ' · ') + verse;
}

function normalizedName(text: string) {
  return searchKey(text).replace(/[ ._-]+/g, '');
}

export function parseVerseReference(
  input: string, defaultBook: Grantha, books: readonly Grantha[],
): LibraryLocation | undefined {
  const value = input.trim();
  if (/^(?:https?:\/\/|\/)/i.test(value)) {
    try {
      const url = new URL(value, libraryOrigin);
      const location = url.origin === libraryOrigin ? readLibraryPath(url.pathname) : undefined;
      const book = books.find((item) => item.id === location?.bookId);
      return book && location ? validReference(book, location) : undefined;
    } catch {
      return undefined;
    }
  }

  const normalized = value.replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x0966)).replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x0660)).replace(/(?<=\d)।(?=\d)/g, '.');
  const match = /^(?:(.*?)\s+)?([0-9]+(?:[. :/]+[0-9]+)+(?:~[1-9][0-9]*)?)$/u.exec(normalized);
  if (!match) return;
  const [, bookName, coordinates] = match;
  const book = bookName
    ? books.find((item) => [item.id, item.title, referenceBookName(item), ...(aliases[item.id] ?? [])]
        .some((name) => normalizedName(name) === normalizedName(bookName)))
    : defaultBook;
  if (!book) return;

  const parts = coordinates.split(/[. :/]+/);
  const khandaId = book.id === 'bhagavad-gita' ? 1 : Number(parts.shift());
  const chapter = Number(parts.shift());
  const verse = parts.map((part) => part.replace(/^0+(?=\d)/, '')).join('.');
  return validReference(book, { bookId: book.id, khandaId, chapter, verse });
}

function validReference(book: Grantha, location: LibraryLocation) {
  const section = book.khandas.find((item) => item.id === location.khandaId);
  const chapter = location.chapter;
  if (!section || chapter === undefined || !hasSectionChapter(book.id, section, chapter) ||
      !/^\d+(?:\.\d+)*(?:~[1-9]\d*)?$/.test(String(location.verse ?? ''))) return;
  return location;
}
