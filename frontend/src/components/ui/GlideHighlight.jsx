import { useLayoutEffect, useRef } from "react";

const ACTIVE = '[aria-current="page"], [data-active="true"]';

/** Moves the highlight to the active item, by setting the edges its CSS animates. */
function place(highlight, { animate }) {
  const box = highlight.parentElement;
  const active = box.querySelector(ACTIVE);
  highlight.style.opacity = active ? 1 : 0;
  if (!active) {
    delete highlight.dataset.position;
    return;
  }

  const { offsetLeft: left, offsetTop: top, offsetWidth, offsetHeight } = active;
  const previous = highlight.dataset.position;
  highlight.dataset.position = left + top;
  highlight.dataset.motion =
    !animate || previous === undefined ? "none" : left + top > Number(previous) ? "forward" : "back";

  const edges = {
    left,
    top,
    right: box.clientWidth - left - offsetWidth,
    bottom: box.clientHeight - top - offsetHeight,
  };
  for (const [edge, value] of Object.entries(edges)) {
    highlight.style.setProperty(`--glide-${edge}`, `${value}px`);
  }
}

/**
 * A highlight that glides to the active item. The leading edge moves faster
 * than the trailing one, so it stretches and catches up. Put it first inside a
 * `relative` container whose items are `relative` too. The active item needs
 * aria-current="page" or data-active="true".
 * @param {{ activeKey: string, className?: string }} props  `activeKey` changes with the active item
 */
export default function GlideHighlight({ activeKey, className = "" }) {
  const ref = useRef(null);

  useLayoutEffect(() => place(ref.current, { animate: true }), [activeKey]);

  // Follows layout changes without animating
  useLayoutEffect(() => {
    const highlight = ref.current;
    const box = highlight.parentElement;
    let size = `${box.clientWidth}x${box.clientHeight}`;
    const observer = new ResizeObserver(() => {
      const next = `${box.clientWidth}x${box.clientHeight}`;
      if (next === size) return; // It also reports once when it starts
      size = next;
      place(highlight, { animate: false });
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return <span ref={ref} aria-hidden="true" className={`glide ${className}`} />;
}
