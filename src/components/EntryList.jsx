import {
  crossesMidnight,
  formatDate,
  formatDay,
  formatDuration,
  formatWeekday,
  QUALITY_LABELS,
} from '../utils/sleep';

const DOTS = [1, 2, 3, 4, 5];

function EntryItem({ entry, goalMinutes, onDelete }) {
  const deficit = goalMinutes - entry.duration;
  const isDeficit = deficit > 0;

  return (
    <li className="entry">
      <span className="entry__tile">
        <strong>{formatDay(entry.date)}</strong>
        <span>{formatWeekday(entry.date)}</span>
      </span>

      <span className="entry__body">
        <span className="entry__time">
          {entry.bedTime} <i aria-hidden="true">→</i> {entry.wakeTime}
          {crossesMidnight(entry.bedTime, entry.wakeTime) && (
            <em title="Пробудження наступного дня">+1</em>
          )}
        </span>
        <span
          className="entry__dots"
          role="img"
          aria-label={`Якість сну: ${entry.quality} з 5 — ${QUALITY_LABELS[entry.quality]}`}
        >
          {DOTS.map((dot) => (
            <i key={dot} className={dot <= entry.quality ? 'is-on' : ''} />
          ))}
        </span>
        {entry.note && <span className="entry__note">{entry.note}</span>}
      </span>

      <span className={`entry__duration${isDeficit ? ' is-deficit' : ''}`}>
        <strong>{formatDuration(entry.duration)}</strong>
        {isDeficit && <small>−{formatDuration(deficit)}</small>}
      </span>

      <button
        type="button"
        className="entry__delete"
        onClick={() => onDelete(entry.id)}
        aria-label={`Видалити запис за ${formatDate(entry.date)}`}
        title="Видалити запис"
      >
        ×
      </button>
    </li>
  );
}

export default function EntryList({ entries, goalMinutes, onDelete }) {
  if (entries.length === 0) {
    return (
      <div className="empty">
        <span className="empty__moon" aria-hidden="true" />
        <p className="empty__title">Тут поки тихо</p>
        <p className="empty__text">
          Натисни на коло на головному екрані або додай ніч кнопкою «Вручну».
        </p>
      </div>
    );
  }

  return (
    <ul className="entry-list">
      {entries.map((entry) => (
        <EntryItem
          key={entry.id}
          entry={entry}
          goalMinutes={goalMinutes}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
