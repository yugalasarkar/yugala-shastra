import { bookImprint } from '../data/artwork';

export function BookOrnament({ bookId }: { bookId?: string }) {
  return <span className="book-ornament" aria-hidden="true">
    <svg viewBox="0 0 64 42" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
      <path d={bookImprint(bookId).path} />
    </svg>
  </span>;
}
