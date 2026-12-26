import { useRef, type ChangeEvent, type CSSProperties } from "react";
import { ACHIEVEMENT_DEFS, expToNext } from "../logic";
import { THEMES } from "../themes";
import type { AppState } from "../types";
import { IconCheck, IconDownload, IconLock, IconStar, IconUpload } from "./icons";

interface Props {
  state: AppState;
  onSwitchCat: (id: string) => void;
  onExport: () => void;
  onImportText: (text: string, fileName: string) => void;
  onReset: () => void;
}

export default function AchievementsPage({ state, onSwitchCat, onExport, onImportText, onReset }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((text) => onImportText(text, file.name)).catch(() => onImportText("", ""));
    e.target.value = "";
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-extrabold">成就・我的</h1>

      {/* 已解鎖貓咪 */}
      <section aria-labelledby="cats-heading">
        <h2 id="cats-heading" className="mb-2 text-base font-bold">
          我的貓咪夥伴
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {THEMES.map((t) => {
            const unlocked = state.unlockedCats.includes(t.id);
            const current = state.currentCat === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => unlocked && onSwitchCat(t.id)}
                disabled={!unlocked}
                aria-label={
                  unlocked ? `切換為${t.name}（${t.title}）` : `${t.name}（未解鎖，需要 ${t.price} ★）`
                }
                aria-pressed={current}
                className={`flex flex-col items-center rounded-2xl bg-white/90 p-2 shadow-sm ${
                  current ? "ring-2" : ""
                } ${unlocked ? "" : "opacity-50"}`}
                style={current ? ({ "--tw-ring-color": "var(--primary)" } as CSSProperties) : undefined}
              >
                <img
                  src={t.idleImg}
                  alt=""
                  className={`h-14 w-14 object-contain ${unlocked ? "" : "grayscale"}`}
                />
                <span className="mt-0.5 text-[11px] font-bold">{t.title}</span>
                {!unlocked && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] text-gray-400">
                    <IconLock className="h-2.5 w-2.5" />
                    {t.price}★
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 統計 */}
      <section aria-labelledby="stats-heading" className="rounded-2xl bg-white/90 p-4 shadow-sm">
        <h2 id="stats-heading" className="text-base font-bold">
          統計
        </h2>
        <dl className="mt-2 grid grid-cols-3 gap-2 text-center">
          <div>
            <dt className="text-xs text-gray-500">完成任務數</dt>
            <dd className="mt-0.5 text-lg font-extrabold">{state.stats.totalCompleted}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-500">累積積分</dt>
            <dd className="mt-0.5 inline-flex items-center gap-0.5 text-lg font-extrabold text-amber-600">
              <IconStar className="h-4 w-4" />
              {state.stats.totalPointsEarned.toLocaleString()}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-gray-500">最高連續天數</dt>
            <dd className="mt-0.5 text-lg font-extrabold">{state.streakBest}</dd>
          </div>
        </dl>
        <div className="mt-3 rounded-xl bg-black/[0.03] px-3 py-2 text-sm">
          目前 Lv.{state.level} ・ 距離下一級還差 {expToNext(state.levelExp, state.level)} EXP
        </div>
      </section>

      {/* 成就列表 */}
      <section aria-labelledby="ach-heading">
        <h2 id="ach-heading" className="mb-2 text-base font-bold">
          成就
        </h2>
        <ul className="flex flex-col gap-2">
          {ACHIEVEMENT_DEFS.map((a) => {
            const earned = state.achievements.includes(a.id);
            return (
              <li
                key={a.id}
                className={`flex items-center gap-3 rounded-2xl p-3 shadow-sm ${
                  earned ? "bg-white/95" : "bg-white/50"
                }`}
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white"
                  style={{
                    background: earned ? "var(--primary)" : "rgb(0 0 0 / 0.12)",
                  }}
                  aria-hidden="true"
                >
                  {earned ? <IconCheck className="h-5 w-5" /> : <IconLock className="h-4.5 w-4.5" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm font-bold ${earned ? "" : "text-gray-400"}`}>
                    {a.name}
                  </span>
                  <span className="block text-xs text-gray-400">{a.desc}</span>
                </span>
                <span className="sr-only">{earned ? "已解鎖" : "未解鎖"}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 資料管理 */}
      <section aria-labelledby="data-heading" className="flex flex-col gap-2">
        <h2 id="data-heading" className="text-base font-bold">
          資料管理
        </h2>
        <button
          type="button"
          onClick={onExport}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/90 py-3 text-sm font-bold shadow-sm"
        >
          <IconDownload className="h-4.5 w-4.5" />
          匯出 JSON 備份
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/90 py-3 text-sm font-bold shadow-sm"
        >
          <IconUpload className="h-4.5 w-4.5" />
          匯入 JSON 備份
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleFile}
          aria-label="選擇備份檔"
        />
        <button
          type="button"
          onClick={onReset}
          className="mt-1 rounded-2xl bg-red-50 py-3 text-sm font-bold text-red-500"
        >
          重設資料
        </button>
      </section>
    </div>
  );
}