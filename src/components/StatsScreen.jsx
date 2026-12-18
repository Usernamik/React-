import { useMemo, useState } from 'react';
import {
  computeStats,
  daysAgoISO,
  formatDate,
  formatDay,
  formatDuration,
  formatMonth,
  formatWeekday,
  plural,
  QUALITY_LABELS,
} from '../utils/sleep';

const PERIODS = [
  { value: '7', label: '7 ночей' },
  { value: '30', label: '30 ночей' },
  { value: 'all', label: 'Усі' },
];

const RING_RADIUS = 54;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

export default function StatsScreen({
  entries,
  goalMinutes,
  goalHours,
  onGoalChange,
  onGoalBlur,
}) {
  const [period, setPeriod] = useState('30');

  const periodEntries = useMemo(() => {
    if (period === 'all') return entries;
    const cutoff = daysAgoISO(Number(period) - 1);
    return entries.filter((entry) => entry.date >= cutoff);
  }, [entries, period]);

  const stats = useMemo(
    () => computeStats(periodEntries, goalMinutes),
    [periodEntries, goalMinutes]
  );

  const bars = useMemo(
    () => [...periodEntries].sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-30),
    [periodEntries]
  );

  const longest = useMemo(
    () =>
      periodEntries.reduce(
        (best, entry) => (!best || entry.duration > best.duration ? entry : best),
        null
      ),
    [periodEntries]
  );

  const goalValue = Number(goalHours) || 8;
  const goalPercent = stats.count
    ? Math.min(100, Math.round((stats.average / goalMinutes) * 100))
    : 0;

  const maxScale = Math.max(goalMinutes, ...bars.map((entry) => entry.duration)) * 1.08;
  const goalLine = (goalMinutes / maxScale) * 100;
  const labelStep = Math.ceil(bars.length / 8);

  return (
    <section className="screen">
      <div className="screen__head">
        <div>
          <p className="eyebrow">статистика</p>
          <h1 className="screen__title">Твій ритм</h1>
        </div>
      </div>

      <div className="periods" role="group" aria-label="Період статистики">
        {PERIODS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={period === item.value ? 'is-active' : ''}
            aria-pressed={period === item.value}
            onClick={() => setPeriod(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="stats-hero">
        <div>
          <p className="stats-hero__label">Середній сон</p>
          <p className="stats-hero__value">
            {stats.count ? formatDuration(stats.average) : '—'}
          </p>
          <p className="stats-hero__meta">
            {stats.count
              ? `${goalPercent}% від цілі · ${stats.count} ${plural(
                  stats.count,
                  'ніч',
                  'ночі',
                  'ночей'
                )}`
              : 'Додай першу ніч, щоб побачити цифри.'}
          </p>
        </div>

        <label className="goal">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle className="goal__track" cx="60" cy="60" r={RING_RADIUS} />
            <circle
              className="goal__value"
              cx="60"
              cy="60"
              r={RING_RADIUS}
              strokeDasharray={RING_LENGTH}
              strokeDashoffset={RING_LENGTH * (1 - goalPercent / 100)}
            />
          </svg>
          <span className="goal__center">
            <span className="goal__field">
              <input
                type="number"
                min="4"
                max="12"
                step="0.5"
                value={goalHours}
                onChange={(event) => onGoalChange(event.target.value)}
                onBlur={onGoalBlur}
                aria-label="Ціль сну в годинах"
              />
              <span>год</span>
            </span>
            <span className="goal__caption">ціль</span>
          </span>
        </label>
      </div>

      <div className="metrics">
        <div className="metric">
          <span className="metric__label">Середня якість</span>
          <strong className="metric__value">
            {stats.count ? stats.averageQuality.toFixed(1).replace('.', ',') : '—'}
            {stats.count > 0 && <small>/5</small>}
          </strong>
          <span className="metric__hint">
            {stats.count
              ? QUALITY_LABELS[Math.round(stats.averageQuality)]
              : 'ще немає даних'}
          </span>
        </div>

        <div className={`metric${stats.debt > 0 ? ' is-alert' : ''}`}>
          <span className="metric__label">Борг сну</span>
          <strong className="metric__value">
            {stats.debt > 0 ? formatDuration(stats.debt) : 'немає'}
          </strong>
          <span className="metric__hint">
            {stats.deficitNights > 0
              ? `${stats.deficitNights} ${plural(
                  stats.deficitNights,
                  'ніч',
                  'ночі',
                  'ночей'
                )} з недосипом`
              : 'усе в нормі'}
          </span>
        </div>

        <div className="metric">
          <span className="metric__label">Найдовша ніч</span>
          <strong className="metric__value">
            {longest ? formatDuration(longest.duration) : '—'}
          </strong>
          <span className="metric__hint">
            {longest
              ? `${formatWeekday(longest.date)} · ${formatDay(
                  longest.date
                )} ${formatMonth(longest.date)}`
              : 'ще немає даних'}
          </span>
        </div>
      </div>

      <div className="chart">
        <div className="chart__head">
          <h2 className="chart__title">Динаміка</h2>
          <span className="chart__legend">
            <i aria-hidden="true" /> ціль {goalValue.toFixed(1).replace('.', ',')} год
          </span>
        </div>

        {bars.length > 0 ? (
          <>
            <div className="chart__plot">
              <span
                className="chart__goal"
                style={{ bottom: `${goalLine}%` }}
                aria-hidden="true"
              />
              {bars.map((entry) => (
                <span
                  key={entry.id}
                  className={`chart__bar${
                    entry.duration < goalMinutes ? ' is-deficit' : ''
                  }`}
                  style={{ '--h': `${(entry.duration / maxScale) * 100}%` }}
                  title={`${formatDate(entry.date)} — ${formatDuration(entry.duration)}`}
                >
                  <i />
                </span>
              ))}
            </div>
            <div className="chart__labels" aria-hidden="true">
              {bars.map((entry, index) => (
                <span key={entry.id}>
                  {index % labelStep === 0 || index === bars.length - 1
                    ? formatDay(entry.date)
                    : ''}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="chart__empty">Поки немає даних для графіка.</p>
        )}
      </div>
    </section>
  );
}
