import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = name => readFileSync(new URL('../modules/kaa-qural/06/'+name,import.meta.url),'utf8');
const abacus = read('QR-044-abacus.html');
const trig = read('QR-048-trigon.html');

test('Soroban transitions and round trips for all digits and 7, 9 and 13 rods',()=>{
  const core=abacus.slice(abacus.indexOf('function digitsToNumber'),abacus.indexOf('function remember'));
  const {digitsToNumber,numberToDigits,nextDigit}=runInNewContext(core+';({digitsToNumber,numberToDigits,nextDigit})');
  for(let digit=0;digit<10;digit++){
    assert.equal(nextDigit(digit,'upper',0),digit<5?digit+5:digit-5);
    for(let bead=0;bead<4;bead++)assert.equal(nextDigit(digit,'lower',bead),(digit>=5?5:0)+(bead<digit%5?bead:bead+1));
  }
  for(const rods of [7,9,13]){
    for(const value of [0,1,24680,10**(rods-1),10**rods-1]){
      const digits=numberToDigits(value,rods);
      assert.equal(digits.length,rods);
      assert.equal(digitsToNumber(digits),value);
    }
    for(const invalid of [-1,1.6,10**rods,'1e4','']){
      assert.throws(()=>numberToDigits(invalid,rods));
    }
  }
});

test('Trigonometric identities, signs and singularities for 361 integers and fractional samples',()=>{
  const text=trig.slice(trig.indexOf('function calc('),trig.indexOf('function exact('));
  const {calc,radians}=runInNewContext(text+';({calc,radians})');
  const fractions=[.125,12.34,89.5,90.125,135.5,179.75,180.25,255.25,269.75,270.25,359.9];
  for(const degrees of [...Array.from({length:361},(_,i)=>i),...fractions]){
    const [sin,cos,tan,cot]=calc(degrees);
    const rad=degrees*Math.PI/180;
    assert(Math.abs(sin-Math.sin(rad))<1e-12,degrees);
    assert(Math.abs(cos-Math.cos(rad))<1e-12,degrees);
    assert(Math.abs(sin*sin+cos*cos-1)<1e-12,degrees);
    if([90,270].includes(degrees))assert.equal(tan,null);
    else assert(Math.abs(tan-Math.tan(rad))<1e-10,degrees);
    if([0,180,360].includes(degrees))assert.equal(cot,null);
    else assert(Math.abs(cot-1/Math.tan(rad))<1e-10,degrees);
  }
  assert.equal(radians(270),'3π/2');
  assert.equal(radians(360),'2π');
  assert.match(radians(90.5),/^≈ 1\.57952297$/);
  for(const sample of [90-1e-10,90+1e-10])assert(Number.isFinite(calc(sample)[2]));
});
