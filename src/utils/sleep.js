export const MINUTES_PER_DAY = 24 * 60;

export const QUALITY_LABELS = {
  1: 'Жахливо',
  2: 'Погано',
  3: 'Нормально',
  4: 'Добре',
  5: 'Чудово',
};

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const dayFormatter = new Intl.DateTimeFormat('uk-UA', { day: 'numeric' });
const monthFormatter = new Intl.DateTimeFormat('uk-UA', { month: 'short' });
const weekdayFormatter = new Intl.DateTimeFormat('uk-UA', { weekday: 'short' });
const monthYearFormatter = new Intl.DateTimeFormat('uk-UA', {
  month: 'long',
  year: 'numeric',
});
const longDateFormatter = new Intl.DateTimeFormat('uk-UA', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

export function timeToMinutes(time) {
  if (typeof time !== 'string' || !time.includes(':')) return 0;
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Тривалість сну в хвилинах. Якщо пробудження раніше за засинання,
 * ніч переходить через північ (наприклад, 23:30 → 07:15 = 7 год 45 хв).
 */
export function getSleepDuration(bedTime, wakeTime) {
  const bed = timeToMinutes(bedTime);
  const wake = timeToMinutes(wakeTime);
  const diff = wake - bed;
  return diff <= 0 ? diff + MINUTES_PER_DAY : diff;
}

export function crossesMidnight(bedTime, wakeTime) {
  return timeToMinutes(wakeTime) <= timeToMinutes(bedTime);
}

function pad(value) {
  return String(value).padStart(2, '0');
}

export function nowTime() {
  const date = new Date();
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Час, який був `hours` годин тому, — для типового часу засинання. */
export function timeHoursAgo(hours) {
  const date = new Date(Date.now() - hours * 60 * 60 * 1000);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatDuration(minutes) {
  const total = Math.max(0, Math.round(minutes));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours === 0) return `${rest} хв`;
  if (rest === 0) return `${hours} год`;
  return `${hours} год ${rest} хв`;
}

export function formatHours(minutes) {
  return `${(minutes / 60).toFixed(1).replace('.', ',')} год`;
}

export function plural(count, one, few, many) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayISO() {
  return toISODate(new Date());
}

export function daysAgoISO(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toISODate(date);
}

export function formatDate(isoDate) {
  const date = new Date(`${isoDate}T12:00:00`);
  return dateFormatter.format(date);
}

export function formatDay(isoDate) {
  const date = new Date(`${isoDate}T12:00:00`);
  return dayFormatter.format(date);
}

export function formatMonth(isoDate) {
  const date = new Date(`${isoDate}T12:00:00`);
  return monthFormatter.format(date).replace('.', '');
}

export function formatWeekday(isoDate) {
  const date = new Date(`${isoDate}T12:00:00`);
  return weekdayFormatter.format(date).replace('.', '');
}

export function formatMonthYear(year, month) {
  const label = monthYearFormatter
    .format(new Date(year, month, 1))
    .replace(/\s*р\.$/, '');
  return capitalize(label);
}

export function formatTodayLong(date = new Date()) {
  return capitalize(longDateFormatter.format(date));
}

export function computeStats(entries, goalMinutes) {
  const count = entries.length;
  if (count === 0) {
    return {
      count: 0,
      average: 0,
      averageQuality: 0,
      debt: 0,
      deficitNights: 0,
      total: 0,
    };
  }

  const total = entries.reduce((sum, entry) => sum + entry.duration, 0);
  const totalQuality = entries.reduce((sum, entry) => sum + entry.quality, 0);
  const debt = entries.reduce(
    (sum, entry) => sum + Math.max(0, goalMinutes - entry.duration),
    0
  );
  const deficitNights = entries.filter((entry) => entry.duration < goalMinutes).length;

  return {
    count,
    average: total / count,
    averageQuality: totalQuality / count,
    debt,
    deficitNights,
    total,
  };
}
