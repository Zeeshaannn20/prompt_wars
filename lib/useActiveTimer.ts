"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Time spent on the current question, counting only while the page is visible,
 * so a learner who switches tabs is not marked as slow. Resets when `key` changes.
 */
export function useActiveTimer(key: string | null) {
  const acc = useRef(0);
  const since = useRef<number | null>(null);
  const [shownMs, setShownMs] = useState(0);

  const read = useCallback(() => acc.current + (since.current === null ? 0 : performance.now() - since.current), []);

  useEffect(() => {
    acc.current = 0;
    since.current = key && document.visibilityState === "visible" ? performance.now() : null;
    const tick = window.setInterval(() => setShownMs(key ? read() : 0), 500);
    const onVisibility = () => {
      if (!key) return;
      if (document.visibilityState === "hidden" && since.current !== null) {
        acc.current += performance.now() - since.current;
        since.current = null;
      } else if (document.visibilityState === "visible" && since.current === null) {
        since.current = performance.now();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(tick);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [key, read]);

  /** Freeze the clock (e.g. once the answer is final). */
  const stop = useCallback(() => {
    const total = read();
    acc.current = total;
    since.current = null;
    setShownMs(total);
    return total;
  }, [read]);

  return { shownMs: key ? shownMs : 0, read, stop };
}
