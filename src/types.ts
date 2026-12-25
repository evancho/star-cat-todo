export type Repeat = "none" | "daily" | "weekly";
export type Difficulty = "easy" | "normal" | "hard" | "custom";

export interface Category {
  id: string;
  name: string;
  color: string;
  locked: boolean;
}

export interface Task {
  id: string;
  title: string;
  categoryId: string;
  points: number;
  difficulty: Difficulty;
  note: string;
  dueDate: string | null;
  repeat: Repeat;
  /** 重要任務：清單標題加粗並改成紅色 */
  important: boolean;
  done: boolean;
  /** 完成時所屬循環（每日：yyyy-mm-dd；每週：yyyy-Www；不重複：null） */
  cycleKey: string | null;
  /** 本次完成實際獲得的積分／EXP（取消完成時扣回用） */
  awardedPoints: number;
  awardedExp: number;
  completedAt: string | null;
}

export interface Reward {
  id: string;
  name: string;
  points: number;
}

export interface Redemption {
  id: string;
  rewardName: string;
  points: number;
  at: string;
}

export interface AppState {
  version: 1;
  points: number;
  level: number;
  /** 當前等級內的 EXP（離開 Lv.N 需要 N × 100 EXP） */
  levelExp: number;
  streakCurrent: number;
  streakBest: number;
  lastDoneDate: string | null;
  unlockedCats: string[];
  currentCat: string;
  categories: Category[];
  tasks: Task[];
  rewards: Reward[];
  redemptions: Redemption[];
  achievements: string[];
  stats: { totalCompleted: number; totalPointsEarned: number };
}

/** 已完成是檢視用分類，任務仍保留原本的 categoryId */
export const DONE_CATEGORY_ID = "done";

export const STORAGE_KEY = "***";
export const APP_NAME = "lazy to do";
export const BACKUP_APP_ID = "lazy-to-do";
export const LEGACY_BACKUP_APP_ID = "star-cat-todo";
export const BACKUP_VERSION = 1;