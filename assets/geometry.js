// Accept only bounded data. The model cannot supply JavaScript, shaders, or URLs.
export function validate(parts) {
  if (!Array.isArray(parts) || parts.length < 3 || parts.length > 16)
    throw Error("Invalid scene");
  const unique = new Map();
  for (const part of parts) {
    if (!Array.isArray(part) || part.length !== 9) throw Error("Invalid part");
    const [name, type, ...args] = part;
    if (
      typeof name !== "string" ||
      !/^[a-zA-Z ]{1,22}$/.test(name) ||
      !["box", "ball", "cone", "cylinder", "ring"].includes(type) ||
      !args.every(
        (v, j) => Number.isInteger(v) && Math.abs(v) <= (j === 6 ? 999 : 99),
      ) ||
      args.slice(3, 6).some((v) => v < 1)
    )
      throw Error("Invalid dimensions");
    unique.set(part.slice(1).join(","), part);
  }
  if (unique.size < 2) throw Error("Degenerate sculpture");
  return [...unique.values()];
}
export function sample(parts, points, random, paint) {
  const tau = Math.PI * 2;
  // Weight by approximate area, reserving detail for small features.
  let total = 0;
  const surfaces = parts.map(([, type, x, y, z, w, h, d, angle], index) => {
    total += Math.pow(w * h + h * d + w * d, 0.68) + 2;
    return {
      index,
      type,
      x,
      y,
      z,
      w,
      h,
      d,
      c: Math.cos((angle * tau) / 360),
      s: Math.sin((angle * tau) / 360),
      end: total,
    };
  });
  // Close small empty bands between otherwise disconnected parts.
  for (const axis of ["x", "y", "z"]) {
    const intervals = surfaces
      .map((p) => {
        const span =
          axis === "x"
            ? Math.abs(p.w * p.c) + Math.abs(p.h * p.s)
            : axis === "y"
              ? Math.abs(p.h * p.c) + Math.abs(p.w * p.s)
              : p.d;
        return { p, start: p[axis] - span / 2, end: p[axis] + span / 2 };
      })
      .sort((a, b) => a.start - b.start);
    let end = intervals[0].end,
      offset = 0;
    const limit =
      0.23 * (Math.max(...intervals.map((v) => v.end)) - intervals[0].start);
    for (const box of intervals) {
      const gap = box.start - end;
      if (gap > 0 && gap < limit) offset += gap;
      box.p[axis] -= offset;
      end = Math.max(end, box.end);
    }
  }
  const low = [Infinity, Infinity, Infinity],
    high = [-Infinity, -Infinity, -Infinity];
  points.forEach((point, i) => {
    const { index, type, x, y, z, w, h, d, c, s } = surfaces.find(
      (p) => p.end > (total * i) / points.length,
    );
    const a = random() * tau,
      b = random() * tau,
      t = random(),
      v = t * 2 - 1;
    let X = Math.cos(a),
      Y = v,
      Z = Math.sin(a);
    if (type === "ball") {
      const r = Math.sqrt(1 - v * v);
      X *= r;
      Z *= r;
    } else if (type === "ring") {
      const tube = Math.min(d * 0.38, Math.min(w, h) * 0.2);
      X *= 1 + (2 * tube * Math.cos(b)) / w;
      Y = Math.sin(a) * (1 + (2 * tube * Math.cos(b)) / h);
      Z = (Math.sin(b) * tube * 2) / d;
    } else if (type === "box") {
      const f = random() * (w * h + h * d + d * w),
        sign = random() < 0.5 ? -1 : 1;
      X = random() * 2 - 1;
      Z = random() * 2 - 1;
      if (f < w * h) Z = sign;
      else if (f < w * h + h * d) X = sign;
      else Y = sign;
    } else {
      const cone = type === "cone",
        r = Math.sqrt(t);
      if (random() < Math.min(0.65, (w + d) / (w + d + 4 * h))) {
        Y = cone || random() < 0.5 ? -1 : 1;
        X *= r;
        Z *= r;
      } else if (cone) {
        X *= r;
        Z *= r;
        Y = 1 - 2 * r;
      }
    }
    paint?.(i, index);
    point.set(
      x + (X * w * c - Y * h * s) / 2,
      y + (X * w * s + Y * h * c) / 2,
      z + (Z * d) / 2,
    );
    for (let k = 0; k < 3; k++) {
      low[k] = Math.min(low[k], point.getComponent(k));
      high[k] = Math.max(high[k], point.getComponent(k));
    }
  });
  const scale = 19 / Math.max(...high.map((m, k) => m - low[k]));
  for (const p of points)
    for (let k = 0; k < 3; k++)
      p.setComponent(k, (p.getComponent(k) - (low[k] + high[k]) / 2) * scale);
}
