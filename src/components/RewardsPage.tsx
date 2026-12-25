import { THEMES, type CatTheme } from "../themes";
import type { AppState, Reward } from "../types";
import { IconPencil, IconPlus, IconStar, IconTrash } from "./icons";

interface Props {
  state: AppState;
  theme: CatTheme;
  onUnlockOrSwitch: (t: CatTheme) => void;
  onRedeem: (r: Reward) => void;
  onAddReward: () => void;
  onEditReward: (r: Reward) => void;
  onDeleteReward: (r: Reward) => void;
}

const REWARD_EMOJI: Array<[RegExp, string]> = [
  [/飲|茶|奶/, "🧋"],
  [/甜|蛋糕|點/, "🍰"],
  [/劇|戲| movie|電影/, "📺"],
  [/禮|物/, "🎁"],
];

function rewardEmoji(name: string): string {
  for (const [re, emoji] of REWARD_EMOJI) {
    if (re.test(name)) return emoji;
  }
  return "🎁";
}

export default function RewardsPage({
  state,
  theme,
  onUnlockOrSwitch,
  onRedeem,
  onAddReward,
  onEditReward,
  onDeleteReward,
}: Props) {
  const unlockable = THEMES.filter((t) => t.price > 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">獎勵兌換所</h1>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1.5 text-sm font-bold text-amber-700">
          <IconStar className="h-4 w-4" />
          {state.points.toLocaleString()}
        </span>
      </div>

      {/* 貓咪對話框 */}
      <div className="flex items-center gap-3 rounded-3xl bg-white/85 p-3 shadow-sm">
        <img
          src={theme.idleImg}
          alt={theme.name}
          className="h-16 w-16 shrink-0 object-contain"
        />
        <div
          className="relative flex-1 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-sm font-medium"
          style={{ background: "color-mix(in srgb, var(--primary) 12%, white)" }}
        >
          {theme.line}
        </div>
      </div>

      {/* 解鎖貓咪夥伴 */}
      <section aria-labelledby="unlock-heading">
        <h2 id="unlock-heading" className="text-base font-bold">
          解鎖貓咪夥伴
        </h2>
        <p className="mb-2 mt-1 text-xs text-gray-500">300 ★ 可任選解鎖一隻</p>
        <div className="grid grid-cols-2 gap-2.5">
          {unlockable.map((t) => {
            const unlocked = state.unlockedCats.includes(t.id);
            const current = state.currentCat === t.id;
            const affordable = state.points >= t.price;
            return (
              <div
                key={t.id}
                className="flex flex-col items-center rounded-2xl bg-white/90 p-3 text-center shadow-sm"
              >
                <img
                  src={t.idleImg}
                  alt={t.name}
                  className={`h-20 w-20 object-contain ${unlocked ? "" : "opacity-70"}`}
                />
                <div className="mt-1 text-sm font-bold">{t.name}</div>
                <div className="text-xs opacity-60">{t.title}</div>
                <div className="mt-1.5 flex gap-1" aria-label="主題配色">
                  {[t.bg, t.primary, "#F5C451", t.text].map((c, i) => (
                    <span
                      key={i}
                      className="h-3 w-3 rounded-full border border-black/10"
                      style={{ background: c }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onUnlockOrSwitch(t)}
                  disabled={current || (!unlocked && !affordable)}
                  aria-label={
                    current
                      ? `${t.name}（使用中的主題）`
                      : unlocked
                        ? `切換為${t.name}`
                        : `解鎖${t.name}，需要 ${t.price} 積分`
                  }
                  className="mt-2 w-full rounded-full py-1.5 text-xs font-bold disabled:opacity-40"
                  style={
                    current
                      ? { background: "rgb(0 0 0 / 0.06)", color: "inherit" }
                      : unlocked
                        ? { background: "color-mix(in srgb, var(--primary) 15%, white)", color: "var(--primary)" }
                        : { background: "var(--primary)", color: "white" }
                  }
                >
                  {current ? "使用中" : unlocked ? "切換主題" : `${t.price} ★ 解鎖`}
                </button>
                {!unlocked && !affordable && !current && (
                  <div className="mt-1 text-[11px] text-gray-400">
                    還差 {t.price - state.points} ★
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 可兌換獎勵 */}
      <section aria-labelledby="rewards-heading">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="rewards-heading" className="text-base font-bold">
            可兌換獎勵
          </h2>
          <button
            type="button"
            onClick={onAddReward}
            className="inline-flex items-center gap-1 rounded-full border border-dashed border-black/15 px-3 py-1.5 text-xs font-medium text-gray-500"
          >
            <IconPlus className="h-3.5 w-3.5" />
            自訂我的獎勵
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {state.rewards.map((r) => {
            const affordable = state.points >= r.points;
            return (
              <div
                key={r.id}
                className="flex flex-col items-center rounded-2xl bg-white/90 p-3 text-center shadow-sm"
              >
                <div className="text-3xl" aria-hidden="true">
                  {rewardEmoji(r.name)}
                </div>
                <div className="mt-1 line-clamp-2 min-h-8 text-sm font-bold">{r.name}</div>
                <div className="mt-0.5 inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                  <IconStar className="h-3 w-3" />
                  {r.points}
                </div>
                <div className="mt-2 flex w-full gap-1.5">
                  <button
                    type="button"
                    onClick={() => onRedeem(r)}
                    disabled={!affordable}
                    aria-label={`兌換「${r.name}」，需要 ${r.points} 積分`}
                    className="flex-1 rounded-full py-1.5 text-xs font-bold text-white disabled:opacity-40"
                    style={{ background: "var(--primary)" }}
                  >
                    兌換
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditReward(r)}
                    aria-label={`編輯獎勵「${r.name}」`}
                    className="rounded-full bg-black/5 px-2 text-gray-400"
                  >
                    <IconPencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReward(r)}
                    aria-label={`刪除獎勵「${r.name}」`}
                    className="rounded-full bg-black/5 px-2 text-gray-400"
                  >
                    <IconTrash className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 兌換紀錄 */}
      {state.redemptions.length > 0 && (
        <section aria-labelledby="history-heading">
          <h2 id="history-heading" className="mb-2 text-base font-bold">
            兌換紀錄
          </h2>
          <ul className="flex flex-col gap-1.5">
            {state.redemptions.slice(-5).reverse().map((h) => (
              <li
                key={h.id}
                className="flex items-center justify-between rounded-xl bg-white/70 px-3.5 py-2 text-sm"
              >
                <span>{h.rewardName}</span>
                <span className="text-xs text-gray-400">
                  -{h.points} ★ ・ {h.at.slice(0, 10)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}