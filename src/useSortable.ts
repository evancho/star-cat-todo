import { useEffect, useRef, useState, type PointerEvent } from "react";

/** 按住把手拖曳；指標移到另一列時立刻換位 */
export function useSortable(onMove: (fromId: string, toId: string) => void) {
  const activeId = useRef<string | null>(null);
  const onMoveRef = useRef(onMove);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  useEffect(() => {
    onMoveRef.current = onMove;
  }, [onMove]);

  useEffect(() => {
    function onPointerMove(event: globalThis.PointerEvent) {
      const fromId = activeId.current;
      if (!fromId) return;
      event.preventDefault();
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-sort-id]");
      const toId = target instanceof HTMLElement ? target.dataset.sortId : undefined;
      if (toId && toId !== fromId) onMoveRef.current(fromId, toId);
    }

    function endDrag() {
      if (!activeId.current) return;
      activeId.current = null;
      setDraggingId(null);
    }

    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
    };
  }, []);

  function handleProps(id: string) {
    return {
      onPointerDown(event: PointerEvent<HTMLButtonElement>) {
        if (event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        activeId.current = id;
        setDraggingId(id);
      },
    };
  }

  return { draggingId, handleProps };
}
