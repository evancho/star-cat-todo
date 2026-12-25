import type {
  AppState,
  Category,
  Difficulty,
  Redemption,
  Repeat,
  Reward,
  Task,
} from "./types";
import { APP_NAME, BACKUP_APP_ID, BACKUP_VERSION, DONE_CATEGORY_ID, LEGACY_BACKUP_APP_ID } from "./types";

/* ---------- 日期 ---------- */

export function todayStr(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function yesterdayOf(today: string): string {
  const d = new Date(`${today}T12:00:00`);
  d.setDate(d.getDate() - 1);
  return todayStr(d);
}

/** ISO 8601 週 Key（週一為一週開始），例：2026-W52 */
export function isoWeekKey(d: Date = new Date()): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil(
    ((t.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
  );
  return `${t.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

/* ---------- 等級與 EXP ---------- */

/** 離開 Lv.N 需要 N × 100 EXP */
export function levelNeed(level: number): number {
  return level * 100;
}

export function expToNext(levelExp: number, level: number): number {
  return Math.max(0, levelNeed(level) - levelExp);
}

export interface LevelDelta {
  points: number;
  level: number;
  levelExp: number;
  leveledUp: boolean;
}

type LevelFields = Pick<AppState, "points" | "level" | "levelExp">;

export function applyGain(
  state: LevelFields,
  points: number,
  exp: number,
): LevelDelta {
  let { level, levelExp } = state;
  levelExp += exp;
  let leveledUp = false;
  while (levelExp >= levelNeed(level)) {
    levelExp -= levelNeed(level);
    level += 1;
    leveledUp = true;
  }
  return { points: state.points + points, level, levelExp, leveledUp };
}

export function applyLoss(
  state: LevelFields,
  points: number,
  exp: number,
): LevelDelta {
  let { level, levelExp } = state;
  levelExp -= exp;
  while (levelExp < 0 && level > 1) {
    level -= 1;
    levelExp += levelNeed(level);
  }
  if (levelExp < 0) levelExp = 0;
  return {
    points: Math.max(0, state.points - points),
    level,
    levelExp,
    leveledUp: false,
  };
}

/* ---------- 任務循環 ---------- */

export function cycleKeyForTask(
  task: Pick<Task, "repeat">,
  today: string,
  weekKey: string,
): string | null {
  if (task.repeat === "daily") return today;
  if (task.repeat === "weekly") return weekKey;
  return null;
}

/** 目前循環下任務是否為「已完成」（重複任務跨循環自動回到未完成） */
export function isTaskDone(task: Task, today: string, weekKey: string): boolean {
  if (!task.done) return false;
  if (task.repeat === "none") return true;
  return task.cycleKey === cycleKeyForTask(task, today, weekKey);
}

/* ---------- 連續天數 ---------- */

/** 顯示用的連續天數：中斷（最後完成日不是今天或昨天）時歸零 */
export function effectiveStreak(
  state: Pick<AppState, "streakCurrent" | "lastDoneDate">,
  today: string,
): number {
  if (!state.lastDoneDate) return 0;
  if (
    state.lastDoneDate === today ||
    state.lastDoneDate === yesterdayOf(today)
  ) {
    return state.streakCurrent;
  }
  return 0;
}

/** 今天完成任務後的連續天數（同天多次完成只算一次） */
export function streakAfterCompletion(
  state: Pick<AppState, "streakCurrent" | "lastDoneDate">,
  today: string,
): number {
  if (state.lastDoneDate === today) return Math.max(1, state.streakCurrent);
  if (state.lastDoneDate === yesterdayOf(today)) return state.streakCurrent + 1;
  return 1;
}

/* ---------- 預設資料 ---------- */

const DEFAULT_CATEGORIES: Category[] = [
  { id: "life", name: "生活", color: "#F79B5C", locked: true },
  { id: "study", name: "學習", color: "#8FA8E8", locked: true },
  { id: "shopping", name: "採買", color: "#78C29B", locked: true },
  { id: "sports", name: "運動", color: "#F49AB8", locked: true },
  { id: "travel", name: "旅遊", color: "#6FBFC9", locked: true },
  { id: "photo", name: "拍照", color: "#F5C451", locked: true },
  { id: "other", name: "其他", color: "#B8A9D9", locked: true },
];

const DONE_CATEGORY: Category = {
  id: DONE_CATEGORY_ID,
  name: "已完成",
  color: "#9CA3AF",
  locked: true,
};

/** 舊資料補上旅遊、拍照；已完成固定放在最後，且不能拿來當任務分類 */
export function ensureBuiltinCategories(categories: Category[]): Category[] {
  const withoutDone = categories.filter((category) => category.id !== DONE_CATEGORY_ID);
  const ids = new Set(withoutDone.map((category) => category.id));
  const missing = DEFAULT_CATEGORIES.filter(
    (category) => (category.id === "travel" || category.id === "photo") && !ids.has(category.id),
  ).map((category) => ({ ...category }));
  const otherIndex = withoutDone.findIndex((category) => category.id === "other");
  const next = [...withoutDone];
  if (missing.length > 0) {
    if (otherIndex >= 0) next.splice(otherIndex, 0, ...missing);
    else next.push(...missing);
  }
  next.push({ ...DONE_CATEGORY });
  return next;
}

/** 把指定任務移到清單最後 */
export function moveTaskToEnd(tasks: Task[], taskId: string): Task[] {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return tasks;
  return [...tasks.filter((item) => item.id !== taskId), task];
}

/** 取消完成時，把任務放回未完成區的最後面 */
export function moveTaskBeforeDone(
  tasks: Task[],
  taskId: string,
  today: string,
  weekKey: string,
): Task[] {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return tasks;
  const rest = tasks.filter((item) => item.id !== taskId);
  const firstDone = rest.findIndex((item) => isTaskDone(item, today, weekKey));
  if (firstDone < 0) return [...rest, task];
  return [...rest.slice(0, firstDone), task, ...rest.slice(firstDone)];
}

function localDateOf(iso: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return todayStr(date);
}

/** today 往前推指定天數的本地日期 */
export function daysBefore(today: string, days: number): string {
  const cursor = new Date(`${today}T12:00:00`);
  cursor.setDate(cursor.getDate() - days);
  return todayStr(cursor);
}

/**
 * 一次性任務的完成日距離今天超過 30 天。
 * 缺少完成時間、日期無效、或每日／每週任務，都不自動算進去。
 */
export function isCompletedOver30Days(
  task: Task,
  today: string,
  weekKey: string,
): boolean {
  if (task.repeat !== "none") return false;
  if (!isTaskDone(task, today, weekKey) || !task.completedAt) return false;
  const completedDay = localDateOf(task.completedAt);
  if (!completedDay) return false;
  return completedDay < daysBefore(today, 30);
}

/** 完成日期顯示成 YYYY/MM/DD；沒有有效時間就回 null */
export function formatCompletedDate(iso: string | null): string | null {
  if (!iso) return null;
  const day = localDateOf(iso);
  return day ? day.replaceAll("-", "/") : null;
}

/** 已完成清單：有完成時間的由新到舊，沒有時間的排在最後 */
export function sortCompletedNewest(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const aTime = a.completedAt ? Date.parse(a.completedAt) : Number.NaN;
    const bTime = b.completedAt ? Date.parse(b.completedAt) : Number.NaN;
    const aOk = Number.isFinite(aTime);
    const bOk = Number.isFinite(bTime);
    if (!aOk && !bOk) return 0;
    if (!aOk) return 1;
    if (!bOk) return -1;
    return bTime - aTime;
  });
}

/** 未完成維持原相對順序在上，已完成維持原相對順序在下 */
export function openThenDone(tasks: Task[], today: string, weekKey: string): Task[] {
  const open: Task[] = [];
  const done: Task[] = [];
  for (const task of tasks) {
    if (isTaskDone(task, today, weekKey)) done.push(task);
    else open.push(task);
  }
  return [...open, ...done];
}

/** 拖曳後仍把已完成留在未完成下面 */
export function keepDoneBelow(ids: string[], doneIds: ReadonlySet<string>): string[] {
  return [...ids.filter((id) => !doneIds.has(id)), ...ids.filter((id) => doneIds.has(id))];
}

/** 新任務插在已完成區前面 */
export function insertTaskBeforeDone(
  tasks: Task[],
  task: Task,
  today: string,
  weekKey: string,
): Task[] {
  const firstDone = tasks.findIndex((item) => isTaskDone(item, today, weekKey));
  if (firstDone < 0) return [...tasks, task];
  return [...tasks.slice(0, firstDone), task, ...tasks.slice(firstDone)];
}

export function defaultState(): AppState {
  return {
    version: 1,
    points: 0,
    level: 1,
    levelExp: 0,
    streakCurrent: 0,
    streakBest: 0,
    lastDoneDate: null,
    unlockedCats: ["starlight"],
    currentCat: "starlight",
    categories: ensureBuiltinCategories(DEFAULT_CATEGORIES.map((c) => ({ ...c }))),
    tasks: [],
    rewards: [
      { id: crypto.randomUUID(), name: "喝一杯手搖飲", points: 150 },
      { id: crypto.randomUUID(), name: "週末吃甜點", points: 300 },
      { id: crypto.randomUUID(), name: "追劇放空 2 小時", points: 200 },
      { id: crypto.randomUUID(), name: "買個小禮物", points: 800 },
    ],
    redemptions: [],
    achievements: [],
    stats: { totalCompleted: 0, totalPointsEarned: 0 },
  };
}

/* ---------- 排序 ---------- */

/** 把 fromId 移到 toId 目前的位置；找不到就維持原順序 */
export function moveId(ids: string[], fromId: string, toId: string): string[] {
  if (fromId === toId) return ids;
  const from = ids.indexOf(fromId);
  const to = ids.indexOf(toId);
  if (from < 0 || to < 0) return ids;
  const next = [...ids];
  next.splice(from, 1);
  next.splice(to, 0, fromId);
  return next;
}

/**
 * 只重排 orderedIds 裡的項目，其他項目留在原位。
 * 篩選分類後拖曳任務時，用這個保住其他分類的相對順序。
 */
export function reorderSubset<T extends { id: string }>(items: T[], orderedIds: string[]): T[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  const wanted = new Set(orderedIds);
  const queue = orderedIds
    .map((id) => byId.get(id))
    .filter((item): item is T => item !== undefined);
  let index = 0;
  return items.map((item) => (wanted.has(item.id) ? queue[index++] : item));
}

/* ---------- 備份匯入匯出 ---------- */

export type ValidationResult =
  | { ok: true; state: AppState }
  | { ok: false; error: string };

const DIFFICULTIES: Difficulty[] = ["easy", "normal", "hard", "custom"];
const REPEATS: Repeat[] = ["none", "daily", "weekly"];

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** 嚴格校驗並補齊選填欄位；失敗回 null */
export function normalizeState(data: unknown): AppState | null {
  if (!isObj(data)) return null;
  if (data.version !== 1) return null;
  if (typeof data.points !== "number" || !Number.isFinite(data.points) || data.points < 0) return null;
  if (typeof data.level !== "number" || !Number.isInteger(data.level) || data.level < 1) return null;
  if (typeof data.levelExp !== "number" || !Number.isFinite(data.levelExp) || data.levelExp < 0) return null;

  if (!Array.isArray(data.categories) || data.categories.length === 0) return null;
  const categories: Category[] = [];
  for (const c of data.categories) {
    if (!isObj(c) || typeof c.id !== "string" || typeof c.name !== "string" || typeof c.color !== "string") return null;
    categories.push({ id: c.id, name: c.name, color: c.color, locked: c.locked === true });
  }

  if (!Array.isArray(data.tasks)) return null;
  const tasks: Task[] = [];
  for (const t of data.tasks) {
    if (!isObj(t)) return null;
    if (typeof t.id !== "string" || typeof t.title !== "string") return null;
    if (typeof t.categoryId !== "string" || typeof t.points !== "number") return null;
    if (typeof t.done !== "boolean") return null;
    if (t.repeat !== undefined && !REPEATS.includes(t.repeat as Repeat)) return null;
    tasks.push({
      id: t.id,
      title: t.title,
      categoryId: t.categoryId,
      points: t.points,
      difficulty: DIFFICULTIES.includes(t.difficulty as Difficulty)
        ? (t.difficulty as Difficulty)
        : "custom",
      note: typeof t.note === "string" ? t.note : "",
      dueDate: typeof t.dueDate === "string" ? t.dueDate : null,
      repeat: (t.repeat as Repeat) ?? "none",
      important: t.important === true,
      done: t.done,
      cycleKey: typeof t.cycleKey === "string" ? t.cycleKey : null,
      awardedPoints: typeof t.awardedPoints === "number" ? t.awardedPoints : 0,
      awardedExp: typeof t.awardedExp === "number" ? t.awardedExp : 0,
      completedAt: typeof t.completedAt === "string" ? t.completedAt : null,
    });
  }

  if (!Array.isArray(data.rewards)) return null;
  const rewards: Reward[] = [];
  for (const r of data.rewards) {
    if (!isObj(r) || typeof r.id !== "string" || typeof r.name !== "string" || typeof r.points !== "number") return null;
    rewards.push({ id: r.id, name: r.name, points: r.points });
  }

  const redemptions: Redemption[] = Array.isArray(data.redemptions)
    ? data.redemptions.filter(isObj).map((r) => ({
        id: typeof r.id === "string" ? r.id : crypto.randomUUID(),
        rewardName: typeof r.rewardName === "string" ? r.rewardName : "",
        points: typeof r.points === "number" ? r.points : 0,
        at: typeof r.at === "string" ? r.at : new Date().toISOString(),
      }))
    : [];

  const unlockedCats = Array.isArray(data.unlockedCats)
    ? data.unlockedCats.filter((c): c is string => typeof c === "string")
    : [];
  if (!unlockedCats.includes("starlight")) unlockedCats.unshift("starlight");
  const currentCat =
    typeof data.currentCat === "string" && unlockedCats.includes(data.currentCat)
      ? data.currentCat
      : "starlight";

  const achievements = Array.isArray(data.achievements)
    ? data.achievements.filter((a): a is string => typeof a === "string")
    : [];

  const stats = isObj(data.stats)
    ? {
        totalCompleted:
          typeof data.stats.totalCompleted === "number" ? data.stats.totalCompleted : 0,
        totalPointsEarned:
          typeof data.stats.totalPointsEarned === "number" ? data.stats.totalPointsEarned : 0,
      }
    : { totalCompleted: 0, totalPointsEarned: 0 };

  const streakCurrent = typeof data.streakCurrent === "number" ? data.streakCurrent : 0;

  return {
    version: 1,
    points: data.points,
    level: data.level,
    levelExp: data.levelExp,
    streakCurrent,
    streakBest: typeof data.streakBest === "number" ? data.streakBest : streakCurrent,
    lastDoneDate: typeof data.lastDoneDate === "string" ? data.lastDoneDate : null,
    unlockedCats,
    currentCat,
    categories: ensureBuiltinCategories(categories),
    tasks,
    rewards,
    redemptions,
    achievements,
    stats,
  };
}

export function validateBackupText(text: string): ValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "不是有效的 JSON 檔案" };
  }
  if (!isObj(parsed)) return { ok: false, error: "備份格式不正確" };
  if (parsed.app !== BACKUP_APP_ID && parsed.app !== LEGACY_BACKUP_APP_ID) {
    return { ok: false, error: `這不是 ${APP_NAME} 的備份檔` };
  }
  if (parsed.version !== BACKUP_VERSION) {
    return { ok: false, error: `不支援的備份版本（v${String(parsed.version)}）` };
  }
  const state = normalizeState(parsed.data);
  if (!state) return { ok: false, error: "備份內容缺少必要欄位或格式錯誤" };
  return { ok: true, state };
}

export function buildBackup(state: AppState): string {
  return JSON.stringify(
    {
      app: BACKUP_APP_ID,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      data: state,
    },
    null,
    2,
  );
}

/* ---------- 成就 ---------- */

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
}

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  { id: "first_task", name: "初次完成", desc: "第一次完成任務" },
  { id: "streak_3", name: "連續 3 天", desc: "連續 3 天完成任務" },
  { id: "streak_7", name: "連續 7 天", desc: "連續 7 天完成任務" },
  { id: "streak_30", name: "連續 30 天", desc: "連續 30 天完成任務" },
  { id: "new_cat", name: "新夥伴", desc: "解鎖新貓咪" },
  { id: "tasks_10", name: "小有所成", desc: "完成 10 項任務" },
  { id: "tasks_50", name: "任務達人", desc: "完成 50 項任務" },
];

/** 回傳 newly earned（尚未在 achievements 裡）的成就 id */
export function newlyEarnedAchievements(state: AppState): string[] {
  const earned: string[] = [];
  const conds: Array<[string, boolean]> = [
    ["first_task", state.stats.totalCompleted >= 1],
    ["streak_3", state.streakBest >= 3],
    ["streak_7", state.streakBest >= 7],
    ["streak_30", state.streakBest >= 30],
    ["new_cat", state.unlockedCats.length > 1],
    ["tasks_10", state.stats.totalCompleted >= 10],
    ["tasks_50", state.stats.totalCompleted >= 50],
  ];
  for (const [id, ok] of conds) {
    if (ok && !state.achievements.includes(id)) earned.push(id);
  }
  return earned;
}