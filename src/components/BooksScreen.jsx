import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { coverUrl, searchBooks } from '../api/openLibrary';
import {
  BEDTIME_KINDS,
  BEDTIME_WATCHLIST,
  trailerUrl,
  watchUrl,
} from '../data/bedtimeWatchlist';

const DEFAULT_QUERY = 'sleep science';
const SKELETON_CARDS = [1, 2, 3, 4, 5, 6];

function BookCard({ book }) {
  const cover = coverUrl(book.coverId);
  const meta = [book.author, book.year].filter(Boolean).join(' · ');

  return (
    <li className="book-card">
      <Link to={`/books/${book.id}`} className="book-card__link">
        <span className="book-card__cover">
          {cover ? (
            <img src={cover} alt={`Обкладинка «${book.title}»`} loading="lazy" />
          ) : (
            <span className="book-card__placeholder" aria-hidden="true">
              {book.title.charAt(0)}
            </span>
          )}
        </span>
        <span className="book-card__body">
          <strong className="book-card__title">{book.title}</strong>
          <span className="book-card__meta">{meta || 'Автор невідомий'}</span>
          {book.subjects.length > 0 && (
            <span className="book-card__subjects">
              {book.subjects.slice(0, 2).map((subject) => (
                <span className="chip" key={subject}>
                  {subject}
                </span>
              ))}
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}

function WatchCard({ item }) {
  return (
    <li className="watch-card">
      <div className="watch-card__head">
        <span className="chip">{item.kind}</span>
        <span className="watch-card__year">{item.year}</span>
      </div>
      <h2 className="watch-card__title">{item.title}</h2>
      <p className="watch-card__original">{item.originalTitle}</p>
      <p className="watch-card__note">{item.note}</p>
      <div className="watch-card__tags">
        {item.tags.map((tag) => (
          <span className="chip" key={tag}>
            {tag}
          </span>
        ))}
      </div>
      <div className="watch-card__actions">
        <a
          className="btn btn--accent"
          href={trailerUrl(item)}
          target="_blank"
          rel="noreferrer"
        >
          Трейлер українською ↗
        </a>
        <a className="btn" href={watchUrl(item)} target="_blank" rel="noreferrer">
          Шукати на Sweet.tv ↗
        </a>
      </div>
    </li>
  );
}

export default function BooksScreen() {
  const [tab, setTab] = useState('books');
  const [kind, setKind] = useState('Усі');

  const [draft, setDraft] = useState(DEFAULT_QUERY);
  const [query, setQuery] = useState(DEFAULT_QUERY);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  const requestKey = `${query}::${attempt}`;

  useEffect(() => {
    if (tab !== 'books') return undefined;

    const controller = new AbortController();

    searchBooks(query, controller.signal)
      .then((items) => setResult({ key: requestKey, books: items }))
      .catch((requestError) => {
        if (requestError.name === 'AbortError') return;
        setResult({ key: requestKey, error: requestError.message });
      });

    return () => controller.abort();
  }, [tab, query, requestKey]);

  // Поки відповіді для поточного запиту немає, показуємо завантаження —
  // так старі результати не «мигають» під час нового пошуку.
  const isCurrent = result?.key === requestKey;
  const status = !isCurrent ? 'loading' : result.error ? 'error' : 'success';
  const error = isCurrent ? (result.error ?? '') : '';
  const books = isCurrent ? (result.books ?? []) : [];

  const watchItems =
    kind === 'Усі'
      ? BEDTIME_WATCHLIST
      : BEDTIME_WATCHLIST.filter((item) => item.kind === kind);

  function handleSubmit(event) {
    event.preventDefault();
    const nextQuery = draft.trim() || DEFAULT_QUERY;

    setDraft(nextQuery);
    if (nextQuery === query) {
      setAttempt((current) => current + 1);
    } else {
      setQuery(nextQuery);
    }
  }

  return (
    <section className="screen">
      <div className="screen__head">
        <div>
          <p className="eyebrow">бібліотека</p>
          <h1 className="screen__title">
            {tab === 'books' ? 'Книги про сон' : 'Фільми та серіали перед сном'}
          </h1>
        </div>
      </div>

      <div className="library-tabs" role="tablist" aria-label="Розділи бібліотеки">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'books'}
          className={`library-tab${tab === 'books' ? ' library-tab--active' : ''}`}
          onClick={() => setTab('books')}
        >
          Книги
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'watch'}
          className={`library-tab${tab === 'watch' ? ' library-tab--active' : ''}`}
          onClick={() => setTab('watch')}
        >
          Фільми та серіали
        </button>
      </div>

      {tab === 'books' && (
        <>
          <p className="screen__note">
            Підбірка з відкритого каталогу Open Library. Знайдіть книжку й відкрийте її
            сторінку — опис, теми та обкладинка приходять із сервера.
          </p>

          <form className="search-bar" onSubmit={handleSubmit} role="search">
            <label className="visually-hidden" htmlFor="book-query">
              Пошук книжок
            </label>
            <input
              id="book-query"
              type="search"
              value={draft}
              placeholder="Наприклад: sleep, dreams, insomnia"
              onChange={(event) => setDraft(event.target.value)}
            />
            <button type="submit" className="btn btn--accent">
              Знайти
            </button>
          </form>

          {status === 'loading' && (
            <div className="books" aria-hidden="true">
              {SKELETON_CARDS.map((card) => (
                <div className="book-card book-card--skeleton" key={card}>
                  <span className="book-card__cover skeleton" />
                  <span className="book-card__body">
                    <span className="skeleton skeleton--line" />
                    <span className="skeleton skeleton--line skeleton--short" />
                  </span>
                </div>
              ))}
            </div>
          )}

          {status === 'error' && (
            <div className="empty" role="alert">
              <span className="empty__moon" aria-hidden="true" />
              <p className="empty__title">Бібліотека не відкрилась</p>
              <p className="empty__text">{error}</p>
              <button
                type="button"
                className="btn"
                onClick={() => setAttempt((current) => current + 1)}
              >
                Спробувати ще раз
              </button>
            </div>
          )}

          {status === 'success' && books.length === 0 && (
            <div className="empty">
              <span className="empty__moon" aria-hidden="true" />
              <p className="empty__title">Нічого не знайдено</p>
              <p className="empty__text">
                За запитом «{query}» книжок немає. Спробуйте інше слово — наприклад,
                «dreams».
              </p>
            </div>
          )}

          {status === 'success' && books.length > 0 && (
            <>
              <p className="screen__note">
                Знайдено {books.length} книжок за запитом «{query}».
              </p>
              <ul className="books">
                {books.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </ul>
            </>
          )}
        </>
      )}

      {tab === 'watch' && (
        <>
          <p className="screen__note">
            Власна підбірка спокійних фільмів, серіалів і документалок. Посилання ведуть
            на трейлер українською та на пошук на українській платформі Sweet.tv —
            доступність залежить від регіону й підписки.
          </p>

          <div className="kind-filter" role="group" aria-label="Тип перегляду">
            {BEDTIME_KINDS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={kind === item}
                className={`chip chip--button${kind === item ? ' chip--active' : ''}`}
                onClick={() => setKind(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <ul className="watchlist">
            {watchItems.map((item) => (
              <WatchCard key={item.id} item={item} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
