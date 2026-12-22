import {createTeacherProfilePublicationClient,createProfilePublicationStore} from './teacherProfilePublicationClient.mjs';
import {profileEditorScope} from './teacherProfileEditor.mjs';
// Injection only. Reviewer session/transport and pages are a separate step.
export function createWebTeacherProfilePublicationClient(options={}){
 if(options.preview||options.config?.enabled!==true)return createTeacherProfilePublicationClient();
 try{profileEditorScope(options.config,options.backendOrigin,options.actor);}catch{return createTeacherProfilePublicationClient();}
 const locks=options.locks??globalThis.navigator?.locks;if(typeof locks?.request!=='function')throw Error('profile_publication_client_storage_unavailable');
 const storage=options.storage??globalThis.localStorage,doc=options.doc??globalThis.document,win=options.win??globalThis.window;
 const store=createProfilePublicationStore({getItem:async k=>storage.getItem(k),setItem:async(k,v)=>storage.setItem(k,v),removeItem:async k=>storage.removeItem(k)},options.backendOrigin,options.actor,(key,run)=>locks.request(key,{mode:'exclusive'},run));
 return createTeacherProfilePublicationClient({...options,store,uuid:options.uuid??(()=>globalThis.crypto.randomUUID()),visible:()=>doc?.visibilityState!=='hidden',subscribeInvalidation:clear=>{
  const disposers=[],cleanup=()=>{for(const dispose of disposers.splice(0))try{dispose();}catch{/* Continue removing remaining listeners. */}};
  const hidden=()=>{if(doc?.visibilityState==='hidden')clear();};
  try{
   if(doc){disposers.push(()=>doc.removeEventListener('visibilitychange',hidden));doc.addEventListener('visibilitychange',hidden);}
   if(win){disposers.push(()=>win.removeEventListener('pagehide',clear));win.addEventListener('pagehide',clear);}
   const off=options.subscribeSession?.(clear);if(typeof off==='function')disposers.push(off);
   return cleanup;
  }catch(e){cleanup();throw e;}
 }});
}
