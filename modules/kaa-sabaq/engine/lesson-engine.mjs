import {LessonState,bindNavigation} from './state.mjs';
import {renderSlide} from './renderer.mjs';
export class LessonEngine{
 constructor({root,validate,storage=null,keyboardTarget=root.ownerDocument,onRender=()=>{}}){Object.assign(this,{root,validate,storage,keyboardTarget,onRender})}
 mount(pkg,id){this.validate(pkg);const lesson=pkg.lessons.find(x=>x.id===id);if(!lesson)throw Error('Missing lesson');this.destroy();this.state=new LessonState(structuredClone(lesson),this.storage);this.unbind=bindNavigation(this.keyboardTarget,this.state,()=>this.refresh());this.refresh();return this}
 refresh(){if(!this.state)return;this.cleanup?.();this.cleanup=renderSlide(this.root,this.state);this.state.save();this.onRender(this.state)}
 action(name,v){if(!this.state||!['next','prev','go','goId','locale','theme','reveal','reset'].includes(name))return;this.state[name](v);this.refresh()}
 destroy(){this.unbind?.();this.cleanup?.();this.unbind=null;this.cleanup=null;this.state=null;this.root.replaceChildren()}
}
