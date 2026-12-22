
(() => {
  "use strict";

  const epsilon = 1e-8;
  const colors = ["#2563eb", "#0d9488", "#b45309", "#9333ea"];
  const radians = degrees => degrees * Math.PI / 180;
  const difference = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
  const cross = (a, b) => a.x * b.y - a.y * b.x;
  const dot = (a, b) => a.x * b.x + a.y * b.y;
  const length = p => Math.hypot(p.x, p.y);
  const distance = (a, b) => length(difference(a, b));
  const turn = (a, b, c) => cross(difference(b, a), difference(c, a));
  const midpoint = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const signedArea = pts => pts.reduce((sum, pt, i) => sum + cross(pt, pts[(i + 1) % pts.length]), 0) / 2;
  const close = (a, b) => Math.abs(a - b) <= epsilon * Math.max(1, Math.abs(a), Math.abs(b));
  const format = (value, digits = 2) => Number.isFinite(value)
    ? String(Number(value.toFixed(digits))).replace(".", ",").replace(/^-/, "−")
    : "—";

  function onSegment(a, b, p) {
    return Math.abs(turn(a, b, p)) <= epsilon &&
      dot(difference(p, a), difference(p, b)) <= epsilon;
  }

  function intersects(a, b, c, d) {
    const first = turn(a, b, c), second = turn(a, b, d);
    const third = turn(c, d, a), fourth = turn(c, d, b);
    const opposite = (u, v) => (u > epsilon && v < -epsilon) || (v > epsilon && u < -epsilon);
    return (opposite(first, second) && opposite(third, fourth)) ||
      onSegment(a, b, c) || onSegment(a, b, d) || onSegment(c, d, a) || onSegment(c, d, b);
  }

  function diagonalsCross(a, b, c, d) {
    const ac = difference(c, a), bd = difference(d, b), ab = difference(b, a);
    const denominator = cross(ac, bd);
    if (Math.abs(denominator) <= epsilon) return null;
    const alongAC = cross(ab, bd) / denominator, alongBD = cross(ab, ac) / denominator;
    if (alongAC < 0 || alongAC > 1 || alongBD < 0 || alongBD > 1) return null;
    return { x: a.x + alongAC * ac.x, y: a.y + alongAC * ac.y };
  }

  function analyzeQuad(pts) {
    const invalid = (reason, typeKey) => ({ valid: false, reason, typeKey });
    if (pts.length !== 4 || !pts.every(p => Number.isFinite(p.x) && Number.isFinite(p.y))) {
      return invalid("invalid", "quadInvalid");
    }
    const [a, b, c, d] = pts;
    const turns = pts.map((p, i) => turn(pts[(i + 3) % 4], p, pts[(i + 1) % 4]));
    if (pts.some((p, i) => pts.slice(i + 1).some(q => distance(p, q) <= epsilon)) ||
        turns.every(value => Math.abs(value) <= epsilon)) return invalid("degenerate", "quadDegenerate");
    if (intersects(a, b, c, d) || intersects(b, c, d, a)) return invalid("crossed", "quadCrossed");
    const signed = signedArea(pts);
    if (Math.abs(signed) <= epsilon || turns.some(value => Math.abs(value) <= epsilon)) {
      return invalid("degenerate", "quadDegenerate");
    }

    const reflex = turns.findIndex(value => value * signed < 0);
    const isConvex = reflex === -1;
    const angles = pts.map((p, i) => {
      const u = difference(pts[(i + 3) % 4], p), v = difference(pts[(i + 1) % 4], p);
      const angle = Math.atan2(Math.abs(cross(u, v)), dot(u, v)) * 180 / Math.PI;
      return i === reflex ? 360 - angle : angle;
    });
    const edges = pts.map((p, i) => difference(pts[(i + 1) % 4], p));
    const sides = edges.map(length);
    const parallel = (u, v) => Math.abs(cross(u, v)) <= epsilon * length(u) * length(v);
    const parallelABCD = parallel(edges[0], edges[2]), parallelBCDA = parallel(edges[1], edges[3]);
    const oppParallel = parallelABCD && parallelBCDA;
    const oneParallel = parallelABCD || parallelBCDA;
    const oppEqual = close(sides[0], sides[2]) && close(sides[1], sides[3]);
    const allEqual = sides.every(side => close(side, sides[0]));
    const allRight = angles.every(angle => close(angle, 90));
    const ac = difference(c, a), bd = difference(d, b);
    const diagPerp = Math.abs(dot(ac, bd)) <= epsilon * length(ac) * length(bd);
    const kite = (close(sides[0], sides[1]) && close(sides[2], sides[3])) ||
      (close(sides[0], sides[3]) && close(sides[1], sides[2]));
    let typeKey = "pGeneral";
    if (!isConvex) typeKey = "pConcave";
    else if (oppParallel && allRight && allEqual) typeKey = "pSq";
    else if (oppParallel && allRight) typeKey = "pRect";
    else if (oppParallel && allEqual) typeKey = "pRhom";
    else if (oppParallel) typeKey = "pPara";
    else if (oneParallel) typeKey = "pTrap";
    else if (kite) typeKey = "pKite";

    // A concave quadrilateral splits along the diagonal through its reflex vertex.
    const first = isConvex ? 0 : reflex;
    const around = index => (first + index) % 4;
    const diagonal = [first, around(2)];
    return {
      valid: true, typeKey, isConvex, angles, sides, parallelABCD, parallelBCDA,
      allRight, allEqual, oppEqual, oppParallel, oneParallel, diagPerp,
      diagAC: length(ac), diagBD: length(bd), area: Math.abs(signed),
      perim: sides.reduce((sum, side) => sum + side, 0),
      angleSum: angles.reduce((sum, angle) => sum + angle, 0),
      diagonal, intersection: diagonalsCross(a, b, c, d),
      triangles: [[first, around(1), around(2)], [first, around(2), around(3)]]
    };
  }

  function shearFigure(a, h, offset, progress) {
    const shift = offset * (1 - progress);
    return [{ x: 0, y: 0 }, { x: a, y: 0 }, { x: a + shift, y: h }, { x: shift, y: h }];
  }

  function fit(points, x, y, width, height) {
    const xs = points.map(p => p.x), ys = points.map(p => p.y);
    const left = Math.min(...xs), right = Math.max(...xs), low = Math.min(...ys), high = Math.max(...ys);
    const scale = Math.min(width / Math.max(right - left, 1e-3), height / Math.max(high - low, 1e-3));
    return p => [x + width / 2 + (p.x - (left + right) / 2) * scale, y + height / 2 - (p.y - (low + high) / 2) * scale];
  }

  const polygon = (points, color, attrs = "", opacity = .19) =>
    `<polygon ${attrs} points="${points.map(p => p.join(",")).join(" ")}" fill="${color}" fill-opacity="${opacity}" stroke="${color}" stroke-width="2"/>`;
  const segment = (a, b, color, dashed = false, attrs = "") =>
    `<path ${attrs} d="M${a}L${b}" fill="none" stroke="${color}" stroke-width="2"${dashed ? ' stroke-dasharray="6 4"' : ""}/>`;
  const label = ([x, y], value, size = 15) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="650" fill="currentColor" text-anchor="middle">${value}</text>`;
  const marker = ([x, y], value) =>
    `<circle cx="${x}" cy="${y}" r="4" fill="#0d9488"/>${label([x + 9, y - 8], value)}`;

  const terms = {
    kaa: { plot: "Jer uchastkası", parquet: "Qıya parket", meters: "1 birlik = 1 m", fixed: "Ultan hám perpendikulyar biyiklik ózgermeydi." },
    uz: { plot: "Yer uchastkasi", parquet: "Qiya parket", meters: "1 birlik = 1 m", fixed: "Asos va perpendikulyar balandlik o‘zgarmaydi." },
    ru: { plot: "Земельный участок", parquet: "Косой паркет", meters: "1 единица = 1 м", fixed: "Основание и перпендикулярная высота постоянны." }
  };

  function quadrilateral({ points, geometry: g, step, result }, t) {
    const to = fit(points, 43, 36, 291, 158);
    const shape = points.map(to);
    if (!g.valid) {
      const outline = shape.map((p, i) => segment(p, shape[(i + 1) % 4], "#dc2626")).join("");
      return { picture: `<g data-invalid="${g.reason}">${outline}</g>${shape.map((p,i)=>marker(p,"ABCD"[i])).join("")}`, measure: result };
    }

    let picture = polygon(shape, colors[0], `data-quad="" data-area="${g.area}" data-convex="${g.isConvex}"`, .09);
    if (step >= 1) {
      for (const [i, ids] of g.triangles.entries()) {
        picture += polygon(ids.map(index => shape[index]), colors[i], `data-proof-triangle="${ids.join("")}"`);
      }
      picture += segment(shape[g.diagonal[0]], shape[g.diagonal[1]], colors[2], true, 'data-internal-diagonal=""');
    }
    if (step >= 2) {
      const [u, v] = g.diagonal[0] % 2 === 0 ? [1, 3] : [0, 2];
      picture += segment(shape[u], shape[v], colors[1], true, 'data-other-diagonal=""');
      if (g.intersection) picture += marker(to(g.intersection), "O");
    }
    if (step >= 3) {
      const mids = points.map((p, i) => midpoint(p, points[(i + 1) % 4]));
      picture += polygon(mids.map(to), colors[3], `data-midpoint-figure="" data-area="${Math.abs(signedArea(mids))}"`, .12);
      picture += mids.map((point, i) => marker(to(point), "MNPQ"[i])).join("");
    }
    picture += shape.map((p, i) => marker(p, "ABCD"[i])).join("");

    // The survey illustration uses the live outline at one metre per coordinate unit.
    const map = fit(points, 386, 67, 170, 106);
    picture += label([470, 41], t.plot) +
      polygon(points.map(map), colors[1], 'data-real-world="parcel"', .23) +
      label([470, 197], t.meters, 13) +
      label([470, 221], `S = ${format(g.area)} m²`);
    return { picture, measure: `${result} · Σ = 360° · P ≈ ${format(g.perim)} · S ≈ ${format(g.area)}` };
  }

  function parallelogram({ geometry: g, shear, showHeight, showDiagonals, showAngles, step, result }, t) {
    const offset = g.b * Math.cos(g.rad);
    const original = shearFigure(g.a, g.ha, offset, 0);
    const sheared = shearFigure(g.a, g.ha, offset, shear / 100);
    const rectangle = shearFigure(g.a, g.ha, offset, 1);
    const project = fit([...original, ...rectangle, { x: offset, y: 0 }], 47, 52, 305, 128);
    const [a, b, c, d] = sheared;
    const coords = sheared.map(project);
    let picture = polygon(rectangle.map(project), colors[2], 'data-target="" stroke-dasharray="5 4"', .03) +
      polygon(coords, colors[0],
        `data-shear-figure="" data-base="${g.a}" data-height="${g.ha}" data-area="${Math.abs(signedArea(sheared))}" data-offset="${d.x}"`, .25);
    if (showAngles && step >= 1) {
      const actualAlpha = Math.atan2(g.ha, d.x) / radians(1);
      picture += label([coords[0][0] + 25, coords[0][1] - 12], format(actualAlpha) + "°", 12);
    }
    if (showDiagonals && step >= 2) {
      picture += segment(project(a), project(c), colors[3], true, 'data-diagonal="AC"') +
        segment(project(b), project(d), colors[1], true, 'data-diagonal="BD"') +
        marker(project(midpoint(a, c)), "O");
    }
    if (showHeight && step >= 3) {
      const foot = { x: d.x, y: 0 };
      if (foot.x < 0 || foot.x > g.a) {
        picture += segment(project(foot), project(foot.x < 0 ? a : b), colors[2], true, 'data-base-extension=""');
      }
      picture += segment(project(d), project(foot), colors[2], true, 'data-perpendicular-height=""');
    }
    picture += coords.map((p, i) => marker(p, "ABCD"[i])).join("") +
      label([195, 211], `S = a · hₐ ≈ ${format(g.area)}`);

    // Opposite edge translations tile a parquet strip with no gaps.
    const tiles = [0, g.a, 2 * g.a].map(shift => sheared.map(p => ({ x: p.x + shift, y: p.y })));
    const map = fit(tiles.flat(), 384, 72, 174, 90);
    picture += label([470, 41], t.parquet);
    for (const [index, tile] of tiles.entries()) {
      picture += polygon(tile.map(map), colors[index], 'data-real-world="parquet"', .22);
    }
    picture += label([470, 192], `3S ≈ ${format(3 * g.area)}`);
    return { picture, measure: `${result} · a = ${format(g.a)} · hₐ ≈ ${format(g.ha)} · S ≈ ${format(g.area)} · ${shear}% · ${t.fixed}` };
  }

  // The batch studios take their parameters and timeline from the original simulations.
  const point = (x, y) => ({ x, y });
  const origin = point(0, 0);
  const next = (i, n) => (i + 1) % n;
  const prev = (i, n) => (i + n - 1) % n;
  const rectangle = (x, y, w, h) => [point(x, y), point(x+w, y), point(x+w, y+h), point(x, y+h)];
  const circle = ([x,y], r, color, name) =>
    '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+color+'" stroke-width="1.6" data-circle="'+name+'"/>';
  const vertex = i => "A" + String(i + 1).replace(/\d/g, d => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]);
  const bottom = value => label([192, 220], value, 13);
  const areaOf = pts => Math.abs(signedArea(pts));
  const fraction = (x, y, numerator, denominator, left, right, halfWidth = 39) =>
    '<g data-stacked-fraction="">'+label([x,y-5],numerator,13)+
    segment([x-halfWidth,y],[x+halfWidth,y],colors[1])+label([x,y+15],denominator,13)+
    label([x-halfWidth-17,y+5],left,13)+label([x+halfWidth+42,y+5],right,13)+'</g>';

  function polygonStatus(pts) {
    const n = pts.length;
    if (n < 3 || pts.some(p => !Number.isFinite(p.x) || !Number.isFinite(p.y))) return { valid:false, reason:"invalid" };
    if (pts.some((p,i) => pts.slice(i+1).some(q => distance(p,q) <= epsilon))) return { valid:false, reason:"degenerate" };
    const turns = pts.map((p,i) => turn(pts[prev(i,n)],p,pts[next(i,n)]));
    if (turns.every(t => Math.abs(t) <= epsilon)) return { valid:false, reason:"degenerate" };
    for (let i=0; i<n; i++) {
      const a = pts[prev(i,n)], b = pts[i], c = pts[next(i,n)];
      if (Math.abs(turns[i]) <= epsilon && dot(difference(a,b),difference(c,b)) > epsilon) {
        return { valid:false, reason:"crossed" };
      }
      for (let j=i+2; j<n; j++) {
        if (i === 0 && j === n-1) continue;
        if (intersects(b,c,pts[j],pts[next(j,n)])) return { valid:false, reason:"crossed" };
      }
    }
    const signed = signedArea(pts);
    if (Math.abs(signed) <= epsilon) return { valid:false, reason:"degenerate" };
    const convex = turns.every(t => t * Math.sign(signed) > epsilon);
    return { valid:true, area:Math.abs(signed), convex, concave:turns.some(t => t * signed < -epsilon) };
  }

  function fan(n, first) {
    return Array.from({length:n-2}, (_,i) => [first,(first+i+1)%n,(first+i+2)%n]);
  }

  function uniqueDiagonals(n, vertex = null) {
    const pairs = [];
    for (let i=0; i<n; i++) {
      for (let j=i+2; j<n; j++) {
        if (i === 0 && j === n-1) continue;
        if (vertex === null || vertex === i || vertex === j) pairs.push([i,j]);
      }
    }
    return pairs;
  }

  // Copies are congruent at every frame. The second is a half-turn and a translation.
  function trapezoidCopies(g, progress) {
    const { a,b,h,shift,A,B,C,D } = g;
    const first = [A,D,C,B];
    const slide = (1-progress) * (a+b)/3;
    const second = first.map(p => point(a+b+shift-p.x+slide,h-p.y));
    return [first,second];
  }

  function rhombusPieces(g, progress) {
    const x = g.d1/2, y = g.d2/2;
    const left = point(-x,0), right = point(x,0), top = point(0,y), bottom = point(0,-y);
    function rotate(p, centerX, angle) {
      return point(centerX + (p.x-centerX)*Math.cos(angle)-p.y*Math.sin(angle),
        (p.x-centerX)*Math.sin(angle)+p.y*Math.cos(angle));
    }
    return [[left,origin,top],[origin,right,top],
      [left,origin,bottom].map(p => rotate(p,-x/2,-Math.PI*progress)),
      [origin,right,bottom].map(p => rotate(p,x/2,Math.PI*progress))];
  }

  // Count lattice points independently of the shoelace area and of the native scaled grid.
  function latticeCounts(pts, status = polygonStatus(pts)) {
    if (!status.valid || !pts.every(p => Number.isSafeInteger(p.x) && Number.isSafeInteger(p.y))) return null;
    const minX = Math.min(...pts.map(p => p.x)), maxX = Math.max(...pts.map(p => p.x));
    const minY = Math.min(...pts.map(p => p.y)), maxY = Math.max(...pts.map(p => p.y));
    const inside = [], boundary = [];
    for (let x=minX; x<=maxX; x++) {
      for (let y=minY; y<=maxY; y++) {
        const p = point(x,y);
        let hit = false, parity = false;
        for (let i=0; i<pts.length; i++) {
          const a = pts[i], b = pts[next(i,pts.length)];
          if (onSegment(a,b,p)) { hit = true; break; }
          if ((a.y>y) !== (b.y>y) && x < a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y)) parity = !parity;
        }
        if (hit) boundary.push(p);
        else if (parity) inside.push(p);
      }
    }
    return { inside,boundary, area:inside.length+boundary.length/2-1 };
  }

  const batchTerms = {
    kaa: {
      floor:"Polǵa plitka tósew", motif:"Náǵıs simmetriyası", paving:"Romb plitkası", roof:"Trapeciya túrindegi shatır",
      plaza:"Maydan jobası", panels:"Paneldi úshmúyeshliklerge bóliw", links:"Baylanıslar sxeması", parcel:"Jer uchastkası",
      diagonal:"Diagonal", symmetry:"Simmetriya kósheri", midline:"Orta sızıq", apothem:"Apofema", tile:"Birlik kvadrat",
      invalid:"Nadurıs kópmúyeshlik", degenerate:"Buzılǵan kópmúyeshlik", crossed:"Ózin-ózi kesip ótetuǵın kópmúyeshlik",
      latticeOnly:"Pik teoreması ushın tóbe koordinataları pútin san bolıwı kerek.",
      convex:"Dóńes", concave:"Oyıs", boundary:"Shegarada", inside:"Ishinde", shoelace:"Koordinatalar formulası"
    },
    uz: {
      floor:"Polga plitka yotqizish", motif:"Naqsh simmetriyasi", paving:"Romb shaklidagi plitka", roof:"Trapetsiya shaklidagi tom",
      plaza:"Maydon loyihasi", panels:"Panelni uchburchaklarga ajratish", links:"Bog‘lanishlar sxemasi", parcel:"Yer uchastkasi",
      diagonal:"Diagonal", symmetry:"Simmetriya o‘qi", midline:"O‘rta chiziq", apothem:"Apofema", tile:"Birlik kvadrat",
      invalid:"Noto‘g‘ri ko‘pburchak", degenerate:"Aynigan ko‘pburchak", crossed:"O‘zini kesib o‘tuvchi ko‘pburchak",
      latticeOnly:"Pik teoremasi uchun uch koordinatalari butun son bo‘lishi kerak.",
      convex:"Qavariq", concave:"Botiq", boundary:"Chegarada", inside:"Ichkarida", shoelace:"Bog‘ich formulasi"
    },
    ru: {
      floor:"Укладка плитки на пол", motif:"Симметрия орнамента", paving:"Ромбовидная плитка", roof:"Трапециевидная крыша",
      plaza:"План площади", panels:"Разбиение панели на треугольники", links:"Схема связей", parcel:"Земельный участок",
      diagonal:"Диагональ", symmetry:"Ось симметрии", midline:"Средняя линия", apothem:"Апофема", tile:"Единичный квадрат",
      invalid:"Некорректный многоугольник", degenerate:"Вырожденный многоугольник", crossed:"Самопересекающийся многоугольник",
      latticeOnly:"Для теоремы Пика координаты вершин должны быть целыми.",
      convex:"Выпуклый", concave:"Вогнутый", boundary:"На границе", inside:"Внутри", shoelace:"Формула шнуровки"
    }
  };

  function scene(points, title, contents, footer, mapDetail = () => "") {
    const map = fit(points, 407, 64, 151, 106);
    return contents + '<g data-real-world="">' + label([482,36],title,15) +
      polygon(points.map(map),colors[1],"",.15)+mapDetail(map)+label([482,196],footer,13)+"</g>";
  }

  function invalidFigure(points, status, t) {
    const message = t[status.reason] || t.invalid;
    const finite = points.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
    const map = fit(finite, 43, 38, 290, 150);
    const outline = finite.length > 1 ? polygon(finite.map(map),"#dc2626",'data-invalid="'+status.reason+'"',0) : "";
    return { picture:outline+bottom(message),measure:message };
  }

  function quadrangleTiles({geometry:g,state:s,step},t,square) {
    const {a} = g, b = square ? a : g.b;
    const pts = rectangle(0,0,a,b), center = point(a/2,b/2);
    const radius = square && s.showCircles ? g.rOut : 0;
    const bounds = radius ? [...pts,point(center.x-radius,center.y-radius),point(center.x+radius,center.y+radius)] : pts;
    const map = fit(bounds,45,25,290,165), shape = pts.map(map), o = map(center);
    let svg = polygon(shape,colors[0]);
    if (s.showGrid) {
      for (let row=0; row<b; row++) {
        for (let col=0; col<a; col++) {
          const key = row+"-"+col, selected = s.highlightedTiles.has(key);
          svg += polygon(rectangle(col,b-1-row,1,1).map(map),selected ? colors[2] : colors[0],
            'data-unit-tile="'+key+'" data-selected="'+selected+'" role="button" aria-pressed="'+selected+
            '" aria-label="'+t.tile+' '+(row*a+col+1)+'" tabindex="'+(key==="0-0" ? "0" : "-1")+'" style="cursor:pointer;stroke-width:0.8"',selected ? .65 : .06);
        }
      }
    }
    if (s.showDiagonals && step>=1) {
      svg += segment(shape[0],shape[2],colors[2],true,'data-diagonal="AC" pointer-events="none"');
      if (step>=2) svg += segment(shape[1],shape[3],colors[3],true,'data-diagonal="BD" pointer-events="none"');
    }
    if (square && s.showSymmetry && step>=2) {
      const axes = [[pts[0],pts[2]],[pts[1],pts[3]],[point(a/2,0),point(a/2,b)],[point(0,b/2),point(a,b/2)]];
      svg += axes.map(([p,q]) => segment(map(p),map(q),colors[1],true,'data-axis="" pointer-events="none"')).join("");
    }
    if (square && s.showCircles) {
      const unit = distance({x:o[0],y:o[1]},{x:map(point(center.x+1,center.y))[0],y:o[1]});
      svg += '<g pointer-events="none">'+circle(o,g.rIn*unit,colors[1],"in")+circle(o,g.rOut*unit,colors[3],"out")+'</g>';
    }
    if (!square && step>=3 && s.showDiagonals) {
      svg += polygon([shape[0],shape[1],shape[2]],colors[3],'data-half-area="'+g.area/2+'" pointer-events="none"',.12);
    }
    if (!square && s.showRightAngles && step>=1) {
      svg += shape.map(([x,y],i) => {
        const dx = i===0 || i===3 ? 8 : -8, dy = i<2 ? -8 : 8;
        return segment([x+dx,y],[x+dx,y+dy],colors[1],false,'pointer-events="none"')+
          segment([x+dx,y+dy],[x,y+dy],colors[1],false,'pointer-events="none"');
      }).join("");
    }
    const selected = s.highlightedTiles.size;
    svg += bottom(square ? "d² = 2a² = "+g.dSq : "d² = a² + b² = "+g.dSq);
    svg = scene(pts,square ? t.motif : t.floor,svg,"S = "+g.area+" m²",to => {
      const [u,v,w,z] = pts.map(to);
      return segment(u,w,colors[2],true)+segment(v,z,colors[2],true);
    });
    return {picture:svg,measure:"S = "+a+" × "+b+" = "+g.area+" · d ≈ "+format(g.d)+
      (square && s.showCircles ? " · r = "+format(g.rIn)+" · R ≈ "+format(g.rOut) : "")+
      (s.showGrid ? " · "+t.tile+" "+selected+"/"+g.area : "")};
  }

  function rhombusStudio({geometry:g,state:s,step},t) {
    const x = g.d1/2, y = g.d2/2, target = rectangle(-x,0,2*x,y);
    const main = [point(-x,0),point(0,-y),point(x,0),point(0,y)];
    const pieces = rhombusPieces(g,s.fold/100);
    const margin = Math.hypot(x/2,y);
    const extent = [point(-x/2-margin,-margin),point(x/2+margin,margin),...main,...target];
    const map = fit(extent,40,19,297,169);
    let svg = polygon(main.map(map),colors[0],"",.06);
    if (step>=1 && s.showDiagonals) {
      svg += segment(map(main[0]),map(main[2]),colors[2],true,'data-diagonal="AC"')+
        segment(map(main[1]),map(main[3]),colors[3],true,'data-diagonal="BD"')+
        label(map(point(x*.11,y*.19)),"∟",15);
    }
    if (step>=2 || s.fold>0) {
      svg += polygon(target.map(map),colors[0],'stroke-dasharray="4 4"',0);
      for (const [i,ps] of pieces.entries()) {
        svg += polygon(ps.map(map),colors[i],'data-rhombus-piece="'+i+'" data-area="'+areaOf(ps)+'"');
      }
    }
    svg += fraction(174,212,"d₁ · d₂","2","S =","≈ "+format(g.area));
    return {picture:scene(main,t.paving,svg,"S ≈ "+format(g.area)+" m²"),measure:
      "d₁ ⟂ d₂ · d₁ ≈ "+format(g.d1)+" · d₂ ≈ "+format(g.d2)+" · S ≈ "+format(g.area)+" · "+s.fold+"%"};
  }

  function trapezoidStudio({geometry:g,state:s,step},t) {
    const progress = s.morph/100, [first,second] = trapezoidCopies(g,progress);
    const map = fit([...first,...trapezoidCopies(g,0)[1]],39,33,312,143);
    let svg = polygon(first.map(map),colors[0],'data-trapezoid="first" data-area="'+areaOf(first)+'"');
    if (step>=3 || progress>0) svg += polygon(second.map(map),colors[1],
      'data-trapezoid="second" data-area="'+areaOf(second)+'" data-progress="'+progress+'"');
    if (s.showMid && step>=1) svg += segment(map(g.M),map(g.N),colors[2],true,'data-midline=""');
    if (s.showHeight && step>=2) svg += segment(map(g.B),map(point(g.B.x,0)),colors[3],true,'data-height=""');
    if (s.showDiag) svg += segment(map(g.A),map(g.C),colors[3],true)+segment(map(g.B),map(g.D),colors[3],true);
    svg += fraction(174,212,"(a + b) · h","2","S =","= "+format(g.S));
    return {picture:scene(first,t.roof,svg,"S = "+format(g.S)+" m²"),measure:
      t.midline+" m = "+format(g.m)+" · h = "+format(g.h)+" · 2S = "+format(2*g.S)+" · "+s.morph+"%"};
  }

  function regularStudio({geometry:g,state:s,step},t) {
    const {vertices:pts,n,R,r,P,S} = g;
    const map = fit([point(-R,-R),point(R,R)],45,20,295,174), o = map(origin);
    let svg = polygon(pts.map(map),colors[0],'data-regular=""');
    if (s.showCircum) svg += circle(o,87,colors[3],"out");
    if (s.showIncircle) svg += circle(o,87*r/R,colors[1],"in");
    if (s.showRadii || step>0) {
      const count = [0,1,2,Math.ceil(n/2),n][step];
      for (let i=0; i<n; i++) {
        if (i<count) svg += polygon([origin,pts[i],pts[next(i,n)]].map(map),colors[i%colors.length],
          'data-central-triangle="" data-area="'+areaOf([origin,pts[i],pts[next(i,n)]])+'"');
        if (s.showRadii) svg += segment(o,map(pts[i]),colors[0],true);
      }
    }
    if (step>=2) svg += segment(o,map(midpoint(pts[0],pts[1])),colors[2],true,'data-apothem=""');
    svg += fraction(174,216,"P · r","2","S =","≈ "+format(S));
    return {picture:scene(pts,t.plaza,svg,"S ≈ "+format(S)+" m²"),measure:
      "n = "+n+" · "+t.apothem+" r ≈ "+format(r)+" · P ≈ "+format(P)+" · S ≈ "+format(S)};
  }

  function anglesStudio({state:s, geometry:g,step},t) {
    const pts = s.normVerts, status = polygonStatus(pts);
    if (!status.valid || !status.convex) return invalidFigure(pts,{reason:status.reason || "invalid"},t);
    const map = fit(pts,45,27,290,159), shape = pts.map(map);
    const tris = fan(pts.length,s.diagVertex);
    const count = Math.ceil(step*tris.length/4);
    let svg = polygon(shape,colors[0]);
    tris.slice(0,count).forEach((ids,i) => {
      if (s.showTriShade) svg += polygon(ids.map(index => shape[index]),colors[i%colors.length],'data-angle-triangle=""');
    });
    if (s.showDiags) {
      const diagonals = tris.slice(0,Math.min(count,tris.length-1)).map(ids => ids[2]);
      svg += diagonals.map(i => segment(shape[s.diagVertex],shape[i],colors[2],true,'data-fan-diagonal=""')).join("");
    }
    svg += shape.map((p,i) => marker(p,vertex(i))).join("");
    if (s.showIntAngles || s.showExtAngles) {
      const i = s.diagVertex;
      svg += label([195,16],vertex(i)+" · "+(s.showIntAngles ? format(g.interior[i],1)+"°" : "")+
        (s.showExtAngles ? " / "+format(g.exterior[i],1)+"°" : ""),12);
    }
    svg += bottom("Σ = ("+pts.length+" − 2) · 180° = "+g.formulaSum+"°");
    return {picture:scene(pts,t.panels,svg,tris.length+" × 180°",to => tris.slice(0,-1)
      .map(ids => segment(to(pts[ids[0]]),to(pts[ids[2]]),colors[2],true)).join("")),
      measure:"Σ ≈ "+format(g.measuredSum,1)+"° · "+count+" / "+tris.length};
  }

  function diagonalsStudio({state:s,step},t) {
    const pts = s.normVerts, status = polygonStatus(pts);
    if (!status.valid || !status.convex) return invalidFigure(pts,{reason:status.reason || "invalid"},t);
    const map = fit(pts,47,28,285,162), shape = pts.map(map), n = pts.length;
    const all = uniqueDiagonals(n), active = uniqueDiagonals(n,s.activeVertex);
    const single = s.viewMode === "single", pairs = single ? active : all;
    const shown = pairs.slice(0,Math.ceil(pairs.length*step/4));
    let svg = polygon(shape,colors[0]);
    const visible = single || s.showAllDiags ? shown : s.showHighlightV && step>0 ? active : [];
    svg += visible.map(([i,j]) => segment(shape[i],shape[j],
      s.showHighlightV && (i===s.activeVertex || j===s.activeVertex) ? colors[2] : colors[1],false,'data-diagonal="'+i+'-'+j+'"')).join("");
    if (s.showNonAdj && step>0) {
      const i = s.activeVertex;
      svg += segment(shape[i],shape[prev(i,n)],colors[2])+segment(shape[i],shape[next(i,n)],colors[2]);
    }
    if (s.showIntersections && !single && step===4) {
      const intersections = [];
      for (const [index,[i,j]] of all.entries()) {
        for (const [k,l] of all.slice(index+1)) {
          if (i===k || i===l || j===k || j===l) continue;
          const hit = diagonalsCross(pts[i],pts[j],pts[k],pts[l]);
          if (hit && !intersections.some(p=>distance(p,hit)<=epsilon)) intersections.push(hit);
        }
      }
      svg += intersections.map(p=>circle(map(p),2.5,colors[2],"intersection")).join("");
    }
    if (s.showHighlightV) svg += marker(shape[s.activeVertex],vertex(s.activeVertex));
    svg += fraction(174,216,"n(n − 3)","2","D =","= "+all.length);
    return {picture:scene(pts,t.links,svg,"D = "+all.length,to => active
      .map(([i,j]) => segment(to(pts[i]),to(pts[j]),colors[2])).join("")),
      measure:t.diagonal+" · "+vertex(s.activeVertex)+" → "+active.length+" · D = "+all.length};
  }

  function polygonAreaStudio({geometry:g,state:s,step},t) {
    const pts = g.pts.map(p => point(p.x*g.k,p.y*g.k)), status = polygonStatus(pts);
    if (!status.valid) return invalidFigure(pts,status,t);
    const box = rectangle(g.minX*g.k,g.minY*g.k,g.bboxW,g.bboxH);
    const map = fit(pts,46,23,290,162);
    let svg = polygon(pts.map(map),colors[0],'data-polygon-area="'+status.area+'" data-concave="'+status.concave+'"');
    if (s.showCoords) svg += pts.map((p,i) => marker(map(p),vertex(i))).join("");
    const total = "S = "+format(status.area);
    let measure = (status.concave ? t.concave : t.convex)+" · "+t.shoelace+" · "+total;
    if (s.showPerim) measure += " · P ≈ "+format(g.perim);
    if (s.method==="tri") {
      const count = Math.ceil(g.tris.length*step/4);
      svg += g.tris.slice(0,count).map(({indices,area},i) => {
        const triangle = indices.map(i=>pts[i]), color = colors[i%colors.length];
        return polygon(triangle.map(map),color,'data-area-triangle="" data-area="'+area+'"')+
          (s.showPartAreas ? label(map(point(triangle.reduce((u,p)=>u+p.x,0)/3,
            triangle.reduce((u,p)=>u+p.y,0)/3)),format(area),11) : "");
      }).join("");
      svg += fraction(174,215,"|Σ(xᵢyᵢ₊₁ − yᵢxᵢ₊₁)|","2","S =","= "+format(status.area),66);
      measure += " · Σ Sᵢ = "+format(g.triSum);
    } else if (s.method==="bbox") {
      if (step>0) svg += polygon(box.map(map),colors[2],'data-bounds="" stroke-dasharray="4 4"',0);
      svg += bottom("S = "+format(g.bboxArea)+" − "+format(g.outerComplementArea)+" = "+format(status.area));
    } else {
      const counts = latticeCounts(pts,status);
      if (!counts) {
        svg += bottom(t.latticeOnly);
        measure += " · "+t.latticeOnly;
      } else {
        const {inside,boundary,area} = counts;
        if (s.showLattice && step>=1) svg += boundary.map(p=>circle(map(p),3,colors[2],"boundary")).join("");
        if (s.showLattice && step>=2) svg += inside.map(p=>circle(map(p),2.5,colors[1],"inside")).join("");
        svg += fraction(174,216,"B","2","S = I +","− 1 = "+format(area));
        measure += " · "+t.inside+" I = "+inside.length+" · "+t.boundary+" B = "+boundary.length;
      }
    }
    return {picture:scene(pts,t.parcel,svg,total+" m²"),measure};
  }

  function rearrangementPlayer(panel, id, state, stop, draw) {
    const slider = document.getElementById(id==="075" ? "foldSlider" : "sliderMorph");
    const captions = {
      kaa:["Qıyındılardı jıljıtıw","Jıljıtıwdı toqtatıw"],
      uz:["Bo‘laklarni siljitish","Siljitishni to‘xtatish"],
      ru:["Переместить части","Приостановить перемещение"]
    };
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.rearrangement = "";
    panel.querySelector('[data-pilot="play"]').after(button);
    let frame = null;
    function labelPlayback() {
      button.textContent = captions[state.lang][frame === null ? 0 : 1];
    }
    function pause() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      labelPlayback();
    }
    function apply(value) {
      if (slider.valueAsNumber === value) return;
      slider.value = value;
      slider.dispatchEvent(new Event("input",{bubbles:true}));
    }
    button.addEventListener("click", () => {
      if (frame !== null) { pause(); return; }
      stop();
      state[id==="075" ? "animStep" : "step"] = 4;
      draw();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { apply(100); return; }
      const from = slider.valueAsNumber === 100 ? 0 : slider.valueAsNumber;
      const increment = Number(slider.step) || 1;
      const start = performance.now();
      function tick(now) {
        const t = Math.min(1,(now-start)/1500);
        apply(Math.round((from+(100-from)*t)/increment)*increment);
        if (t<1) frame = requestAnimationFrame(tick);
        else pause();
      }
      frame = requestAnimationFrame(tick);
      apply(from);
      labelPlayback();
    });
    panel.addEventListener("input", event => {
      if (event.isTrusted) pause();
    },true);
    panel.addEventListener("pointerdown", event => {
      if (event.target.closest("canvas, .preset-btn, .mode-pill, .step-dot")) pause();
    },true);
    document.addEventListener("click", event => {
      if (event.target.closest("#resetBtn, .tab-btn, #playPauseBtn, #prevStepBtn, #nextStepBtn, #stepPrevBtn, #stepNextBtn")) pause();
    },true);
    window.addEventListener("pagehide",pause);
    return { pause, labelPlayback };
  }

  function mountBatch(id, {state, draw, stop, geometry}) {
    const firstBatch = Number(id) <= 75;
    const panel = document.querySelector("#panel-simulation, #panel-sim");
    const studio = window.KAAGeometryPilot.mount({
      id,panel,steps:5,gridSelector:".sim-grid",controlsSelector:".sim-grid > :nth-child(2)",
      visualSelector:".sim-grid > :first-child",
      seek(step) {
        player?.pause();
        stop();
        state[firstBatch ? "animStep" : "step"] = step;
        draw();
      },
      togglePlayback() { document.getElementById("playPauseBtn").click(); }
    });
    const player = id==="075" || id==="076" ? rearrangementPlayer(panel,id,state,stop,draw) : null;
    if (id==="073" || id==="074") {
      const svg = panel.querySelector(".geometry-pilot-figure");
      svg.setAttribute("role","group");
      function activate(key) {
        document.querySelector('#tileMatrix [data-tile="'+key+'"]')?.click();
      }
      svg.addEventListener("click", event => {
        const tile = event.target.closest("[data-unit-tile]");
        if (tile) activate(tile.dataset.unitTile);
      });
      svg.addEventListener("keydown", event => {
        const tile = event.target.closest("[data-unit-tile]");
        if (!tile) return;
        const movement = {ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[event.key];
        const key = tile.dataset.unitTile;
        if (event.key===" " || event.key==="Enter") {
          event.preventDefault();
          activate(key);
          svg.querySelector('[data-unit-tile="'+key+'"]')?.focus();
        } else if (movement) {
          event.preventDefault();
          const [row,col] = key.split("-").map(Number);
          svg.querySelector('[data-unit-tile="'+(row+movement[0])+'-'+(col+movement[1])+'"]')?.focus();
        }
      });
    }
    return () => {
      const step = state[firstBatch ? "animStep" : "step"];
      const caption = document.getElementById("stepCaption").textContent;
      studio.render({state,geometry:geometry(),step,caption,lang:state.lang,playing:state.playing});
      player?.labelPlayback();
    };
  }

  const studios = {
    "073": (model,t) => quadrangleTiles(model,t,false), "074": (model,t) => quadrangleTiles(model,t,true),
    "075": rhombusStudio, "076": trapezoidStudio, "077": regularStudio,
    "078": anglesStudio, "079": diagonalsStudio, "080": polygonAreaStudio
  };

  window.KAAPolygonBatch = Object.freeze({ mount:mountBatch, polygonStatus, fan, uniqueDiagonals,
    trapezoidCopies, rhombusPieces, latticeCounts });

  window.KAAPolygonPilot = Object.freeze({ analyzeQuad, shearFigure, format });
  window.KAAGeometryPilotModels = Object.freeze({
    render(id, model) {
      const t = terms[model.lang] || terms.kaa;
      if (studios[id]) return studios[id](model, batchTerms[model.lang] || batchTerms.kaa);
      return id === "071" ? quadrilateral(model, t) : parallelogram(model, t);
    }
  });
})();
