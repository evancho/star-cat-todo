import { isTaskDone, moveId, reorderSubset } from "../logic";
import type { CatTheme } from "../themes";
import type { AppState, Task } from "../types";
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
  onReorderTasks,
  modalOpen,
}: Props) {
  const visible = filter ? state.tasks.filter((t) => t.categoryId === filter) : state.tasks;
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
      {visible.length === 0 ? (
        <p className="rounded-2xl bg-white/60 p-6 text-center text-sm text-gray-400">
          這裡還沒有任務，點右下角「+」新增一個吧！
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