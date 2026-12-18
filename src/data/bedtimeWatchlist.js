/**
 * Власна підбірка спокійних фільмів і серіалів для перегляду перед сном.
 * Посилання не зберігаються в даних: вони будуються з назв на сторінці,
 * тому не ламаються, коли змінюється каталог платформи.
 */

export const BEDTIME_KINDS = ['Усі', 'Фільм', 'Серіал', 'Мультфільм', 'Документальний'];

export const BEDTIME_WATCHLIST = [
  {
    id: 'paterson',
    kind: 'Фільм',
    title: 'Патерсон',
    originalTitle: 'Paterson',
    year: 2016,
    note: 'Тихе місто, вірші й однакові дні — майже без подій. Ідеально, щоб заспокоїтись.',
    tags: ['спокійний темп', 'просте життя'],
  },
  {
    id: 'amelie',
    kind: 'Фільм',
    title: 'Амелі',
    originalTitle: 'Le Fabuleux Destin d’Amélie Poulain',
    year: 2001,
    note: 'Тепла казка про Париж і добрі дрібниці. М’який гумор і приємна музика.',
    tags: ['затишно', 'французьке кіно'],
  },
  {
    id: 'totoro',
    kind: 'Мультфільм',
    title: 'Мій сусід Тоторо',
    originalTitle: 'Tonari no Totoro',
    year: 1988,
    note: 'Студія Ghibli: літо, природа й великий пухнастий дух лісу. Без різких сцен.',
    tags: ['для всієї родини', 'природа'],
  },
  {
    id: 'midnight-in-paris',
    kind: 'Фільм',
    title: 'Північ у Парижі',
    originalTitle: 'Midnight in Paris',
    year: 2011,
    note: 'Прогулянки нічним Парижем і мрії про минуле. Легкий, ностальгійний настрій.',
    tags: ['ностальгія', 'подорожі'],
  },
  {
    id: 'her',
    kind: 'Фільм',
    title: 'Вона',
    originalTitle: 'Her',
    year: 2013,
    note: 'Тиха фантастика про самотність і тепло. Спокійні кольори й музика.',
    tags: ['фантастика', 'меланхолія'],
  },
  {
    id: 'forrest-gump',
    kind: 'Фільм',
    title: 'Форрест Гамп',
    originalTitle: 'Forrest Gump',
    year: 1994,
    note: 'Добра історія про щиру людину. Знайома класика, під яку легко засинати.',
    tags: ['класика', 'доброта'],
  },
  {
    id: 'breakfast-at-tiffanys',
    kind: 'Фільм',
    title: 'Сніданок у Тіффані',
    originalTitle: 'Breakfast at Tiffany’s',
    year: 1961,
    note: 'Старий Нью-Йорк, елегантна атмосфера й легка романтика.',
    tags: ['класика', 'романтика'],
  },
  {
    id: 'downton-abbey',
    kind: 'Серіал',
    title: 'Абатство Даунтон',
    originalTitle: 'Downton Abbey',
    year: '2010–2015',
    note: 'Родинні історії в англійському маєтку. Рівний темп і красиві інтер’єри.',
    tags: ['історичний', 'затишно'],
  },
  {
    id: 'gilmore-girls',
    kind: 'Серіал',
    title: 'Дівчата Гілмор',
    originalTitle: 'Gilmore Girls',
    year: '2000–2007',
    note: 'Маленьке містечко, багато розмов і кави. Теплий фон для вечірнього відпочинку.',
    tags: ['сім’я', 'осінь'],
  },
  {
    id: 'ted-lasso',
    kind: 'Серіал',
    title: 'Тед Лассо',
    originalTitle: 'Ted Lasso',
    year: '2020–2023',
    note: 'Добрий гумор і підтримка замість конфліктів. Підіймає настрій перед сном.',
    tags: ['комедія', 'доброта'],
  },
  {
    id: 'friends',
    kind: 'Серіал',
    title: 'Друзі',
    originalTitle: 'Friends',
    year: '1994–2004',
    note: 'Знайомі епізоди, які можна дивитися впівока. Короткі серії по 20 хвилин.',
    tags: ['класика', 'короткі серії'],
  },
  {
    id: 'planet-earth',
    kind: 'Документальний',
    title: 'Планета Земля',
    originalTitle: 'Planet Earth',
    year: 2006,
    note: 'Природа, океани й повільні зйомки. Рівний голос диктора добре заспокоює.',
    tags: ['природа', 'документальний'],
  },
];

/** Пошук українського трейлера на YouTube. */
export function trailerUrl(item) {
  const query = `${item.title} ${item.originalTitle} трейлер українською`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

/** Пошук фільму або серіалу на українській платформі Sweet.tv. */
export function watchUrl(item) {
  const query = `${item.title} ${item.year}`;
  return `https://sweet.tv/search?query=${encodeURIComponent(query)}`;
}
