import { useEffect, useState } from 'react';
import {
  formatDay,
  formatDuration,
  formatMonth,
  formatWeekday,
  QUALITY_LABELS,
} from '../utils/sleep';

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M17.6 14.9A7.5 7.5 0 0 1 9.1 4.4a8 8 0 1 0 8.5 10.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" fill="currentColor" />
      <path
        d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 5) return 'Доброї ночі';
  if (hour < 12) return 'Доброго ранку';
  if (hour < 18) return 'Доброго дня';
  return 'Доброго вечора';
}

export default function HomeScreen({
  session,
  entries,
  goalMinutes,
  onStartSleep,
  onCancelSleep,
  onWake,
  onOpenHistory,
}) {
  const [choosing, setChoosing] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!session) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, [session]);

  const startedAt = session?.startedAt ? new Date(session.startedAt).getTime() : NaN;
  const elapsed = Number.isFinite(startedAt)
    ? Math.max(0, Math.round((now - startedAt) / 60000))
    : 0;

  const title = choosing ? 'Що зараз?' : session ? 'Солодких снів' : greeting();
  const lede = choosing
    ? 'Обери, що сталося просто зараз.'
    : session
      ? 'Коли прокинетесь, натисни на коло — час і тривалість порахуються самі.'
      : 'Один дотик — і ніч записана. Натисни на коло, коли йдеш спати або прокидаєшся.';

  const latest = entries[0];

  return (
    <section className="home">
      <p className="eyebrow">{session ? 'сон іде' : 'щоденник сну'}</p>
      <h1 className="home__title">{title}</h1>
      <p className="home__lede">{lede}</p>

      <div className="orb-wrap">
        {choosing ? (
          <div className="orb orb--waiting" aria-hidden="true">
            <span className="orb__glyph">
              <MoonIcon />
            </span>
            <span className="orb__label">Обери дію</span>
            <span className="orb__hint">внизу</span>
          </div>
        ) : session ? (
          <button
            type="button"
            className="orb orb--sleeping"
            onClick={onWake}
            aria-label="Прокинувся — записати ніч"
          >
            <span className="orb__glyph">
              <SunIcon />
            </span>
            <span className="orb__label">Прокинувся</span>
            <span className="orb__hint">
              {elapsed < 1 ? 'тільки заснув' : `спиш ${formatDuration(elapsed)}`} · з{' '}
              {session.bedTime}
            </span>
          </button>
        ) : (
          <button
            type="button"
            className="orb"
            onClick={() => setChoosing(true)}
            aria-label="Натиснути, щоб обрати: лягаю спати чи прокинувся"
          >
            <span className="orb__glyph">
              <MoonIcon />
            </span>
            <span className="orb__label">Натисни</span>
            <span className="orb__hint">лягти спати або прокинутись</span>
          </button>
        )}

        {session && (
          <button type="button" className="link-btn" onClick={onCancelSleep}>
            Скасувати цю ніч
          </button>
        )}

        {choosing && (
          <div className="choices">
            <button
              type="button"
              className="choice choice--sleep"
              onClick={() => {
                setChoosing(false);
                onStartSleep();
              }}
            >
              <span className="choice__icon">
                <MoonIcon />
              </span>
              <span>
                <strong>Лягаю спати</strong>
                <em>запишемо час засинання</em>
              </span>
            </button>

            <button
              type="button"
              className="choice choice--wake"
              onClick={() => {
                setChoosing(false);
                onWake();
              }}
            >
              <span className="choice__icon">
                <SunIcon />
              </span>
              <span>
                <strong>Прокинувся</strong>
                <em>додамо ніч у щоденник</em>
              </span>
            </button>

            <button
              type="button"
              className="link-btn choices__back"
              onClick={() => setChoosing(false)}
            >
              Назад
            </button>
          </div>
        )}
      </div>

      {latest ? (
        <button type="button" className="last" onClick={onOpenHistory}>
          <span className="last__tile">
            <strong>{formatDay(latest.date)}</strong>
            <span>{formatMonth(latest.date)}</span>
          </span>
          <span className="last__body">
            <span className="last__label">
              Остання ніч · {formatWeekday(latest.date)}
            </span>
            <strong className="last__value">{formatDuration(latest.duration)}</strong>
            <span className="last__meta">
              Якість {latest.quality}/5 · {QUALITY_LABELS[latest.quality]}
              {latest.duration < goalMinutes
                ? ` · −${formatDuration(goalMinutes - latest.duration)}`
                : ' · у нормі'}
            </span>
          </span>
          <span className="last__arrow" aria-hidden="true">
            →
          </span>
        </button>
      ) : (
        <p className="home__empty">Тут з’явиться перша ніч — щойно запишеш її.</p>
      )}
    </section>
  );
}
