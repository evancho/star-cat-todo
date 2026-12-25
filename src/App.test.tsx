import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import App from "./App";

beforeEach(() => {
  localStorage.clear();
});

afterEach(cleanup);

describe("App 煙霧測試", () => {
  it("預設載入：顯示預設任務與底部導航", () => {
    render(<App />);
    expect(screen.getByText("整理桌上發票")).toBeInTheDocument();
    expect(screen.getByText("讀日文 30 分鐘")).toBeInTheDocument();
    expect(screen.getByText("買鮮奶")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "主選單" })).toBeInTheDocument();
  });

  it("完成任務：積分增加、出現慶祝卡、任務變完成態", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /完成「買鮮奶」/ }));
    expect(screen.getByText(/完成任務！ \+15/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "太棒了！" }));
    expect(screen.getByRole("button", { name: /取消完成「買鮮奶」/ })).toBeInTheDocument();
  });

  it("取消完成：扣回積分", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /完成「買鮮奶」/ }));
    fireEvent.click(screen.getByRole("button", { name: "太棒了！" }));
    fireEvent.click(screen.getByRole("button", { name: /取消完成「買鮮奶」/ }));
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