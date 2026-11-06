import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Skill,
  Session,
  StorageData,
  STORAGE_KEY,
  Category,
  CATEGORIES,
  CATEGORY_INFO,
  formatDateToLocalISO,
} from './constants';
import { Stats } from './components/Stats';
import { ActivityGrid } from './components/ActivityGrid';
import { SkillCard } from './components/SkillCard';
import { SessionForm } from './components/SessionForm';
import { NewSkillForm } from './components/NewSkillForm';
import { SparkContainer, Spark } from './components/SparkEffect';
import { sounds } from './utils/audio';

export default function App() {
  const [themeMode, setThemeMode] = useState<'system' | 'light' | 'dark'>('system');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => sounds.isEnabled());
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync theme
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const isDark =
        themeMode === 'dark' || (themeMode === 'system' && mediaQuery.matches);
      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };

    applyTheme();

    const listener = () => {
      if (themeMode === 'system') applyTheme();
    };

    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, [themeMode]);

  // Load state from localStorage with try/catch safety
  const [skills, setSkills] = useState<Skill[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: StorageData = JSON.parse(raw);
        if (Array.isArray(parsed.skills)) return parsed.skills;
      }
    } catch (err) {
      console.warn('SkillForge: localStorage load failed, using in-memory state.', err);
    }
    return [];
  });

  const [sessions, setSessions] = useState<Session[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: StorageData = JSON.parse(raw);
        if (Array.isArray(parsed.sessions)) return parsed.sessions;
      }
    } catch (err) {
      console.warn('SkillForge: localStorage load failed, using in-memory state.', err);
    }
    return [];
  });

  const [isAddingSkill, setIsAddingSkill] = useState(false);
  const [activeModalSkill, setActiveModalSkill] = useState<Skill | null>(null);

  // Persist to versioned key "skillforge:v1"
  useEffect(() => {
    try {
      const payload: StorageData = { skills, sessions };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      console.warn('SkillForge: localStorage save failed.', err);
    }
  }, [skills, sessions]);

  // Toast message timer
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    sounds.setEnabled(next);
    if (next) sounds.playTink();
  };

  // Spark burst helper
  const triggerSpark = (x: number, y: number, text?: string) => {
    const id = `spark_${Date.now()}_${Math.random()}`;
    setSparks((prev) => [...prev, { id, x, y, text }]);
  };

  const removeSpark = (id: string) => {
    setSparks((prev) => prev.filter((s) => s.id !== id));
  };

  // Skill Handlers
  const handleAddSkill = (name: string, goalHours: number, category: Category) => {
    const newSkill: Skill = {
      id: `skill_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name,
      goalHours,
      category,
      createdAt: Date.now(),
    };
    setSkills((prev) => [newSkill, ...prev]);
    setIsAddingSkill(false);
    sounds.playForgeStrike();
    setToastMessage(`Forged new skill "${name}"!`);
  };

  const handleDeleteSkill = (skillId: string) => {
    const skillToDelete = skills.find((s) => s.id === skillId);
    setSkills((prev) => prev.filter((s) => s.id !== skillId));
    setSessions((prev) => prev.filter((s) => s.skillId !== skillId));
    sounds.playTink();
    if (skillToDelete) {
      setToastMessage(`Deleted "${skillToDelete.name}".`);
    }
  };

  // Session Handlers
  const handleQuickLog = useCallback(
    (skillId: string, minutes: number, clickPos?: { x: number; y: number }) => {
      const today = formatDateToLocalISO(new Date());
      const newSession: Session = {
        id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        skillId,
        date: today,
        minutes,
      };

      setSessions((prev) => [newSession, ...prev]);
      sounds.playForgeStrike();

      if (clickPos) {
        triggerSpark(clickPos.x, clickPos.y, `+${minutes}m`);
      } else {
        triggerSpark(window.innerWidth / 2, window.innerHeight / 2, `+${minutes}m`);
      }

      const targetSkill = skills.find((s) => s.id === skillId);
      setToastMessage(`+${minutes}m logged for ${targetSkill ? targetSkill.name : 'skill'}! 🔥`);
    },
    [skills]
  );

  const handleDetailedLog = (
    skillId: string,
    minutes: number,
    date: string,
    note?: string
  ) => {
    const newSession: Session = {
      id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      skillId,
      date,
      minutes,
      note,
    };
    setSessions((prev) => [newSession, ...prev]);
    sounds.playForgeStrike();
    triggerSpark(window.innerWidth / 2, window.innerHeight * 0.4, `+${minutes}m`);
    const targetSkill = skills.find((s) => s.id === skillId);
    setToastMessage(`Session recorded for ${targetSkill ? targetSkill.name : 'skill'}! ⚡`);
  };

  const handleDeleteSession = (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    sounds.playTink();
    setToastMessage('Session removed.');
  };

  // Sample data loader
  const handleSeedSamples = () => {
    const today = new Date();
    const isoDaysAgo = (d: number) => {
      const target = new Date(today.getFullYear(), today.getMonth(), today.getDate() - d);
      return formatDateToLocalISO(target);
    };

    const sampleSkills: Skill[] = [
      {
        id: 'sample_blacksmithing',
        name: 'Hand Forging & Bladesmithing',
        goalHours: 100,
        category: 'Craft',
        createdAt: Date.now() - 30 * 86400000,
      },
      {
        id: 'sample_typescript',
        name: 'Systems Programming in Rust',
        goalHours: 60,
        category: 'Tech',
        createdAt: Date.now() - 20 * 86400000,
      },
      {
        id: 'sample_japanese',
        name: 'Conversational Japanese',
        goalHours: 80,
        category: 'Language',
        createdAt: Date.now() - 10 * 86400000,
      },
    ];

    const sampleSessions: Session[] = [
      { id: 's1', skillId: 'sample_blacksmithing', date: isoDaysAgo(0), minutes: 60, note: 'Bevel grinding & edge quenching' },
      { id: 's2', skillId: 'sample_blacksmithing', date: isoDaysAgo(1), minutes: 90, note: 'Hammered hot billet into drop point' },
      { id: 's3', skillId: 'sample_typescript', date: isoDaysAgo(1), minutes: 45, note: 'Lifetimes & borrow checker drills' },
      { id: 's4', skillId: 'sample_blacksmithing', date: isoDaysAgo(2), minutes: 120, note: 'Forge welding high carbon billet' },
      { id: 's5', skillId: 'sample_japanese', date: isoDaysAgo(3), minutes: 30, note: 'Kanji flashcards & shadow reading' },
      { id: 's6', skillId: 'sample_typescript', date: isoDaysAgo(4), minutes: 60, note: 'Async Tokio channels & actor pattern' },
      { id: 's7', skillId: 'sample_blacksmithing', date: isoDaysAgo(5), minutes: 75, note: 'Annealing and thermal cycling' },
      { id: 's8', skillId: 'sample_japanese', date: isoDaysAgo(6), minutes: 45, note: 'Audio podcast comprehension' },
      { id: 's9', skillId: 'sample_blacksmithing', date: isoDaysAgo(8), minutes: 60, note: 'Cross-peen hammer strike technique' },
      { id: 's10', skillId: 'sample_typescript', date: isoDaysAgo(10), minutes: 120, note: 'Built custom concurrent queue' },
      { id: 's11', skillId: 'sample_japanese', date: isoDaysAgo(12), minutes: 30, note: 'Grammar review & vocabulary' },
      { id: 's12', skillId: 'sample_blacksmithing', date: isoDaysAgo(15), minutes: 45, note: 'Charcoal furnace heat test' },
    ];

    setSkills(sampleSkills);
    setSessions(sampleSessions);
    sounds.playForgeStrike();
    setToastMessage('Loaded vibrant sample skills!');
  };

  // Filter skills based on category filter tabs
  const filteredSkills = useMemo(() => {
    if (selectedCategory === 'all') return skills;
    return skills.filter((s) => s.category === selectedCategory);
  }, [skills, selectedCategory]);

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#EEF2FF] via-[#FFF8F0] to-[#FDF2F8] text-[#151D28] dark:from-[#090D16] dark:via-[#120F1D] dark:to-[#0A1118] dark:text-[#E8EDF5] antialiased selection:bg-amber-500 selection:text-white px-3.5 py-6 sm:px-6 sm:py-10 transition-colors duration-300">
      {/* Colorful Ambient Decorative Orbs */}
      <div className="pointer-events-none fixed -top-24 -left-24 w-96 h-96 bg-amber-400/20 dark:bg-amber-500/15 rounded-full blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none fixed top-1/4 -right-24 w-96 h-96 bg-indigo-500/20 dark:bg-indigo-600/15 rounded-full blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none fixed -bottom-24 left-1/3 w-96 h-96 bg-rose-500/20 dark:bg-rose-500/15 rounded-full blur-3xl" aria-hidden="true" />

      {/* Spark Celebration Container */}
      <SparkContainer sparks={sparks} onRemove={removeSpark} />

      {/* Toast Alert */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white dark:from-white dark:via-amber-50 dark:to-white dark:text-slate-900 text-xs font-black px-4 py-2.5 rounded-2xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-150 border border-white/20 dark:border-slate-800"
        >
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container - max 720px single column centered on desktop */}
      <div className="max-w-[720px] mx-auto relative z-10">
        {/* App Header */}
        <header className="flex items-center justify-between gap-3 pb-4 border-b-2 border-indigo-100/90 dark:border-indigo-950/80">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 flex items-center justify-center text-xl shadow-md text-white select-none shrink-0 ring-2 ring-white/80 dark:ring-white/10"
              aria-hidden="true"
            >
              ⚒️
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight leading-none bg-gradient-to-r from-amber-600 via-rose-600 to-indigo-600 dark:from-amber-400 dark:via-rose-400 dark:to-cyan-400 bg-clip-text text-transparent">
                SkillForge
              </h1>
              <p className="text-[11px] font-black uppercase tracking-wider text-indigo-700/80 dark:text-indigo-300/80 mt-1">
                Personal Skill Growth Tracker
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Sound Toggle */}
            <button
              type="button"
              onClick={toggleSound}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/80 dark:bg-[#151C28] border-2 border-indigo-100 dark:border-indigo-900/50 text-slate-700 dark:text-slate-300 hover:border-amber-400 transition-all focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none shadow-xs"
              title={soundEnabled ? 'Sound effects on (click to mute)' : 'Sound effects muted (click to enable)'}
              aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            >
              <span className="text-base select-none">{soundEnabled ? '🔔' : '🔕'}</span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => {
                setThemeMode((curr) => {
                  if (curr === 'system') return 'dark';
                  if (curr === 'dark') return 'light';
                  return 'system';
                });
              }}
              className="min-h-[44px] px-3 py-1.5 text-xs font-black rounded-xl bg-white/80 dark:bg-[#151C28] border-2 border-indigo-100 dark:border-indigo-900/50 text-indigo-900 dark:text-indigo-300 hover:border-indigo-300 transition-all focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none shadow-xs"
              title={`Theme: ${themeMode} (click to toggle)`}
              aria-label={`Toggle theme: currently ${themeMode}`}
            >
              <span className="select-none">
                {themeMode === 'dark' ? '🌙 Dark' : themeMode === 'light' ? '☀️ Light' : '⚙️ Auto'}
              </span>
            </button>

            {!isAddingSkill && (
              <button
                type="button"
                onClick={() => setIsAddingSkill(true)}
                className="min-h-[44px] px-4 py-2 text-xs sm:text-sm font-black rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:to-pink-700 text-white shadow-md hover:shadow-lg transition-all active:scale-95 focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:outline-none flex items-center gap-1.5 shrink-0"
              >
                <span className="text-base leading-none font-bold">+</span>
                <span>New skill</span>
              </button>
            )}
          </div>
        </header>

        {/* 1. Summary stats with vibrant jewel cards */}
        <Stats sessions={sessions} />

        {/* 2. 12-week colorful activity grid */}
        <ActivityGrid sessions={sessions} />

        {/* 3. Inline New Skill Form */}
        {isAddingSkill && (
          <NewSkillForm
            onAdd={handleAddSkill}
            onCancel={() => setIsAddingSkill(false)}
          />
        )}

        {/* 4. Skills list header & Vibrant Category Filter Bar */}
        <main>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3.5">
            <div className="flex items-center gap-2">
              <h2 className="text-xs sm:text-sm font-black uppercase tracking-wider text-indigo-950 dark:text-indigo-200">
                Your Skills ({skills.length})
              </h2>
            </div>

            {skills.length > 0 && !isAddingSkill && (
              <button
                type="button"
                onClick={() => setIsAddingSkill(true)}
                className="min-h-[44px] text-xs font-black text-indigo-600 dark:text-amber-400 hover:underline px-2 flex items-center self-start sm:self-auto focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg focus-visible:outline-none"
              >
                + Add another skill
              </button>
            )}
          </div>

          {/* Colorful Category Filter Tabs */}
          {skills.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4 scrollbar-thin">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`min-h-[44px] px-4 py-1.5 text-xs font-black rounded-xl whitespace-nowrap transition-all shadow-xs ${
                  selectedCategory === 'all'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md scale-105'
                    : 'bg-white/80 dark:bg-[#141A24] text-slate-700 dark:text-slate-300 border-2 border-indigo-100 dark:border-indigo-900/40 hover:border-indigo-300'
                }`}
              >
                All Skills ({skills.length})
              </button>

              {CATEGORIES.map((cat) => {
                const count = skills.filter((s) => s.category === cat).length;
                if (count === 0) return null;
                const info = CATEGORY_INFO[cat];
                const isActive = selectedCategory === cat;
                return (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[44px] px-3.5 py-1.5 text-xs font-black rounded-xl whitespace-nowrap transition-all flex items-center gap-1.5 shadow-xs ${
                      isActive
                        ? `bg-gradient-to-r ${info.gradient} text-white shadow-md scale-105`
                        : 'bg-white/80 dark:bg-[#141A24] text-slate-700 dark:text-slate-300 border-2 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                    }`}
                  >
                    <span>{info.icon}</span>
                    <span>{cat}</span>
                    <span className="opacity-80 text-[10px]">({count})</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* 5. Empty State */}
          {skills.length === 0 ? (
            <section
              aria-label="No skills added"
              className="bg-gradient-to-br from-white/95 via-amber-50/30 to-purple-50/30 dark:from-[#131926] dark:via-[#181324] dark:to-[#111722] border-2 border-dashed border-indigo-300 dark:border-indigo-800 rounded-3xl p-8 sm:p-12 text-center shadow-lg"
            >
              <div className="text-5xl mb-4 select-none animate-bounce" aria-hidden="true">
                🔥
              </div>
              <h3 className="text-xl font-black bg-gradient-to-r from-amber-600 via-rose-600 to-indigo-600 dark:from-amber-400 dark:via-rose-400 dark:to-cyan-400 bg-clip-text text-transparent mb-2">
                The forge is cold
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto mb-6 font-medium leading-relaxed">
                Every mastery begins as raw ore. Commission your first discipline, set your target hours, and ignite your craft!
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddingSkill(true)}
                  className="w-full sm:w-auto min-h-[44px] px-7 py-3 font-black text-sm rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white shadow-lg hover:shadow-xl transition-all active:scale-95 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none"
                >
                  Forge your first skill ✨
                </button>
                <button
                  type="button"
                  onClick={handleSeedSamples}
                  className="w-full sm:w-auto min-h-[44px] px-5 py-3 font-bold text-xs sm:text-sm rounded-xl bg-white/90 dark:bg-[#1A2230] border-2 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:outline-none"
                >
                  Load sample crafts 🎨
                </button>
              </div>
            </section>
          ) : filteredSkills.length === 0 ? (
            <div className="bg-white/80 dark:bg-[#141A24] border-2 border-indigo-100 dark:border-indigo-900/40 rounded-2xl p-6 text-center text-xs font-bold text-slate-600 dark:text-slate-400">
              No skills found in category "{selectedCategory}".
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className="block mx-auto mt-2 text-indigo-600 dark:text-cyan-400 font-black underline"
              >
                View all skills
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSkills.map((skill) => (
                <SkillCard
                  key={skill.id}
                  skill={skill}
                  sessions={sessions}
                  onQuickLog={handleQuickLog}
                  onOpenLogModal={(sk) => setActiveModalSkill(sk)}
                  onDeleteSession={handleDeleteSession}
                  onDeleteSkill={handleDeleteSkill}
                />
              ))}
            </div>
          )}
        </main>

        {/* Modal: Detailed Log with Note */}
        {activeModalSkill && (
          <SessionForm
            skillId={activeModalSkill.id}
            skillName={activeModalSkill.name}
            onSave={handleDetailedLog}
            onClose={() => setActiveModalSkill(null)}
          />
        )}

        {/* Footer */}
        <footer className="mt-12 text-center text-xs text-slate-500 dark:text-slate-500 border-t-2 border-indigo-100/80 dark:border-indigo-950/80 pt-6">
          <p className="font-black text-indigo-900 dark:text-indigo-300">
            SkillForge · Deliberate Practice Mastery
          </p>
          <p className="text-[11px] mt-1 text-slate-500 dark:text-slate-500 font-semibold">
            Persisted locally in browser · Audio chimes & colorful sparks enabled
          </p>
        </footer>
      </div>
    </div>
  );
}
