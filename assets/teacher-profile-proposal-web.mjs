import {createTeacherProfileProposal,createProfileProposalStore} from './teacherProfileProposal.mjs';
import {profileEditorScope} from './teacherProfileEditor.mjs';
// Injection only; no runtime page, configuration or SDK hookup in this round.
export function createWebTeacherProfileProposal(options={}){
 if(options.preview||options.config?.enabled!==true)return createTeacherProfileProposal();
 try{profileEditorScope(options.config,options.backendOrigin,options.actor);}catch{return createTeacherProfileProposal();}
 const locks=options.locks??globalThis.navigator?.locks;if(typeof locks?.request!=='function')throw Error('profile_proposal_storage_unavailable');
 const storage=options.storage??globalThis.localStorage,doc=options.doc??globalThis.document,win=options.win??globalThis.window;
 const store=createProfileProposalStore({getItem:async k=>storage.getItem(k),setItem:async(k,v)=>storage.setItem(k,v),removeItem:async k=>storage.removeItem(k)},options.backendOrigin,options.actor,(key,run)=>locks.request(key,{mode:'exclusive'},run));
 return createTeacherProfileProposal({...options,store,uuid:options.uuid??(()=>globalThis.crypto.randomUUID()),visible:()=>doc?.visibilityState!=='hidden',subscribeInvalidation:clear=>{
  const hidden=()=>{if(doc?.visibilityState==='hidden')clear();};doc?.addEventListener('visibilitychange',hidden);win?.addEventListener('pagehide',clear);const off=options.subscribeSession?.(clear);
  return()=>{doc?.removeEventListener('visibilitychange',hidden);win?.removeEventListener('pagehide',clear);off?.();};
 }});
}
