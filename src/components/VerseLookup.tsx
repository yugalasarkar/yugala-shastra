import { useId, useState } from 'react';
import { Search } from 'lucide-react';
import type { Grantha } from '../types';
import type { LibraryLocation } from '../utils/readingLocation';
import { parseVerseReference, referenceBookName } from '../utils/verseReference';

export function VerseLookup({ books, activeBook, onNavigate }: {
  books: readonly Grantha[];
  activeBook: Grantha;
  onNavigate: (location: LibraryLocation) => void;
}) {
  const fieldId = useId();
  const [bookId, setBookId] = useState(activeBook.id);
  const [reference, setReference] = useState('');
  const [invalid, setInvalid] = useState(false);
  const book = books.find((item) => item.id === bookId) ?? activeBook;
  const example = book.id === 'bhagavad-gita' ? '7.3' : '1.1.1';

  return <form className="verse-lookup" aria-label="Go to a śloka" onSubmit={(event) => {
    event.preventDefault();
    const location = parseVerseReference(reference, book, books);
    setInvalid(!location);
    if (location) onNavigate(location);
  }}>
    <label className="verse-lookup-title" htmlFor={fieldId}><Search size={17} /> Go to a śloka</label>
    <div className="verse-lookup-fields">
      <select aria-label="Book for verse reference" value={bookId} onChange={(event) => {
        setBookId(event.target.value);
        setInvalid(false);
      }}>
        {books.map((item) => <option key={item.id} value={item.id}>{referenceBookName(item)}</option>)}
      </select>
      <input id={fieldId} type="search" placeholder={example} value={reference}
        aria-invalid={invalid} aria-describedby={fieldId + '-help'} onChange={(event) => {
          setReference(event.target.value);
          setInvalid(false);
        }} />
      <button className="action-primary" type="submit">Go</button>
    </div>
    <small id={fieldId + '-help'}>Enter {book.id === 'bhagavad-gita' ? 'chapter.verse' : 'section.chapter.verse'}, add a book name, or paste a library verse link.</small>
    {invalid && <p className="verse-lookup-error" role="status">Check the book and reference. Example · {example}</p>}
  </form>;
}
