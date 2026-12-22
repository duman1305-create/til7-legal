import {createTeacherProfileProposal,createProfileProposalStore} from './teacherProfileProposal.mjs';
import {profileEditorScope} from './teacherProfileEditor.mjs';
import {createProfileProposalSession,createProfileProposalTransport,profileProposalPublicKey} from './teacherProfileProposalRuntime.mjs';
// Future page passes the disabled-by-default proposal flag and a lazy client.
// Never resolve browser globals, Auth, storage or fetch before scope validation.
export function webTeacherProfileProposal(options={}){
 if(options.preview||options.config?.enabled!==true)return createTeacherProfileProposal();
 try{profileEditorScope(options.config,options.backendOrigin,options.actor);if(!profileProposalPublicKey(options.apiKey))throw Error();}catch{return createTeacherProfileProposal();}
 const doc=options.doc??globalThis.document,win=options.win??globalThis.window;
 const active=options.active??(()=>true),bridge=createProfileProposalSession(options.client().auth,()=>active()===true&&doc?.visibilityState!=='hidden'),events=[];
 const cleanup=()=>{bridge.close();for(const [target,name,fn] of events.splice(0))try{target.removeEventListener(name,fn);}catch{}};
 const listen=(target,name,fn)=>{target.addEventListener(name,fn);events.push([target,name,fn]);};
 try{
  const locks=options.locks??globalThis.navigator?.locks;if(typeof locks?.request!=='function')throw Error('profile_proposal_storage_unavailable');const storage=options.storage??globalThis.localStorage;
  const store=createProfileProposalStore({getItem:async k=>storage.getItem(k),setItem:async(k,v)=>storage.setItem(k,v),removeItem:async k=>storage.removeItem(k)},options.backendOrigin,options.actor,(key,run)=>locks.request(key,{mode:'exclusive'},run));
  const rpc=createProfileProposalTransport({...options,fetch:options.fetch??globalThis.fetch.bind(globalThis),sessionCurrent:bridge.sessionCurrent,onInvalidation:bridge.invalidate});
  const c=createTeacherProfileProposal({...options,store,active,rpc,uuid:options.uuid??(()=>globalThis.crypto.randomUUID()),visible:()=>doc?.visibilityState!=='hidden',session:bridge.session,sessionCurrent:bridge.sessionCurrent,subscribeInvalidation:clear=>{const off=bridge.subscribe(clear);try{listen(doc,'visibilitychange',()=>{if(doc.visibilityState==='hidden')clear();});listen(win,'pagehide',clear);}catch(e){off();cleanup();throw e;}return()=>{off();cleanup();};}});
  if(!c.state.enabled)cleanup();return c;
 }catch(e){cleanup();throw e;}
}
