import React, { useState } from 'react';
import { Skill, Session, getStage, formatReadableDate, CATEGORY_INFO } from '../constants';

interface SkillCardProps {
  skill: Skill;
  sessions: Session[];
  onQuickLog: (skillId: string, minutes: number, clickPos?: { x: number; y: number }) => void;
  onOpenLogModal: (skill: Skill) => void;
  onDeleteSession: (sessionId: string) => void;
  onDeleteSkill: (skillId: string) => void;
}

export const SkillCard: React.FC<SkillCardProps> = ({
  skill,
  sessions,
  onQuickLog,
  onOpenLogModal,
  onDeleteSession,
  onDeleteSkill,
}) => {
  const [showHistory, setShowHistory] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Compute skill-specific stats
  const skillSessions = sessions.filter((s) => s.skillId === skill.id);
  const totalMinutes = skillSessions.reduce((acc, curr) => acc + curr.minutes, 0);
  const hoursLogged = totalMinutes / 60;
  // Progress = minutes / 60 / goal hours
  const percentage = Math.round((hoursLogged / skill.goalHours) * 100);
  const cappedWidth = Math.min(percentage, 100);
  const stage = getStage(percentage);
  const catTheme = CATEGORY_INFO[skill.category] || CATEGORY_INFO.Other;

  // 6 most recent sessions, newest first
  const recentSessions = [...skillSessions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .slice(0, 6);

  const handleQuickClick = (e: React.MouseEvent<HTMLButtonElement>, minutes: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onQuickLog(skill.id, minutes, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <article
      aria-label={`Skill: ${skill.name}`}
      className={`relative overflow-hidden rounded-2xl border-2 transition-all duration-200 shadow-sm hover:shadow-md ${catTheme.borderLight} ${catTheme.borderDark} bg-white/95 dark:bg-[#121824]`}
    >
      {/* Top colorful gradient accent line */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${catTheme.gradient}`} aria-hidden="true" />

      <div className="p-4 sm:p-5">
        {/* Top row: Skill Title, Category info, Stage Emblem */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className="text-lg sm:text-xl font-black tracking-tight text-[#151D28] dark:text-[#F3F5F7] break-words">
                {skill.name}
              </h3>
              {/* Category indicator */}
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${catTheme.badge}`}>
                <span aria-hidden="true">{catTheme.icon}</span>
                <span>{skill.category}</span>
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium">
              <span className="font-black text-[#151D28] dark:text-[#F3F5F7] tabular-nums">
                {hoursLogged.toFixed(1)}
              </span>{' '}
              of {skill.goalHours} hrs logged
            </p>
          </div>

          {/* Stage Emblem */}
          <div
            className={`shrink-0 flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-xl border ${stage.badgeBg} shadow-xs transition-colors`}
            title={`${stage.label}: ${stage.description}`}
          >
            <span aria-hidden="true">{stage.icon}</span>
            <span>{stage.label}</span>
          </div>
        </div>

        {/* Progress Bar & Percentage */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-bold mb-1.5">
            <span className={`${stage.textColor} flex items-center gap-1 tabular-nums font-black`}>
              <span>{percentage}%</span>
              <span className="text-[11px] font-bold opacity-90">({stage.heatTag})</span>
            </span>
            <span className="text-slate-500 dark:text-slate-400 font-semibold text-[11px] tabular-nums">
              {hoursLogged >= skill.goalHours
                ? '🌟 Mastered!'
                : `${(skill.goalHours - hoursLogged).toFixed(1)}h remaining`}
            </span>
          </div>

          {/* Track */}
          <div
            className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800/80 overflow-hidden p-0.5 shadow-inner border border-slate-200/80 dark:border-slate-700/60"
            role="progressbar"
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${skill.name} progress: ${percentage}% (${hoursLogged.toFixed(1)} of ${skill.goalHours} hours)`}
          >
            {/* Animated Bar - ONLY animating width */}
            <div
              className={`h-full rounded-full ${stage.barColor} transition-[width] duration-500 ease-out`}
              style={{ width: `${cappedWidth}%` }}
            />
          </div>
        </div>

        {/* Quick Log Action Ribbon */}
        <div className="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 w-full sm:w-auto mr-1">
            Quick log (today):
          </span>
          <button
            type="button"
            onClick={(e) => handleQuickClick(e, 15)}
            className="min-h-[44px] px-3.5 py-2 text-xs font-black rounded-xl bg-gradient-to-b from-white to-amber-50/70 dark:from-[#1A2230] dark:to-[#171F2B] border-2 border-amber-300 dark:border-amber-700/70 text-amber-900 dark:text-amber-200 hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 hover:shadow-sm active:scale-95 transition-all focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
          >
            +15 min
          </button>
          <button
            type="button"
            onClick={(e) => handleQuickClick(e, 30)}
            className="min-h-[44px] px-3.5 py-2 text-xs font-black rounded-xl bg-gradient-to-b from-white to-orange-50/70 dark:from-[#1A2230] dark:to-[#171F2B] border-2 border-orange-300 dark:border-orange-700/70 text-orange-900 dark:text-orange-200 hover:border-orange-500 hover:text-orange-600 dark:hover:text-orange-400 hover:shadow-sm active:scale-95 transition-all focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:outline-none"
          >
            +30 min
          </button>
          <button
            type="button"
            onClick={(e) => handleQuickClick(e, 60)}
            className="min-h-[44px] px-3.5 py-2 text-xs font-black rounded-xl bg-gradient-to-b from-white to-rose-50/70 dark:from-[#1A2230] dark:to-[#171F2B] border-2 border-rose-300 dark:border-rose-700/70 text-rose-900 dark:text-rose-200 hover:border-rose-500 hover:text-rose-600 dark:hover:text-rose-400 hover:shadow-sm active:scale-95 transition-all focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
          >
            +1 hour
          </button>

          <button
            type="button"
            onClick={() => onOpenLogModal(skill)}
            className="min-h-[44px] ml-auto px-3.5 py-2 text-xs font-bold rounded-xl text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-transparent hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
          >
            <span aria-hidden="true">✏️</span>
            <span>Log with note</span>
          </button>
        </div>

        {/* History and Delete Section */}
        <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => setShowHistory(!showHistory)}
            aria-expanded={showHistory}
            className="min-h-[44px] px-2.5 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 font-bold flex items-center gap-1.5 rounded-lg focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none"
          >
            <span>{showHistory ? '▲ Hide history' : '▼ Recent logs'}</span>
            <span className="text-[11px] font-semibold text-slate-400">({skillSessions.length})</span>
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="min-h-[44px] px-2.5 text-rose-600 dark:text-rose-400 hover:text-rose-700 text-xs font-bold rounded-lg focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:outline-none transition-colors"
            >
              Delete skill
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-rose-600 dark:text-rose-400 text-xs font-black">
                Sure?
              </span>
              <button
                type="button"
                onClick={() => onDeleteSkill(skill.id)}
                className="min-h-[44px] px-3.5 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white text-xs font-bold rounded-xl shadow-xs focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none transition-all"
              >
                Delete all
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[44px] px-2.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 text-xs rounded-xl focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* History Drawer */}
        {showHistory && (
          <div className="mt-2.5 pt-2.5 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Recent practice sessions (6 latest)
              </h4>
              <span className="text-[10px] text-slate-400 font-semibold">
                {recentSessions.length} of {skillSessions.length} total
              </span>
            </div>

            {recentSessions.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500 italic py-2 text-center">
                No sessions yet. Hit a quick log button above to strike your first spark!
              </p>
            ) : (
              <ul className="space-y-1.5" aria-label={`Practice history for ${skill.name}`}>
                {recentSessions.map((session) => (
                  <li
                    key={session.id}
                    className="flex items-center justify-between py-2 px-3 rounded-xl bg-slate-50 dark:bg-[#0D121B] border border-slate-200 dark:border-slate-800 text-xs"
                  >
                    <div className="flex items-center gap-2 overflow-hidden mr-2">
                      <span className="font-black text-amber-600 dark:text-amber-400 whitespace-nowrap tabular-nums">
                        {session.minutes}m
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 text-[11px] whitespace-nowrap font-medium">
                        · {formatReadableDate(session.date)}
                      </span>
                      {session.note && (
                        <span
                          className="text-slate-600 dark:text-slate-300 truncate max-w-[140px] sm:max-w-[260px] text-[11px]"
                          title={session.note}
                        >
                          · {session.note}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteSession(session.id)}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:outline-none transition-colors"
                      aria-label={`Delete session of ${session.minutes} minutes on ${session.date}`}
                    >
                      <span className="text-sm font-bold">✕</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
