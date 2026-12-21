
(() => {
  "use strict";

  const colors = ["#2563eb", "#0d9488", "#b45309", "#9333ea"];
  const radians = angle => angle * Math.PI / 180;
  const fmt = value => String(Number(value.toFixed(3))).replace(".", ",").replace(/^-/, "−");
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const titles = {
    kaa: { brace: "Kópir tirewiniń geometriyası", shadow: "Birdey quyash múyeshinde sayalar hám biyiklikler", ladder: "Satı, diywal hám jer", field: "Jer uchastkasınıń maydanı", reuse: "Birdey úshmúyeshliktiń qattı háreketi", coincident: "G = I = O = H. Eyler tuwrısı bir mánili anıqlanbaydı.", invalid: "Úshmúyeshlik qurılmaydı", rearrange: "Tórt birdey úshmúyeshlik", outside: "Biyikliktiń tabanı táreptiń dawamında" },
    uz: { brace: "Ko‘prik tirgagining geometriyasi", shadow: "Bir xil quyosh burchagida soyalar va balandliklar", ladder: "Narvon, devor va yer", field: "Yer uchastkasining yuzasi", reuse: "Bir xil uchburchakning qattiq harakati", coincident: "G = I = O = H. Eyler to‘g‘ri chizig‘i yagona aniqlanmaydi.", invalid: "Uchburchak qurilmaydi", rearrange: "To‘rtta bir xil uchburchak", outside: "Balandlikning asosi tomonning davomida" },
    ru: { brace: "Геометрия раскоса моста", shadow: "Тени и высоты при одинаковом угле солнца", ladder: "Лестница, стена и земля", field: "Площадь земельного участка", reuse: "Движение копии треугольника", coincident: "G = I = O = H. Прямая Эйлера не определяется однозначно.", invalid: "Треугольник не существует", rearrange: "Четыре одинаковых треугольника", outside: "Основание высоты лежит на продолжении стороны" }
  };

  function project(points, [x, y, width, height]) {
    const xs = points.map(p => p.x), ys = points.map(p => p.y);
    const left = Math.min(...xs), right = Math.max(...xs), bottom = Math.min(...ys), top = Math.max(...ys);
    const scale = Math.min(width / Math.max(right - left, 1e-6), height / Math.max(top - bottom, 1e-6));
    return p => [x + width / 2 + (p.x - (left + right) / 2) * scale, y + height / 2 - (p.y - (bottom + top) / 2) * scale];
  }

  const poly = (points, color, data = "") => `<polygon ${data} points="${points.map(p => p.join(",")).join(" ")}" fill="${color}" fill-opacity=".18" stroke="${color}" stroke-width="2"/>`;
  const line = (a, b, color, data = "", dashed = false) => `<path ${data} d="M${a}L${b}" fill="none" stroke="${color}" stroke-width="2.4"${dashed ? ' stroke-dasharray="5 4"' : ""}/>`;
  const label = ([x, y], value, color = "currentColor") => `<text x="${x}" y="${y}" font-size="15" font-weight="650" fill="${color}" text-anchor="middle">${value}</text>`;
  const node = ([x, y], name, color, data = "") =>
    `<circle ${data} cx="${x}" cy="${y}" r="4" fill="${color}"/>${label([x + 12, y - 8], name)}`;
  const vertices = model => [model.A, model.B, model.C];
  const center = (a, b) => a.map((value, i) => (value + b[i]) / 2);
  const lerp = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
  const named = (points, suffix = "") => points.map((p, i) => node(p, "ABC"[i] + suffix, colors[i])).join("");

  function slice(origin, start, angle, radius, color, name) {
    const p = t => [origin[0] + radius * Math.cos(t), origin[1] + radius * Math.sin(t)];
    return `<path data-sector="${name}" data-angle="${angle}" d="M${origin}L${p(start)}A${radius} ${radius} 0 0 1 ${p(start + radians(angle))}Z" fill="${color}" fill-opacity=".57" stroke="${color}"/>`;
  }

  function exterior(model) {
    const { geometry: g, points, transfer, step } = model;
    const to = project(points, [70, 42, 315, 145]);
    const svg = points.map(to), end = [Math.max(495, svg[2][0] + 55), svg[2][1]];
    const start = -radians(g.theta);
    let picture = poly(svg, colors[0], 'data-triangle=""') + named(svg) +
      line(svg[2], end, colors[2], 'data-extension=""', true) +
      slice(svg[2], start, g.theta, 40, colors[2], "exterior");
    if (transfer && step >= 2) {
      picture += slice(svg[2], start, g.alpha, 33, colors[0], "alpha") +
        slice(svg[2], start + radians(g.alpha), g.beta, 33, colors[1], "beta");
    }
    return { picture, measure: `θ = α + β = ${g.alpha}° + ${g.beta}° = ${g.theta}° · γ + θ = ${g.gamma}° + ${g.theta}° = 180°` };
  }

  function congruence({ geometry: g, align, criterion, step }, t) {
    if (!g.valid) return { picture: "", measure: t.invalid };
    const points = vertices(g);
    const base = points.map(project(points, [90, 62, 155, 104]));
    const fraction = align / 100;
    const remaining = 1 - (fraction < .5 ? 2 * fraction ** 2 : 1 - (-2 * fraction + 2) ** 2 / 2);
    const angle = .24 * remaining;
    const pivot = base[1];
    const copy = base.map(([x, y]) => {
      const dx = x - pivot[0], dy = y - pivot[1];
      return [pivot[0] + dx * Math.cos(angle) - dy * Math.sin(angle) + 255 * remaining,
        pivot[1] + dx * Math.sin(angle) + dy * Math.cos(angle) - 16 * remaining];
    });
    let picture = poly(base, colors[0], 'data-triangle="original"') + poly(copy, colors[1], 'data-triangle="copy"') + named(base);
    if (align < 100) picture += named(copy, "′");
    if (step >= 1) {
      for (const [index, key] of [..."abc"].entries()) {
        if (!g.givenSideKeys.includes(key)) continue;
        for (const points of [base, copy]) {
          const p = center(points[(index + 1) % 3], points[(index + 2) % 3]);
          picture += node(p, key, colors[index], `data-side="${key}"`);
        }
      }
      for (const [index, key] of ["alpha", "beta", "gamma"].entries()) {
        if (!g.givenAngleKeys.includes(key)) continue;
        for (const points of [base, copy]) {
          const at = points[index];
          const rays = [points[(index + 1) % 3], points[(index + 2) % 3]].map(p => Math.atan2(p[1] - at[1], p[0] - at[0]));
          const delta = Math.atan2(Math.sin(rays[1] - rays[0]), Math.cos(rays[1] - rays[0]));
          picture += slice(at, delta >= 0 ? rays[0] : rays[1], g.angles[key], 21, colors[index], key);
        }
      }
    }
    const given = g.givenSideKeys.map(k => `${k} = ${k}′ = ${fmt(g.sides[k])}`)
      .concat(g.givenAngleKeys.map(k => `${{alpha:"α", beta:"β", gamma:"γ"}[k]} = ${fmt(g.angles[k])}°`)).join(" · ");
    return { picture, measure: `${criterion} · ${given} · ${t.reuse}. ${t.brace}.` };
  }

  function similarity({ geometry: g, lang }, t) {
    const base = g.basePts;
    const image = g.imgPts;
    const joint = g.validImage ? [...base, ...image] : base;
    const shared = project(joint, [0, 42, 200, 145]);
    const left = base.map(p => {const [x,y] = shared(p); return [x + 45,y];});
    const right = image.map(p => {const [x,y] = shared(p); return [x + 345,y];});
    let picture = poly(left, colors[0], 'data-triangle="original"') + named(left);
    if (!g.validImage) return { picture, measure: t.invalid };
    picture += poly(right, colors[1], 'data-triangle="image"') + named(right, "′");
    if (!g.isSimilar) {
      const words = { kaa:"Uqsas emes", uz:"O‘xshash emas", ru:"Треугольники не подобны" };
      return { picture, measure: `${words[lang]} · a′/a = b′/b = ${fmt(g.k)}, c′/c = ${fmt(g.ratioC)}` };
    }
    // A common ray angle models shadows on level ground at the same sun angle.
    const unit = 37 / Math.max(1, g.k);
    picture += line([60,214],[245,214],"#64748b",'data-shadow-ground=""');
    for (const [origin,scale] of [[72,unit],[154,unit*g.k]]) {
      picture += poly([[origin,214],[origin,214-scale*.65],[origin+scale,214]], colors[2], 'data-shadow=""');
    }
    return { picture, measure: `k = ${fmt(g.k)} · P′/P = k · S′/S = k² = ${fmt(g.kSq)}. ${t.shadow}.` };
  }

  function cevians({ geometry: g, mode, showExtension, showCentroid, step }, t) {
    const points = vertices(g);
    const median = mode === "MEDIAN" || mode === "ALL" || step === 1;
    const bisector = mode === "BISECTOR" || mode === "ALL" || step === 2;
    const altitude = mode === "ALTITUDE" || mode === "ALL" || step === 3;
    const fits = altitude ? [...points, g.altFoot] : points;
    const to = project(fits, [76, 42, 448, 145]);
    const mapped = points.map(to);
    let picture = poly(mapped, colors[0], 'data-triangle=""') + named(mapped);
    const lengths = [];
    if (altitude && !g.onSegment && showExtension) {
      const near = g.projT < 0 ? g.P1 : g.P2;
      picture += line(to(near), to(g.altFoot), "#64748b", 'data-extension=""', true);
    }
    for (const row of [[median, g.midOpp, "M", "median", g.medianLen], [bisector, g.bisFoot, "D", "bisector", g.bisectorLen], [altitude, g.altFoot, "F", "altitude", g.altitudeLen]]) {
      const [active, end, name, key, length] = row;
      if (!active) continue;
      const color = colors[["M","D","F"].indexOf(name)];
      picture += line(to(g.chosenVertex), to(end), color, `data-construction="${key}" data-length="${length}"`) + node(to(end), name, color);
      lengths.push(`${name}: ${fmt(length)}`);
    }
    if (showCentroid && mode === "ALL") picture += node(to(g.centroid), "G", colors[3]);
    if (altitude && !g.onSegment) lengths.push(t.outside);
    return { picture, measure: lengths.join(" · ") };
  }

  function centers({ geometry: g, mode, showEuler, step }, t) {
    const points = vertices(g);
    const all = { G:g.G, I:g.I, O:g.O, H:g.H };
    const coincident = distance(g.G,g.H) <= 1e-8 && distance(g.G,g.O) <= 1e-8 && distance(g.G,g.I) <= 1e-8;
    const names = mode === "ALL" ? Object.keys(all) : [...new Set([mode, ["","G","I","H"][step], ...(showEuler ? ["O","G","H"] : [])])].filter(name => all[name]);
    const to = project([...points, ...names.map(name => all[name])], [88, 40, 425, 144]);
    const drawn = points.map(to);
    let picture = poly(drawn, colors[0], 'data-triangle=""') + named(drawn);
    if (showEuler && !coincident) picture += line(to(g.O), to(g.H), colors[3], 'data-euler=""', true);
    if (coincident) picture += node(to(g.G), "G = I = O = H", colors[1], 'data-center="coincident"');
    else for (const [index, name] of names.entries()) {
      const { x, y } = all[name];
      picture += node(to(all[name]), name, colors[index], `data-center="${name}" data-x="${x}" data-y="${y}"`);
    }
    return { picture, measure: coincident ? t.coincident : names.map(name => `${name} (${fmt(all[name].x)}; ${fmt(all[name].y)})`).join(" · ") };
  }

  function pythagoras({ geometry: g, step }, t) {
    const {a,b,c,sqA,sqB,sqC} = g;
    if (!g.valid) return { picture: "", measure: t.invalid };
    if (Math.abs(sqA + sqB - sqC) > 1e-7) {
      const points = vertices(g), squares = [g.sqCB,g.sqCA,g.sqAB];
      const to = project([...points, ...squares.flat()], [65, 22, 470, 175]);
      const relation = sqA + sqB < sqC ? "<" : ">";
      return {
        picture: poly(points.map(to), colors[0], 'data-triangle=""') +
          squares.map((square,i) => poly(square.map(to), colors[i], `data-square="${i}"`)).join("") +
          label([300,222], `${fmt(sqA)} + ${fmt(sqB)} ${relation === "<" ? "&lt;" : "&gt;"} ${fmt(sqC)}`),
        measure: `a² + b² ${relation} c²`
      };
    }
    const side = a+b;
    const corners = [[[0,0],[a,0],[0,b]], [[side,0],[side,a],[a,0]], [[side,side],[b,side],[side,a]], [[0,side],[0,b],[b,side]]];
    const split = [[[a,0],[side,0],[a,a]], [[side,a],[a,a],[side,0]], [[0,a],[a,a],[0,side]], [[a,side],[0,side],[a,a]]];
    const gaps = [[[a,0],[side,a],[b,side],[0,b]], [[0,0],[a,0],[a,a],[0,a]], [[a,a],[side,a],[side,side],[a,side]]];
    const renderSquare = (pieces, spaces, x, sideNames) => {
      const to = p => [x + 164*p[0]/side, 32 + 164*p[1]/side];
      return poly([[0,0],[side,0],[side,side],[0,side]].map(to), "#64748b", 'data-proof-square=""') +
        pieces.map((piece,i) => poly(piece.map(to), colors[i], `data-piece="${i}"`)).join("") +
        spaces.map((space,i) => poly(space.map(to), colors[0], `data-area-space="${sideNames[i]}"`)).join("");
    };
    const left = renderSquare(corners, gaps.slice(0,1), 73, ["c²"]);
    const right = renderSquare(split, gaps.slice(1), 364, ["a²","b²"]);
    const legScale = 61 / Math.max(a,b);
    const base = [265,160], wall = [265+a*legScale,160], top = [wall[0],160-b*legScale];
    const ladder = poly([base,wall,top],colors[2],'data-ladder=""');
    const diagram = (step === 0 ? left : left + right) + ladder + label([300,222], `${fmt(sqA)} + ${fmt(sqB)} = ${fmt(sqC)}`);
    return { picture: diagram, measure: `${t.rearrange} · a = ${fmt(a)}, b = ${fmt(b)}, c ≈ ${fmt(c)}. ${t.ladder}.` };
  }

  function inequality({ geometry: g, sides, captionResult, step }, t) {
    const lengths = [...sides].sort((a,b) => a-b);
    const [short, middle, long] = lengths;
    let picture = "";
    const scale = 370 / long;
    for (const [i, length] of sides.entries()) {
      const y = 29 + 29*i, x = 110 + length*scale;
      picture += line([110,y],[x,y],colors[i],`data-side="${length}"`) + label([x+34,y+4],fmt(length));
    }
    const relation = g.kind === "valid" ? ">" : g.kind === "deg" ? "=" : "<";
    if (step > 0) {
      if (g.kind === "valid") {
        const c = long, x = (short*short+c*c-middle*middle)/(2*c);
        const points = [[0,0],[c,0],[x,-Math.sqrt(Math.max(0,short*short-x*x))]];
        const fit = project(points.map(([x,y])=>({x,y:-y})),[120,115,360,84]);
        picture += poly(points.map(([x,y])=>fit({x,y:-y})),colors[1],'data-triangle=""');
      } else {
        picture += line([110,159],[110+long*scale,159],colors[2],'data-base=""');
        picture += line([110,159],[110+short*scale,159],colors[0],'data-left-arm=""') +
          line([110+(long-middle)*scale,159],[110+long*scale,159],colors[1],'data-right-arm=""');
      }
    }
    return { picture, measure: `${fmt(short)} + ${fmt(middle)} ${relation} ${fmt(long)} · ${captionResult}. ${t.brace}.` };
  }

  function area({ geometry: g, showAltitude, showDissection, step }, t) {
    if (!g.valid) return { picture:"", measure:t.invalid };
    const points = vertices(g), foot = { x:g.footX, y:0 };
    const parallelogram = { x:g.B.x+g.C.x, y:g.C.y };
    const doubled = showDissection && step >= 3;
    const to = project([...points, foot, ...(doubled ? [parallelogram] : [])], [83,38,435,150]);
    const mapped = points.map(to);
    const coordinate = Math.abs((g.B.x-g.A.x)*(g.C.y-g.A.y)-(g.B.y-g.A.y)*(g.C.x-g.A.x))/2;
    const baseHeight = g.c*g.C.y/2;
    let picture = poly(mapped,colors[0],`data-triangle="" data-heron="${g.area}" data-base-height="${baseHeight}" data-coordinate="${coordinate}"`)+named(mapped);
    if (doubled) picture += poly([mapped[1],to(parallelogram),mapped[2]],colors[1],'data-area-copy=""');
    if (showAltitude) {
      if (g.footX < g.A.x || g.footX > g.B.x) {
        picture += line(to(g.footX < g.A.x ? g.A : g.B),to(foot),"#64748b",'data-extension=""',true);
      }
      picture += line(mapped[2],to(foot),colors[2],'data-altitude=""',true);
    }
    const radicand = "√[p(p−a)(p−b)(p−c)]";
    return { picture, measure: `S ≈ ${fmt(g.area)} · ${radicand} = ½ch = ½|AB × AC|. ${t.field}.` };
  }

  const renderers = { "063":exterior, "064":congruence, "065":similarity, "066":cevians, "067":centers, "068":pythagoras, "069":inequality, "070":area };
  window.KAAGeometryPilotModels = Object.freeze({
    render(id, model) {
      return renderers[id](model, titles[model.lang] || titles.kaa);
    }
  });
})();
