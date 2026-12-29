/**
 * What makes ProtectedContent hide its children.
 *
 * This is a DETERRENT. Browsers can't reliably detect screenshots, and can't
 * detect phone screenshots, OS-level capture or a second camera at all. The
 * API must decide who can load a file. See docs/content-protection.md.
 *
 * @typedef {object} ProtectionTriggers
 * @property {boolean} captureKeys  PrintScreen, and common macOS and Windows
 *   capture shortcuts. Many systems never pass these keys to the browser.
 * @property {boolean} windowBlur   Another window or app has focus
 * @property {boolean} hiddenTab    The tab is in the background
 */

/** @type {ProtectionTriggers} */
export const DEFAULT_TRIGGERS = {
  captureKeys: true,
  windowBlur: true,
  hiddenTab: true,
};

/**
 * Windows and macOS capture shortcuts start with Win+Shift or Cmd+Shift, and
 * the system often keeps the last key to itself. So those two keys are enough.
 */
export const isCaptureKey = (event) =>
  event.key === "PrintScreen" || (event.metaKey && event.shiftKey);
