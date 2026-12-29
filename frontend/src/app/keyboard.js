// Smaller changes are the browser's own toolbars showing or hiding
const MIN_KEYBOARD_HEIGHT = 120;
const TEXT_FIELD = "input:not([type=radio], [type=checkbox], [type=file]), textarea";

const root = document.documentElement;

function keyboardHeight({ height, scale }) {
  if (scale > 1.01) return 0; // Pinch zoom also shrinks the visible area
  const covered = Math.round(root.clientHeight - height);
  return covered >= MIN_KEYBOARD_HEIGHT ? covered : 0;
}

/**
 * Glides the focused field to the middle of the area above the keyboard. The
 * app shell doesn't scroll, so there this only undoes the browser's own shift.
 */
function centreFocusedField(viewport) {
  const field = document.activeElement;
  if (!field?.matches(TEXT_FIELD)) return;
  const { top, height } = field.getBoundingClientRect();
  const middle = viewport.offsetTop + viewport.height / 2;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({
    top: window.scrollY + top + height / 2 - middle,
    behavior: reduceMotion ? "instant" : "smooth",
  });
}

/**
 * On-screen keyboards cover the page without resizing it. This publishes the
 * covered height as --keyboard-height for the styles in index.css, and keeps
 * the focused field in view.
 */
export function trackKeyboard() {
  const viewport = window.visualViewport;
  if (!viewport) return;

  viewport.addEventListener("resize", () => {
    const height = keyboardHeight(viewport);
    root.style.setProperty("--keyboard-height", `${height}px`);
    if (height) {
      root.dataset.keyboard = "open";
      centreFocusedField(viewport);
    } else {
      delete root.dataset.keyboard;
    }
  });

  // Moving to the next field while the keyboard stays open
  document.addEventListener("focusin", () => {
    if (root.dataset.keyboard) centreFocusedField(viewport);
  });
}
