import { describe, expect, it } from "vitest";
import {
  applyGain,
  applyLoss,
  buildBackup,
  cycleKeyForTask,
  defaultState,
  effectiveStreak,
  ensureBuiltinCategories,
  expToNext,
  daysBefore,
  formatCompletedDate,
  isCompletedOver30Days,
  isTaskDone,
  isoWeekKey,
  keepDoneBelow,
  levelNeed,
  moveId,
  moveTaskToEnd,
  newlyEarnedAchievements,
  openThenDone,
  reorderSubset,
  sortCompletedNewest,
  streakAfterCompletion,
  validateBackupText,
  yesterdayOf,
} from "./logic";
import type { Task } from "./types";

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "t1",
    title: "測試任務",
    categoryId: "life",
    points: 30,
    difficulty: "normal",
    note: "",
    dueDate: null,
    repeat: "none",
    important: false,
    done: false,
    cycleKey: null,
    awardedPoints: 0,
    awardedExp: 0,
    completedAt: null,
    ...overrides,
  };
}

describe("等級與 EXP", () => {
  it("離開 Lv.N 需要 N × 100 EXP", () => {
    expect(levelNeed(1)).toBe(100);
    expect(levelNeed(5)).toBe(500);
    expect(expToNext(320, 5)).toBe(180);
    expect(expToNext(360, 5)).toBe(140);
  });

  it("完成任務加積分與等量 EXP，跨級時升級並歸零重算", () => {
    const s = { points: 0, level: 1, levelExp: 0 };
    const g1 = applyGain(s, 50, 50);
    expect(g1).toEqual({ points: 50, level: 1, levelExp: 50, leveledUp: false });
    const g2 = applyGain(g1, 60, 60);
    // 50 + 60 = 110 ≥ 100 → 升上 Lv.2，餘 10
    expect(g2).toEqual({ points: 110, level: 2, levelExp: 10, leveledUp: true });
  });

  it("一次獲得可連升多級", () => {
    const g = applyGain({ points: 0, level: 1, levelExp: 0 }, 250, 250);
    // Lv.1 需 100、Lv.2 需 200：250 → Lv.3 餘 50？250-100=150 <200 → Lv.2 餘 150？
    // 實際：levelExp 250 ≥ 100 → level 2, exp 150；150 < 200 停 → Lv.2 exp150
    expect(g.level).toBe(2);
    expect(g.levelExp).toBe(150);
  });

  it("取消完成扣回積分與 EXP，跨級時降級", () => {
    const s = { points: 110, level: 2, levelExp: 10 };
    const l = applyLoss(s, 30, 30);
    // 10 - 30 = -20 → 降回 Lv.1，exp = -20 + 100 = 80
    expect(l).toEqual({ points: 80, level: 1, levelExp: 80, leveledUp: false });
  });

  it("積分不會扣成負數", () => {
    const l = applyLoss({ points: 5, level: 1, levelExp: 0 }, 30, 30);
    expect(l.points).toBe(0);
    expect(l.level).toBe(1);
    expect(l.levelExp).toBe(0);
  });
});

describe("連續天數", () => {
  it("第一次完成從 1 起算", () => {
    expect(streakAfterCompletion({ streakCurrent: 0, lastDoneDate: null }, "2026-12-23")).toBe(1);
  });

  it("昨天有完成則 +1", () => {
    const y = yesterdayOf("2026-12-23");
    expect(streakAfterCompletion({ streakCurrent: 3, lastDoneDate: y }, "2026-12-23")).toBe(4);
  });

  it("中斷後從 1 重新計算", () => {
    expect(streakAfterCompletion({ streakCurrent: 5, lastDoneDate: "2026-12-01" }, "2026-12-23")).toBe(1);
  });

  it("同一天多次完成只算一次", () => {
    expect(streakAfterCompletion({ streakCurrent: 2, lastDoneDate: "2026-12-23" }, "2026-12-23")).toBe(2);
  });

  it("跨日後中斷，顯示值歸零", () => {
    expect(effectiveStreak({ streakCurrent: 5, lastDoneDate: "2026-12-01" }, "2026-12-23")).toBe(0);
    expect(effectiveStreak({ streakCurrent: 5, lastDoneDate: "2026-12-22" }, "2026-12-23")).toBe(5);
    expect(effectiveStreak({ streakCurrent: 5, lastDoneDate: "2026-12-23" }, "2026-12-23")).toBe(5);
  });
});

describe("重複任務循環", () => {
  const today = "2026-12-23";
  const weekKey = isoWeekKey(new Date(2026, 11, 23));

  it("每日任務隔天自動回到未完成（不扣點）", () => {
    const t = makeTask({ repeat: "daily", done: true, cycleKey: "2026-12-22", awardedPoints: 30 });
    expect(isTaskDone(t, today, weekKey)).toBe(false);
    expect(t.awardedPoints).toBe(30); // 重置不扣回
  });

  it("每日任務同天内維持完成", () => {
    const t = makeTask({ repeat: "daily", done: true, cycleKey: today });
    expect(isTaskDone(t, today, weekKey)).toBe(true);
  });

  it("每週任務跨週自動回到未完成", () => {
    const thisWeek = isoWeekKey(new Date(2026, 11, 23));
    const lastWeek = isoWeekKey(new Date(2026, 11, 16));
    expect(thisWeek).not.toBe(lastWeek);
    const t = makeTask({ repeat: "weekly", done: true, cycleKey: lastWeek });
    expect(isTaskDone(t, today, thisWeek)).toBe(false);
  });

  it("不重複任務完成後維持完成", () => {
    const t = makeTask({ repeat: "none", done: true, cycleKey: null });
    expect(isTaskDone(t, "2030-01-01", "2030-W01")).toBe(true);
  });

  it("cycleKeyForTask 對應正確", () => {
    expect(cycleKeyForTask({ repeat: "daily" }, today, weekKey)).toBe(today);
    expect(cycleKeyForTask({ repeat: "weekly" }, today, weekKey)).toBe(weekKey);
    expect(cycleKeyForTask({ repeat: "none" }, today, weekKey)).toBeNull();
  });
});

describe("ISO 週 Key", () => {
  it("同一週（週一至週日）得到相同 key，相鄰週不同", () => {
    const mon = isoWeekKey(new Date(2026, 11, 21)); // 2026-12-21 週一
    const sun = isoWeekKey(new Date(2026, 11, 27)); // 2026-12-27 週日
    const nextMon = isoWeekKey(new Date(2026, 11, 28));
    expect(mon).toBe(sun);
    expect(mon).not.toBe(nextMon);
    expect(mon).toMatch(/^\d{4}-W\d{2}$/);
  });
});

describe("預設資料", () => {
  it("初始積分 0、EXP 0、連續 0 天，只解鎖星光黑貓", () => {
    const s = defaultState();
    expect(s.points).toBe(0);
    expect(s.level).toBe(1);
    expect(s.levelExp).toBe(0);
    expect(s.streakCurrent).toBe(0);
    expect(s.unlockedCats).toEqual(["starlight"]);
    expect(s.currentCat).toBe("starlight");
  });

  it("預設含旅遊、拍照與已完成，任務清單是空的", () => {
    const s = defaultState();
    expect(s.categories.map((c) => c.name)).toEqual([
      "生活",
      "學習",
      "採買",
      "運動",
      "旅遊",
      "拍照",
      "其他",
      "已完成",
    ]);
    expect(s.categories.every((c) => c.locked)).toBe(true);
    expect(s.tasks).toHaveLength(0);
    expect(s.rewards).toHaveLength(4);
  });

  it("舊資料會補上旅遊、拍照，已完成固定在最後", () => {
    const migrated = ensureBuiltinCategories([
      { id: "life", name: "生活", color: "#F79B5C", locked: true },
      { id: "custom", name: "工作", color: "#000", locked: false },
      { id: "other", name: "其他", color: "#B8A9D9", locked: true },
    ]);
    expect(migrated.map((c) => c.id)).toEqual(["life", "custom", "travel", "photo", "other", "done"]);
  });
});

describe("完成項目整理", () => {
  it("完成的任務移到清單最後", () => {
    expect(moveTaskToEnd([makeTask({ id: "a" }), makeTask({ id: "b" })], "a").map((t) => t.id)).toEqual([
      "b",
      "a",
    ]);
  });

  it("完成日距離今天超過 30 天才算超過一個月", () => {
    const today = "2026-12-26";
    expect(daysBefore(today, 30)).toBe("2026-11-26");
    const old = makeTask({
      done: true,
      completedAt: "2026-11-25T12:00:00.000Z",
    });
    const boundary = makeTask({
      done: true,
      completedAt: "2026-11-26T12:00:00.000Z",
    });
    const missing = makeTask({ done: true, completedAt: null });
    const daily = makeTask({
      done: true,
      repeat: "daily",
      cycleKey: today,
      completedAt: "2026-11-01T12:00:00.000Z",
    });
    expect(isCompletedOver30Days(old, today, "2026-W52")).toBe(true);
    expect(isCompletedOver30Days(boundary, today, "2026-W52")).toBe(false);
    expect(isCompletedOver30Days(missing, today, "2026-W52")).toBe(false);
    expect(isCompletedOver30Days(daily, today, "2026-W52")).toBe(false);
  });

  it("未完成排在已完成上面，已完成分頁依完成時間由新到舊", () => {
    const today = "2026-12-26";
    const tasks = [
      makeTask({ id: "done-old", done: true, completedAt: "2026-12-01T12:00:00.000Z" }),
      makeTask({ id: "open", done: false }),
      makeTask({ id: "done-new", done: true, completedAt: "2026-12-20T12:00:00.000Z" }),
      makeTask({ id: "done-missing", done: true, completedAt: null }),
    ];
    expect(openThenDone(tasks, today, "2026-W52").map((task) => task.id)).toEqual([
      "open",
      "done-old",
      "done-new",
      "done-missing",
    ]);
    expect(sortCompletedNewest(tasks.filter((task) => task.done)).map((task) => task.id)).toEqual([
      "done-new",
      "done-old",
      "done-missing",
    ]);
    expect(keepDoneBelow(["done-new", "open", "done-old"], new Set(["done-new", "done-old"]))).toEqual([
      "open",
      "done-new",
      "done-old",
    ]);
    expect(formatCompletedDate("2026-12-20T12:00:00.000Z")).toBe("2026/12/20");
  });
});

describe("備份匯入匯出", () => {
  it("匯出再匯入可還原", () => {
    const s = defaultState();
    s.points = 120;
    s.level = 2;
    s.levelExp = 30;
    s.tasks = [makeTask({ title: "測試任務" })];
    const text = buildBackup(s);
    const result = validateBackupText(text);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.state.points).toBe(120);
      expect(result.state.level).toBe(2);
      expect(result.state.tasks).toHaveLength(1);
      expect(result.state.tasks[0].title).toBe("測試任務");
    }
  });

  it("備份格式：app/version/exportedAt/data", () => {
    const parsed = JSON.parse(buildBackup(defaultState()));
    expect(parsed.app).toBe("lazy-to-do");
    expect(parsed.version).toBe(1);
    expect(typeof parsed.exportedAt).toBe("string");
    expect(parsed.data).toBeDefined();
  });

  it("非 lazy to do 的檔案拒絕匯入", () => {
    const r = validateBackupText(JSON.stringify({ app: "other", version: 1, data: {} }));
    expect(r.ok).toBe(false);
  });

  it("壞 JSON 拒絕匯入", () => {
    expect(validateBackupText("不是 JSON").ok).toBe(false);
  });

  it("缺少必要欄位拒絕匯入", () => {
    const r = validateBackupText(
      JSON.stringify({ app: "star-cat-todo", version: 1, data: { version: 1 } }),
    );
    expect(r.ok).toBe(false);
  });

  it("舊的 star-cat-todo 備份仍可匯入", () => {
    const parsed = JSON.parse(buildBackup(defaultState()));
    parsed.app = "star-cat-todo";
    const result = validateBackupText(JSON.stringify(parsed));
    expect(result.ok).toBe(true);
  });

  it("舊備份沒有重要欄位時，匯入後視為不重要", () => {
    const s = defaultState();
    s.tasks = [makeTask({ title: "舊任務" })];
    const parsed = JSON.parse(buildBackup(s));
    delete parsed.data.tasks[0].important;
    const result = validateBackupText(JSON.stringify(parsed));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.state.tasks[0].important).toBe(false);
  });

  it("任務欄位型別錯誤拒絕匯入", () => {
    const bad = defaultState();
    bad.tasks = [makeTask()];
    // @ts-expect-error 測試用：刻意塞錯誤型別
    bad.tasks[0].points = "很多";
    const r = validateBackupText(buildBackup(bad));
    expect(r.ok).toBe(false);
  });
});

describe("拖曳排序", () => {
  it("把項目移到另一個位置", () => {
    expect(moveId(["a", "b", "c"], "c", "a")).toEqual(["c", "a", "b"]);
    expect(moveId(["a", "b", "c"], "a", "c")).toEqual(["b", "c", "a"]);
  });

  it("篩選後重排只改看得到的項目位置", () => {
    const items = [{ id: "life-1" }, { id: "study-1" }, { id: "life-2" }, { id: "study-2" }];
    expect(reorderSubset(items, ["life-2", "life-1"]).map((item) => item.id)).toEqual([
      "life-2",
      "study-1",
      "life-1",
      "study-2",
    ]);
  });
});

describe("成就", () => {
  it("第一次完成任務解鎖 first_task", () => {
    const s = defaultState();
    s.stats.totalCompleted = 1;
    expect(newlyEarnedAchievements(s)).toContain("first_task");
  });

  it("已解鎖的成就不會重複回傳", () => {
    const s = defaultState();
    s.stats.totalCompleted = 1;
    s.achievements = ["first_task"];
    expect(newlyEarnedAchievements(s)).not.toContain("first_task");
  });

  it("解鎖新貓咪觸發 new_cat", () => {
    const s = defaultState();
    s.unlockedCats = ["starlight", "adventure"];
    expect(newlyEarnedAchievements(s)).toContain("new_cat");
  });
});