import type { PointerEvent } from "react";
import type { Category, Task } from "../types";
import { IconCheck, IconGrip, IconTrash } from "./icons";

interface Props {
  task: Task;
  category: Category | undefined;
  done: boolean;
  dragging: boolean;
  dragHandleProps?: {
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void;
  };
  completedDate?: string | null;
  selected?: boolean;
  onSelect?: () => void;
  onDelete?: () => void;
  onToggle: () => void;
  onEdit: () => void;
}

export default function TaskCard({
  task,
  category,
  done,
  dragging,
  dragHandleProps,
  completedDate,
  selected = false,
  onSelect,
  onDelete,
  onToggle,
  onEdit,
}: Props) {
  return (
    <li
      data-sort-id={task.id}
      className={`flex items-center gap-2 rounded-2xl p-3 shadow-sm transition-colors ${
        done ? "bg-white/50" : "bg-white/90"
      } ${dragging ? "opacity-70 ring-2 ring-[var(--primary)]" : ""}`}
      style={done ? { background: "color-mix(in srgb, var(--primary) 10%, white)" } : undefined}
    >
      {dragHandleProps ? (
        <button
          type="button"
          aria-label={`拖曳調整「${task.title}」的順序`}
          className="flex h-8 w-7 shrink-0 touch-none items-center justify-center rounded-lg text-gray-300"
          {...dragHandleProps}
        >
          <IconGrip className="h-5 w-5" />
        </button>
      ) : (
        <span className="h-8 w-7 shrink-0" />
      )}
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
        <div
          className={`truncate text-[15px] ${
            done
              ? "font-medium text-gray-400 line-through"
              : task.important
                ? "font-bold text-red-600"
                : "font-medium"
          }`}
        >
          {task.title}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          {category && (
            <span
              className="rounded-full px-2 py-0.5 text-[11px] font-medium"
              style={{ background: `${category.color}22`, color: category.color }}
            >
              {category.name}
            </span>
          )}
          {completedDate && (
            <span className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] text-gray-500">
              {completedDate}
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
      <div className="shrink-0 text-sm font-bold" style={{ color: done ? "rgb(156 163 175)" : "var(--primary)" }}>
        +{task.points} ★
      </div>
      {onSelect && (
        <input
          type="checkbox"
          checked={selected}
          onChange={onSelect}
          aria-label={`選取「${task.title}」`}
          className="h-4 w-4 shrink-0"
        />
      )}
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`刪除「${task.title}」`}
          className="rounded-full p-1.5 text-gray-400 hover:text-red-500"
        >
          <IconTrash className="h-4.5 w-4.5" />
        </button>
      )}
    </li>
  );
}
