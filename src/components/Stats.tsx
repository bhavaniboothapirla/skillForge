import React, { useMemo } from 'react';
import { Session, formatDateToLocalISO } from '../constants';

interface StatsProps {
  sessions: Session[];
}

export const Stats: React.FC<StatsProps> = ({ sessions }) => {
  const { totalHours, last7DaysHours, streak, practicedToday } = useMemo(() => {
    let totalMins = 0;
    let last7Mins = 0;

    const now = new Date();
    const todayStr = formatDateToLocalISO(now);

    const sevenDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
    const sevenDaysAgoStr = formatDateToLocalISO(sevenDaysAgo);

    const daysWithSessions = new Set<string>();

    for (const s of sessions) {
      totalMins += s.minutes;
      daysWithSessions.add(s.date);

      if (s.date >= sevenDaysAgoStr && s.date <= todayStr) {
        last7Mins += s.minutes;
      }
    }

    const hasToday = daysWithSessions.has(todayStr);

    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const yesterdayStr = formatDateToLocalISO(yesterday);

    let streakCount = 0;
    let checkDate: Date;

    if (hasToday) {
      checkDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      while (daysWithSessions.has(formatDateToLocalISO(checkDate))) {
        streakCount++;
        checkDate.setDate(checkDate.getDate() - 1);
      }
    } else if (daysWithSessions.has(yesterdayStr)) {
      checkDate = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
      while (daysWithSessions.has(formatDateToLocalISO(checkDate))) {
        streakCount++;
        checkDate.setDate(checkDate.getDate() - 1);
      }
    } else {
      streakCount = 0;
    }

    return {
      totalHours: (totalMins / 60).toFixed(1),
      last7DaysHours: (last7Mins / 60).toFixed(1),
      streak: streakCount,
      practicedToday: hasToday,
    };
  }, [sessions]);

  return (
    <section aria-label="Summary Statistics" className="grid grid-cols-3 gap-2.5 sm:gap-3.5 my-6">
      {/* 1. Total Hours - Electric Indigo/Blue Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-50/95 via-indigo-50/50 to-white dark:from-[#131B2E] dark:via-[#0F1626] dark:to-[#0D111A] border-2 border-blue-200/90 dark:border-blue-800/40 rounded-2xl p-3 sm:p-4 text-center shadow-xs transition-all hover:scale-[1.02] hover:shadow-md">
        <div className="flex items-center justify-center gap-1.5 mb-1">
          <span className="text-sm select-none" aria-hidden="true">⚒️</span>
          <span className="text-[10px] sm:text-[11px] uppercase font-black tracking-wider text-blue-700 dark:text-blue-300 truncate">
            Total Hours
          </span>
        </div>
        <div className="text-2xl sm:text-3xl font-black tracking-tight tabular-nums bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 dark:from-blue-400 dark:via-indigo-300 dark:to-cyan-300 bg-clip-text text-transparent">
          {totalHours}
        </div>
        <span className="text-[10px] sm:text-xs text-blue-600/80 dark:text-blue-400/80 font-semibold block truncate mt-0.5">
          All-time forged
        </span>
      </div>

      {/* 2. Last 7 Days - Vivid Emerald/Teal Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-50/95 via-teal-50/50 to-white dark:from-[#0F241E] dark:via-[#0D1C18] dark:to-[#0D111A] border-2 border-emerald-200/90 dark:border-emerald-800/40 rounded-2xl p-3 sm:p-4 text-center shadow-xs transition-all hover:scale-[1.02] hover:shadow-md">
        <div className="flex items-center justify-center gap-1.5 mb-1">
          <span className="text-sm select-none" aria-hidden="true">⚡</span>
          <span className="text-[10px] sm:text-[11px] uppercase font-black tracking-wider text-emerald-700 dark:text-emerald-300 truncate">
            Last 7 Days
          </span>
        </div>
        <div className="text-2xl sm:text-3xl font-black tracking-tight tabular-nums bg-gradient-to-r from-emerald-600 via-teal-600 to-green-500 dark:from-emerald-400 dark:via-teal-300 dark:to-green-300 bg-clip-text text-transparent">
          {last7DaysHours}
          <span className="text-sm font-bold ml-0.5 opacity-90">h</span>
        </div>
        <span className="text-[10px] sm:text-xs text-emerald-600/80 dark:text-emerald-400/80 font-semibold block truncate mt-0.5">
          Recent heat
        </span>
      </div>

      {/* 3. Day Streak - Fiery Amber/Orange/Rose Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-amber-50/95 via-orange-50/60 to-rose-50/40 dark:from-[#29170E] dark:via-[#1F120B] dark:to-[#0D111A] border-2 border-amber-300/90 dark:border-amber-800/50 rounded-2xl p-3 sm:p-4 text-center shadow-xs transition-all hover:scale-[1.02] hover:shadow-md">
        <div className="flex items-center justify-center gap-1.5 mb-1">
          <span className="text-sm select-none animate-bounce" aria-hidden="true">🔥</span>
          <span className="text-[10px] sm:text-[11px] uppercase font-black tracking-wider text-amber-700 dark:text-amber-300 truncate">
            Day Streak
          </span>
        </div>
        <div className="text-2xl sm:text-3xl font-black tracking-tight tabular-nums bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 dark:from-amber-400 dark:via-orange-400 dark:to-rose-400 bg-clip-text text-transparent flex items-center justify-center gap-1">
          <span>{streak}</span>
        </div>
        <span className="text-[10px] sm:text-xs font-bold block truncate mt-0.5 text-orange-700 dark:text-orange-300">
          {practicedToday ? 'Active today · 🔥' : streak > 0 ? 'Kindle today' : 'Strike to start'}
        </span>
      </div>
    </section>
  );
};
