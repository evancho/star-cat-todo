import { useState, type FormEvent } from "react";
import Modal from "./Modal";
import type { Category } from "../types";

export interface CategoryFormData {
  name: string;
  color: string;
}

interface Props {
  open: boolean;
  /** null = 新增；否則為編輯 */
  category: Category | null;
  /** 每次打開新增表單都換新值，用來清掉上次輸入 */
  resetKey: string;
  onClose: () => void;
  onSave: (data: CategoryFormData) => void;
}

const SWATCHES = [
  "#F79B5C",
  "#F5C451",
  "#78C29B",
  "#8FA8E8",
  "#9E87DB",
  "#F49AB8",
  "#6FBFC9",
  "#B8A9D9",
];

export default function CategoryFormSheet({ open, category, resetKey, onClose, onSave }: Props) {
  const [name, setName] = useState(category?.name ?? "");
  const [color, setColor] = useState(category?.color ?? SWATCHES[0]);
  const [appliedKey, setAppliedKey] = useState(resetKey);

  if (resetKey !== appliedKey) {
    setAppliedKey(resetKey);
    setName(category?.name ?? "");
    setColor(category?.color ?? SWATCHES[0]);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSave({ name: name.trim(), color });
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy="cat-form-title" className="p-5">
      <h2 id="cat-form-title" className="text-lg font-bold">
        {category ? "編輯分類" : "新增分類"}
      </h2>
      <form onSubmit={handleSubmit}>
        <label className="mt-4 block text-sm font-medium" htmlFor="cf-name">
          名稱 <span className="text-red-500">*</span>
        </label>
        <input
          id="cf-name"
          className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-[15px] outline-none focus:border-[var(--primary)]"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={12}
          placeholder="例：工作、閱讀…"
          autoFocus={!category}
        />

        <span className="mt-4 block text-sm font-medium" id="cf-color-label">
          顏色
        </span>
        <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-labelledby="cf-color-label">
          {SWATCHES.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={color === c}
              aria-label={`顏色 ${c}`}
              onClick={() => setColor(c)}
              className="h-9 w-9 rounded-full border-2"
              style={{
                background: c,
                borderColor: color === c ? "var(--text)" : "transparent",
              }}
            />
          ))}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700"
          >
            取消
          </button>
          <button
            type="submit"
            className="rounded-full px-5 py-2.5 text-sm font-bold text-white"
            style={{ background: "var(--primary)" }}
          >
            {category ? "儲存" : "新增"}
          </button>
        </div>
      </form>
    </Modal>
  );
}