import { isTaskDone, moveId, reorderSubset } from "../logic";
import { DONE_CATEGORY_ID, type AppState, type Category } from "../types";
import { useSortable } from "../useSortable";
import { IconGrip, IconLock, IconPencil, IconPlus, IconTrash } from "./icons";

interface Props {
  state: AppState;
  today: string;
  weekKey: string;
  onAdd: () => void;
  onEdit: (c: Category) => void;
  onDelete: (c: Category) => void;
  onReorder: (categories: Category[]) => void;
}

export default function CategoriesPage({
  state,
  today,
  weekKey,
  onAdd,
  onEdit,
  onDelete,
  onReorder,
}: Props) {
  const sortableIds = state.categories
    .filter((category) => category.id !== DONE_CATEGORY_ID)
    .map((category) => category.id);
  const { draggingId, handleProps } = useSortable((fromId, toId) => {
    const nextIds = moveId(sortableIds, fromId, toId);
    onReorder(reorderSubset(state.categories, nextIds));
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">分類</h1>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-bold text-white"
          style={{ background: "var(--primary)" }}
        >
          <IconPlus className="h-4 w-4" />
          新增分類
        </button>
      </div>

      <ul className="flex flex-col gap-2.5">
        {state.categories.map((c) => {
          const isDoneCategory = c.id === DONE_CATEGORY_ID;
          const tasks = isDoneCategory
            ? state.tasks.filter((t) => isTaskDone(t, today, weekKey))
            : state.tasks.filter((t) => t.categoryId === c.id);
          const doneCount = isDoneCategory
            ? tasks.length
            : tasks.filter((t) => isTaskDone(t, today, weekKey)).length;
          const total = isDoneCategory ? state.tasks.length : tasks.length;
          const rate = total === 0 ? 0 : Math.round((doneCount / total) * 100);
          return (
            <li
              key={c.id}
              data-sort-id={c.id}
              className={`rounded-2xl bg-white/90 p-4 shadow-sm ${
                draggingId === c.id ? "opacity-70 ring-2 ring-[var(--primary)]" : ""
              }`}
            >
              <div className="flex items-center gap-2">
                {isDoneCategory ? (
                  <span className="h-8 w-7 shrink-0" />
                ) : (
                  <button
                    type="button"
                    aria-label={`拖曳調整「${c.name}」的順序`}
                    className="flex h-8 w-7 shrink-0 touch-none items-center justify-center rounded-lg text-gray-300"
                    {...handleProps(c.id)}
                  >
                    <IconGrip className="h-5 w-5" />
                  </button>
                )}
                <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: c.color }} />
                <span className="flex-1 truncate text-[15px] font-bold">{c.name}</span>
                {c.locked && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-black/5 px-2 py-0.5 text-[11px] text-gray-400">
                    <IconLock className="h-3 w-3" />
                    鎖定
                  </span>
                )}
                {!isDoneCategory && (
                  <button
                    type="button"
                    onClick={() => onEdit(c)}
                    aria-label={`編輯分類「${c.name}」`}
                    className="rounded-full p-1.5 text-gray-400 hover:text-gray-600"
                  >
                    <IconPencil className="h-4.5 w-4.5" />
                  </button>
                )}
                {!c.locked && (
                  <button
                    type="button"
                    onClick={() => onDelete(c)}
                    aria-label={`刪除分類「${c.name}」`}
                    className="rounded-full p-1.5 text-gray-400 hover:text-red-500"
                  >
                    <IconTrash className="h-4.5 w-4.5" />
                  </button>
                )}
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-black/5">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${rate}%`, background: c.color }}
                />
              </div>
              <div className="mt-1.5 text-xs text-gray-500">
                {isDoneCategory
                  ? `已完成 ${doneCount} 項`
                  : `完成率 ${rate}% ・ 未完成 ${total - doneCount}`}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-center text-xs text-gray-400">
        按住左側把手可拖曳調整分類順序。完成的任務會留在原分類底部，也會出現在「已完成」。鎖定的分類不能刪除；刪除自訂分類後，裡面的任務會移到「其他」。
      </p>
    </div>
  );
}