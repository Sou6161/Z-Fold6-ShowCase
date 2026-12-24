const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

/** Colour at `p` (0..1) along evenly spaced RGB stops. */
export function colourAt(stops, p) {
  const x = Math.min(0.9999, Math.max(0, p)) * (stops.length - 1);
  const i = Math.floor(x);
  return mix(stops[i], stops[i + 1], x - i);
}

let small;

/**
 * Lays soft pools of coloured light over a frame. They are painted at 1/16 size
 * and scaled up in one pass, which looks the same and costs a fraction as much.
 * "lighten" fills the black around the product and leaves its highlights alone.
 *
 * lights: [{ colour, x, y, radius, strength }], positions and sizes as shares of the canvas.
 */
export function shine(ctx, w, h, lights) {
  small ??= document.createElement("canvas").getContext("2d", { alpha: false });
  const { canvas } = small;
  const sw = Math.ceil(w / 16);
  const sh = Math.ceil(h / 16);
  if (canvas.width !== sw || canvas.height !== sh) {
    canvas.width = sw;
    canvas.height = sh;
  }
  small.globalCompositeOperation = "source-over";
  small.fillStyle = "#000";
  small.fillRect(0, 0, sw, sh);
  small.globalCompositeOperation = "lighter";
  for (const { colour: [r, g, b], x, y, radius, strength } of lights) {
    const gradient = small.createRadialGradient(x * sw, y * sh, 0, x * sw, y * sh, radius * Math.max(sw, sh));
    gradient.addColorStop(0, `rgba(${r},${g},${b},${strength})`);
    gradient.addColorStop(0.45, `rgba(${r},${g},${b},${strength * 0.42})`);
    gradient.addColorStop(1, `rgba(${r},${g},${b},0)`);
    small.fillStyle = gradient;
    small.fillRect(0, 0, sw, sh);
  }
  ctx.globalCompositeOperation = "lighten";
  ctx.drawImage(canvas, 0, 0, w, h);
}
