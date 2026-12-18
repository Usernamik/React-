import { useMemo, useState } from 'react';
import EntryList from './EntryList';
import {
  computeStats,
  formatDuration,
  formatMonthYear,
  plural,
  todayISO,
} from '../utils/sleep';

export default function HistoryScreen({ entries, goalMinutes, onDelete, onAddManual }) {
  const today = new Date();
  const [cursor, setCursor] = useState(() => ({
    year: today.getFullYear(),
    month: today.getMonth(),
  }));

  const prefix = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}`;

  const monthEntries = useMemo(
    () => entries.filter((entry) => entry.date.startsWith(prefix)),
    [entries, prefix]
  );

  const monthStats = useMemo(
    () => computeStats(monthEntries, goalMinutes),
    [monthEntries, goalMinutes]
  );

  const canGoNext =
    cursor.year < today.getFullYear() ||
    (cursor.year === today.getFullYear() && cursor.month < today.getMonth());

  function shiftMonth(delta) {
    setCursor((current) => {
      const date = new Date(current.year, current.month + delta, 1);
      return { year: date.getFullYear(), month: date.getMonth() };
    });
  }

  function handleAdd() {
    const isCurrentMonth =
      cursor.year === today.getFullYear() && cursor.month === today.getMonth();
    const lastDay = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const date = isCurrentMonth
      ? todayISO()
      : `${prefix}-${String(lastDay).padStart(2, '0')}`;
    onAddManual(date);
  }

  return (
    <section className="screen">
      <div className="screen__head">
        <div>
          <p className="eyebrow">історія</p>
          <h1 className="screen__title">Ночі</h1>
        </div>
        <button type="button" className="btn" onClick={handleAdd}>
          <span aria-hidden="true">＋</span> Вручну
        </button>
      </div>

      <div className="monthbar">
        <button
          type="button"
          className="icon-btn"
          onClick={() => shiftMonth(-1)}
          aria-label="Попередній місяць"
        >
          ←
        </button>
        <strong>{formatMonthYear(cursor.year, cursor.month)}</strong>
        <button
          type="button"
          className="icon-btn"
          onClick={() => shiftMonth(1)}
          disabled={!canGoNext}
          aria-label="Наступний місяць"
        >
          →
        </button>
      </div>

      <p className="screen__note">
        {monthStats.count > 0
          ? `${monthStats.count} ${plural(
              monthStats.count,
              'ніч',
              'ночі',
              'ночей'
            )} · середній сон ${formatDuration(
              monthStats.average
            )} · якість ${monthStats.averageQuality.toFixed(1).replace('.', ',')}`
          : 'Цього місяця записів ще немає.'}
      </p>

      <EntryList entries={monthEntries} goalMinutes={goalMinutes} onDelete={onDelete} />
    </section>
  );
}
