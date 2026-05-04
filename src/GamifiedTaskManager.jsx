import { useState, useRef } from 'react';

const XP = { easy: 20, medium: 50, hard: 100 };
const LEVELS = [
  { min: 0,    name: 'Apprentice', next: 'Scholar',  emoji: '🌱' },
  { min: 100,  name: 'Scholar',    next: 'Warrior',  emoji: '📚' },
  { min: 300,  name: 'Warrior',    next: 'Champion', emoji: '⚔️' },
  { min: 600,  name: 'Champion',   next: 'Legend',   emoji: '🛡️' },
  { min: 1000, name: 'Legend',     next: 'MAX',      emoji: '👑' },
];
const BADGES = [
  { id: 'first',   label: '🥇 First Quest',  desc: 'Complete 1 task',       check: s => s.done >= 1 },
  { id: 'five',    label: '🔥 On Fire',       desc: 'Complete 5 tasks',      check: s => s.done >= 5 },
  { id: 'ten',     label: '💎 Gem Collector', desc: 'Complete 10 tasks',     check: s => s.done >= 10 },
  { id: 'hard',    label: '🦾 Hard Mode',     desc: 'Complete a hard quest', check: s => s.hardDone >= 1 },
  { id: 'xp500',   label: '⚡ 500 XP Club',   desc: 'Earn 500 XP',           check: s => s.xp >= 500 },
  { id: 'streak3', label: '🎯 3-Day Streak',  desc: '3+ day streak',         check: s => s.streak >= 3 },
];
const DEFAULT_TASKS = [
  { id: 1, name: 'Complete React project setup', diff: 'medium', cat: 'Study',    done: false },
  { id: 2, name: 'Read 20 pages of a book',      diff: 'easy',   cat: 'Personal', done: false },
  { id: 3, name: 'Build Redux integration',       diff: 'hard',   cat: 'Study',    done: false },
];
const XP_STYLES = {
  easy:   'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  medium: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  hard:   'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

function getLevel(xp) {
  return LEVELS.reduce((lv, l) => (xp >= l.min ? l : lv), LEVELS[0]);
}
function getStats(tasks, streak) {
  const done = tasks.filter(t => t.done);
  return { xp: done.reduce((a, t) => a + XP[t.diff], 0), done: done.length, hardDone: done.filter(t => t.diff === 'hard').length, streak };
}

export default function GamifiedTaskManager({ dark, onToggleDark }) {
  const [tasks, setTasks] = useState(() => {
    const saved = JSON.parse(localStorage.getItem('gqm_tasks') || 'null');
    return saved?.length ? saved : DEFAULT_TASKS;
  });
  const [streak, setStreak] = useState(() => parseInt(localStorage.getItem('gqm_streak') || '0'));
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [input, setInput] = useState('');
  const [diff, setDiff] = useState('medium');
  const [cat, setCat] = useState('Study');
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);

  function save(nextTasks, nextStreak) {
    localStorage.setItem('gqm_tasks', JSON.stringify(nextTasks));
    localStorage.setItem('gqm_streak', nextStreak);
  }
  function showToast(msg) {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2200);
  }
  function addTask() {
    const name = input.trim();
    if (!name) return;
    const next = [{ id: Date.now(), name, diff, cat, done: false }, ...tasks];
    setTasks(next); save(next, streak); setInput('');
  }
  function toggleTask(id) {
    let nextStreak = streak;
    const next = tasks.map(t => {
      if (t.id !== id) return t;
      if (!t.done) { nextStreak = streak + 1; showToast(`+${XP[t.diff]} XP earned! Quest complete! 🎉`); }
      return { ...t, done: !t.done };
    });
    setTasks(next); setStreak(nextStreak); save(next, nextStreak);
  }
  function deleteTask(id) {
    const next = tasks.filter(t => t.id !== id);
    setTasks(next); save(next, streak);
  }

  const stats = getStats(tasks, streak);
  const lv = getLevel(stats.xp);
  const lvIdx = LEVELS.indexOf(lv);
  const isMax = lvIdx === LEVELS.length - 1;
  const capXp = isMax ? stats.xp : LEVELS[lvIdx + 1].min;
  const pct = isMax ? 100 : Math.min(100, Math.round((stats.xp - lv.min) / (capXp - lv.min) * 100));

  const visible = tasks.filter(t => {
    if (search && !t.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'active') return !t.done;
    if (filter === 'done') return t.done;
    if (['easy', 'medium', 'hard'].includes(filter)) return t.diff === filter;
    return true;
  });

  const input_cls = 'border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8 px-4 transition-colors">
      <div className="max-w-2xl mx-auto flex flex-col gap-5">

        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <div className="text-xl font-semibold text-gray-900 dark:text-gray-100">Level {lvIdx + 1} — {lv.name}</div>
            <div className="text-xs text-gray-400 mt-0.5">
              {isMax ? 'Max level reached!' : `${capXp - stats.xp} XP to ${lv.next}`}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-4xl">{lv.emoji}</span>
            <button onClick={onToggleDark}
              className="w-9 h-9 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-base transition-colors"
              title="Toggle dark mode">
              {dark ? '☀️' : '🌙'}
            </button>
          </div>
        </div>

        {/* XP Bar */}
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="flex justify-between text-xs text-gray-400 mb-2">
            <span>{stats.xp} / {capXp} XP</span>
            <span>{pct}%</span>
          </div>
          <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* HUD */}
        <div className="grid grid-cols-4 gap-3">
          {[['Total XP', stats.xp], ['Completed', stats.done], ['Active', tasks.filter(t => !t.done).length], ['Streak', streak]].map(([label, val]) => (
            <div key={label} className="bg-white dark:bg-gray-900 rounded-xl p-3 shadow-sm border border-gray-100 dark:border-gray-800 text-center">
              <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">{label}</div>
              <div className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{val}</div>
            </div>
          ))}
        </div>

        {/* Badges */}
        <div>
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Badges</div>
          <div className="flex flex-wrap gap-2">
            {BADGES.map(b => (
              <span key={b.id} title={b.desc}
                className={`text-xs px-3 py-1 rounded-full border ${b.check(stats) ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800' : 'bg-white dark:bg-gray-900 text-gray-400 border-gray-200 dark:border-gray-700'}`}>
                {b.label}
              </span>
            ))}
          </div>
        </div>

        {/* Add quest */}
        <div>
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Add Quest</div>
          <div className="flex gap-2 flex-wrap">
            <input className={`flex-1 min-w-36 ${input_cls}`}
              value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTask()} placeholder="Enter your quest…" />
            <select className={input_cls} value={diff} onChange={e => setDiff(e.target.value)}>
              <option value="easy">Easy +20</option>
              <option value="medium">Medium +50</option>
              <option value="hard">Hard +100</option>
            </select>
            <select className={input_cls} value={cat} onChange={e => setCat(e.target.value)}>
              {['Study', 'Health', 'Work', 'Personal'].map(c => <option key={c}>{c}</option>)}
            </select>
            <button className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors" onClick={addTask}>+ Add</button>
          </div>
        </div>

        {/* Quest list */}
        <div>
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Quests</div>
          <div className="flex gap-2 flex-wrap items-center mb-3">
            <input className={`flex-1 min-w-32 ${input_cls}`} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search quests…" />
            <div className="flex gap-1.5 flex-wrap">
              {['all', 'active', 'done', 'easy', 'medium', 'hard'].map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${filter === f ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800' : 'bg-white dark:bg-gray-900 text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {visible.map(t => (
              <div key={t.id} className={`bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl px-4 py-3 flex items-center gap-3 shadow-sm transition-opacity ${t.done ? 'opacity-50' : ''}`}>
                <button onClick={() => toggleTask(t.id)}
                  className={`w-5 h-5 rounded-full border flex-shrink-0 flex items-center justify-center text-xs transition-colors ${t.done ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'}`}>
                  {t.done ? '✓' : ''}
                </button>
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-medium truncate ${t.done ? 'line-through text-gray-400' : 'text-gray-900 dark:text-gray-100'}`}>{t.name}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{t.cat} · {t.diff.charAt(0).toUpperCase() + t.diff.slice(1)}</div>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${XP_STYLES[t.diff]}`}>+{XP[t.diff]} XP</span>
                <button onClick={() => deleteTask(t.id)} className="text-gray-300 dark:text-gray-600 hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 text-sm px-2 py-1 rounded-md transition-colors">✕</button>
              </div>
            ))}
          </div>
          {!visible.length && (
            <div className="text-center text-gray-400 text-sm py-10 border border-dashed border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900">
              No quests found. Add one above!
            </div>
          )}
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 dark:bg-gray-100 text-indigo-200 dark:text-indigo-800 text-sm px-5 py-2.5 rounded-full shadow-lg whitespace-nowrap z-50">
          {toast}
        </div>
      )}
    </div>
  );
}
