/**
 * Модуль API Open Library (публічний, без ключа).
 * Усі запити застосунку до книжок живуть тут, а не в компонентах.
 */

const BASE_URL = (
  import.meta.env.VITE_OPEN_LIBRARY_URL || 'https://openlibrary.org'
).replace(/\/+$/, '');

const COVERS_URL = 'https://covers.openlibrary.org';

const SEARCH_FIELDS = 'key,title,author_name,first_publish_year,cover_i,subject';

async function requestJson(path, signal) {
  const response = await fetch(`${BASE_URL}${path}`, {
    signal,
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? 'Запис не знайдено на сервері.'
        : `Сервер відповів помилкою ${response.status}.`
    );
  }

  return response.json();
}

function textOf(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value.value ?? '';
}

/** Ідентифікатор твору з ключа Open Library: "/works/OL123W" → "OL123W". */
function workIdOf(key) {
  return typeof key === 'string' ? key.replace('/works/', '') : '';
}

export function coverUrl(coverId, size = 'M') {
  return coverId ? `${COVERS_URL}/b/id/${coverId}-${size}.jpg` : null;
}

/** Пошук книжок за темою. Порожній масив — валідний результат пошуку. */
export async function searchBooks(query, signal) {
  const params = new URLSearchParams({
    q: query,
    limit: '24',
    fields: SEARCH_FIELDS,
  });

  const data = await requestJson(`/search.json?${params}`, signal);

  return (data.docs ?? []).map((doc) => ({
    id: workIdOf(doc.key),
    title: doc.title ?? 'Без назви',
    author: doc.author_name?.join(', ') ?? '',
    year: doc.first_publish_year ?? null,
    coverId: doc.cover_i ?? null,
    subjects: (doc.subject ?? []).slice(0, 4),
  }));
}

/** Один твір за id із параметра маршруту, разом з ім'ям першого автора. */
export async function getBook(id, signal) {
  const work = await requestJson(`/works/${encodeURIComponent(id)}.json`, signal);

  let author = '';
  const authorKey = work.authors?.[0]?.author?.key;

  if (authorKey) {
    try {
      const person = await requestJson(`/${authorKey}.json`, signal);
      author = person.name ?? '';
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      // Без імені автора сторінка все одно корисна — не валимо весь запит.
      author = '';
    }
  }

  return {
    id,
    title: work.title ?? 'Без назви',
    subtitle: work.subtitle ?? '',
    author,
    description: textOf(work.description),
    firstPublishDate: work.first_publish_date ?? '',
    coverId: work.covers?.[0] ?? null,
    subjects: (work.subjects ?? []).slice(0, 10),
  };
}
