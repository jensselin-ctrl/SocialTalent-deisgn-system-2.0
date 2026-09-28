import { useLayoutEffect, useRef, useState } from "react";

/**
 * True once the last leaf of a DS <Cascade> has finished its drop, i.e. every
 * login component has landed in place. Attach the returned ref to the
 * Cascade and pass the same selector it uses. Latches: later cascades (the
 * login ↔ forgot block swap) don't reset it.
 */
export function useCascadeLanded(selector: string) {
  const ref = useRef<HTMLDivElement>(null);
  const [landed, setLanded] = useState(false);

  useLayoutEffect(() => {
    if (landed) return;
    const leaves = ref.current?.querySelectorAll<HTMLElement>(selector);
    const last = leaves?.[leaves.length - 1];
    // No leaves, or reduced motion (Cascade skips the animation): nothing
    // will land, so there is nothing to wait for.
    if (!last || getComputedStyle(last).animationName === "none") {
      setLanded(true);
      return;
    }
    const onEnd = (e: AnimationEvent) => {
      if (e.target === last) setLanded(true);
    };
    last.addEventListener("animationend", onEnd);
    return () => last.removeEventListener("animationend", onEnd);
  }, [selector, landed]);

  return [ref, landed] as const;
}
