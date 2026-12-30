import { effectiveStreak, levelNeed } from "../logic";
import type { CatTheme } from "../themes";
import type { AppState } from "../types";
import { IconFlame, IconStar } from "./icons";

interface Props {
  state: AppState;
  theme: CatTheme;
  today: string;
}

export default function StatusCard({ state, theme, today }: Props) {
  const need = levelNeed(state.level);
  const pct = Math.min(100, Math.round((state.levelExp / need) * 100));
  const streak = effectiveStreak(state, today);

  const cat = (
    <img
      src={theme.idleImg}
      alt={`${theme.name}（${theme.title}）`}
      className="h-24 w-24 shrink-0 object-contain"
    />
  );

  const info = (
    <div className="min-w-0 flex-1">
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-extrabold">Lv.{state.level}</span>
        {!theme.titleVertical && (
          <span className="text-sm font-medium opacity-70">{theme.title}</span>
        )}
      </div>
      <div
        className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-black/5"
        role="progressbar"
        aria-valuenow={state.levelExp}
        aria-valuemin={0}
        aria-valuemax={need}
        aria-label={`EXP ${state.levelExp}/${need}`}
      >
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, background: "var(--primary)" }}
        />
      </div>
      <div className="mt-1 text-xs opacity-60">
        EXP {state.levelExp}/{need}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
          <IconStar className="h-3.5 w-3.5" />
          {state.points.toLocaleString()}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-orange-100 px-2.5 py-1 text-xs font-bold text-orange-700">
          <IconFlame className="h-3.5 w-3.5" />
          {streak} 天
        </span>
      </div>
    </div>
  );

  return (
    <section
      aria-label="目前狀態"
      className="flex items-center gap-3 rounded-3xl bg-white/85 p-4 shadow-sm"
    >
      {theme.titleVertical && (
        <div
          className="flex h-24 w-8 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl text-sm font-bold leading-none text-white"
          style={{ background: "var(--primary)" }}
          aria-label={theme.title}
        >
          {Array.from(theme.title).map((char, index) => (
            <span key={`${char}-${index}`} aria-hidden="true">
              {char}
            </span>
          ))}
        </div>
      )}
      {theme.statusSide === "left" && cat}
      {info}
      {theme.statusSide === "right" && cat}
    </section>
  );
}