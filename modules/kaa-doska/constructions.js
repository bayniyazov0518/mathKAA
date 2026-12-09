(function () {
  "use strict";
  const kinds = ["point", "ray", "parallel", "perpendicular", "angle", "ellipse", "sector",
    "pentagon", "hexagon", "cube", "pyramid", "cylinder", "ruler", "compass", "angleGuide", "squareGuide"];
  const guides = ["ruler", "compass", "angleGuide", "squareGuide"];
  const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const delta = (a, b) => ({ x: b.x - a.x, y: b.y - a.y });
  const direction = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  const polar = (p, radius, angle) => ({ x: p.x + radius * Math.cos(angle), y: p.y + radius * Math.sin(angle) });
  const degrees = angle => angle * 180 / Math.PI;

  function snap(point, targets, grid, radius) {
    let nearest = radius;
    let result;
    for (const target of targets) {
      const d = distance(point, target);
      if (d <= nearest) {
        nearest = d;
        result = target;
      }
    }
    if (result) return { x: result.x, y: result.y };
    if (!grid) return point;
    return { x: Math.round(point.x / grid) * grid, y: Math.round(point.y / grid) * grid };
  }

  function constrain(origin, end, angle) {
    const { x, y } = delta(origin, end);
    return polar(origin, x * Math.cos(angle) + y * Math.sin(angle), angle);
  }

  function vertices(obj) {
    const [a, b, c] = obj.points;
    if (obj.kind === "pentagon" || obj.kind === "hexagon") {
      const count = obj.kind === "pentagon" ? 5 : 6;
      return Array.from({ length: count }, (_, i) => polar(a, distance(a, b), direction(a, b) + i * Math.PI * 2 / count));
    }
    if (obj.kind === "squareGuide") return [a, b, { x: a.x, y: b.y }];
    if (obj.kind === "parallel" || obj.kind === "perpendicular") return [a, constrain(a, b, obj.direction)];
    return c ? [a, b, c] : obj.points;
  }

  function polygonMetrics(points) {
    let perimeter = 0, doubleArea = 0;
    const origin = points[0];
    for (let i = 0; i < points.length; i++) {
      const a = points[i], b = points[(i + 1) % points.length];
      perimeter += distance(a, b);
      doubleArea += (a.x - origin.x) * (b.y - origin.y) - (b.x - origin.x) * (a.y - origin.y);
    }
    return { perimeter, area: Math.abs(doubleArea) / 2 };
  }

  function angleData(a, b, c) {
    const from = direction(a, b), to = direction(a, c);
    const turn = Math.atan2(Math.sin(to - from), Math.cos(to - from));
    return { from, turn, radius: distance(a, b) };
  }

  function metrics(obj) {
    const scale = obj.pose?.scale || 1;
    const points = obj.type === "construction" ? vertices(obj) : obj.points;
    const a = points?.[0] || { x: obj.x1, y: obj.y1 };
    const b = points?.[1] || { x: obj.x2, y: obj.y2 };
    const length = distance(a, b) * scale / 32;
    const polygon = points?.length >= 3 && ["polygon", "pentagon", "hexagon", "squareGuide"].includes(obj.kind || obj.type)
      ? points : obj.type === "rect" ? [a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }]
        : obj.type === "triangle" ? [{ x: (a.x + b.x) / 2, y: a.y }, b, { x: a.x, y: b.y }] : null;
    if (polygon) {
      const { perimeter, area } = polygonMetrics(polygon);
      return { perimeter: perimeter * scale / 32, area: area * (scale / 32) ** 2 };
    }
    if (["angle", "angleGuide", "sector"].includes(obj.kind)) {
      const angle = Math.abs(angleData(a, b, points[2]).turn);
      return obj.kind === "sector" ? { angle: degrees(angle), area: length ** 2 * angle / 2,
        perimeter: length * (angle + 2) } : { angle: degrees(angle) };
    }
    if (obj.type === "circle" || obj.kind === "compass") return { radius: length, perimeter: 2 * Math.PI * length, area: Math.PI * length ** 2 };
    if (obj.kind === "ellipse") {
      const x = Math.abs(a.x - b.x) * scale / 32;
      const y = Math.abs(a.y - b.y) * scale / 32;
      const h = ((x - y) / (x + y)) ** 2;
      return { area: Math.PI * x * y, perimeter: Math.PI * (x + y) * (1 + 3 * h / (10 + Math.sqrt(4 - 3 * h))) };
    }
    return { length };
  }

  function path(ctx, points, closed = false) {
    ctx.beginPath();
    points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    if (closed) ctx.closePath();
    ctx.stroke();
  }

  function solid(ctx, obj, points) {
    const [a, b] = points;
    const radius = distance(a, b) / 2;
    const yaw = obj.yaw ?? 0.55;
    const project = ([x, y, z]) => ({
      x: a.x + radius * (x * Math.cos(yaw) + z * Math.sin(yaw)),
      y: a.y + radius * (y - 0.35 * (z * Math.cos(yaw) - x * Math.sin(yaw)))
    });
    const count = obj.kind === "cylinder" ? 32 : 4;
    const ring = y => Array.from({ length: count }, (_, i) => {
      const angle = Math.PI * 2 * i / count + Math.PI / 4;
      return project([Math.cos(angle), y, Math.sin(angle)]);
    });
    const bottom = ring(1);
    const top = obj.kind === "pyramid" ? [project([0, -1.2, 0])] : ring(-1);
    path(ctx, bottom, true);
    if (top.length > 1) path(ctx, top, true);
    if (obj.kind === "cylinder") {
      const indices = bottom.map((p, i) => i).sort((i, j) => bottom[i].x - bottom[j].x);
      for (const i of [indices[0], indices.at(-1)]) path(ctx, [bottom[i], top[i]]);
    } else {
      bottom.forEach((p, i) => path(ctx, [p, top[i] || top[0]]));
    }
  }

  function draw(ctx, obj, rayLength) {
    const points = vertices(obj);
    const [a, b, c] = points;
    switch (obj.kind) {
      case "point":
        ctx.beginPath(); ctx.arc(a.x, a.y, obj.size, 0, 2 * Math.PI); ctx.fill(); break;
      case "parallel": case "perpendicular":
        path(ctx, [polar(a, -rayLength, obj.direction), polar(a, rayLength, obj.direction)]); break;
      case "ray": path(ctx, [a, polar(a, rayLength, direction(a, b))]); break;
      case "ellipse":
        ctx.beginPath(); ctx.ellipse(a.x, a.y, Math.abs(a.x - b.x), Math.abs(a.y - b.y), 0, 0, 2 * Math.PI); ctx.stroke(); break;
      case "sector":
      case "angle":
      case "angleGuide": {
        const { from, turn, radius } = angleData(a, b, c);
        const r = obj.kind === "angle" ? Math.min(28, radius, distance(a, c)) : radius;
        const arcStart = polar(a, r, from);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(arcStart.x, arcStart.y);
        ctx.arc(a.x, a.y, r, from, from + turn, turn < 0);
        ctx.closePath();
        ctx.stroke();
        if (obj.kind !== "sector") path(ctx, [b, a, c]);
        if (obj.kind === "angleGuide") {
          const sign = Math.sign(turn);
          for (let i = 10; i < Math.abs(degrees(turn)); i += 10) {
            const t = from + sign * i * Math.PI / 180;
            path(ctx, [polar(a, r - 6, t), polar(a, r, t)]);
          }
        }
        break;
      }
      case "ruler": {
        const t = direction(a, b), normal = t + Math.PI / 2;
        path(ctx, [a, b, polar(b, 18, normal), polar(a, 18, normal)], true);
        for (let i = 0; i <= Math.min(distance(a, b), 8192); i += 8) {
          const p = polar(a, i, t);
          path(ctx, [p, polar(p, i % 32 ? 6 : 12, normal)]);
        }
        break;
      }
      case "compass": {
        ctx.beginPath();
        ctx.arc(a.x, a.y, distance(a, b), 0, Math.PI * 2);
        ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
        const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        path(ctx, [a, polar(middle, distance(a, b) / 2, direction(a, b) - Math.PI / 2), b]);
        break;
      }
      case "cube": case "pyramid": case "cylinder": solid(ctx, obj, points); break;
      default: path(ctx, points, ["pentagon", "hexagon", "squareGuide"].includes(obj.kind));
    }
  }

  function extents(obj) {
    const points = vertices(obj);
    const [a, b] = points;
    if (!b) return points;
    let rx, ry;
    if (obj.kind === "ellipse") { rx = Math.abs(a.x - b.x); ry = Math.abs(a.y - b.y); }
    else if (["compass", "sector", "angleGuide", "cube", "pyramid", "cylinder"].includes(obj.kind)) rx = ry = distance(a, b);
    else return points;
    return [{ x: a.x - rx, y: a.y - ry }, { x: a.x + rx, y: a.y + ry }, ...points];
  }

  window.KAADoskaConstructions = { kinds, guides, snap, constrain, direction, vertices, polygonMetrics, metrics, draw, extents };
})();
