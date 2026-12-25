import { useState, type FormEvent } from "react";
import Modal from "./Modal";
import type { Category, Difficulty, Repeat, Task } from "../types";

export interface TaskFormData {
  title: string;
  categoryId: string;
  points: number;
  difficulty: Difficulty;
  note: string;
  dueDate: string | null;
  repeat: Repeat;
  important: boolean;
}

interface Props {
  open: boolean;
  /** null = 新增；否則為編輯 */
  task: Task | null;
  categories: Category[];
  /** 每次打開新增表單都換新值，用來清掉上次輸入 */
  resetKey: string;
  /** 新增時預設分類；有篩選時跟目前分類一致 */
  defaultCategoryId: string;
  onClose: () => void;
  onSave: (data: TaskFormData) => void;
  onDelete?: () => void;
}

const DIFF_PRESETS: Array<{ id: Difficulty; label: string; points: number }> = [
  { id: "easy", label: "輕鬆 +15", points: 15 },
  { id: "normal", label: "一般 +30", points: 30 },
  { id: "hard", label: "挑戰 +50", points: 50 },
];

const REPEAT_OPTIONS: Array<{ id: Repeat; label: string }> = [
  { id: "none", label: "不重複" },
  { id: "daily", label: "每日" },
  { id: "weekly", label: "每週" },
];

export default function TaskFormSheet({
  open,
  task,
  categories,
  resetKey,
  defaultCategoryId,
  onClose,
  onSave,
  onDelete,
}: Props) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [categoryId, setCategoryId] = useState(task?.categoryId ?? defaultCategoryId);
  const [difficulty, setDifficulty] = useState<Difficulty>(task?.difficulty ?? "normal");
  const [points, setPoints] = useState(task?.points ?? 30);
  const [note, setNote] = useState(task?.note ?? "");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");
  const [repeat, setRepeat] = useState<Repeat>(task?.repeat ?? "none");
  const [important, setImportant] = useState(task?.important ?? false);
  const [appliedKey, setAppliedKey] = useState(resetKey);

  // 不重新掛載 dialog：showModal 期間換 key 會留下孤兒分類表單。改在開啟代號變化時重設欄位。
  if (resetKey !== appliedKey) {
    setAppliedKey(resetKey);
    setTitle(task?.title ?? "");
    setCategoryId(task?.categoryId ?? defaultCategoryId);
    setDifficulty(task?.difficulty ?? "normal");
    setPoints(task?.points ?? 30);
    setNote(task?.note ?? "");
    setDueDate(task?.dueDate ?? "");
    setRepeat(task?.repeat ?? "none");
    setImportant(task?.important ?? false);
  }

  function pickPreset(p: { id: Difficulty; points: number }) {
    setDifficulty(p.id);
    setPoints(p.points);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSave({
      title: title.trim(),
      categoryId,
      points: Math.max(1, Math.round(points)),
      difficulty,
      note: note.trim(),
      dueDate: dueDate || null,
      repeat,
      important,
    });
  }

  const labelCls = "mt-4 block text-sm font-medium";
  const inputCls =
    "mt-1.5 w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-[15px] outline-none focus:border-[var(--primary)]";

  return (
    <Modal open={open} onClose={onClose} labelledBy="task-form-title" className="p-5">
      <h2 id="task-form-title" className="text-lg font-bold">
        {task ? "編輯任務" : "新增任務"}
      </h2>
      <form onSubmit={handleSubmit}>
        <label className={labelCls} htmlFor="tf-title">
          標題 <span className="text-red-500">*</span>
        </label>
        <input
          id="tf-title"
          className={inputCls}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={60}
          placeholder="想完成的事…"
          autoFocus={!task}
        />

        <label className="mt-4 flex items-center gap-2 text-sm font-medium" htmlFor="tf-important">
          <input
            id="tf-important"
            type="checkbox"
            checked={important}
            onChange={(e) => setImportant(e.target.checked)}
            className="h-4 w-4 accent-red-600"
          />
          ‼️重要
        </label>

        <label className={labelCls} htmlFor="tf-category">
          分類
        </label>
        <select
          id="tf-category"
          className={inputCls}
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <span className={labelCls} id="tf-difficulty-label">
          難度與積分
        </span>
        <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-labelledby="tf-difficulty-label">
          {DIFF_PRESETS.map((p) => {
            const active = difficulty === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => pickPreset(p)}
                className="rounded-full px-3.5 py-1.5 text-[13px] font-medium"
                style={
                  active
                    ? { background: "var(--primary)", color: "white" }
                    : { background: "rgb(0 0 0 / 0.04)", color: "inherit" }
                }
              >
                {p.label}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={difficulty === "custom"}
            onClick={() => setDifficulty("custom")}
            className="rounded-full px-3.5 py-1.5 text-[13px] font-medium"
            style={
              difficulty === "custom"
                ? { background: "var(--primary)", color: "white" }
                : { background: "rgb(0 0 0 / 0.04)", color: "inherit" }
            }
          >
            自訂
          </button>
        </div>
        {difficulty === "custom" && (
          <div className="mt-2 flex items-center gap-2">
            <label htmlFor="tf-points" className="text-sm">
              積分
            </label>
            <input
              id="tf-points"
              type="number"
              min={1}
              max={9999}
              required
              className="w-24 rounded-xl border border-black/10 bg-white px-3 py-2 text-[15px] outline-none focus:border-[var(--primary)]"
              value={points}
              onChange={(e) => setPoints(Number(e.target.value))}
            />
            <span className="text-sm opacity-60">★</span>
          </div>
        )}

        <label className={labelCls} htmlFor="tf-note">
          備註
        </label>
        <textarea
          id="tf-note"
          className={`${inputCls} resize-none`}
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={200}
        />

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls} htmlFor="tf-due">
              到期日
            </label>
            <input
              id="tf-due"
              type="date"
              className={inputCls}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="tf-repeat">
              重複
            </label>
            <select
              id="tf-repeat"
              className={inputCls}
              value={repeat}
              onChange={(e) => setRepeat(e.target.value as Repeat)}
            >
              {REPEAT_OPTIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 flex gap-2">
          {task && onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="rounded-full bg-red-50 px-4 py-2.5 text-sm font-bold text-red-500"
            >
              刪除
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-full bg-gray-100 py-2.5 text-sm font-medium text-gray-700"
          >
            取消
          </button>
          <button
            type="submit"
            className="flex-1 rounded-full py-2.5 text-sm font-bold text-white"
            style={{ background: "var(--primary)" }}
          >
            {task ? "儲存" : "加入任務清單"}
          </button>
        </div>
      </form>
    </Modal>
  );
}