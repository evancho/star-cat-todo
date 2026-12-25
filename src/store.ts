import { defaultState, normalizeState } from "./logic";
import { STORAGE_KEY } from "./types";
import type { AppState } from "./types";

/** 讀取 localStorage；資料損毀時回傳預設資料（不無條件覆蓋，匯入功能可控） */
export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const state = normalizeState(JSON.parse(raw));
    return state ?? defaultState();
  } catch {
    return defaultState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 儲存空間不足等非致命錯誤：忽略，不中斷使用
  }
}