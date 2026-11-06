export type Category = 'Craft' | 'Tech' | 'Language' | 'Fitness' | 'Creative' | 'Other';

export interface Skill {
  id: string;
  name: string;
  goalHours: number;
  category: Category;
  createdAt: number;
}

export interface Session {
  id: string;
  skillId: string;
  date: string; // YYYY-MM-DD (local)
  minutes: number;
  note?: string;
}

export interface StorageData {
  skills: Skill[];
  sessions: Session[];
}

export const STORAGE_KEY = 'skillforge:v1';

export const CATEGORIES: readonly Category[] = [
  'Craft',
  'Tech',
  'Language',
  'Fitness',
  'Creative',
  'Other',
] as const;

export interface CategoryTheme {
  icon: string;
  accent: string;
  bgLight: string;
  bgDark: string;
  borderLight: string;
  borderDark: string;
  gradient: string;
  badge: string;
}

export const CATEGORY_INFO: Record<Category, CategoryTheme> = {
  Craft: {
    icon: '⚒️',
    accent: 'text-amber-600 dark:text-amber-400',
    bgLight: 'bg-amber-50/60',
    bgDark: 'dark:bg-amber-950/20',
    borderLight: 'border-amber-200/90',
    borderDark: 'dark:border-amber-800/50',
    gradient: 'from-amber-500 to-orange-500',
    badge: 'text-amber-700 dark:text-amber-300 bg-amber-100/90 dark:bg-amber-950/60 border-amber-300 dark:border-amber-800',
  },
  Tech: {
    icon: '⚡',
    accent: 'text-cyan-600 dark:text-cyan-400',
    bgLight: 'bg-cyan-50/60',
    bgDark: 'dark:bg-cyan-950/20',
    borderLight: 'border-cyan-200/90',
    borderDark: 'dark:border-cyan-800/50',
    gradient: 'from-cyan-500 to-blue-600',
    badge: 'text-cyan-700 dark:text-cyan-300 bg-cyan-100/90 dark:bg-cyan-950/60 border-cyan-300 dark:border-cyan-800',
  },
  Language: {
    icon: '📜',
    accent: 'text-emerald-600 dark:text-emerald-400',
    bgLight: 'bg-emerald-50/60',
    bgDark: 'dark:bg-emerald-950/20',
    borderLight: 'border-emerald-200/90',
    borderDark: 'dark:border-emerald-800/50',
    gradient: 'from-emerald-500 to-teal-600',
    badge: 'text-emerald-700 dark:text-emerald-300 bg-emerald-100/90 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800',
  },
  Fitness: {
    icon: '🥊',
    accent: 'text-rose-600 dark:text-rose-400',
    bgLight: 'bg-rose-50/60',
    bgDark: 'dark:bg-rose-950/20',
    borderLight: 'border-rose-200/90',
    borderDark: 'dark:border-rose-800/50',
    gradient: 'from-rose-500 to-orange-500',
    badge: 'text-rose-700 dark:text-rose-300 bg-rose-100/90 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800',
  },
  Creative: {
    icon: '✨',
    accent: 'text-purple-600 dark:text-purple-400',
    bgLight: 'bg-purple-50/60',
    bgDark: 'dark:bg-purple-950/20',
    borderLight: 'border-purple-200/90',
    borderDark: 'dark:border-purple-800/50',
    gradient: 'from-purple-500 to-pink-500',
    badge: 'text-purple-700 dark:text-purple-300 bg-purple-100/90 dark:bg-purple-950/60 border-purple-300 dark:border-purple-800',
  },
  Other: {
    icon: '🧭',
    accent: 'text-indigo-600 dark:text-indigo-400',
    bgLight: 'bg-indigo-50/60',
    bgDark: 'dark:bg-indigo-950/20',
    borderLight: 'border-indigo-200/90',
    borderDark: 'dark:border-indigo-800/50',
    gradient: 'from-indigo-500 to-sky-500',
    badge: 'text-indigo-700 dark:text-indigo-300 bg-indigo-100/90 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-800',
  },
};

export interface Stage {
  label: string;
  minPercent: number;
  maxPercent: number; // exclusive upper bound, except for Mastered (Infinity)
  colorName: string;
  barColor: string;
  textColor: string;
  badgeBg: string;
  heatTag: string;
  icon: string;
  description: string;
}

export const STAGES: readonly Stage[] = [
  {
    label: 'Raw ore',
    minPercent: 0,
    maxPercent: 10,
    colorName: 'steel',
    barColor: 'bg-slate-400 dark:bg-slate-500 shadow-[0_0_12px_rgba(148,163,184,0.3)]',
    textColor: 'text-slate-600 dark:text-slate-400',
    badgeBg: 'bg-slate-200/90 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700',
    heatTag: 'Cold Iron',
    icon: '🪨',
    description: 'Fresh from the quarry. Unshaped potential awaiting heat.',
  },
  {
    label: 'Heated',
    minPercent: 10,
    maxPercent: 35,
    colorName: 'amber-dim',
    barColor: 'bg-gradient-to-r from-amber-600 to-amber-500 shadow-[0_0_14px_rgba(217,119,6,0.35)]',
    textColor: 'text-amber-700 dark:text-amber-400',
    badgeBg: 'bg-amber-100/90 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800',
    heatTag: 'Red Hot',
    icon: '🔥',
    description: 'Taking the heat. The metal softens and begins to yield.',
  },
  {
    label: 'Forged',
    minPercent: 35,
    maxPercent: 70,
    colorName: 'amber',
    barColor: 'bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 shadow-[0_0_16px_rgba(245,158,11,0.45)]',
    textColor: 'text-amber-600 dark:text-amber-300',
    badgeBg: 'bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 border-amber-400/80 dark:border-amber-700',
    heatTag: 'Bright Ember',
    icon: '🔨',
    description: 'Beaten into form with regular, intentional hammer strikes.',
  },
  {
    label: 'Tempered',
    minPercent: 70,
    maxPercent: 100,
    colorName: 'orange',
    barColor: 'bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 shadow-[0_0_18px_rgba(249,115,22,0.5)]',
    textColor: 'text-orange-600 dark:text-orange-400',
    badgeBg: 'bg-orange-100 dark:bg-orange-950/60 text-orange-900 dark:text-orange-300 border-orange-400 dark:border-orange-800',
    heatTag: 'Blazing Core',
    icon: '⚔️',
    description: 'Quenched and hardened. Resilient, sharp, and durable.',
  },
  {
    label: 'Mastered',
    minPercent: 100,
    maxPercent: Infinity,
    colorName: 'ember',
    barColor: 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-600 shadow-[0_0_22px_rgba(244,63,94,0.6)]',
    textColor: 'text-rose-600 dark:text-rose-400',
    badgeBg: 'bg-rose-100 dark:bg-rose-950/70 text-rose-900 dark:text-rose-200 border-rose-400 dark:border-rose-800',
    heatTag: 'White Heat',
    icon: '👑',
    description: 'Transmuted into an enduring masterpiece of muscle memory and craft.',
  },
] as const;

export function getStage(percentage: number): Stage {
  if (percentage >= 100) return STAGES[4];
  if (percentage >= 70) return STAGES[3];
  if (percentage >= 35) return STAGES[2];
  if (percentage >= 10) return STAGES[1];
  return STAGES[0];
}

/** Formats a Date object to YYYY-MM-DD in local time */
export function formatDateToLocalISO(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Returns formatted readable date (e.g. Nov 6, 2026) */
export function formatReadableDate(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}
