import { useState, type FormEvent } from "react";
import Modal from "./Modal";
import type { Reward } from "../types";

export interface RewardFormData {
  name: string;
  points: number;
}

interface Props {
  open: boolean;
  /** null = 新增；否則為編輯 */
  reward: Reward | null;
  /** 每次打開新增表單都換新值，用來清掉上次輸入 */
  resetKey: string;
  onClose: () => void;
  onSave: (data: RewardFormData) => void;
}

export default function RewardFormSheet({ open, reward, resetKey, onClose, onSave }: Props) {
  const [name, setName] = useState(reward?.name ?? "");
  const [points, setPoints] = useState(reward?.points ?? 100);
  const [appliedKey, setAppliedKey] = useState(resetKey);

  if (resetKey !== appliedKey) {
    setAppliedKey(resetKey);
    setName(reward?.name ?? "");
    setPoints(reward?.points ?? 100);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSave({ name: name.trim(), points: Math.max(1, Math.round(points)) });
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy="reward-form-title" className="p-5">
      <h2 id="reward-form-title" className="text-lg font-bold">
        {reward ? "編輯獎勵" : "新增獎勵"}
      </h2>
      <form onSubmit={handleSubmit}>
        <label className="mt-4 block text-sm font-medium" htmlFor="rf-name">
          獎勵名稱 <span className="text-red-500">*</span>
        </label>
        <input
          id="rf-name"
          className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-[15px] outline-none focus:border-[var(--primary)]"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={30}
          placeholder="例：看一場電影、泡澡…"
          autoFocus={!reward}
        />

        <label className="mt-4 block text-sm font-medium" htmlFor="rf-points">
          所需積分 ★
        </label>
        <input
          id="rf-points"
          type="number"
          min={1}
          max={99999}
          required
          className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-[15px] outline-none focus:border-[var(--primary)]"
          value={points}
          onChange={(e) => setPoints(Number(e.target.value))}
        />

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
            {reward ? "儲存" : "新增"}
          </button>
        </div>
      </form>
    </Modal>
  );
}