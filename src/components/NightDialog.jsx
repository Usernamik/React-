import { useEffect, useRef, useState } from 'react';
import {
  crossesMidnight,
  formatDuration,
  getSleepDuration,
  QUALITY_LABELS,
  todayISO,
} from '../utils/sleep';

const QUALITY_VALUES = [1, 2, 3, 4, 5];

export default function NightDialog({ initial, existingDates, onSave, onClose }) {
  const dialogRef = useRef(null);
  const [date, setDate] = useState(initial.date);
  const [bedTime, setBedTime] = useState(initial.bedTime);
  const [wakeTime, setWakeTime] = useState(initial.wakeTime);
  const [quality, setQuality] = useState(4);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const duration =
    bedTime && wakeTime && bedTime !== wakeTime ? getSleepDuration(bedTime, wakeTime) : 0;

  function handleSubmit(event) {
    event.preventDefault();

    if (!date) {
      setError('Вкажіть дату ночі.');
      return;
    }
    if (!bedTime || !wakeTime) {
      setError('Вкажіть час засинання та пробудження.');
      return;
    }
    if (bedTime === wakeTime) {
      setError('Час засинання і пробудження не можуть збігатися.');
      return;
    }
    if (existingDates.has(date)) {
      setError('Запис на цю дату вже є. Обери іншу дату або видали старий.');
      return;
    }

    onSave({ date, bedTime, wakeTime, quality, note: note.trim() });
  }

  function handleBackdropClick(event) {
    if (event.target === dialogRef.current) onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className="sheet"
      onClick={handleBackdropClick}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      aria-labelledby="night-dialog-title"
    >
      <form className="sheet__inner" onSubmit={handleSubmit} noValidate>
        <div className="sheet__head">
          <div>
            <h2 className="sheet__title" id="night-dialog-title">
              Записати ніч
            </h2>
            <p className="sheet__sub">Перевір час і додай кілька деталей.</p>
          </div>
          <button
            type="button"
            className="sheet__close"
            onClick={onClose}
            aria-label="Закрити"
          >
            ×
          </button>
        </div>

        <div className="night-form">
          <label className="field">
            <span className="field__label">Дата ночі</span>
            <input
              type="date"
              value={date}
              max={todayISO()}
              onChange={(event) => setDate(event.target.value)}
            />
          </label>

          <div className="night-form__row">
            <label className="field">
              <span className="field__label">Засинання</span>
              <input
                type="time"
                value={bedTime}
                onChange={(event) => setBedTime(event.target.value)}
              />
            </label>

            <label className="field">
              <span className="field__label">Пробудження</span>
              <input
                type="time"
                value={wakeTime}
                onChange={(event) => setWakeTime(event.target.value)}
              />
            </label>
          </div>

          <p className="night-duration">
            <span>Тривалість</span>
            <strong>{duration > 0 ? formatDuration(duration) : '—'}</strong>
            {duration > 0 && crossesMidnight(bedTime, wakeTime) && <em>через північ</em>}
          </p>

          <div className="field">
            <span className="field__label">Якість сну</span>
            <div className="quality" role="group" aria-label="Якість сну">
              {QUALITY_VALUES.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={value === quality ? 'is-active' : ''}
                  aria-pressed={value === quality}
                  onClick={() => setQuality(value)}
                >
                  {value}
                </button>
              ))}
              <span>{QUALITY_LABELS[quality]}</span>
            </div>
          </div>

          <label className="field">
            <span className="field__label">Нотатка</span>
            <textarea
              rows={2}
              maxLength={200}
              placeholder="Пробудження, сни, кава на ніч…"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button className="btn btn--accent btn--wide" type="submit">
          Зберегти ніч
        </button>
      </form>
    </dialog>
  );
}
