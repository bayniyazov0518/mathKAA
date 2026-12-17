// MathKAA SAB-016 + SAB-017: original, reusable stepwise SVG models. No textbook art, no eval.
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


// Original MathKAA geometry. All lengths and angles computed from authored Euclidean coordinates.
const eps=1e-6, near=(a,b)=>Math.abs(a-b)<eps, add=(a,b)=>[a[0]+b[0],a[1]+b[1]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1]], mul=(a,k)=>[a[0]*k,a[1]*k], dot=(a,b)=>a[0]*b[0]+a[1]*b[1], cross=(a,b)=>a[0]*b[1]-a[1]*b[0], len=a=>Math.hypot(...a), norm=a=>mul(a,1/len(a)), mid=(a,b)=>mul(add(a,b),.5), perp=a=>[-a[1],a[0]], rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI, turn=(a,b)=>deg(Math.acos(Math.max(-1,Math.min(1,dot(norm(a),norm(b)))))), letter=i=>'ABCD'[i];
const W={kaa:{given:'Berilgenler',result:'Nátiyje',construction:'Sızıw qádemleri',ready:'Sızılma tayar',step:'Qádem',angle:'Múyesh',sides:'Tárepler',scale:'Masshtablı sızılma',unit:'cm',count:'Sanı',exact:'Dál mánis',approx:'Shama menen',symmetric:'Simmetriya kósheri',parallel:'Parallel tárepler',diagonal:'Diagonal',tri:'Úshmúyeshlik',quad:'Tórtmúyeshlik',sum:'Qosındı',perp:'Perpendikulyar',half:'Yarım múyesh',ext:'Sırtqı múyesh',length:'Uzınlıq',grid:'Keteksheli tor',protractor:'Transportir',compass:'Cirkul',zero:'Berilgen ólshemler',eq:'Teń tárepli',iso:'Teń qaptallı',scalene:'Hár túrli tárepli',acute:'Súyir múyeshli',right:'Tuwrı múyeshli',obtuse:'Doǵal múyeshli',para:'Parallelogramm',rhomb:'Romb',trap:'Trapeciya',rect:'Tuwrı tórtmúyeshlik',square:'Kvadrat'},uz:{given:'Berilganlar',result:'Natija',construction:'Chizish qadamlari',ready:'Chizma tayyor',step:'Qadam',angle:'Burchak',sides:'Tomonlar',scale:'Masshtabli chizma',unit:'cm',count:'Soni',exact:'Aniq qiymat',approx:'Taxminan',symmetric:'Simmetriya o‘qi',parallel:'Parallel tomonlar',diagonal:'Diagonal',tri:'Uchburchak',quad:'To‘rtburchak',sum:'Yig‘indi',perp:'Perpendikulyar',half:'Yarim burchak',ext:'Tashqi burchak',length:'Uzunlik',grid:'Katakli to‘r',protractor:'Transportir',compass:'Sirkul',zero:'Berilgan o‘lchamlar',eq:'Teng tomonli',iso:'Teng yonli',scalene:'Turli tomonli',acute:'O‘tkir burchakli',right:'To‘g‘ri burchakli',obtuse:'O‘tmas burchakli',para:'Parallelogramm',rhomb:'Romb',trap:'Trapetsiya',rect:'To‘g‘ri to‘rtburchak',square:'Kvadrat'},ru:{given:'Дано',result:'Результат',construction:'Шаги построения',ready:'Чертёж готов',step:'Шаг',angle:'Угол',sides:'Стороны',scale:'Чертёж в масштабе',unit:'см',count:'Количество',exact:'Точное значение',approx:'Приблизительно',symmetric:'Ось симметрии',parallel:'Параллельные стороны',diagonal:'Диагональ',tri:'Треугольник',quad:'Четырёхугольник',sum:'Сумма',perp:'Перпендикуляр',half:'Половина угла',ext:'Внешний угол',length:'Длина',grid:'Клетчатая сетка',protractor:'Транспортир',compass:'Циркуль',zero:'Заданные размеры',eq:'Равносторонний',iso:'Равнобедренный',scalene:'Разносторонний',acute:'Остроугольный',right:'Прямоугольный',obtuse:'Тупоугольный',para:'Параллелограмм',rhomb:'Ромб',trap:'Трапеция',rect:'Прямоугольник',square:'Квадрат'}};
export function geometryFacts(p){
 const n=p.length,edges=p.map((q,i)=>sub(p[(i+1)%n],q)),lengths=edges.map(len),angles=p.map((q,i)=>turn(sub(p[(i+n-1)%n],q),sub(p[(i+1)%n],q)));
 const groups=[];lengths.forEach((x,i)=>{let g=groups.find(g=>near(lengths[g[0]],x));if(g)g.push(i);else groups.push([i])});
 const parallels=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.abs(cross(norm(edges[i]),norm(edges[j])))<eps)parallels.push([i,j]);
 const center=mul(p.reduce(add,[0,0]),1/n),axes=[];
 // A reflection axis passes through centroid and a vertex or midpoint of an edge.
 for(const q of [...p,...p.map((q,i)=>mid(q,p[(i+1)%n]))]){let d=sub(q,center);if(len(d)<eps)continue;d=norm(d);if(axes.some(x=>Math.abs(cross(x,d))<eps))continue;if(p.every(x=>{const v=sub(x,center),r=add(center,sub(mul(d,2*dot(d,v)),v));return p.some(y=>len(sub(y,r))<eps)}))axes.push(d)}
 return {n,edges,lengths,angles,groups,parallels,center,axes,equalSides:Math.max(...groups.map(g=>g.length)),rightCount:angles.filter(x=>near(x,90)).length,acuteCount:angles.filter(x=>x<90-eps).length,obtuseCount:angles.filter(x=>x>90+eps).length,parallelPairs:parallels.length,vertices:n,symmetry:axes.length,diagonals:n*(n-3)/2,angleSum:angles.reduce((a,b)=>a+b,0)};
}
function fmtG(x){return near(x,Math.round(x))?String(Math.round(x)):'≈ '+Number(x.toFixed(1)).toString().replace('.',',')}
function angleStr(x){return fmtG(x)+'°'}
function lengthStr(x,w){return fmtG(x)+' '+w.unit}
function category(g,w){if(g.n===3)return [w[g.equalSides===3?'eq':g.equalSides===2?'iso':'scalene'],w[g.rightCount?'right':g.obtuseCount?'obtuse':'acute']];return [w[g.parallelPairs===2?(g.equalSides===4?(g.rightCount===4?'square':'rhomb'):(g.rightCount===4?'rect':'para')):'trap']]}
function path(points,fill,stroke,width=2,dash=''){return `<path d="M${points.map(q=>q.map(x=>Number(x.toFixed(3))).join(' ')).join(' L')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"${dash?' stroke-dasharray="'+dash+'"':''}/>`}
function angleArc(o,u,v,R,fill,label,txt,dir=0){
 // screen coordinates: choose the short interior arc, exactly following its two rays
 let a=norm(sub(u,o)),b=norm(sub(v,o)),p=add(o,mul(a,R)),q=add(o,mul(b,R)),sgn=cross(a,b)>0?1:0,m=add(a,b);if(len(m)<eps)m=perp(a);let t=add(o,mul(norm(m),R+14));
 let h=`<path d="M${o.join(' ')} L${p.join(' ')} A${R} ${R} 0 0 ${sgn} ${q.join(' ')} Z" fill="${fill}" fill-opacity="0.20" stroke="${fill}" stroke-width="1.5"/>`;
 if(near(turn(a,b),90)){let z=add(o,mul(add(a,b),13));h+=path([add(o,mul(a,13)),z,add(o,mul(b,13))],'none','#334155',1.5)}
 if(label)h+=txt(t[0],t[1]+5,label,label.length>6?12:15,fill,700);return h;
}
export function geometrySvg(params,state,locale='kaa'){
 const w=W[locale]||W.kaa,t12=tr7[locale]||tr7.kaa,c=params.cases[state.caseIndex],v=c.visual,g=geometryFacts(v.points),n=g.n,done=state.step===c.stages.length,construct=v.mode==='construct',s=state.step,{r,l,t,circle}=svgParts();
 const figName=w[n===3?'tri':'quad'],modeText=construct?w.construction:w.scale,a11y12=esc7(`${figName} — ${modeText} (${t12.step} ${s}/${c.stages.length})`.slice(0,200));
 let h=`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="360" viewBox="0 0 800 360" role="img" aria-label="${a11y12}"><title>${a11y12}</title>`+r(1,1,798,358,'#f8fafc',14,'#cbd5e1');
 const minx=Math.min(...v.points.map(p=>p[0])),maxx=Math.max(...v.points.map(p=>p[0])),miny=Math.min(...v.points.map(p=>p[1])),maxy=Math.max(...v.points.map(p=>p[1]));
 const scale=Math.min(345/(maxx-minx),218/(maxy-miny)),map=p=>[238+(p[0]-(minx+maxx)/2)*scale,188-(p[1]-(miny+maxy)/2)*scale],P=v.points.map(map),A=P[0],B=P[1],C=P[2],D=P[3],ctr=map(g.center),pal=['#2563eb','#0d9488','#d97706','#7c3aed'];
 let title=construct?(v.construction==='grid'||v.construction==='qtrap'?w.grid:v.construction==='sss'?w.compass:w.construction):w.scale;
 h+=t(20,25,title,16,'#475569',700,'start');
 if(construct&&['grid','qtrap'].includes(v.construction)){let x0=map([0,0])[0],y0=map([0,0])[1];for(let i=-30;i<=30;i++){let x=x0+i*scale,y=y0+i*scale;if(x>22&&x<454)h+=l(x,40,x,324,'#dbe3ee',1);if(y>40&&y<324)h+=l(22,y,454,y,'#dbe3ee',1)}}
 if(!construct||done){h+=path([...P,A],'#dbeafe','#2563eb',2.6);if(v.diagonal){if(v.metric==='halfAngle')h+=path([A,C],'none','#0d9488',2.5,'7 4');else{h+=path([A,C],'none','#0d9488',2.3,'7 4');if(v.metric==='symmetry')h+=path([B,D],'none','#0d9488',2.3,'7 4')}}}
 if(construct&&!done){if(s>=1){h+=l(...A,...B,'#2563eb',3);let rr=mid(A,B);h+=t(rr[0],rr[1]+24,lengthStr(g.lengths[0],w),15,'#2563eb',700);}
  if(s>=2){if(['grid','qtrap'].includes(v.construction)){P.slice(2).forEach(q=>h+=circle(q[0],q[1],4,'#0d9488'));if(n===4&&s>=3)h+=l(...C,...D,'#0d9488',2.5)}else if(v.construction==='sss'){
    for(let i=0;i<Math.min(s-1,2);i++){let o=P[i],rr=len(sub(C,o)),a=Math.atan2(C[1]-o[1],C[0]-o[0]),u=add(o,[rr*Math.cos(a-.26),rr*Math.sin(a-.26)]),v=add(o,[rr*Math.cos(a+.26),rr*Math.sin(a+.26)]);h+=`<path d="M${u.join(' ')} A${rr} ${rr} 0 0 1 ${v.join(' ')}" fill="none" stroke="${pal[i]}" stroke-width="2.6" stroke-dasharray="5 3"/>`;}
    if(s>=3)h+=circle(...C,4,'#0d9488');
   }else{let top=n===3?C:D;h+=l(...A,...top,'#0d9488',2.5);let rr=Math.min(64,len(sub(top,A))*.6,len(sub(B,A))*.45);if(s===2){for(let d=0;d<=180;d+=10){const o=add(A,[rr*Math.cos(rad(d)),-rr*Math.sin(rad(d))]),q=add(A,[(rr-(d%30===0?8:4))*Math.cos(rad(d)),-(rr-(d%30===0?8:4))*Math.sin(rad(d))]);h+=l(...o,...q,'#64748b',1);if(d%30===0){let z=add(A,[(rr+8)*Math.cos(rad(d)),-(rr+8)*Math.sin(rad(d))]);h+=t(z[0],z[1],d,9,'#64748b',600)}}h+=`<path d="M${A[0]+rr} ${A[1]} A${rr} ${rr} 0 0 0 ${A[0]-rr} ${A[1]}" fill="none" stroke="#94a3b8" stroke-width="1.4"/>`;}
    h+=angleArc(A,B,top,Math.min(28,rr*.6),'#0d9488',angleStr(g.angles[0]),t);
    if(s>=3){if(['asa','qtrapangle'].includes(v.construction)){h+=l(...B,...C,'#0d9488',2.5)+angleArc(B,A,C,26,'#d97706',angleStr(g.angles[1]),t);if(v.construction==='qtrapangle'){h+=circle(...D,4,'#0d9488');let q=mid(A,D);h+=t(q[0]-20,q[1],lengthStr(g.lengths[3],w),14,'#0d9488',700)}}else{h+=circle(...top,4,'#0d9488');if(n===4)h+=l(...D,...C,'#0d9488',2.5);else {let q=mid(A,top);h+=t(q[0]-20,q[1],lengthStr(g.lengths[2],w),14,'#0d9488',700);}}}
   }}
 }
 if(!construct||done){
  // Mark equal sides by tick count (opposite pairs in parallelograms; all sides in rhombi).
  for(let [gi,group] of g.groups.filter(x=>x.length>1).entries())for(let i of group){let a=P[i],b=P[(i+1)%n],u=norm(sub(b,a)),q=mid(a,b),d=perp(u);for(let k=0;k<=gi;k++){let c=add(q,mul(u,(k-gi/2)*7));h+=l(...add(c,mul(d,6)),...add(c,mul(d,-6)),'#0f172a',2)}}
  if(n===4)for(let [j,group] of g.parallels.entries())for(let i of group){let a=P[i],b=P[(i+1)%n],u=norm(sub(b,a)),d=perp(u),q=add(mid(a,b),mul(u,23));for(let k=0;k<=j;k++){let z=add(q,mul(u,k*8));h+=path([add(add(z,mul(u,-6)),mul(d,4)),z,add(add(z,mul(u,-6)),mul(d,-4))],'none','#0d9488',1.8)}}
  // Correct actual symmetry axes, not just centroid lines; only reveal when requested.
  if(v.metric==='symmetry'&&done)for(let axis of g.axes){let pr=v.points.map(q=>dot(sub(q,g.center),axis)),m=Math.min(...pr),M=Math.max(...pr);h+=path([map(add(g.center,mul(axis,m))),map(add(g.center,mul(axis,M)))],'none','#d97706',2.1,'6 4')}
  for(let i=0;i<n;i++){let o=P[i],prev=P[(i+n-1)%n],next=P[(i+1)%n],known=v.knownAngles.includes(i)||done,show=v.mode==='property'||v.mode==='angle'||construct;let label=known?angleStr(g.angles[i]):v.mode==='angle'&&v.target===i&&v.metric==='angle'?'?':'';
   if(v.metric==='halfAngle'&&i===v.target)label='';if(show&&(known||label||v.mode==='property'))h+=angleArc(o,prev,next,Math.max(12,Math.min(30,len(sub(prev,o))*.20,len(sub(next,o))*.20)),pal[i],label,t);
   if(v.mode==='side'||v.mode==='property'||construct){let edge=sub(next,o),q=mid(next,o),out=norm(sub(q,ctr)),z=add(q,mul(out,20));if(v.knownSides.includes(i)||done&&v.mode==='side')h+=t(z[0],z[1]+4,lengthStr(g.lengths[i],w),12,'#334155',600);else if(v.mode==='side'&&v.target===i)h+=t(z[0],z[1]+4,'?',19,'#d97706',800)}
  }
  if(v.metric==='halfAngle'){let i=v.target,o=P[i],opp=P[(i+2)%n],prev=P[(i+n-1)%n];h+=angleArc(o,prev,opp,20,'#0d9488',done?angleStr(g.angles[i]/2):'?',t)}
  if(v.metric==='exterior'){let i=v.target,o=P[i],prev=P[(i+n-1)%n],next=P[(i+1)%n],end=add(o,mul(norm(sub(o,prev)),40));h+=path([prev,o,end],'none','#64748b',2,'5 3')+angleArc(o,next,end,22,'#d97706',done?angleStr(180-g.angles[i]):'?',t)}
 }
 for(let i=0;i<n;i++){if(construct&&!done&&!(s>=1&&i<2||s>=2&&['grid','qtrap'].includes(v.construction)||s>=3&&i===(n===3?2:3)||s>=3&&['asa','qtrapangle'].includes(v.construction)||s>=2&&v.construction==='qtrapangle'&&i===3))continue;let q=P[i],d=norm(sub(q,ctr)),z=add(q,mul(d,14));h+=circle(...q,3.7,'#0f172a')+t(z[0],z[1]+4,letter(i),14,'#0f172a',700)}
 // Right panel with actual input, no answer before reveal.
 h+=r(478,39,302,291,'#e0f2fe',13)+t(629,62,construct?w.construction:w.given,16,'#475569',700);
 let givens=[];if(construct||v.mode==='side'){givens.push(...v.knownSides.map(i=>letter(i)+letter((i+1)%n)+' = '+lengthStr(g.lengths[i],w)))}if(v.mode==='angle'||construct)givens.push(...v.knownAngles.map(i=>'∠'+letter(i)+' = '+angleStr(g.angles[i])));if(v.mode==='property')givens.push(w[n===3?'tri':'quad']);if(construct&&v.construction==='grid')givens=[...v.points.map((p,i)=>letter(i)+' ('+p.map(fmtG).join('; ')+')')];if(construct&&['qtrap','qtrapangle'].includes(v.construction))givens.push('AB ∥ CD');
 givens.slice(0,5).forEach((x,i)=>h+=t(629,87+i*23,x,15,'#334155',600));
 if(construct){h+=t(629,223,`${w.step} ${s} / ${c.stages.length}`,24,'#2563eb',800);if(done)h+=t(629,262,w.ready,22,'#0d9488',700)}else{
   let unit=c.stages.at(-1).unit.replace(' cm',' '+w.unit),lab=v.mode==='angle'?(v.metric==='halfAngle'?w.half:v.metric==='exterior'?w.ext:'∠'+letter(v.target)):v.mode==='side'?letter(v.target)+letter((v.target+1)%n):v.metric==='angleSum'?w.sum:w.count;
   h+=t(629,175,lab,16,'#475569',700)+t(629,218,done?c.stages.at(-1).expected+unit:'?',36,'#0d9488',800);
   if(done&&v.mode==='property'&&v.metric!=='angleSum'){let cat=category(g,w);cat.forEach((x,i)=>h+=t(629,256+i*22,x,15,'#334155',700));}
   if(done&&v.metric==='angleSum'){
    // Assemble the corner sectors at one point. Three form a straight angle; four form one full turn.
    const o=[629,n===3?305:280],R=n===3?48:37;let a=0;for(let i=0;i<n;i++){let b=a+g.angles[i],u=add(o,[R*Math.cos(rad(a)),-R*Math.sin(rad(a))]),q=add(o,[R*Math.cos(rad(b)),-R*Math.sin(rad(b))]);h+=`<path d="M${o.join(' ')} L${u.join(' ')} A${R} ${R} 0 0 0 ${q.join(' ')} Z" fill="${pal[i]}" fill-opacity="0.32" stroke="${pal[i]}" stroke-width="1.4"/>`;a=b;}h+=circle(...o,3,'#0f172a');
   }
 }
 return h+'</svg>';
}
export function createGeometryModel(root,binding,locale='kaa',onChange=()=>{}){
 const p=binding.initialParams,t=tr7[locale]||tr7.kaa,w=W[locale]||W.kaa;if(!p||!Array.isArray(p.cases)||!p.cases.length)throw Error('invalid geometry model');let state={caseIndex:0,step:0},dead=false;const d=root.ownerDocument;
 function el(tag,text,parent=root){const x=d.createElement(tag);x.textContent=text;parent.append(x);return x}function emit(){render();onChange({...state})}
 function render(){if(dead)return;root.replaceChildren();root.classList.add('model','ch07-model','ch1213-model');let c=p.cases[state.caseIndex],wrap=el('div','');wrap.className='ch07-visual';wrap.innerHTML=geometrySvg(p,state,locale);let hint=el('p',c.visual.mode==='construct'?(state.step?c.instructions[state.step-1]?.[locale]||w.ready:w.zero):(state.step===c.stages.length?c.visual.fact[locale]:t.think));hint.className='decimal-hint';let controls=el('div','');controls.className='decimal-controls ch07-controls';if(p.cases.length>1){let lab=el('label',t.variant+' ',controls),sel=el('select','',lab);for(let [i,cs] of p.cases.entries()){let op=el('option',cs.label?.[locale]||`${t.variant} ${i+1}`,sel);op.value=i}sel.value=state.caseIndex;sel.onchange=()=>{state={caseIndex:Number(sel.value),step:0};emit()}}
 const next=el('button',`${t.step} · ${state.step}/${c.stages.length}`,controls);next.type='button';next.disabled=state.step===c.stages.length;next.onclick=()=>{state.step++;emit();if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)root.querySelector('svg')?.animate?.([{opacity:.6},{opacity:1}],{duration:200})};const reset=el('button',t.reset,controls);reset.type='button';reset.onclick=()=>{state.step=0;emit()};let ledger=el('div','');ledger.className='ch07-ledger';for(let [i,e] of c.stages.entries()){let item=el('div','',ledger);item.className='ch07-ledger-step';if(c.visual.mode==='construct'){el('span',`${i+1}. ${i<state.step?c.instructions[i]?.[locale]:'…'}`,item);if(i<state.step&&e.unit)el('strong',e.expected+e.unit.replace(' cm',' '+w.unit),item)}else{el('span',`${i+1}. ${i<state.step?(e.expr===e.expected?'':pretty7(e.expr)+' = '):'… = '}`,item);el('strong',i<state.step?e.expected+e.unit.replace(' cm',' '+w.unit):'?',item)}}
 }
 render();return {getState:()=>({...state}),setState(s){if(!s||!Number.isInteger(s.caseIndex)||s.caseIndex<0||s.caseIndex>=p.cases.length||!Number.isInteger(s.step)||s.step<0||s.step>p.cases[s.caseIndex].stages.length)return false;state={caseIndex:s.caseIndex,step:s.step};render();return true},reset(){state={caseIndex:0,step:0};emit()},exportSvg(){return root.querySelector('svg')?.outerHTML||null},destroy(){dead=true;root.replaceChildren();root.classList.remove('ch07-model','ch1213-model')}};
}
