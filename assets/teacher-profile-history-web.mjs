import {createTeacherProfileHistory} from './teacherProfileHistory.mjs';
import {profileEditorScope} from './teacherProfileEditor.mjs';
// Read-only injection factory: no localStorage, Web Locks or UUID dependency.
export function createWebTeacherProfileHistory(options={}){
 if(options.preview||options.config?.enabled!==true)return createTeacherProfileHistory();
 try{profileEditorScope(options.config,options.backendOrigin,options.actor);}catch{return createTeacherProfileHistory();}
 const doc=options.doc??globalThis.document,win=options.win??globalThis.window;
 return createTeacherProfileHistory({config:options.config,backendOrigin:options.backendOrigin,actor:options.actor,
  rpc:options.rpc,session:options.session,active:options.active,onChange:options.onChange,timeoutMs:options.timeoutMs,
  visible:()=>doc?.visibilityState!=='hidden',subscribeInvalidation:clear=>{
   const invalidate=()=>{clear();options.onInvalidation?.();},hidden=()=>{if(doc?.visibilityState==='hidden')invalidate();};doc?.addEventListener('visibilitychange',hidden);win?.addEventListener('pagehide',invalidate);
   const off=options.subscribeSession?.(invalidate);return ()=>{doc?.removeEventListener('visibilitychange',hidden);win?.removeEventListener('pagehide',invalidate);off?.();};
  }});
}
