import { useState } from "react";
import { isCompletedOverOneMonth, isTaskDone, moveId, reorderSubset } from "../logic";
import type { CatTheme } from "../themes";
import { DONE_CATEGORY_ID, type AppState, type Task } from "../types";
import { useSortable } from "../useSortable";
import CategoryPills from "./CategoryPills";
import StatusCard from "./StatusCard";
import TaskCard from "./TaskCard";
import { IconPlus } from "./icons";

interface Props {
  state: AppState;
  theme: CatTheme;
  today: string;
  weekKey: string;
  filter: string | null;
  onFilter: (f: string | null) => void;
  onAddCategory: () => void;
  onAddTask: () => void;
  onEditTask: (t: Task) => void;
  onToggleTask: (t: Task) => void;
  onDeleteTasks: (ids: string[]) => void;
  onReorderTasks: (tasks: Task[]) => void;
  modalOpen: boolean;
}

export default function TasksPage({
  state,
  theme,
  today,
  weekKey,
  filter,
  onFilter,
  onAddCategory,
  onAddTask,
  onEditTask,
  onToggleTask,
  onDeleteTasks,
  onReorderTasks,
  modalOpen,
}: Props) {
  const showingDone = filter === DONE_CATEGORY_ID;
  const [olderThanMonth, setOlderThanMonth] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectionFilter, setSelectionFilter] = useState(filter);

  if (selectionFilter !== filter) {
    setSelectionFilter(filter);
    setOlderThanMonth(false);
    setSelectedIds([]);
  }

  const completed = state.tasks.filter((task) => isTaskDone(task, today, weekKey));
  const overdue = completed.filter((task) => isCompletedOverOneMonth(task, today, weekKey));
  const visible = showingDone
    ? olderThanMonth
      ? overdue
      : completed
    : filter
      ? state.tasks.filter((task) => task.categoryId === filter && !isTaskDone(task, today, weekKey))
      : state.tasks.filter((task) => !isTaskDone(task, today, weekKey));

  function toggleOlderThanMonth() {
    const next = !olderThanMonth;
    setOlderThanMonth(next);
    setSelectedIds(next ? overdue.map((task) => task.id) : []);
  }

  function toggleSelected(id: string) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  const selectedVisible = selectedIds.filter((id) => visible.some((task) => task.id === id));
  const { draggingId, handleProps } = useSortable((fromId, toId) => {
    const nextIds = moveId(
      visible.map((task) => task.id),
      fromId,
      toId,
    );
    onReorderTasks(reorderSubset(state.tasks, nextIds));
  });

  return (
    <div className="flex flex-col gap-4">
      <StatusCard state={state} theme={theme} today={today} />
      <CategoryPills
        categories={state.categories}
        selected={filter}
        onSelect={onFilter}
        onAdd={onAddCategory}
      />
      {showingDone && (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/70 px-3 py-2.5">
          <label className="flex items-center gap-2 text-sm font-medium" htmlFor="done-older-than-month">
            <input
              id="done-older-than-month"
              type="checkbox"
              checked={olderThanMonth}
              onChange={toggleOlderThanMonth}
              className="h-4 w-4"
            />
            完成超過一個月
          </label>
          <button
            type="button"
            disabled={selectedVisible.length === 0}
            onClick={() => onDeleteTasks(selectedVisible)}
            className="rounded-full bg-red-50 px-3 py-1.5 text-sm font-bold text-red-500 disabled:opacity-40"
          >
            刪除已選{selectedVisible.length > 0 ? `（${selectedVisible.length}）` : ""}
          </button>
        </div>
      )}
      {visible.length === 0 ? (
        <p className="rounded-2xl bg-white/60 p-6 text-center text-sm text-gray-400">
          {showingDone
            ? olderThanMonth
              ? "沒有完成超過一個月的項目。"
              : "還沒有完成的項目。"
            : "這裡還沒有任務，點右下角「+」新增一個吧！"}
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {visible.map((t) => (
            <TaskCard
              key={t.id}
              task={t}
              category={state.categories.find((c) => c.id === t.categoryId)}
              done={isTaskDone(t, today, weekKey)}
              dragging={draggingId === t.id}
              dragHandleProps={handleProps(t.id)}
              selected={selectedVisible.includes(t.id)}
              onSelect={showingDone ? () => toggleSelected(t.id) : undefined}
              onDelete={showingDone ? () => onDeleteTasks([t.id]) : undefined}
              onToggle={() => onToggleTask(t)}
              onEdit={() => onEditTask(t)}
            />
          ))}
        </ul>
      )}
      {!modalOpen && (
        <button
          type="button"
          onClick={onAddTask}
          aria-label="新增任務"
          className="fixed z-10 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg transition-transform active:scale-95"
          style={{
            background: "var(--primary)",
            // 桌面寬螢幕時對齊 430px 卡片容器右緣；底部留在分頁列上方（含安全區）
            right: "max(1rem, calc(50% - 199px))",
            bottom: "calc(6rem + env(safe-area-inset-bottom))",
          }}
        >
          <IconPlus className="h-7 w-7" />
        </button>
      )}
    </div>
  );
}