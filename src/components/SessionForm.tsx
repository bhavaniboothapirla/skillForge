import React, { useState, useEffect, useRef } from 'react';
import { formatDateToLocalISO } from '../constants';

interface SessionFormProps {
  skillId: string;
  skillName: string;
  onSave: (skillId: string, minutes: number, date: string, note?: string) => void;
  onClose: () => void;
}

export const SessionForm: React.FC<SessionFormProps> = ({
  skillId,
  skillName,
  onSave,
  onClose,
}) => {
  const todayStr = formatDateToLocalISO(new Date());
  const [minutes, setMinutes] = useState<number>(30);
  const [date, setDate] = useState<string>(todayStr);
  const [note, setNote] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isNaN(minutes) || minutes < 1 || minutes > 1440) {
      setError('Duration must be between 1 and 1440 minutes (24 hours).');
      return;
    }
    if (!date || date > todayStr) {
      setError('Session date cannot be in the future.');
      return;
    }
    if (note.length > 120) {
      setError('Note must be 120 characters or fewer.');
      return;
    }

    onSave(skillId, minutes, date, note.trim() || undefined);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        className="bg-white/95 dark:bg-[#121824] border-2 border-indigo-200 dark:border-indigo-800/60 w-full max-w-md rounded-2xl p-5 sm:p-6 shadow-2xl text-[#151D28] dark:text-[#E8EDF5] relative overflow-hidden"
      >
        {/* Top vibrant rainbow gradient line */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-600" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-4 mt-1">
          <h3 id="session-form-title" className="font-black text-lg tracking-tight">
            Log session for <span className="bg-gradient-to-r from-amber-600 to-rose-600 dark:from-amber-400 dark:to-rose-400 bg-clip-text text-transparent">"{skillName}"</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
            aria-label="Close dialog"
          >
            <span className="text-xl leading-none">✕</span>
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

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Duration in minutes */}
          <div>
            <label htmlFor="duration-input" className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Duration (minutes, 1–1440)
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {[15, 30, 45, 60, 90, 120].map((preset) => (
                <button
                  type="button"
                  key={preset}
                  onClick={() => setMinutes(preset)}
                  className={`min-h-[44px] px-3 py-1.5 text-xs font-black rounded-xl border-2 transition-all ${
                    minutes === preset
                      ? 'border-transparent bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D121B] text-slate-700 dark:text-slate-300 hover:border-amber-300'
                  }`}
                >
                  {preset}m
                </button>
              ))}
            </div>
            <input
              id="duration-input"
              ref={inputRef}
              type="number"
              min="1"
              max="1440"
              value={minutes}
              onChange={(e) => setMinutes(parseInt(e.target.value, 10) || 0)}
              required
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0D121B] border-2 border-slate-200 dark:border-slate-700 text-[#151D28] dark:text-[#E8EDF5] focus-visible:border-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500/25 focus-visible:outline-none font-black text-sm tabular-nums"
            />
          </div>

          {/* Date */}
          <div>
            <label htmlFor="date-input" className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Date (today or earlier)
            </label>
            <input
              id="date-input"
              type="date"
              max={todayStr}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0D121B] border-2 border-slate-200 dark:border-slate-700 text-[#151D28] dark:text-[#E8EDF5] focus-visible:border-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500/25 focus-visible:outline-none font-bold text-sm"
            />
          </div>

          {/* Optional Note */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="note-input" className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Session Note (optional)
              </label>
              <span className="text-[11px] tabular-nums text-slate-400 font-bold">
                {note.length}/120
              </span>
            </div>
            <input
              id="note-input"
              type="text"
              maxLength={120}
              placeholder="e.g. Mastered the first movement or solved recursion bug"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0D121B] border-2 border-slate-200 dark:border-slate-700 text-[#151D28] dark:text-[#E8EDF5] placeholder:text-slate-400 dark:placeholder:text-slate-600 focus-visible:border-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500/25 focus-visible:outline-none text-sm font-medium"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 text-sm font-bold rounded-xl border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 py-2 text-sm font-black rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white transition-all shadow-md hover:opacity-95 active:scale-95 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none"
            >
              Record Session ⚡
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
