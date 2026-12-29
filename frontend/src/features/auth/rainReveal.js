import { MOTION } from "../../app/motion";
import { randomGlyph } from "./rain";

const CELL = 22;
const TRAIL = 12; // Glyphs left glowing behind each falling column
const MAX_DELAY = 0.4; // How far the last column starts behind the first
const DENSITY = 0.35;

const clamp = (value) => Math.min(Math.max(value, 0), 1);

function createColumn(rows) {
  return {
    delay: Math.random() * MAX_DELAY,
    glyphs: Array.from({ length: rows }, () => (Math.random() < DENSITY ? randomGlyph() : null)),
    trail: Array.from({ length: TRAIL }, randomGlyph),
  };
}

/**
 * Covers the screen with digital rain, then lets each column fall away to show
 * what is underneath.
 * @param {HTMLCanvasElement} canvas
 * @param {{ background: string, color: string }} colors
 */
export function createRainReveal(canvas, { background, color }) {
  const context = canvas.getContext("2d");
  const { clientWidth: width, clientHeight: height } = canvas;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  context.scale(scale, scale);
  context.font = `${CELL * 0.8}px ui-monospace, Menlo, Consolas, monospace`;
  context.textAlign = "center";

  const rows = Math.ceil(height / CELL);
  const columns = Array.from({ length: Math.ceil(width / CELL) }, () => createColumn(rows));

  return {
    /** Draws the frame at `elapsed` milliseconds. @returns {boolean} whether there is more to play */
    draw(elapsed) {
      const cover = clamp(elapsed / MOTION.loginCover);
      const reveal = clamp((elapsed - MOTION.loginCover) / MOTION.loginReveal);
      context.clearRect(0, 0, width, height);

      columns.forEach(({ delay, glyphs, trail }, index) => {
        const x = index * CELL;
        const progress = clamp((reveal - delay) / (1 - MAX_DELAY));
        const edge = progress ** 1.6 * (rows + TRAIL) * CELL;

        context.globalAlpha = cover;
        context.fillStyle = background;
        context.fillRect(x, edge, CELL + 0.5, height - edge);

        context.fillStyle = color;
        context.globalAlpha = cover * 0.4;
        glyphs.forEach((glyph, row) => {
          if (glyph && row * CELL >= edge) context.fillText(glyph, x + CELL / 2, (row + 1) * CELL);
        });
        if (progress === 0) return;
        trail.forEach((glyph, i) => {
          context.globalAlpha = 0.9 * (1 - i / TRAIL);
          context.fillText(glyph, x + CELL / 2, edge - i * CELL);
        });
      });
      return reveal < 1;
    },
  };
}
