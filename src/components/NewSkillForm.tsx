import React, { useState, useRef, useEffect } from 'react';
import { CATEGORIES, Category, CATEGORY_INFO } from '../constants';

interface NewSkillFormProps {
  onAdd: (name: string, goalHours: number, category: Category) => void;
  onCancel: () => void;
}

export const NewSkillForm: React.FC<NewSkillFormProps> = ({ onAdd, onCancel }) => {
  const [name, setName] = useState('');
  const [goalHours, setGoalHours] = useState<number>(100);
  const [category, setCategory] = useState<Category>('Craft');
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Skill name is required.');
      return;
    }
    if (cleanName.length > 40) {
      setError('Skill name must be 40 characters or fewer.');
      return;
    }
    if (isNaN(goalHours) || goalHours < 1) {
      setError('Goal must be at least 1 hour.');
      return;
    }

    onAdd(cleanName, goalHours, category);
  };

  const currentTheme = CATEGORY_INFO[category] || CATEGORY_INFO.Craft;

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/95 dark:bg-[#121824] border-2 border-indigo-200 dark:border-indigo-800/60 rounded-2xl p-4 sm:p-6 shadow-xl mb-6 transition-all relative overflow-hidden"
      aria-label="Forge a new skill form"
    >
      {/* Top accent gradient stripe */}
      <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${currentTheme.gradient}`} />

      {/* Header */}
      <div className="flex items-center justify-between mb-4 border-b border-slate-200 dark:border-slate-800 pb-3 mt-1">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl select-none" aria-hidden="true">⚒️</span>
          <div>
            <h3 className="font-black text-base sm:text-lg bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-400 dark:via-purple-300 dark:to-pink-300 bg-clip-text text-transparent">
              Forge a New Skill
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Commission a new craft discipline for deliberate practice
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
          aria-label="Cancel"
        >
          ✕
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/60 border-2 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs rounded-xl font-bold"
        >
          {error}
        </div>
      )}

      <div className="space-y-4">
        {/* Name input */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label htmlFor="new-skill-name" className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Skill Name
            </label>
            <span className="text-[11px] tabular-nums text-indigo-600 dark:text-indigo-400 font-bold">
              {name.length}/40
            </span>
          </div>
          <input
            id="new-skill-name"
            ref={inputRef}
            type="text"
            maxLength={40}
            required
            placeholder="e.g. Japanese Kanji, Rust Systems, Classical Piano, Muay Thai..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0D121B] border-2 border-slate-200 dark:border-slate-700 text-[#151D28] dark:text-[#E8EDF5] placeholder:text-slate-400 dark:placeholder:text-slate-600 focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/25 focus-visible:outline-none text-sm font-bold"
          />
        </div>

        {/* Goal in Hours with quick presets */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label htmlFor="new-skill-goal" className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Goal Target (Hours)
            </label>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
              100h standard milestone
            </span>
          </div>
          <div className="flex items-center gap-2 mb-2">
            {[25, 50, 100, 200].map((h) => (
              <button
                type="button"
                key={h}
                onClick={() => setGoalHours(h)}
                className={`min-h-[44px] px-3.5 py-1 text-xs font-black rounded-xl border-2 transition-all ${
                  goalHours === h
                    ? 'border-indigo-500 bg-indigo-500 text-white shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D121B] text-slate-700 dark:text-slate-300 hover:border-indigo-300'
                }`}
              >
                {h}h
              </button>
            ))}
          </div>
          <input
            id="new-skill-goal"
            type="number"
            min="1"
            value={goalHours}
            onChange={(e) => setGoalHours(parseInt(e.target.value, 10) || 1)}
            required
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0D121B] border-2 border-slate-200 dark:border-slate-700 text-[#151D28] dark:text-[#E8EDF5] focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/25 focus-visible:outline-none text-sm font-black tabular-nums"
          />
        </div>

        {/* Category selector */}
        <div>
          <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            Category
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {CATEGORIES.map((cat) => {
              const info = CATEGORY_INFO[cat];
              const isSelected = category === cat;
              return (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`min-h-[48px] p-2 flex flex-col items-center justify-center rounded-xl border-2 text-xs font-black transition-all ${
                    isSelected
                      ? `border-transparent bg-gradient-to-r ${info.gradient} text-white shadow-md scale-105`
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D121B] text-slate-600 dark:text-slate-400 hover:border-slate-400'
                  }`}
                >
                  <span className="text-lg mb-0.5" aria-hidden="true">{info.icon}</span>
                  <span className="truncate">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 text-sm font-bold rounded-xl border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none"
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`min-h-[44px] px-6 py-2 text-sm font-black rounded-xl bg-gradient-to-r ${currentTheme.gradient} text-white transition-all shadow-md hover:opacity-95 active:scale-95 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none`}
          >
            Light the Forge 🔥
          </button>
        </div>
      </div>
    </form>
  );
};
