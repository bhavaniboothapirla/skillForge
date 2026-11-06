import React, { useMemo, useState } from 'react';
import { Session, formatDateToLocalISO, formatReadableDate } from '../constants';

interface ActivityGridProps {
  sessions: Session[];
}

interface DayCell {
  dateStr: string;
  minutes: number;
  dayOfWeek: number; // 0 = Sun, 6 = Sat
  isFuture: boolean;
  isToday: boolean;
  dateObj: Date;
}

export const ActivityGrid: React.FC<ActivityGridProps> = ({ sessions }) => {
  const [activeCell, setActiveCell] = useState<{
    dateStr: string;
    minutes: number;
    x: number;
    y: number;
  } | null>(null);

  // Aggregate minutes by date
  const minutesByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of sessions) {
      map.set(s.date, (map.get(s.date) || 0) + s.minutes);
    }
    return map;
  }, [sessions]);

  // Construct 12 weeks (84 days) ending on this Saturday
  const { weeks, monthLabels, totalActiveDays, totalMinutes12Weeks } = useMemo(() => {
    const now = new Date();
    const todayStr = formatDateToLocalISO(now);

    const dayOfWeek = now.getDay();
    const daysUntilSaturday = 6 - dayOfWeek;
    const endSaturday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilSaturday);

    const totalDays = 12 * 7; // 84 days
    const startDate = new Date(endSaturday.getFullYear(), endSaturday.getMonth(), endSaturday.getDate() - (totalDays - 1));

    const weeksArray: DayCell[][] = [];
    let currentWeek: DayCell[] = [];
    let activeDaysCount = 0;
    let totalMins = 0;

    const iter = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());

    for (let i = 0; i < totalDays; i++) {
      const dateStr = formatDateToLocalISO(iter);
      const isFuture = dateStr > todayStr;
      const isToday = dateStr === todayStr;
      const mins = isFuture ? 0 : (minutesByDate.get(dateStr) || 0);

      if (mins > 0) {
        activeDaysCount++;
        totalMins += mins;
      }

      currentWeek.push({
        dateStr,
        minutes: mins,
        dayOfWeek: iter.getDay(),
        isFuture,
        isToday,
        dateObj: new Date(iter.getTime()),
      });

      if (currentWeek.length === 7) {
        weeksArray.push(currentWeek);
        currentWeek = [];
      }

      iter.setDate(iter.getDate() + 1);
    }

    // Determine month labels for top of grid
    const labels: { colIndex: number; name: string }[] = [];
    let lastMonth = -1;
    weeksArray.forEach((wk, colIdx) => {
      const firstDayOfMonthInWeek = wk.find((d) => d.dateObj.getDate() <= 7 && d.dateObj.getMonth() !== lastMonth);
      if (firstDayOfMonthInWeek) {
        lastMonth = firstDayOfMonthInWeek.dateObj.getMonth();
        const monthShort = firstDayOfMonthInWeek.dateObj.toLocaleDateString(undefined, { month: 'short' });
        labels.push({ colIndex: colIdx, name: monthShort });
      }
    });

    return {
      weeks: weeksArray,
      monthLabels: labels,
      totalActiveDays: activeDaysCount,
      totalMinutes12Weeks: totalMins,
    };
  }, [minutesByDate]);

  const getHeatFill = (minutes: number, isFuture: boolean) => {
    if (isFuture) {
      return 'fill-slate-200/40 dark:fill-slate-800/30';
    }
    if (minutes === 0) {
      return 'fill-slate-200 dark:fill-[#1A2230]';
    }
    if (minutes < 30) {
      return 'fill-[#34D399] dark:fill-[#059669]'; // Vibrant emerald
    }
    if (minutes < 60) {
      return 'fill-[#FBBF24] dark:fill-[#D97706]'; // Vibrant bright amber
    }
    if (minutes < 120) {
      return 'fill-[#FB923C] dark:fill-[#EA580C]'; // Fiery bright orange
    }
    return 'fill-[#F43F5E] dark:fill-[#E11D48]'; // Radiant blazing rose
  };

  const getHeatTitle = (minutes: number) => {
    if (minutes === 0) return 'Rest day';
    if (minutes < 30) return 'Emerald spark (<30m)';
    if (minutes < 60) return 'Golden forge (30-59m)';
    if (minutes < 120) return 'Fiery blaze (60-119m)';
    return 'Supernova heat (120m+)';
  };

  const cellSize = 13.5;
  const cellGap = 3.5;
  const numWeeks = 12;
  const numDays = 7;
  const svgWidth = numWeeks * (cellSize + cellGap);
  const svgHeight = numDays * (cellSize + cellGap) + 16;

  return (
    <section
      aria-label="12-Week Practice Heatmap"
      className="bg-gradient-to-br from-white/95 via-amber-50/25 to-indigo-50/25 dark:from-[#121722] dark:via-[#161424] dark:to-[#0F141F] border-2 border-indigo-100 dark:border-indigo-900/40 rounded-2xl p-4 sm:p-5 mb-6 shadow-sm transition-all"
    >
      {/* Title & Legend Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-base select-none" aria-hidden="true">🎨</span>
            <h2 className="text-xs sm:text-sm font-black uppercase tracking-wider bg-gradient-to-r from-amber-600 via-rose-600 to-indigo-600 dark:from-amber-400 dark:via-rose-400 dark:to-indigo-400 bg-clip-text text-transparent">
              Hearth Activity Heatmap
            </h2>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              (12 weeks)
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            <span className="font-black text-[#151D28] dark:text-[#F3F5F7]">{totalActiveDays}</span> active days ·{' '}
            <span className="font-black text-indigo-600 dark:text-cyan-400">
              {(totalMinutes12Weeks / 60).toFixed(1)}h
            </span>{' '}
            forged across all crafts
          </p>
        </div>

        {/* Colorful Heat Legend */}
        <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 self-start sm:self-auto font-medium" aria-hidden="true">
          <span className="text-[10px] uppercase font-bold text-slate-400">0m</span>
          <span className="w-3 h-3 rounded-[3px] bg-slate-200 dark:bg-[#1A2230] inline-block border border-slate-300 dark:border-slate-700" title="0m (rest)" />
          <span className="w-3 h-3 rounded-[3px] bg-[#34D399] dark:bg-[#059669] inline-block shadow-xs" title="<30m (emerald)" />
          <span className="w-3 h-3 rounded-[3px] bg-[#FBBF24] dark:bg-[#D97706] inline-block shadow-xs" title="<60m (gold)" />
          <span className="w-3 h-3 rounded-[3px] bg-[#FB923C] dark:bg-[#EA580C] inline-block shadow-xs" title="<120m (orange)" />
          <span className="w-3 h-3 rounded-[3px] bg-[#F43F5E] dark:bg-[#E11D48] inline-block shadow-xs" title="120m+ (rose ember)" />
          <span className="text-[10px] uppercase font-bold text-rose-500">120m+</span>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="overflow-x-auto pb-1 -mx-2 px-2 scrollbar-thin">
        <div className="min-w-fit flex items-center justify-center py-1">
          <svg
            width={svgWidth}
            height={svgHeight}
            className="block overflow-visible select-none"
            role="img"
            aria-label="12-week colorful practice activity heatmap"
          >
            {/* Month Labels */}
            {monthLabels.map((lbl, idx) => (
              <text
                key={idx}
                x={lbl.colIndex * (cellSize + cellGap)}
                y={10}
                className="text-[9px] font-black fill-indigo-500 dark:fill-indigo-400 uppercase tracking-wider"
              >
                {lbl.name}
              </text>
            ))}

            {/* Weeks columns */}
            {weeks.map((week, wIdx) => {
              const x = wIdx * (cellSize + cellGap);
              return (
                <g key={`week-${wIdx}`}>
                  {week.map((day) => {
                    const y = day.dayOfWeek * (cellSize + cellGap) + 16;
                    const isSelected = activeCell?.dateStr === day.dateStr;

                    return (
                      <rect
                        key={day.dateStr}
                        x={x}
                        y={y}
                        width={cellSize}
                        height={cellSize}
                        rx={3}
                        tabIndex={day.isFuture ? -1 : 0}
                        className={`cursor-pointer transition-all duration-150 outline-none ${getHeatFill(
                          day.minutes,
                          day.isFuture
                        )} ${
                          isSelected
                            ? 'stroke-2 stroke-indigo-900 dark:stroke-cyan-300'
                            : day.isToday
                            ? 'stroke-2 stroke-amber-500 dark:stroke-amber-400'
                            : 'stroke-transparent'
                        }`}
                        aria-label={`${formatReadableDate(day.dateStr)}: ${day.minutes} minutes (${getHeatTitle(
                          day.minutes
                        )})`}
                        onMouseEnter={(e) => {
                          if (day.isFuture) return;
                          const rect = e.currentTarget.getBoundingClientRect();
                          setActiveCell({
                            dateStr: day.dateStr,
                            minutes: day.minutes,
                            x: rect.left + rect.width / 2,
                            y: rect.top,
                          });
                        }}
                        onFocus={(e) => {
                          if (day.isFuture) return;
                          const rect = e.currentTarget.getBoundingClientRect();
                          setActiveCell({
                            dateStr: day.dateStr,
                            minutes: day.minutes,
                            x: rect.left + rect.width / 2,
                            y: rect.top,
                          });
                        }}
                        onMouseLeave={() => setActiveCell(null)}
                        onBlur={() => setActiveCell(null)}
                      />
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Grid Footnote */}
      <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 px-1 font-semibold">
        <span>← 12 weeks ago</span>
        <span className="text-amber-600 dark:text-amber-400 font-bold">Today (gold border)</span>
      </div>

      {/* Floating Tooltip */}
      {activeCell && (
        <div
          role="tooltip"
          className="pointer-events-none fixed z-50 transform -translate-x-1/2 -translate-y-full mb-2.5 px-3.5 py-2 bg-slate-900/95 dark:bg-slate-100/95 backdrop-blur-md text-white dark:text-slate-900 rounded-xl text-xs shadow-2xl whitespace-nowrap transition-all duration-150 border-2 border-indigo-500/50 dark:border-indigo-400/50"
          style={{
            left: `${activeCell.x}px`,
            top: `${activeCell.y - 6}px`,
          }}
        >
          <div className="font-black tracking-tight">{formatReadableDate(activeCell.dateStr)}</div>
          <div className="flex items-center gap-1.5 mt-0.5 text-[11px] font-semibold opacity-95">
            <span>
              {activeCell.minutes === 0
                ? 'No practice logged'
                : `${activeCell.minutes} min (${(activeCell.minutes / 60).toFixed(1)}h)`}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-400 dark:text-amber-600 font-black">
              {getHeatTitle(activeCell.minutes)}
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
