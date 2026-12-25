import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import App from "./App";
import { daysBefore, defaultState, todayStr } from "./logic";
import { STORAGE_KEY } from "./types";
import type { Task } from "./types";

beforeEach(() => {
  localStorage.clear();
});

afterEach(cleanup);

/** 寫一筆測試任務進 localStorage（預設任務清單已清空，煙霧測試需自備資料） */
function makeSeedTask(title: string, points = 15): Task {
  return {
    id: crypto.randomUUID(),
    title,
    categoryId: "life",
    points,
    difficulty: "custom",
    note: "",
    dueDate: null,
    repeat: "none",
    important: false,
    done: false,
    cycleKey: null,
    awardedPoints: 0,
    awardedExp: 0,
    completedAt: null,
  };
}

function seedWithTask(title: string, points: number): void {
  const s = defaultState();
  s.tasks = [makeSeedTask(title, points)];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

describe("App 煙霧測試", () => {
  it("預設載入：任務清單是空的、顯示底部導航", () => {
    render(<App />);
    expect(screen.getByText(/這裡還沒有任務/)).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "主選單" });
    expect(nav).toBeInTheDocument();
    // 內容再短，分頁列也要留在畫面底部，不能跟著內容浮在中間
    expect(nav.className).not.toMatch(/\bsticky\b/);
    expect(nav.className).toMatch(/\bfixed\b/);
    expect(nav.parentElement?.className).toMatch(/\bapp-shell\b/);
  });

  it("完成任務：積分增加、出現慶祝卡、任務變完成態", () => {
    seedWithTask("買鮮奶", 15);
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /完成「買鮮奶」/ }));
    expect(screen.getByText(/完成任務！ \+15/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "太棒了！" }));
    const title = screen.getByText("買鮮奶");
    expect(title.className).toMatch(/line-through/);
    expect(screen.getByRole("button", { name: /取消完成「買鮮奶」/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "已完成" }));
    expect(screen.getByRole("button", { name: /取消完成「買鮮奶」/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "編輯任務「買鮮奶」" })).toHaveTextContent("生活");
  });

  it("取消完成：扣回積分", () => {
    seedWithTask("買鮮奶", 15);
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /完成「買鮮奶」/ }));
    fireEvent.click(screen.getByRole("button", { name: "太棒了！" }));
    fireEvent.click(screen.getByRole("tab", { name: "已完成" }));
    fireEvent.click(screen.getByRole("button", { name: /取消完成「買鮮奶」/ }));
    fireEvent.click(screen.getByRole("tab", { name: "全部" }));
    // 回到未完成態，可再次完成
    expect(screen.getByRole("button", { name: /完成「買鮮奶」/ })).toBeInTheDocument();
  });

  it("切換到獎勵頁：顯示獎勵兌換所與預設獎勵", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "獎勵" }));
    expect(screen.getByText("獎勵兌換所")).toBeInTheDocument();
    expect(screen.getByText("喝一杯手搖飲")).toBeInTheDocument();
    expect(screen.getByText("解鎖貓咪夥伴")).toBeInTheDocument();
  });

  it("積分不足時不能兌換獎勵", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "獎勵" }));
    const redeem = screen.getByRole("button", { name: /兌換「喝一杯手搖飲」/ });
    expect(redeem).toBeDisabled();
  });

  it("再次按新增任務時，表單標題是空白", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "新增任務" }));
    const titleInput = document.getElementById("tf-title") as HTMLInputElement;
    fireEvent.change(titleInput, { target: { value: "買鮮奶" } });
    fireEvent.change(document.getElementById("tf-note") as HTMLTextAreaElement, {
      target: { value: "記得帶袋子" },
    });
    fireEvent.click(screen.getByRole("button", { name: "加入任務清單" }));
    expect(screen.getByText("買鮮奶")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "新增任務" }));
    expect(document.getElementById("tf-title")).toHaveValue("");
    expect(document.getElementById("tf-note")).toHaveValue("");
  });

  it("再次打開新增分類或新增獎勵時，表單是空白", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "新增分類" }));
    fireEvent.change(document.getElementById("cf-name") as HTMLInputElement, {
      target: { value: "工作" },
    });
    fireEvent.click(screen.getByRole("button", { name: "取消" }));
    fireEvent.click(screen.getByRole("button", { name: "新增分類" }));
    expect(document.getElementById("cf-name")).toHaveValue("");

    fireEvent.click(screen.getByRole("button", { name: "取消" }));
    fireEvent.click(screen.getByRole("button", { name: "獎勵" }));
    fireEvent.click(screen.getByRole("button", { name: "自訂我的獎勵" }));
    fireEvent.change(document.getElementById("rf-name") as HTMLInputElement, {
      target: { value: "看電影" },
    });
    fireEvent.click(screen.getByRole("button", { name: "取消" }));
    fireEvent.click(screen.getByRole("button", { name: "自訂我的獎勵" }));
    expect(document.getElementById("rf-name")).toHaveValue("");
  });

  it("篩選分類後新增任務，預設就是該分類，且不會多出分類表單", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("tab", { name: "學習" }));
    fireEvent.click(screen.getByRole("button", { name: "新增任務" }));
    expect(document.getElementById("tf-category")).toHaveValue("study");
    fireEvent.click(screen.getByRole("button", { name: "取消" }));
    fireEvent.click(screen.getByRole("button", { name: "新增任務" }));
    expect(document.querySelectorAll("#cf-name")).toHaveLength(1);
    expect(document.querySelectorAll("dialog")).toHaveLength(5);
  });

  it("勾選重要後，任務標題加粗並變成紅色", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "新增任務" }));
    fireEvent.change(document.getElementById("tf-title") as HTMLInputElement, {
      target: { value: "交報告" },
    });
    fireEvent.click(document.getElementById("tf-important") as HTMLInputElement);
    fireEvent.click(screen.getByRole("button", { name: "加入任務清單" }));
    const title = screen.getByText("交報告");
    expect(title.className).toMatch(/font-bold/);
    expect(title.className).toMatch(/text-red-600/);
  });

  it("解鎖貓咪夥伴都是 300 星，而且可以任選一隻", () => {
    const s = defaultState();
    s.points = 300;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "獎勵" }));
    expect(screen.getByText("300 ★ 可任選解鎖一隻")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "解鎖糰子三花貓，需要 300 積分" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "解鎖麻糬布偶貓，需要 300 積分" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "解鎖燕尾賓士貓，需要 300 積分" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "解鎖雪板白貓，需要 300 積分" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "解鎖糰子三花貓，需要 300 積分" }));
    fireEvent.click(screen.getByRole("button", { name: "解鎖" }));
    expect(screen.getByRole("button", { name: "糰子三花貓（使用中的主題）" })).toBeInTheDocument();
  });

  it("任務頁看得到旅遊、拍照與已完成，新增表單不含已完成", () => {
    render(<App />);
    expect(screen.getByRole("tab", { name: "旅遊" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "拍照" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "已完成" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "新增任務" }));
    const options = [...document.querySelectorAll("#tf-category option")].map((option) => option.textContent);
    expect(options).toContain("旅遊");
    expect(options).toContain("拍照");
    expect(options).not.toContain("已完成");
  });

  it("超過 30 天的一次性任務可批次刪除，且不扣積分", () => {
    const today = todayStr();
    const oldDay = daysBefore(today, 31);
    const s = defaultState();
    s.points = 40;
    s.level = 2;
    s.levelExp = 10;
    s.streakCurrent = 3;
    s.stats = { totalCompleted: 4, totalPointsEarned: 40 };
    s.achievements = ["first_task"];
    s.tasks = [
      {
        ...makeSeedTask("舊任務"),
        done: true,
        completedAt: `${oldDay}T12:00:00`,
        awardedPoints: 15,
      },
      {
        ...makeSeedTask("新完成"),
        done: true,
        completedAt: `${today}T12:00:00`,
        awardedPoints: 15,
      },
      {
        ...makeSeedTask("每日舊任務"),
        repeat: "daily",
        cycleKey: today,
        done: true,
        completedAt: `${oldDay}T12:00:00`,
        awardedPoints: 15,
      },
      {
        ...makeSeedTask("沒有日期"),
        done: true,
        completedAt: null,
        awardedPoints: 15,
      },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    render(<App />);
    fireEvent.click(screen.getByRole("tab", { name: "已完成" }));
    const titles = screen.getAllByRole("button", { name: /編輯任務/ }).map((button) => button.textContent);
    expect(titles[0]).toContain("新完成");
    expect(screen.getByText(today.replaceAll("-", "/"))).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "清理" }));
    fireEvent.click(screen.getByRole("button", { name: "勾選超過一個月（30 天）" }));
    expect(screen.getByRole("checkbox", { name: "選取「舊任務」" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "選取「新完成」" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "選取「沒有日期」" })).not.toBeChecked();
    expect(screen.queryByRole("checkbox", { name: "選取「每日舊任務」" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "選取「新完成」" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "選取「新完成」" }));
    fireEvent.click(screen.getByRole("button", { name: "刪除已選（1 筆）" }));
    fireEvent.click(screen.getByRole("button", { name: "刪除" }));
    expect(screen.queryByText("舊任務")).not.toBeInTheDocument();
    expect(screen.getByText("新完成")).toBeInTheDocument();
    expect(screen.getByText("每日舊任務")).toBeInTheDocument();
    expect(screen.getByText("沒有日期")).toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as {
      points: number;
      level: number;
      levelExp: number;
      streakCurrent: number;
      achievements: string[];
      stats: { totalCompleted: number };
    };
    expect(saved.points).toBe(40);
    expect(saved.level).toBe(2);
    expect(saved.levelExp).toBe(10);
    expect(saved.streakCurrent).toBe(3);
    expect(saved.achievements).toEqual(["first_task"]);
    expect(saved.stats.totalCompleted).toBe(4);
  });

  it("新增分類後，任務頁膠囊列看得到新分類", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "新增分類" }));
    // 多個表單dialog同為DOM節點，用 id 定位避免歧義
    const nameInput = document.getElementById("cf-name")!;
    fireEvent.change(nameInput, { target: { value: "工作" } });
    fireEvent.submit(nameInput.closest("form")!);
    expect(screen.getByRole("tab", { name: "工作" })).toBeInTheDocument();
  });
});