import assert from 'node:assert/strict';
import IntegerLab from '../modules/kaa-lab/01-arithmetic/lab-002.js';

for (const operation of ['add','subtract']) {
  for (let a=-20; a<=20; a++) {
    for (let b=-20; b<=20; b++) {
      const model = IntegerLab.calculate(a,b,operation);
      assert.equal(model.result, operation==='add' ? a+b : a-b);
      assert.equal(model.positive-model.pairs-(model.negative-model.pairs), model.result);
      assert.equal(model.pairs, Math.min(model.positive,model.negative));
      assert.equal(model.absolute, Math.abs(a));
      assert.equal(model.opposite+a, 0);
      assert.equal(model.distance, Math.abs(a-b));
      assert.equal(model.comparison, a===b?'=':a>b?'>':'<');
    }
  }
}
for (const invalid of [-21,21,1.5,NaN,Infinity,'0','',null]) {
  assert.throws(()=>IntegerLab.calculate(invalid,0,'add'),RangeError);
  assert.throws(()=>IntegerLab.calculate(0,invalid,'subtract'),RangeError);
}
assert.throws(()=>IntegerLab.calculate(0,0,'multiply'),RangeError);
console.log('PASS LAB-002 math: 3,362 operand/operation combinations and invalid inputs');
