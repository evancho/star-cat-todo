import { useEffect, useRef } from "react";
import type { Category } from "../types";
import { IconPlus } from "./icons";

interface Props {
  categories: Category[];
  /** null = 全部 */
  selected: string | null;
  onSelect: (id: string | null) => void;
  onAdd: () => void;
}

export default function CategoryPills({ categories, selected, onSelect, onAdd }: Props) {
  const selectedRef = useRef<HTMLButtonElement>(null);
  const pillBase =
    "shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors";

  useEffect(() => {
    selectedRef.current?.scrollIntoView?.({ inline: "center", block: "nearest" });
  }, [selected]);

  return (
    <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="任務分類篩選">
      <button
        ref={selected === null ? selectedRef : undefined}
        type="button"
        role="tab"
        aria-selected={selected === null}
        onClick={() => onSelect(null)}
        className={pillBase}
        style={
          selected === null
            ? { background: "var(--primary)", color: "white" }
            : { background: "white", color: "inherit", border: "1px solid rgb(0 0 0 / 0.08)" }
        }
      >
        全部
      </button>
      {categories.map((c) => {
        const active = selected === c.id;
        return (
          <button
            key={c.id}
            ref={active ? selectedRef : undefined}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(c.id)}
            className={`${pillBase} inline-flex items-center gap-1.5`}
            style={
              active
                ? { background: "var(--primary)", color: "white" }
                : { background: "white", color: "inherit", border: "1px solid rgb(0 0 0 / 0.08)" }
            }
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: active ? "white" : c.color }}
            />
            {c.name}
          </button>
        );
      })}
      <button
        type="button"
        onClick={onAdd}
        aria-label="新增分類"
        className={`${pillBase} inline-flex items-center border border-dashed border-black/15 bg-white/60 text-gray-500`}
      >
        <IconPlus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}