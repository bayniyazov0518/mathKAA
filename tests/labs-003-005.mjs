import assert from 'node:assert/strict';
import model from '../modules/kaa-lab/01-arithmetic/arithmetic-models.js';

for(let n=-20;n<=20;n++) assert.equal(model.classify(n),n<0?'negative':n>0?'positive':'neutral');
for(const invalid of [-21,21,1.1,NaN,'0']) assert.throws(()=>model.classify(invalid),RangeError);
console.log('PASS LAB-003 sign classification, zero and invalid inputs');

for(let a=-20;a<=20;a++) for(let b=-20;b<=20;b++) {
  const info=model.absolute(a,b);
  assert.equal(info.distance,Math.abs(a));
  assert.equal(info.opposite+a,0);
  const diff=Math.abs(a)-Math.abs(b);
  assert.equal(info.sign,diff<0?'<':diff>0?'>':'=');
}
assert.throws(()=>model.absolute(21,0),RangeError);
console.log('PASS LAB-004 distance, symmetry and 1,681 absolute comparisons');

for(const [domain,min] of [['integers',-20],['natural',1]]) {
  for(let a=min;a<=20;a++) for(let b=min;b<=20;b++) {
    assert.equal(model.comparison(a,b,domain),a<b?'<':a>b?'>':'=');
  }
}
for(const invalid of [-1,0,21,1.2]) assert.throws(()=>model.comparison(invalid,1,'natural'),RangeError);
assert.throws(()=>model.comparison(1,1,'unknown'),RangeError);
const original=[3,-3,0,-7,2];
const ascending=[-7,-3,0,2,3], descending=[...ascending].reverse();
assert.deepEqual(model.move(original,3,0),[-7,3,-3,0,2]);
assert.deepEqual(model.move(original,0,4),[-3,0,-7,2,3]);
assert.deepEqual(original,[3,-3,0,-7,2]);
assert.throws(()=>model.move(original,0,5),RangeError);
assert.equal(model.sorted(original),false);
assert.equal(model.sorted(ascending),true);
assert.equal(model.sorted(descending,true),true);
assert.equal(model.sorted([0,0,1]),true);
console.log('PASS LAB-005 integer/natural comparisons and bidirectional sorting');
