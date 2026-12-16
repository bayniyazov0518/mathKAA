// Safe, dependency-free rendering of the notation actually used in the lesson corpus.
// Source strings remain canonical for calculation, answer validation and storage.
// This is not a general TeX parser. No HTML or executable input is evaluated.
const MATH_NS='http://www.w3.org/1998/Math/MathML';
const mathTokenPattern = /(?<![\p{L}\d])(?:(?<whole>\d+(?:[\u00a0\u202f ]\d{3})*)[ \u00a0\u202f]+(?<mn>\d+)\s*\/\s*(?<md>\d+)|\((?<pn>\d+(?:\s*[×+−-]\s*\d+)+)\)\s*\/\s*\((?<pd>\d+(?:\s*[×+−-]\s*\d+)+)\)|(?<cn>\d+(?:\s*×\s*\d+)+)\s+\/\s+(?<cd>\d+|\(\d+(?:\s*×\s*\d+)+\))|(?<n>\d+)\s*\/\s*(?<d>\d+))(?![\d/])/gu;
export function mathNotationParts(value,{symbolic=false}={}){
 const text=String(value??'');const parts=[];let end=0;
 const regex=symbolic?new RegExp(mathTokenPattern.source+'|(?<![\\p{L}\\d])(?<sn>[a-z]{1,2})\\s*/\\s*(?<sd>[a-z]{1,2})(?![\\p{L}\\d/])','gu'):new RegExp(mathTokenPattern.source,'gu');
 for(const match of text.matchAll(regex)){const g=match.groups;const numerator=g.mn??g.pn??g.cn??g.n??g.sn,denominator=g.md??g.pd??g.cd??g.d??g.sd;const whole=g.whole??null;
  // A zero denominator is never formatted as a valid fraction.
  if(/^0+$/.test(denominator))continue;
  if(match.index>end)parts.push({type:'text',value:text.slice(end,match.index)});
  parts.push({type:'fraction',whole,numerator,denominator:denominator.replace(/^\((.*)\)$/,'$1'),source:match[0]});end=match.index+match[0].length;
 }
 if(end<text.length)parts.push({type:'text',value:text.slice(end)});return parts;
}
export function hasMathFraction(value){return mathNotationParts(value).some(p=>p.type==='fraction')}
function mathNode(doc,tag,text){const e=doc.createElementNS(MATH_NS,tag);if(text!==undefined)e.textContent=text;return e}
function atom(doc,value){const row=mathNode(doc,'mrow');for(const token of value.match(/\d+|[a-z]|[^\s]/gu)||[]){row.append(mathNode(doc,/^\d+$/.test(token)?'mn':/^[a-z]$/.test(token)?'mi':'mo',token==='-'?'−':token))}return row}
export function writeMathText(target,value,options={}){
 const text=String(value??''),doc=target.ownerDocument,parts=mathNotationParts(text,options);target.replaceChildren();delete target.dataset.mathSource;
 if(parts.some(p=>p.type==='fraction'))target.dataset.mathSource=text;
 for(const p of parts){if(p.type==='text'){target.append(doc.createTextNode(p.value));continue}
  const math=mathNode(doc,'math');math.setAttribute('class','mk-math-atom');math.setAttribute('aria-label',p.source);math.setAttribute('data-math-token',p.source);
  const row=mathNode(doc,'mrow');if(p.whole!==null){row.append(mathNode(doc,'mn',p.whole));const space=mathNode(doc,'mspace');space.setAttribute('width','0.16em');row.append(space)}
  const fraction=mathNode(doc,'mfrac');fraction.append(atom(doc,p.numerator),atom(doc,p.denominator));row.append(fraction);math.append(row);target.append(math);
 }
 return target;
}
