import { useCallback, useRef, useState } from 'react';

/**
 * Enables Apple-style swipe-down-to-dismiss on mobile bottom sheets
 * (closes on distance > 96px or fast flick velocity > 0.45 px/ms).
 */
export function useSwipeToDismiss(onClose) {
  const [offsetY, setOffsetY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startRef = useRef({ y: 0, time: 0, active: false });

  const onTouchStart = useCallback((e) => {
    if (e.touches.length !== 1) return;
    startRef.current = {
      y: e.touches[0].clientY,
      time: performance.now(),
      active: true,
    };
    setDragging(true);
  }, []);

  const onTouchMove = useCallback((e) => {
    if (!startRef.current.active || e.touches.length !== 1) return;
    const delta = Math.max(0, e.touches[0].clientY - startRef.current.y);
    setOffsetY(delta);
  }, []);

  const onTouchEnd = useCallback(() => {
    if (!startRef.current.active) return;
    startRef.current.active = false;
    setDragging(false);

    const elapsed = Math.max(1, performance.now() - startRef.current.time);
    const velocity = offsetY / elapsed;
    if (offsetY > 96 || (offsetY > 24 && velocity > 0.45)) {
      setOffsetY(0);
      onClose?.();
    } else {
      setOffsetY(0);
    }
  }, [offsetY, onClose]);

  const style =
    offsetY > 0
      ? {
          transform: `translateY(${offsetY}px)`,
          transition: dragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }
      : undefined;

  return {
    sheetProps: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      style,
    },
  };
}
