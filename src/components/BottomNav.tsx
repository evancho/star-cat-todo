import type { ReactElement } from "react";
import {
  IconAchievements,
  IconCategories,
  IconRewards,
  IconTasks,
} from "./icons";

export type Tab = "tasks" | "categories" | "rewards" | "me";

const TABS: Array<{ id: Tab; label: string; Icon: (p: { className?: string }) => ReactElement }> = [
  { id: "tasks", label: "任務", Icon: IconTasks },
  { id: "categories", label: "分類", Icon: IconCategories },
  { id: "rewards", label: "獎勵", Icon: IconRewards },
  { id: "me", label: "成就", Icon: IconAchievements },
];

interface Props {
  tab: Tab;
  onChange: (tab: Tab) => void;
}

export default function BottomNav({ tab, onChange }: Props) {
  return (
    <nav
      aria-label="主選單"
      className="fixed bottom-0 left-1/2 z-20 w-full max-w-[430px] -translate-x-1/2 border-t border-black/5 bg-white/92 backdrop-blur"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex">
        {TABS.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={active ? "page" : undefined}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
                active ? "" : "text-gray-400"
              }`}
              style={active ? { color: "var(--primary)" } : undefined}
            >
              <Icon className="h-6 w-6" />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}