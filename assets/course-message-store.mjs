import {MessageStore} from './messaging.mjs';
import {cancellationBackend} from './lessonCancellationJournal.mjs';
// Cooperating browser senders serialize the read/check/write of the actor's original slot.
// No fallback to a memory queue when browser-wide exclusive locks are unavailable.
export function createWebMessageStore(storage,locks,backend){
 cancellationBackend(backend);
 const adapter={getItem:async k=>storage.getItem(k),setItem:async(k,v)=>{storage.setItem(k,v);if(storage.getItem(k)!==v)throw Error('storage_failed');},removeItem:async k=>{storage.removeItem(k);if(storage.getItem(k)!==null)throw Error('storage_failed');}};
 const store=new MessageStore(adapter,backend),run=(actor,fn)=>{if(!/^[0-9a-f-]{36}$/i.test(actor)||typeof locks?.request!=='function')return Promise.reject(Error('storage_failed'));return locks.request('til7:messages:lock:'+encodeURIComponent(backend)+':'+actor,{mode:'exclusive'},fn);};
 return {load:actor=>run(actor,()=>store.load(actor)),reserve:p=>run(p.p_sender,()=>store.reserve(p)),finish:p=>run(p.p_sender,()=>store.finish(p))};
}
