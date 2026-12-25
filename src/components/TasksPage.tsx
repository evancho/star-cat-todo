import { useState } from "react";
import {
  formatCompletedDate,
  isCompletedOver30Days,
  isTaskDone,
  keepDoneBelow,
  moveId,
  openThenDone,
  reorderSubset,
  sortCompletedNewest,
} from "../logic";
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
  const [cleanupMode, setCleanupMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectionFilter, setSelectionFilter] = useState(filter);

  if (selectionFilter !== filter) {
    setSelectionFilter(filter);
    setCleanupMode(false);
    setSelectedIds([]);
  }

  const completed = sortCompletedNewest(
    state.tasks.filter((task) => isTaskDone(task, today, weekKey)),
  );
  const scoped = filter
    ? state.tasks.filter((task) => task.categoryId === filter)
    : state.tasks;
  const visible = showingDone ? completed : openThenDone(scoped, today, weekKey);
  const batchableIds = new Set(
    completed.filter((task) => task.repeat === "none").map((task) => task.id),
  );
  const selectedVisible = selectedIds.filter((id) => batchableIds.has(id) && visible.some((task) => task.id === id));

  function selectOlderThan30Days() {
    setSelectedIds(
      completed
        .filter((task) => isCompletedOver30Days(task, today, weekKey))
        .map((task) => task.id),
    );
  }

  function toggleSelected(id: string) {
    if (!batchableIds.has(id)) return;
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  const doneIds = new Set(
    visible.filter((task) => isTaskDone(task, today, weekKey)).map((task) => task.id),
  );
  const { draggingId, handleProps } = useSortable((fromId, toId) => {
    if (showingDone) return;
    const nextIds = keepDoneBelow(
      moveId(
        visible.map((task) => task.id),
        fromId,
        toId,
      ),
      doneIds,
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
        <div className="flex flex-col gap-2 rounded-2xl bg-white/70 px-3 py-2.5">
          {!cleanupMode ? (
            <button
              type="button"
              onClick={() => setCleanupMode(true)}
              className="self-start rounded-full bg-black/5 px-3 py-1.5 text-sm font-bold"
            >
              清理
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={selectOlderThan30Days}
                className="rounded-full bg-black/5 px-3 py-1.5 text-sm font-bold"
              >
                勾選超過一個月（30 天）
              </button>
              <button
                type="button"
                disabled={selectedVisible.length === 0}
                onClick={() => onDeleteTasks(selectedVisible)}
                className="rounded-full bg-red-50 px-3 py-1.5 text-sm font-bold text-red-500 disabled:opacity-40"
              >
                刪除已選（{selectedVisible.length} 筆）
              </button>
              <button
                type="button"
                onClick={() => {
                  setCleanupMode(false);
                  setSelectedIds([]);
                }}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-gray-500"
              >
                結束清理
              </button>
            </div>
          )}
        </div>
      )}
      {visible.length === 0 ? (
        <p className="rounded-2xl bg-white/60 p-6 text-center text-sm text-gray-400">
          {showingDone ? "還沒有完成的項目。" : "這裡還沒有任務，點右下角「+」新增一個吧！"}
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {visible.map((t) => {
            const done = isTaskDone(t, today, weekKey);
            const canBatch = cleanupMode && showingDone && t.repeat === "none";
            return (
              <TaskCard
                key={t.id}
                task={t}
                category={state.categories.find((c) => c.id === t.categoryId)}
                done={done}
                dragging={draggingId === t.id}
                dragHandleProps={showingDone ? undefined : handleProps(t.id)}
                completedDate={
                  showingDone ? (formatCompletedDate(t.completedAt) ?? "日期未記錄") : null
                }
                selected={selectedVisible.includes(t.id)}
                onSelect={canBatch ? () => toggleSelected(t.id) : undefined}
                onDelete={showingDone ? () => onDeleteTasks([t.id]) : undefined}
                onToggle={() => onToggleTask(t)}
                onEdit={() => onEditTask(t)}
              />
            );
          })}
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
