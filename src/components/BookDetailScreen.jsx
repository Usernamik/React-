import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { coverUrl, getBook } from '../api/openLibrary';

export default function BookDetailScreen() {
  const { id } = useParams();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  const requestKey = `${id}::${attempt}`;

  useEffect(() => {
    const controller = new AbortController();

    getBook(id, controller.signal)
      .then((item) => setResult({ key: requestKey, book: item }))
      .catch((requestError) => {
        if (requestError.name === 'AbortError') return;
        setResult({ key: requestKey, error: requestError.message });
      });

    return () => controller.abort();
  }, [id, requestKey]);

  const isCurrent = result?.key === requestKey;
  const status = !isCurrent ? 'loading' : result.error ? 'error' : 'success';
  const error = isCurrent ? (result.error ?? '') : '';
  const book = isCurrent ? (result.book ?? null) : null;
  const cover = coverUrl(book?.coverId, 'L');

  return (
    <section className="screen">
      <Link to="/books" className="back-link">
        ← До бібліотеки
      </Link>

      {status === 'loading' && (
        <div className="book-detail" aria-hidden="true">
          <span className="book-detail__cover skeleton" />
          <div className="book-detail__body">
            <span className="skeleton skeleton--line" />
            <span className="skeleton skeleton--line skeleton--short" />
            <span className="skeleton skeleton--line" />
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="empty" role="alert">
          <span className="empty__moon" aria-hidden="true" />
          <p className="empty__title">Не вдалося відкрити книжку</p>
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

      {status === 'success' && book && (
        <article className="book-detail">
          <div className="book-detail__cover">
            {cover ? (
              <img src={cover} alt={`Обкладинка «${book.title}»`} />
            ) : (
              <span className="book-card__placeholder" aria-hidden="true">
                {book.title.charAt(0)}
              </span>
            )}
          </div>

          <div className="book-detail__body">
            <p className="eyebrow">книга</p>
            <h1 className="book-detail__title">{book.title}</h1>
            {book.subtitle && <p className="book-detail__subtitle">{book.subtitle}</p>}

            <p className="book-detail__meta">
              {[book.author || 'Автор невідомий', book.firstPublishDate]
                .filter(Boolean)
                .join(' · ')}
            </p>

            {book.subjects.length > 0 && (
              <div className="book-detail__subjects">
                {book.subjects.map((subject) => (
                  <span className="chip" key={subject}>
                    {subject}
                  </span>
                ))}
              </div>
            )}

            <p className="book-detail__description">
              {book.description || 'Опису для цієї книжки в каталозі поки немає.'}
            </p>

            <a
              className="btn"
              href={`https://openlibrary.org/works/${book.id}`}
              target="_blank"
              rel="noreferrer"
            >
              Відкрити в Open Library ↗
            </a>
          </div>
        </article>
      )}
    </section>
  );
}
