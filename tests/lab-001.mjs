import assert from 'node:assert/strict';
import Lab from '../modules/kaa-lab/01-arithmetic/lab-001.js';

const examples = new Map([[1,[0,0,1]],[9,[0,0,9]],[10,[0,1,0]],[99,[0,9,9]],[100,[1,0,0]],[109,[1,0,9]],[909,[9,0,9]],[999,[9,9,9]]]);
for (const [value, expected] of examples) {
  const p=Lab.decompose(value);
  assert.deepEqual([p.hundreds,p.tens,p.units],expected);
  assert.equal(Lab.compose(p),value);
}
for (const invalid of [0,-1,1000,1.2,NaN,'12']) assert.throws(()=>Lab.decompose(invalid));
assert.deepEqual(Lab.regroup({hundreds:0,tens:0,units:10},'units','regroup'),{hundreds:0,tens:1,units:0});
assert.deepEqual(Lab.regroup({hundreds:0,tens:10,units:0},'tens','regroup'),{hundreds:1,tens:0,units:0});
assert.deepEqual(Lab.regroup({hundreds:1,tens:0,units:0},'hundreds','unbundle'),{hundreds:0,tens:10,units:0});
assert.deepEqual(Lab.regroup({hundreds:0,tens:1,units:0},'tens','unbundle'),{hundreds:0,tens:0,units:10});
assert.throws(()=>Lab.compose({hundreds:0,tens:0,units:0}));
console.log('PASS LAB-001 math: 8 edge values, invalid inputs, regrouping and reverse regrouping');
