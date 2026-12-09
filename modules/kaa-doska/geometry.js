(function () {
  "use strict";

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const identity = { x: 0, y: 0, scale: 1, angle: 0 };
  const pose = obj => obj.pose || identity;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const boundsCache = new WeakMap();

  function world(view, viewport, point) {
    return {
      x: viewport.x + (point.x - view.cx) / viewport.zoom,
      y: viewport.y + (point.y - view.cy) / viewport.zoom
    };
  }

  function screen(view, viewport, point) {
    return {
      x: view.cx + (point.x - viewport.x) * viewport.zoom,
      y: view.cy + (point.y - viewport.y) * viewport.zoom
    };
  }

  function anchoredViewport(view, anchor, pixel, zoom) {
    zoom = clamp(zoom, 0.25, 4);
    const offset = world(view, { x: 0, y: 0, zoom }, pixel);
    return { x: anchor.x - offset.x, y: anchor.y - offset.y, zoom };
  }

  function textFont(size) {
    return `700 ${Math.max(16, size * 3.5)}px "Plus Jakarta Sans", "Inter", sans-serif`;
  }

  function bounds(obj, ctx) {
    if (boundsCache.has(obj)) return boundsCache.get(obj);
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    if (obj.type === "graph") {
      left = top = -32;
      right = bottom = 32;
    } else if (obj.type === "image") {
      left = obj.x;
      top = obj.y;
      right = obj.x + obj.width;
      bottom = obj.y + obj.height;
    } else if (obj.type === "formula") {
      const box = window.KAADoskaFormulas.layout(ctx, obj.formula, Math.max(16, obj.size * 4));
      left = obj.x;
      top = obj.y;
      right = obj.x + box.width;
      bottom = obj.y + box.height;
    } else if (obj.type === "text") {
      ctx.save();
      ctx.font = textFont(obj.size);
      const metrics = ctx.measureText(obj.text);
      ctx.restore();
      left = obj.x;
      right = obj.x + metrics.width;
      top = obj.y - Math.max(16, obj.size * 3.5);
      bottom = obj.y + 4;
    } else if (obj.type === "circle") {
      const radius = Math.hypot(obj.x2 - obj.x1, obj.y2 - obj.y1);
      left = obj.x1 - radius;
      right = obj.x1 + radius;
      top = obj.y1 - radius;
      bottom = obj.y1 + radius;
    } else {
      const points = (obj.type === "construction" ? window.KAADoskaConstructions.extents(obj) : obj.points) || [{ x: obj.x1, y: obj.y1 }, { x: obj.x2, y: obj.y2 }];
      for (const { x, y } of points) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    }
    const pivot = obj.type === "construction" ? obj.points[0] : null;
    const box = { left, right, top, bottom, x: pivot?.x ?? (left + right) / 2, y: pivot?.y ?? (top + bottom) / 2 };
    boundsCache.set(obj, box);
    return box;
  }

  function rotate(x, y, angle) {
    const sin = Math.sin(angle), cos = Math.cos(angle);
    return { x: x * cos - y * sin, y: x * sin + y * cos };
  }

  function toWorld(p, center, transform) {
    const offset = rotate((p.x - center.x) * transform.scale, (p.y - center.y) * transform.scale, transform.angle);
    return { x: center.x + transform.x + offset.x, y: center.y + transform.y + offset.y };
  }

  function toLocal(p, center, transform) {
    const offset = rotate(p.x - center.x - transform.x, p.y - center.y - transform.y, -transform.angle);
    return { x: center.x + offset.x / transform.scale, y: center.y + offset.y / transform.scale };
  }

  function segmentDistance(point, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const lengthSquared = dx * dx + dy * dy;
    if (!lengthSquared) return distance(point, a);
    const t = clamp(((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared, 0, 1);
    return distance(point, { x: a.x + dx * t, y: a.y + dy * t });
  }

  function hit(obj, point, tolerance, ctx, graphValue) {
    const center = bounds(obj, ctx);
    const transform = pose(obj);
    const local = toLocal(point, center, transform);
    const pad = tolerance / transform.scale + obj.size / 2;
    if (obj.type === "graph") {
      return [-pad / 2, 0, pad / 2].some(dx => Math.abs(graphValue(local.x + dx) - local.y) <= pad);
    }
    if (["ray", "parallel", "perpendicular"].includes(obj.kind)) {
      const [a, b] = window.KAADoskaConstructions.vertices(obj);
      const theta = window.KAADoskaConstructions.direction(a, b);
      const dx = local.x - a.x, dy = local.y - a.y;
      return (obj.kind !== "ray" || dx * Math.cos(theta) + dy * Math.sin(theta) >= -pad)
        && Math.abs(dy * Math.cos(theta) - dx * Math.sin(theta)) <= pad;
    }
    if (local.x < center.left - pad || local.x > center.right + pad
        || local.y < center.top - pad || local.y > center.bottom + pad) return false;
    if (obj.type === "line" || obj.type === "vector") {
      return segmentDistance(local, { x: obj.x1, y: obj.y1 }, { x: obj.x2, y: obj.y2 }) <= pad;
    }
    if (obj.type === "stroke") {
      const radius = obj.marker ? pad + obj.size : pad;
      return obj.points.some((p, i) => segmentDistance(local, obj.points[Math.max(0, i - 1)], p) <= radius);
    }
    if (obj.type === "circle") return distance(local, center) <= center.right - center.x + pad;
    return true;
  }

  function dragPose(kind, original, center, start, end) {
    const transform = pose(original);
    if (kind === "move") {
      return { ...transform, x: transform.x + end.x - start.x, y: transform.y + end.y - start.y };
    }
    const pivot = { x: center.x + transform.x, y: center.y + transform.y };
    if (kind === "resize") {
      return { ...transform, scale: clamp(transform.scale * distance(pivot, end) / Math.max(1, distance(pivot, start)), 0.1, 12) };
    }
    const startAngle = Math.atan2(start.y - pivot.y, start.x - pivot.x);
    const endAngle = Math.atan2(end.y - pivot.y, end.x - pivot.x);
    const angle = transform.angle + endAngle - startAngle;
    return { ...transform, angle: Math.atan2(Math.sin(angle), Math.cos(angle)) };
  }

  window.KAADoskaGeometry = { clamp, distance, world, screen, anchoredViewport, textFont,
    bounds, pose, toWorld, toLocal, hit, dragPose };
})();
