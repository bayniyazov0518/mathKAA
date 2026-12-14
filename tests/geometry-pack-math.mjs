
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function source(id) {
  return readFileSync(new URL('../modules/kaa-qural/03/QR-0' + id + '.html', import.meta.url), 'utf8')
    .match(/<script>([\s\S]*)<\/script>/)[1];
}

function evaluate(id, start, end, expression, globals = {}) {
  const text = source(id);
  const startIndex = text.indexOf(start);
  const endIndex = text.indexOf(end, startIndex);
  assert(startIndex >= 0 && endIndex > startIndex);
  return runInNewContext(text.slice(startIndex, endIndex) + '\n' + expression, globals);
}

function near(actual, expected) {
  assert(Math.abs(actual - expected) <= 1e-9 * Math.max(1, Math.abs(expected)), actual + ' != ' + expected);
}

test('QR-021 lattice triangles, perimeter, distance, and midpoint', () => {
  const core = evaluate(21, 'const MathCore=', 'const dict=', 'MathCore');
  for (let n = 1; n <= 20; n++) {
    const points = [{ x: -n, y: 0 }, { x: 3*n, y: 0 }, { x: -n, y: 3*n }];
    near(core.area(points), 6*n*n);
    near(core.perimeter(points), 12*n);
    near(core.distance(points[1], points[2]), 5*n);
    const midpoint = core.mid(points[1], points[2]);
    near(midpoint.x, n);
    near(midpoint.y, 1.5*n);
  }
});

test('QR-022 vector arithmetic, dot product, orientation, and zero', () => {
  const core = evaluate(22, 'const math=', 'let state=', 'math');
  for (let x = -10; x <= 10; x++) for (let y = -10; y <= 10; y++) {
    const u = [x,y], v = [-y,x];
    assert.deepEqual(Array.from(core.result(u,v,'add')), [x-y,y+x]);
    assert.deepEqual(Array.from(core.result(u,v,'sub')), [x+y,y-x]);
    assert.deepEqual(Array.from(core.result(u,v,'scale',-1.5)), [-1.5*x,-1.5*y]);
    near(core.dot(u,v), 0);
    near(core.length(u), Math.sqrt(x*x+y*y));
    assert.equal(core.angle(u,v), x || y ? 90 : null);
  }
  near(core.angle([1,0],[-1,0]), 180);
  near(core.angle([1,0],[1,1]), 45);
});

test('QR-023 seven independent solid formula fixtures', () => {
  const measure = evaluate(23, 'function measures(', 'function mesh(', 'measures');
  const fixtures = [
    ['cube', 27, 54, 6], ['box', 72, 108, 6], ['prism', 24*Math.sqrt(3), 72+8*Math.sqrt(3), 5],
    ['pyramid', 32, 16+16*Math.sqrt(10), 5], ['cylinder', 54*Math.PI, 54*Math.PI, 3],
    ['cone', 18*Math.PI, (9+9*Math.sqrt(5))*Math.PI, 2], ['sphere', 36*Math.PI, 36*Math.PI, 1]
  ];
  for (const [type, volume, surface, faces] of fixtures) {
    const [v, s, n] = measure({ type, a: type === 'cube' ? 3 : 4, b: 3, h: 6, r: 3 });
    near(v, volume);
    near(s, surface);
    assert.equal(n, faces);
  }
});

test('QR-023 nets conserve faces and surface area, with a true cone arc and tangent base', () => {
  const shapes = [];
  const net = evaluate(23, 'function drawNet(', 'function render(', 'drawNet', {
    node: (tag, attributes) => shapes.push({ tag, ...attributes }),
    text: () => shapes.push({ tag: 'text' }),
    t: label => label
  });
  const measure = evaluate(23, 'function measures(', 'function mesh(', 'measures');
  for (const [a,b,h,r] of [[4,3,6,3],[.5,8,.5,8],[8,.5,8,.5]]) {
    for (const type of ['cube','box','prism','pyramid','cylinder','cone','sphere']) {
      shapes.length = 0;
      const s = { type, a, b, h, r };
      net(s, '#000', '#000');
      if (type === 'sphere') {
        assert.deepEqual(shapes, [{ tag: 'text' }]);
        continue;
      }
      assert.equal(shapes.length, measure(s)[2]);
      const first = shapes[0];
      const scale = type === 'cone' ? shapes[1].r/r : first.width/(type === 'cylinder' ? 2*Math.PI*r : a);
      let area = 0;
      for (const part of shapes) {
        if (part.tag === 'rect') area += part.width*part.height;
        if (part.tag === 'circle') area += Math.PI*part.r**2;
        if (part.tag === 'polygon') {
          const points = part.points.split(' ').map(pair => pair.split(',').map(Number));
          area += Math.abs(points.reduce((sum,[x,y], i) => {
            const [nextX,nextY] = points[(i+1)%points.length];
            return sum + x*nextY - y*nextX;
          },0))/2;
          if (type === 'prism') for (let i=0;i<3;i++) {
            const [x,y]=points[i], [nextX,nextY]=points[(i+1)%3];
            near(Math.hypot(nextX-x,nextY-y)/scale,a);
          }
        }
        if (part.tag === 'path') {
          const [x,y,xStart,yStart,radius,ry,rotation,large,sweep,xEnd,yEnd] =
            part.d.split(' ').filter(value => Number.isFinite(Number(value))).map(Number);
          near(radius,ry);
          near(Math.hypot(xStart-x,yStart-y),radius);
          near(Math.hypot(xEnd-x,yEnd-y),radius);
          assert.equal(rotation,0);
          assert.equal(sweep,1);
          const smallAngle = 2*Math.asin(Math.hypot(xEnd-xStart,yEnd-yStart)/(2*radius));
          const angle = large ? 2*Math.PI-smallAngle : smallAngle;
          near(angle*radius/scale,2*Math.PI*r);
          near(shapes[1].cx-shapes[1].r,x+radius);
          near(shapes[1].cy,y);
          area += radius**2*angle/2;
        }
      }
      near(area/scale**2,measure(s)[1]);
    }
  }
});

test('QR-024 six independent measurements and finite limit cases', () => {
  const calc = evaluate(24, 'function calc(', 'const fmt=', 'calc');
  const fixtures = [
    ['rect', 24,20,null], ['square',36,24,null], ['triangle',12,16,null],
    ['circle',9*Math.PI,6*Math.PI,null], ['trapezoid',16,8+4*Math.sqrt(5),null],
    ['cuboid',128,null,96]
  ];
  for (const [shape, area, perimeter, volume] of fixtures) {
    const data = calc({ shape,a:6,b:shape==='trapezoid'?2:4,h:4,r:3 });
    for (const [i,expected] of [area,perimeter,volume].entries()) {
      if (expected === null) assert.equal(data[i],null);
      else near(data[i],expected);
    }
    for (const value of [.5,12]) {
      assert(calc({ shape,a:value,b:value,h:value,r:value }).slice(0,3)
        .every(metric => metric === null || Number.isFinite(metric) && metric > 0));
    }
  }
});
