const GLYPHS = "0123456789$€£¥₿₣₹+-%<>=/|".split("");

const random = (min, max) => min + Math.random() * (max - min);
export const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

function createColumn(rows) {
  const length = Math.round(random(6, 20));
  return {
    head: random(-rows * 0.5, rows + length),
    speed: random(0.25, 0.8),
    length,
    glyphs: Array.from({ length }, randomGlyph),
  };
}

/** Falling columns of digits and currency symbols, drawn on a 2D canvas. */
export function createRain(canvas, { cell }) {
  const context = canvas.getContext("2d");
  let columns = [];
  let rows = 0;

  return {
    resize() {
      const { clientWidth, clientHeight } = canvas;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = clientWidth * scale;
      canvas.height = clientHeight * scale;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.font = `${cell * 0.8}px ui-monospace, Menlo, Consolas, monospace`;
      context.textAlign = "center";
      rows = Math.ceil(clientHeight / cell);
      columns = Array.from({ length: Math.ceil(clientWidth / cell) }, () => createColumn(rows));
    },

    step() {
      for (const column of columns) {
        column.head += column.speed;
        if (Math.random() < 0.2) {
          column.glyphs[Math.floor(Math.random() * column.length)] = randomGlyph();
        }
        if (column.head - column.length > rows) {
          Object.assign(column, createColumn(rows), { head: random(-rows * 0.4, 0) });
        }
      }
    },

    /** @param {string} color @param {number} strength opacity of the brightest glyph */
    draw(color, strength) {
      context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      context.fillStyle = color;
      columns.forEach((column, x) => {
        column.glyphs.forEach((glyph, i) => {
          const y = Math.floor(column.head) - i;
          if (y < 0 || y > rows) return;
          const fade = 1 - i / column.length;
          context.globalAlpha = strength * (i === 0 ? 1 : fade * 0.65);
          context.fillText(glyph, (x + 0.5) * cell, (y + 1) * cell);
        });
      });
      context.globalAlpha = 1;
    },
  };
}
