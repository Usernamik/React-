import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import BookDetailScreen from './components/BookDetailScreen';
import BooksScreen from './components/BooksScreen';
import HistoryScreen from './components/HistoryScreen';
import HomeScreen from './components/HomeScreen';
import NightDialog from './components/NightDialog';
import NotFoundScreen from './components/NotFoundScreen';
import StatsScreen from './components/StatsScreen';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  daysAgoISO,
  formatDuration,
  formatTodayLong,
  getSleepDuration,
  nowTime,
  timeHoursAgo,
  todayISO,
} from './utils/sleep';

const DEFAULT_GOAL_HOURS = '8';
const GOAL_MIN = 4;
const GOAL_MAX = 12;

const TABS = [
  { to: '/', label: 'Сьогодні', end: true },
  { to: '/history', label: 'Історія' },
  { to: '/stats', label: 'Статистика' },
  { to: '/books', label: 'Бібліотека' },
];

const TAB_ICONS = {
  '/': (
    <path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
  ),
  '/history': <path d="M4 6h16M4 12h16M4 18h10" />,
  '/stats': <path d="M5 19V9m7 10V5m7 14v-6" />,
  '/books': (
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v18H6.5A2.5 2.5 0 0 1 4 18.5zM4 18.5A2.5 2.5 0 0 1 6.5 16H19" />
  ),
};

/** Дата ночі для події, яка відбувається зараз. */
function nightDateNow() {
  return new Date().getHours() < 12 ? daysAgoISO(1) : todayISO();
}

export default function App() {
  const navigate = useNavigate();
  const [entries, setEntries] = useLocalStorage('sleep-tracker:entries', []);
  const [goalHours, setGoalHours] = useLocalStorage(
    'sleep-tracker:goal',
    DEFAULT_GOAL_HOURS
  );
  const [session, setSession] = useLocalStorage('sleep-tracker:sleeping', null);
  const [dialog, setDialog] = useState(null);
  const [toast, setToast] = useState('');

  const goalMinutes = Math.round((Number(goalHours) || Number(DEFAULT_GOAL_HOURS)) * 60);

  const entriesWithDuration = useMemo(
    () =>
      entries
        .map((entry) => ({
          ...entry,
          duration: getSleepDuration(entry.bedTime, entry.wakeTime),
        }))
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    [entries]
  );

  const existingDates = useMemo(
    () => new Set(entries.map((entry) => entry.date)),
    [entries]
  );

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function handleStartSleep() {
    const bedTime = nowTime();
    setSession({
      bedTime,
      nightDate: nightDateNow(),
      startedAt: new Date().toISOString(),
    });
    setToast(`Сон почався о ${bedTime}`);
  }

  function handleCancelSleep() {
    setSession(null);
    setToast('Позначку скасовано');
  }

  function handleWake() {
    setDialog({
      date: session ? session.nightDate : nightDateNow(),
      bedTime: session ? session.bedTime : timeHoursAgo(8),
      wakeTime: nowTime(),
      fromSession: Boolean(session),
    });
  }

  function handleManualAdd(defaultDate) {
    setDialog({
      date: defaultDate || todayISO(),
      bedTime: '23:00',
      wakeTime: '07:00',
      fromSession: false,
    });
  }

  function handleSave(draft) {
    setEntries((current) => [
      ...current,
      {
        ...draft,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
      },
    ]);
    if (dialog?.fromSession) setSession(null);
    setDialog(null);
    setToast(
      `Ніч збережена · ${formatDuration(getSleepDuration(draft.bedTime, draft.wakeTime))}`
    );
  }

  function handleDelete(id) {
    setEntries((current) => current.filter((entry) => entry.id !== id));
    setToast('Запис видалено');
  }

  function handleGoalBlur() {
    const value = Number(goalHours);
    const safe =
      Number.isFinite(value) && value > 0
        ? Math.min(GOAL_MAX, Math.max(GOAL_MIN, value))
        : Number(DEFAULT_GOAL_HOURS);
    setGoalHours(String(safe));
  }

  return (
    <div className="app">
      <span className="sky" aria-hidden="true" />

      <header className="topbar">
        <Link className="brand" to="/" aria-label="На головний екран">
          <span className="brand__star" aria-hidden="true" />
          сон
        </Link>
        <span className="topbar__date">{formatTodayLong()}</span>
      </header>

      <main className="main">
        <Routes>
          <Route
            path="/"
            element={
              <HomeScreen
                key={session?.startedAt || 'idle'}
                session={session}
                entries={entriesWithDuration}
                goalMinutes={goalMinutes}
                onStartSleep={handleStartSleep}
                onCancelSleep={handleCancelSleep}
                onWake={handleWake}
                onOpenHistory={() => navigate('/history')}
              />
            }
          />
          <Route
            path="/history"
            element={
              <HistoryScreen
                entries={entriesWithDuration}
                goalMinutes={goalMinutes}
                onDelete={handleDelete}
                onAddManual={handleManualAdd}
              />
            }
          />
          <Route
            path="/stats"
            element={
              <StatsScreen
                entries={entriesWithDuration}
                goalMinutes={goalMinutes}
                goalHours={goalHours}
                onGoalChange={setGoalHours}
                onGoalBlur={handleGoalBlur}
              />
            }
          />
          <Route path="/books" element={<BooksScreen />} />
          <Route path="/books/:id" element={<BookDetailScreen />} />
          <Route path="*" element={<NotFoundScreen />} />
        </Routes>
      </main>

      <nav className="dock" aria-label="Розділи застосунку">
        {TABS.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className="dock__btn">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {TAB_ICONS[item.to]}
            </svg>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {dialog && (
        <NightDialog
          initial={dialog}
          existingDates={existingDates}
          onSave={handleSave}
          onClose={() => setDialog(null)}
        />
      )}

      <p className="toast" role="status" aria-live="polite">
        {toast}
      </p>
    </div>
  );
}
