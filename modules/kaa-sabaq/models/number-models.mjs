
export const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const labels={kaa:['Birlik','Onlıq','Júzlik','Mıńlıq','On mıńlıq','Júz mıńlıq','Million','On million'],uz:['Birlar','O‘nlar','Yuzlar','Minglar','O‘n minglar','Yuz minglar','Million','O‘n million'],ru:['Единицы','Десятки','Сотни','Тысячи','Десятки тысяч','Сотни тысяч','Миллионы','Десятки миллионов']};
const palette=['#2563EB','#D97706','#DB2777','#15803D','#7C3AED','#EA580C','#0D9488','#475569'];
export function digits(value,places=6){if(!Number.isInteger(places)||places<1||places>8||!Number.isSafeInteger(value)||value<0||value>=10**places)throw Error('Invalid number domain');return String(value).padStart(places,'0').split('').map(Number)}
export function terms(value,places=6){return digits(value,places).map((d,i)=>d*10**(places-i-1))}
export function split(value,p=1000){return [Math.floor(value/p)*p,value%p]}
export function createNumberModel(root,binding,locale,onChange){const d=root.ownerDocument,initial=structuredClone(binding.initialParams);let p=structuredClone(initial),destroyed=false;const id=binding.modelId;
 const isCount=id==='MOD-NUM-DISCS'&&initial.mode==='skip_count',n=initial.maxPlaces||Math.max(6,String(initial.value||0).length);
 const allowed=x=>x&&typeof x==='object'&&(isCount?Number.isInteger(x.count)&&x.count>=0&&x.count<=10:Number.isSafeInteger(x.value)&&x.value>=0&&x.value<10**n&&(id!=='MOD-NUM-DECOMPOSE'||x.value>0));
 const el=(tag,t,cls,parent=root)=>{const e=d.createElement(tag);e.textContent=t;if(cls)e.className=cls;parent.append(e);return e};
 const btn=(t,cb,par=root,disabled=false)=>{const b=el('button',t,'model-button',par);b.type='button';b.disabled=disabled;b.onclick=cb;return b};
 const notify=()=>{render();onChange(getState())};const getState=()=>isCount?{count:p.count}:{value:p.value};
 function render(){if(destroyed)return;root.replaceChildren();root.className='model';if(isCount){el('div',fmt(p.count*p.denomination),'model-total');const tray=el('div','','disc-tray');for(let i=0;i<p.count;i++)el('span',fmt(p.denomination),'disc big-disc',tray);const controls=el('div','','model-controls');btn('−',()=>{p.count--;notify()},controls,p.count===0);btn('+',()=>{p.count++;notify()},controls,p.count===10);el('div',`${p.count} × ${fmt(p.denomination)} = ${fmt(p.count*p.denomination)}`,'equation');return;}
 const ds=digits(p.value,n);el('div',fmt(p.value),'model-total');if(id==='MOD-NUM-DECOMPOSE'){el('div',terms(p.value,n).filter(Boolean).map(fmt).join(' + ')+' = '+fmt(p.value),'equation');el('div',split(p.value,p.splitAtPowerOf10||1000).map(fmt).join(' + ')+' = '+fmt(p.value),'equation');return;}
 const table=el('div','','place-grid');table.style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;ds.forEach((v,i)=>{const j=n-i-1,c=el('div','','place-column',table);c.style.setProperty('--place',palette[j]);el('div',labels[locale][j],'place-label',c);el('div',fmt(10**j),'denomination',c);const tray=el('div','','place-discs',c);for(let a=0;a<v;a++)el('span','','disc small-disc',tray);el('div',String(v),'digit',c);if(p.editableDigits||p.interactiveAddRemove){const q=el('div','','digit-controls',c);const a=btn('−',()=>{p.value-=10**j;notify()},q,v===0);a.setAttribute('aria-label',labels[locale][j]+' −');const b=btn('+',()=>{p.value+=10**j;notify()},q,v===9);b.setAttribute('aria-label',labels[locale][j]+' +')}});el('div',(terms(p.value,n).filter(Boolean).map(fmt).join(' + ')||'0')+' = '+fmt(p.value),'equation');
 if(binding.presets?.length){const row=el('div','','model-controls');for(const x of binding.presets)btn(x.label[locale],()=>{if(allowed(x.params)){p.value=x.params.value;notify()}},row)}
 }
 if(!allowed(initial))throw Error('Invalid model params');render();return {getState,setState(x){if(!allowed(x))return false;Object.assign(p,isCount?{count:x.count}:{value:x.value});render();return true},reset(){p=structuredClone(initial);notify()},destroy(){destroyed=true;root.replaceChildren()}};
}

// Textbook p.10: draw distinct digits without replacement, then rearrange.
export function createDigitCards(root,binding,locale,onChange){
 const {slotCount,cards,disallowLeadingZero=true}=binding.initialParams;const original=cards.slice();let current=original.slice(),selected=-1;const d=root.ownerDocument;
 const labels={kaa:['Kartochkalardı aralastırıw','Eki kartochkanı tańlap orınların almastırıń.','Birinshi cifr 0 bolmaydı.'],uz:['Kartochkalarni aralashtirish','Ikki kartochkani tanlab joyini almashtiring.','Birinchi raqam 0 bo‘lmasin.'],ru:['Перемешать карточки','Выберите две карточки, чтобы поменять их местами.','Первая цифра не должна быть нулём.']}[locale];
 const valid=a=>Array.isArray(a)&&a.length===slotCount&&new Set(a).size===a.length&&a.every(x=>Number.isInteger(x)&&x>=0&&x<=9)&&(!disallowLeadingZero||a[0]!==0);
 if(!valid(original))throw Error('Invalid digit cards');
 const el=(tag,text,cls,parent=root)=>{const e=d.createElement(tag);e.textContent=text;e.className=cls;parent.append(e);return e};
 const state=()=>({cards:current.slice()});const emit=()=>{render();onChange(state())};
 function render(message=''){root.replaceChildren();root.className='model';el('div',fmt(Number(current.join(''))),'model-total');el('p',labels[1],'note');const tray=el('div','','digit-card-tray');current.forEach((v,i)=>{const b=el('button',String(v),'digit-card',tray);b.type='button';b.setAttribute('aria-pressed',String(selected===i));b.setAttribute('aria-label',`${i+1}: ${v}`);b.onclick=()=>{if(selected<0){selected=i;render();root.querySelectorAll('.digit-card')[i]?.focus();return}const a=current.slice();[a[selected],a[i]]=[a[i],a[selected]];selected=-1;if(!valid(a)){render(labels[2]);return}current=a;emit();root.querySelectorAll('.digit-card')[i]?.focus()}});const b=el('button',labels[0],'model-button');b.type='button';b.onclick=()=>{const pool=Array.from({length:10},(_,i)=>i);for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}if(disallowLeadingZero&&pool[0]===0)[pool[0],pool[1]]=[pool[1],pool[0]];current=pool.slice(0,slotCount);selected=-1;emit()};const note=el('p',message,'feedback');note.setAttribute('role','status')}
 render();return {getState:state,setState(s){if(!valid(s?.cards))return false;current=s.cards.slice();selected=-1;render();return true},reset(){current=original.slice();selected=-1;emit()},destroy(){root.replaceChildren()}};
}

// Multiplication by powers of ten and multiples: exact arithmetic, no evaluated expression text.
export function multiplicationStages(a,b,mode){
 if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<1||b<10||b>9000||!Number.isSafeInteger(a*b)||a*b>99999999)throw Error('Invalid multiplication domain');
 let p=1,k=0;while(b%(p*10)===0){p*=10;k++}const c=b/p;
 if(k<1||c>9||(mode==='shift_10_100_1000'&&(c!==1||k>3))||!['shift_10_100_1000','factor_tens_hundreds'].includes(mode))throw Error('Unsupported factor');
 return {coefficient:c,power:p,values:[a,...(c===1?[]:[a*c]),...Array.from({length:k},(_,i)=>a*c*10**(i+1))]};
}
export function createMultiplicationModel(root,binding,locale,onChange){
 const d=root.ownerDocument,params=binding.initialParams,{subMode:mode,expressionTokens:tokens}=params;
 if(!Array.isArray(tokens)||tokens.length!==3||tokens[1]!=='×')throw Error('Invalid expression tokens');
 const [a,,b]=tokens,stages=multiplicationStages(a,b,mode),values=stages.values;let step=0;
 const tx={kaa:['Baslanǵı san','Házirgi nátiyje','Keyingi qádem','Aldınǵı qádem','Qádem','Sanlı dóńgelekler hám razryadlar'],uz:['Boshlang‘ich son','Hozirgi natija','Keyingi qadam','Oldingi qadam','Qadam','Sonli tugmalar va xonalar'],ru:['Исходное число','Текущий результат','Следующий шаг','Предыдущий шаг','Шаг','Числовые кружки и разряды']}[locale];
 const el=(tag,text,cls,parent=root)=>{const e=d.createElement(tag);e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};const getState=()=>({step});
 const setStep=n=>{step=n;render();onChange(getState())};
 const button=(txt,fn,parent,disabled)=>{const e=el('button',txt,'model-button',parent);e.type='button';e.disabled=disabled;e.onclick=fn;return e};
 const n=Math.max(3,String(values.at(-1)).length);
 function row(v,caption,parent){el('div',caption+' · '+fmt(v),'shift-row-title',parent);const grid=el('div','','place-grid shift-grid',parent);grid.style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;digits(v,n).forEach((digit,i)=>{const j=n-i-1,c=el('div','','place-column',grid);c.style.setProperty('--place',palette[j]);el('div',fmt(10**j),'denomination',c);const tray=el('div','','place-discs',c);for(let k=0;k<digit;k++)el('span','','disc small-disc',tray);el('div',String(digit),'digit',c)})}
 function render(){root.replaceChildren();root.className='model multiplication-model';el('div',`${fmt(a)} × ${fmt(b)}`,'model-total');if(mode==='factor_tens_hundreds')el('div',`${fmt(b)} = ${stages.coefficient} × ${fmt(stages.power)}`,'equation');const body=el('div','','shift-visual');body.setAttribute('aria-label',tx[5]);row(values[0],tx[0],body);if(step>0){const factor=values[step]/values[step-1];el('div',`${fmt(values[step-1])} × ${factor} = ${fmt(values[step])}`,'shift-arrow',body);row(values[step],tx[1],body)}const controls=el('div','','model-controls');button('← '+tx[3],()=>setStep(step-1),controls,step===0);el('span',`${tx[4]} ${step}/${values.length-1}`,'shift-counter',controls);button(tx[2]+' →',()=>setStep(step+1),controls,step===values.length-1);const equation=el('div',`${fmt(a)} × ${fmt(b)} = ${step===values.length-1?fmt(values[step]):'?'}`,'equation');equation.setAttribute('aria-live','polite')}
 render();return {getState,setState(v){if(!Number.isInteger(v?.step)||v.step<0||v.step>=values.length)return false;step=v.step;render();return true},reset(){setStep(0)},destroy(){root.replaceChildren()}};
}
