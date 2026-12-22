import {createTeacherProfileEditor,createProfileRevisionStore,profileEditorScope} from './teacherProfileEditor.mjs';
// Enabled page supplies Auth and configuration; the default is dependency-free.
export function createWebTeacherProfileEditor(options={}){
 if(options.preview||options.config?.enabled!==true)return createTeacherProfileEditor();
 try{profileEditorScope(options.config,options.backendOrigin,options.actor);}catch{return createTeacherProfileEditor();}
 const locks=options.locks??globalThis.navigator?.locks;
 if(typeof locks?.request!=='function')throw Error('profile_revision_storage_unavailable');
 const storage=options.storage??globalThis.localStorage,doc=options.doc??globalThis.document,win=options.win??globalThis.window;
 const store=createProfileRevisionStore({getItem:async k=>storage.getItem(k),setItem:async(k,v)=>storage.setItem(k,v),removeItem:async k=>storage.removeItem(k)},options.backendOrigin,options.actor,(key,run)=>locks.request(key,{mode:'exclusive'},run));
 return createTeacherProfileEditor({...options,store,uuid:options.uuid??(()=>globalThis.crypto.randomUUID()),visible:()=>doc?.visibilityState!=='hidden',subscribeInvalidation:clear=>{
  const hidden=()=>{if(doc?.visibilityState==='hidden')clear();};doc?.addEventListener('visibilitychange',hidden);win?.addEventListener('pagehide',clear);
  const off=options.subscribeSession?.(clear);return ()=>{doc?.removeEventListener('visibilitychange',hidden);win?.removeEventListener('pagehide',clear);off?.();};
 }});
}
