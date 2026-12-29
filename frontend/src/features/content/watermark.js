const timeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "short", timeStyle: "short" });

/** Text that traces a leaked image back to an account. */
export const watermarkText = ({ username, userId }, date = new Date()) =>
  `${username} · ${userId} · ${timeFormat.format(date)}`;

/** Draws the watermark into a canvas, so it isn't a removable page element. */
export function stampCanvas(canvas, text) {
  const context = canvas.getContext("2d");
  const size = Math.max(canvas.width / 45, 12);

  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate(-Math.PI / 7);
  context.font = `${size}px sans-serif`;
  context.textAlign = "center";
  context.fillStyle = "rgb(110 110 110 / 0.22)"; // Readable on any page colour

  const stepX = context.measureText(text).width + size * 4;
  const stepY = size * 8;
  const reach = Math.hypot(canvas.width, canvas.height) / 2;
  for (let y = -reach; y <= reach; y += stepY) {
    for (let x = -reach; x <= reach + stepX; x += stepX) context.fillText(text, x, y);
  }
  context.restore();
}
