// MathKAA SAB-014: original, reusable stepwise SVG models. No textbook art, no eval.
export function evaluateExact(expression) {
 const src=String(expression).replace(/\s/g,'');if(src.length>160)throw Error('expression length');
 const t=src.match(/\d+(?:\.\d+)?|[()+*/-]/g)||[];if(t.join('')!==src)throw Error('expression syntax');let i=0;
 const abs=n=>n<0n?-n:n;const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a||1n};
 const rat=(n,d=1n)=>{if(!d)throw Error('division by zero');if(d<0n){n=-n;d=-d}let g=gcd(n,d);return [n/g,d/g]};
 function atom(){let x=t[i++];if(x==='('){let y=sum();if(t[i++]!==')')throw Error('paren');return y}if(x==='-'){let [n,d]=atom();return [-n,d]}if(!/^\d+(\.\d+)?$/.test(x||''))throw Error('number');let [a,b='']=x.split('.');return rat(BigInt(a+b),10n**BigInt(b.length))}
 function product(){let a=atom();while(t[i]==='*'||t[i]==='/'){let op=t[i++],b=atom();a=op==='*'?rat(a[0]*b[0],a[1]*b[1]):rat(a[0]*b[1],a[1]*b[0])}return a}
 function sum(){let a=product();while(t[i]==='+'||t[i]==='-'){let op=t[i++],b=product();a=rat(a[0]*b[1]+(op==='+'?1n:-1n)*b[0]*a[1],a[1]*b[1])}return a}
 let [n,d]=sum();if(i!==t.length)throw Error('extra tokens');if(d===1n)return String(n);let f=d;for(const p of [2n,5n])while(f%p===0n)f/=p;if(f!==1n)return `${n}/${d}`;let scale=0,k=1n;while(k%d!==0n){scale++;k*=10n}let s=String(abs(n)*k/d).padStart(scale+1,'0');return (n<0n?'-':'')+s.slice(0,-scale)+'.'+s.slice(-scale)
}
const tr7={kaa:{step:'Keyingi qádem',reset:'Qayta baslaw',variant:'Variant',stages:'Qádemler',before:'Baslanǵı san',after:'Nátiyje',sample:'Sxemalı kórinis',think:'Aldın esaplań, keyin qádemdi ashıń.',same:'Birdey muǵdar',remaining:'Qalǵan muǵdar',total:'Jámi',part:'Bólek',unknown:'Belgisiz',complete:'Barlıq qádem ashıldı'},uz:{step:'Keyingi qadam',reset:'Qayta boshlash',variant:'Variant',stages:'Qadamlar',before:'Boshlang‘ich son',after:'Natija',sample:'Sxematik ko‘rinish',think:'Avval hisoblang, keyin qadamni oching.',same:'Bir xil miqdor',remaining:'Qolgan miqdor',total:'Jami',part:'Qism',unknown:'Noma’lum',complete:'Barcha qadamlar ochildi'},ru:{step:'Следующий шаг',reset:'Сбросить',variant:'Вариант',stages:'Шаги',before:'Исходное число',after:'Результат',sample:'Схематический вид',think:'Сначала вычислите, затем откройте шаг.',same:'Одна величина',remaining:'Остаток',total:'Всего',part:'Часть',unknown:'Неизвестно',complete:'Все шаги открыты'}};
const C7=['#2563eb','#0d9488','#d97706','#7c3aed','#0891b2','#be185d'];
const esc7=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const fmt7=s=>String(s).replace(/\./g,',');
const pretty7=s=>fmt7(s).replace(/\*/g,' × ').replace(/\//g,' ÷ ').replace(/\+/g,' + ').replace(/-/g,' − ').replace(/\s+/g,' ');
function fnum7(v){return fmt7(Number(v).toFixed(6).replace(/0+$/,'').replace(/\.$/,''))}
function svgParts(){const r=(x,y,w,h,fill,rx=8,stroke='none')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;const l=(x,y,x2,y2,c='#94a3b8',w=2)=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;const t=(x,y,s,size=19,fill='#0f172a',weight=600,anchor='middle')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc7(s)}</text>`;const circle=(x,y,rad,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}" stroke="${stroke}"/>`;return {r,l,t,circle}}

const locUnit10=(u,l)=>u==='sum'?({kaa:'sum',uz:'so‘m',ru:'сум'}[l]):u==='ball'?({kaa:'ball',uz:'ball',ru:'балл'}[l]):u;
const words10={kaa:{mean:'Ortasha mánis',total:'Jámi mánis',count:'Muǵdarlar sanı',unknown:'Belgisiz mánis',before:'Aldın',after:'Teńlestirilgen',values:'Berilgen mánisler',round:'Onnan birge shekem',unit:'Birlik'},uz:{mean:'O‘rtacha qiymat',total:'Yig‘indi',count:'Miqdorlar soni',unknown:'Noma’lum qiymat',before:'Oldin',after:'Tenglashtirilgan',values:'Berilgan qiymatlar',round:'O‘ndan birgacha',unit:'Birlik'},ru:{mean:'Среднее значение',total:'Сумма',count:'Число величин',unknown:'Неизвестное значение',before:'До',after:'После выравнивания',values:'Данные значения',round:'До десятых',unit:'Единица'}};
const asNumber10=s=>String(s).includes('/')?Number(s.split('/')[0])/Number(s.split('/')[1]):Number(s);
export function chapter10Svg(params,state,locale='kaa'){
 const c=params.cases[state.caseIndex],v=c.visual,step=state.step,done=step===c.stages.length,w=words10[locale]||words10.kaa,t10=tr7[locale]||tr7.kaa,{r,l,t,circle}=svgParts(),u=locUnit10(v.unit||'',locale),fmt=n=>fmt7(n),val=c.stages.at(-1).expected, result=asNumber10(val),sum=v.values.reduce((a,b)=>a+b,0),n=v.values.length;
 const a11y10=esc7(`${w.mean} · ${t10.stages} ${step}/${c.stages.length}`.slice(0,200));
 let h=`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="340" viewBox="0 0 800 340" role="img" aria-label="${a11y10}"><title>${a11y10}</title>`+r(1,1,798,338,'#f8fafc',15,'#cbd5e1');
 const title=(x,y,s)=>t(x,y,s,16,'#475569',700), num=(x,y,s,size=22,col='#0f172a')=>t(x,y,s,size,col,800),box=(x,y,ww,hh,s,lab,col='#dbeafe')=>r(x,y,ww,hh,col,12)+title(x+ww/2,y+24,lab)+num(x+ww/2,y+hh-22,s,25,'#0d9488');
 let resultLabel=w[v.mode==='missing'?'unknown':v.mode],outUnit=v.mode==='count'?'':u;
 h+=t(23,27,w.values+(u?' · '+u:''),16,'#475569',700,'start');
 if(params.kind==='ribbon'){
  let count=v.mode==='count'?result:v.count,m=v.mean,total=v.mode==='count'?v.total:result;
  let shown=v.mode==='count'&&!done?Math.min(3,count):count;
  let bw=Math.min(90,430/(Math.max(1,shown))),x=35,y=84;
  for(let i=0;i<shown;i++){h+=r(x+i*bw,y,bw-4,52,i%2?'#0d9488':'#2563eb',6)+t(x+i*bw+(bw-4)/2,y+32,fmt(m),Math.max(11,Math.min(19,bw/5)), '#ffffff',700)}
  if(v.mode==='count'&&!done)h+=num(x+shown*bw+24,y+32,'…',24);
  h+=l(x,153,x+shown*bw-4,153,'#64748b')+l(x,146,x,160,'#64748b')+l(x+shown*bw-4,146,x+shown*bw-4,160,'#64748b')+title(x+shown*bw/2,181,w.total+' = '+(v.mode==='count'||done?fmt(total):'?'));
  h+=box(35,205,205,86,fmt(m)+(u?' '+u:''),w.mean)+box(253,205,205,86,v.mode==='count'&&!done?'?':fmt(count),w.count);
 }else if(params.kind==='tokens'){
  let rows=[{vals:v.values,label:w.before,y:50},{vals:done?v.values.map(()=>result):null,label:w.after,y:170}];let dx=440/n;
  for(let row of rows){h+=t(25,row.y,row.label,13,'#475569',700,'start');for(let i=0;i<n;i++){let x=40+i*dx,cx=x+dx/2-5,y=row.y+13;h+=r(x,y,dx-10,88,'#e2e8f0',12)+`<ellipse cx="${cx}" cy="${y+48}" rx="${Math.min(dx*.41,60)}" ry="30" fill="#ffffff" stroke="#cbd5e1"/>`;if(row.vals){let a=row.vals[i];for(let j=0;j<a;j++){let px=cx+((j%4)-1.5)*18,py=y+23+Math.floor(j/4)*20;h+=circle(px,py,8,'#0d9488')+l(px,py-8,px+3,py-12,'#166534',2)}h+=num(cx,y+81,fmt(a),15)}else h+=num(cx,y+53,'?',24)}}
 }else if(params.kind==='table'){
  let all=[...v.values,...(v.mode==='missing'?[done?result:null]:[])],rh=Math.min(37,210/all.length);h+=r(35,48,420,rh*(all.length+1)+4,'#e2e8f0',10);h+=r(35,48,420,rh,'#2563eb',8)+t(90,48+rh*.7,'№',16,'#fff',700)+t(300,48+rh*.7,w.values,16,'#fff',700);all.forEach((a,i)=>{let y=48+rh*(i+1);h+=r(40,y+2,410,rh-4,i%2?'#f1f5f9':'#fff',4)+t(90,y+rh*.7,i+1,17)+num(300,y+rh*.7,a===null?'?':fmt(a),19,a===null?'#d97706':'#0f172a')});
 }else{
  const isMissing=v.mode==='missing',all=[...v.values,...(isMissing?[done?result:null]:[])],avg=isMissing?v.mean:result,rawMax=Math.max(1,...v.values,avg,done&&isMissing?result:0)*1.18,max=Math.ceil(rawMax/Math.pow(10,Math.floor(Math.log10(rawMax))))*Math.pow(10,Math.floor(Math.log10(rawMax)));
  let x=65,y=253,W=402,H=188,dx=W/all.length,scale=a=>y-a/max*H,bar=dx*.59,points=[];
  for(let k=0;k<=4;k++){let yy=y-k*H/4;h+=l(x,yy,x+W,yy,'#dbe4ef',1);if(params.kind!=='vessels')h+=t(x-7,yy+4,fmt(Number((k*max/4).toFixed(3))),11,'#64748b',600,'end')}h+=l(x,y,x+W,y,'#64748b',2);
  all.forEach((a,i)=>{let cx=x+(i+.5)*dx,cy=a===null?y:scale(a),col=C7[i%C7.length];if(params.kind==='balance'&&done){h+=r(cx-bar/2,scale(a),bar,y-scale(a),'#dbeafe',5,'#93c5fd');cy=scale(avg);h+=r(cx-bar/2,cy,bar,y-cy,'#0d9488',5)}else if(params.kind==='vessels'){h+=r(cx-bar/2,65,bar,188,'#fff',9,'#94a3b8');if(a!==null)h+=r(cx-bar/2+3,cy,bar-6,y-cy,'#38bdf8',4);for(let j=1;j<5;j++)h+=l(cx+bar/2-12,y-j*H/5,cx+bar/2-2,y-j*H/5,'#64748b',1)}else if(params.kind==='line'){if(a!==null){points.push([cx,cy]);h+=circle(cx,cy,5,col)}}else if(a!==null)h+=r(cx-bar/2,cy,bar,y-cy,col,5);else h+=r(cx-bar/2,y-45,bar,45,'#fef3c7',5,'#d97706');h+=num(cx,a===null?y-17:cy-9,a===null?'?':fmt(params.kind==='balance'&&done?avg:a),16);h+=title(cx,y+23,String(i+1))});
  if(params.kind==='line'&&points.length>1)for(let i=1;i<points.length;i++)h+=l(...points[i-1],...points[i],'#2563eb',3);
  if(done||isMissing){let yy=scale(avg);h+=`<line x1="${x}" y1="${yy}" x2="${x+W}" y2="${yy}" stroke="#d97706" stroke-width="2" stroke-dasharray="6 4"/>`+t(x+W,51,w.mean+(val.includes('/')&&!isMissing?' ≈ '+fmt(Number(avg.toFixed(3))):' = '+fmt(avg)),12,'#92400e',700,'end')}
 }
 h+=r(493,49,281,244,'#e0f2fe',14)+title(633,78,resultLabel);
 if(done&&val.includes('/')){let [a,b]=val.split('/');h+=num(633,118,a,29,'#0d9488')+l(590,126,676,126,'#0d9488',2)+num(633,158,b,29,'#0d9488');if(outUnit)h+=title(633,180,outUnit)}else h+=num(633,141,done?fmt(val)+(outUnit?' '+outUnit:''):'?',Math.min(40,Math.max(19,300/(String(val).length+(outUnit?outUnit.length:0)+1))),'#0d9488');
 if(v.roundDigits&&done)h+=num(633,208,'≈ '+fmt(result.toFixed(v.roundDigits))+(u?' '+u:''),24,'#2563eb')+title(633,233,w.round);
 else if(v.mode==='mean')h+=title(633,207,w.total+' = '+(step?fmt(Number(sum.toFixed(8))):'?'))+title(633,236,w.count+' = '+n);
 else if(v.mode==='missing')h+=title(633,213,w.mean+' = '+fmt(v.mean))+title(633,240,w.count+' = '+v.count);
 else h+=title(633,215,w.count+' = '+(v.mode==='count'&&!done?'?':v.mode==='count'?result:v.count));
 h+=t(400,319,step+'/'+c.stages.length,14,'#475569',700);return h+'</svg>';
}
export function createChapter10Model(root,binding,locale='kaa',onChange=()=>{}){
 const p=binding.initialParams,t=tr7[locale]||tr7.kaa;if(!p||!Array.isArray(p.cases)||!p.cases.length)throw Error('bad chapter 10 params');let state={caseIndex:0,step:0},dead=false;
 const d=root.ownerDocument;function el(tag,text,parent=root){let a=d.createElement(tag);a.textContent=text;parent.append(a);return a}function emit(){render();onChange({...state})}
 function render(){if(dead)return;root.replaceChildren();root.classList.add('model','ch07-model');let c=p.cases[state.caseIndex],wrap=el('div','');wrap.className='ch07-visual';wrap.innerHTML=chapter10Svg(p,state,locale);let hint=el('p',state.step===c.stages.length?t.complete:t.think);hint.className='decimal-hint';let controls=el('div','');controls.className='decimal-controls ch07-controls';if(p.cases.length>1){let lab=el('label',t.variant+' ',controls),sel=el('select','',lab);for(let [i,cs] of p.cases.entries()){let op=el('option',cs.label?.[locale]||`${t.variant} ${i+1}`,sel);op.value=i}sel.value=state.caseIndex;sel.onchange=()=>{state={caseIndex:Number(sel.value),step:0};emit()}}
 const next=el('button',`${t.step} · ${state.step}/${c.stages.length}`,controls);next.type='button';next.disabled=state.step===c.stages.length;next.onclick=()=>{state.step++;emit();if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){root.querySelector('svg')?.animate?.([{opacity:.55},{opacity:1}],{duration:220});if(p.kind==='balance'&&state.step===c.stages.length){let avg=asNumber10(c.stages.at(-1).expected);if(avg>0)root.querySelectorAll('svg rect[fill="#0d9488"]').forEach((bar,i)=>bar.animate?.([{transform:`scaleY(${c.visual.values[i]/avg})`,transformOrigin:'center bottom',transformBox:'fill-box'},{transform:'scaleY(1)',transformOrigin:'center bottom',transformBox:'fill-box'}],{duration:600,easing:'ease-in-out'}))}}};const reset=el('button',t.reset,controls);reset.type='button';reset.onclick=()=>{state.step=0;emit()};let ledger=el('div','');ledger.className='ch07-ledger';for(let [i,e] of c.stages.entries()){let item=el('div','',ledger);item.className='ch07-ledger-step';el('span',`${i+1}. ${i<=state.step?pretty7(e.expr):'…'} = `,item);if(i<state.step&&e.expected.includes('/')){let [a,b]=e.expected.split('/'),ns='http://www.w3.org/1998/Math/MathML',math=d.createElementNS(ns,'math'),frac=d.createElementNS(ns,'mfrac');for(let v of [a,b]){let mn=d.createElementNS(ns,'mn');mn.textContent=v;frac.append(mn)}math.append(frac);item.append(math);if(e.unit)el('span',locUnit10(e.unit,locale),item)}else el('strong',i<state.step?`${fmt7(e.expected)} ${locUnit10(e.unit,locale)}`:'?',item)}
 }
 render();return {getState:()=>({...state}),setState(s){if(!s||!Number.isInteger(s.caseIndex)||s.caseIndex<0||s.caseIndex>=p.cases.length||!Number.isInteger(s.step)||s.step<0||s.step>p.cases[s.caseIndex].stages.length)return false;state={caseIndex:s.caseIndex,step:s.step};render();return true},reset(){state={caseIndex:0,step:0};emit()},exportSvg(){return root.querySelector('svg')?.outerHTML||null},destroy(){dead=true;root.replaceChildren();root.classList.remove('ch07-model')}}
}
