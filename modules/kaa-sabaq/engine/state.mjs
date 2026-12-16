
export const locales=['kaa','uz','ru'];
export class LessonState{
 constructor(lesson,storage){this.lesson=lesson;this.storage=storage;this.key='mathkaa.sab002.preview.v1.'+lesson.id;this.value={version:1,lessonId:lesson.id,slideId:lesson.slides[0].slideId,locale:'kaa',theme:'light',reveal:{},models:{}};this.restore();}
 get index(){return this.lesson.slides.findIndex(s=>s.slideId===this.value.slideId)} get slide(){return this.lesson.slides[this.index]}
 go(n){if(Number.isInteger(n))this.value.slideId=this.lesson.slides[Math.max(0,Math.min(n,this.lesson.slides.length-1))].slideId;}
 goId(id){const i=this.lesson.slides.findIndex(s=>s.slideId===id);if(i>=0)this.go(i)}
 next(){this.go(this.index+1)} prev(){this.go(this.index-1)}
 locale(v){if(locales.includes(v))this.value.locale=v} theme(v){if(['light','dark'].includes(v))this.value.theme=v}
 reveal(){const n=this.slide.revealSteps?.length||1;this.value.reveal[this.slide.slideId]=((this.value.reveal[this.slide.slideId]||0)+1)%(n+1)}
 reset(){delete this.value.reveal[this.slide.slideId];delete this.value.models[this.slide.slideId]}
 save(){try{if(!this.storage)return false;return this.storage.setItem(this.key,JSON.stringify(this.value))!==false}catch{return false}}
 restore(){try{const valid=s=>s!==null&&typeof s==='object'&&!Array.isArray(s)&&s.version===1&&s.lessonId===this.lesson.id&&this.lesson.slides.some(x=>x.slideId===s.slideId)&&locales.includes(s.locale)&&['light','dark'].includes(s.theme)&&['reveal','models'].every(k=>s[k]!==null&&typeof s[k]==='object'&&!Array.isArray(s[k]));const s=typeof this.storage?.readJSON==='function'?this.storage.readJSON(this.key,valid):JSON.parse(this.storage?.getItem(this.key)||'null');if(s?.version!==1||s.lessonId!==this.lesson.id)return;this.goId(s.slideId);this.locale(s.locale);this.theme(s.theme);for(const slide of this.lesson.slides){const id=slide.slideId,r=s.reveal?.[id],m=s.models?.[id];if(Number.isInteger(r)&&r>=0&&r<=(slide.revealSteps?.length||1))this.value.reveal[id]=r;if(slide.model&&m&&typeof m==='object'&&!Array.isArray(m))this.value.models[id]=m}}catch{}}
}
export function bindNavigation(target,state,refresh){const h=e=>{if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.target?.closest?.('input,select,textarea,button,a,[contenteditable]'))return;const f={ArrowRight:()=>state.next(),ArrowLeft:()=>state.prev(),Home:()=>state.go(0),End:()=>state.go(state.lesson.slides.length-1)}[e.key];if(f){e.preventDefault();f();refresh()}};target.addEventListener('keydown',h);return()=>target.removeEventListener('keydown',h)}
