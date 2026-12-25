import type { Category, Task } from "../types";
import { IconCheck } from "./icons";

interface Props {
  task: Task;
  category: Category | undefined;
  done: boolean;
  onToggle: () => void;
  onEdit: () => void;
}

export default function TaskCard({ task, category, done, onToggle, onEdit }: Props) {
  return (
    <li
      className={`flex items-center gap-3 rounded-2xl p-3 shadow-sm transition-colors ${
        done ? "bg-white/50" : "bg-white/90"
      }`}
      style={done ? { background: "color-mix(in srgb, var(--primary) 10%, white)" } : undefined}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={done}
        aria-label={done ? `取消完成「${task.title}」` : `完成「${task.title}」`}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors"
        style={{
          borderColor: done ? "var(--primary)" : "rgb(0 0 0 / 0.18)",
          background: done ? "var(--primary)" : "transparent",
          color: done ? "white" : "transparent",
        }}
      >
        <IconCheck className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={onEdit}
        className="min-w-0 flex-1 text-left"
        aria-label={`編輯任務「${task.title}」`}
      >
        <div className={`truncate text-[15px] font-medium ${done ? "line-through opacity-50" : ""}`}>
          {task.title}
        </div>
        <div className="mt-1 flex items-center gap-1.5">
          {category && (
            <span
              className="rounded-full px-2 py-0.5 text-[11px] font-medium"
              style={{ background: `${category.color}22`, color: category.color }}
            >
              {category.name}
            </span>
          )}
          {task.repeat !== "none" && (
            <span className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] text-gray-500">
              {task.repeat === "daily" ? "每日" : "每週"}
            </span>
          )}
          {task.dueDate && (
            <span className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] text-gray-500">
              {task.dueDate}
            </span>
          )}
        </div>
      </button>
      <div className="shrink-0 text-sm font-bold" style={{ color: "var(--primary)" }}>
        +{task.points} ★
      </div>
    </li>
  );
}