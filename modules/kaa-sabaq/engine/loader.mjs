
export class LessonLoader {
  #cache=new Map(); #pending=new Map();
  constructor({base,fetcher=(...args)=>globalThis.fetch(...args),decode=x=>x}={}){this.base=new URL(base); if(!['http:','https:'].includes(this.base.protocol)||!this.base.pathname.endsWith('/')) throw Error('Invalid base'); this.fetcher=fetcher;this.decode=decode;}
  url(path){if(typeof path!=='string'||! /^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.json$/.test(path)) throw Error('Unsafe path');const u=new URL(path,this.base);if(u.origin!==this.base.origin||!u.pathname.startsWith(this.base.pathname)) throw Error('Unsafe path');return u.href;}
  async load(path,{signal}={}){
    const url=this.url(path); if(signal?.aborted) throw new DOMException('Aborted','AbortError');
    if(this.#cache.has(url)) return structuredClone(this.#cache.get(url));
    let entry=this.#pending.get(url);
    if(!entry){const controller=new AbortController(); entry={controller,users:0,promise:null}; this.#pending.set(url,entry);
      const current=entry;
      entry.promise=Promise.resolve().then(async()=>{const r=await this.fetcher(url,{signal:controller.signal,redirect:'error'});if(!r.ok) throw Error(`HTTP ${r.status}`);const raw=await r.json();const decoded=this.decode(raw);if(controller.signal.aborted) throw new DOMException('Aborted','AbortError');this.#cache.set(url,structuredClone(decoded));return decoded;}).finally(()=>{if(this.#pending.get(url)===current)this.#pending.delete(url);});
    }
    entry.users++;
    let handler;
    try {const abort=new Promise((_,reject)=>{handler=()=>reject(new DOMException('Aborted','AbortError'));signal?.addEventListener('abort',handler,{once:true});if(signal?.aborted)handler();});return structuredClone(await Promise.race([entry.promise,abort]));}
    finally {signal?.removeEventListener('abort',handler);entry.users--;if(!entry.users&&this.#pending.get(url)===entry){this.#pending.delete(url);entry.controller.abort();}}
  }
  clear(){for(const e of this.#pending.values())e.controller.abort();this.#pending.clear();this.#cache.clear();}
}
