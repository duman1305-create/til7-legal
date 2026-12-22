import {createTeacherProfilePublicationClient,createProfilePublicationStore} from './teacherProfilePublicationClient.mjs';
import {profileEditorScope} from './teacherProfileEditor.mjs';
import {createProfilePublicationSession,createProfilePublicationTransport,profilePublicationPublicKey} from './teacherProfilePublicationRuntime.mjs';
// Future page passes the disabled-by-default reviewer flag and a lazy client.
// Never resolve browser globals, Auth, storage or fetch before scope validation.
export function webTeacherProfilePublicationClient(options={}){
 if(options.preview||options.config?.enabled!==true)return createTeacherProfilePublicationClient();
 try{profileEditorScope(options.config,options.backendOrigin,options.actor);if(!profilePublicationPublicKey(options.apiKey))throw Error();}catch{return createTeacherProfilePublicationClient();}
 const doc=options.doc??globalThis.document,win=options.win??globalThis.window;
 const active=options.active??(()=>true),bridge=createProfilePublicationSession(options.client().auth,()=>active()===true&&doc?.visibilityState!=='hidden'),events=[];
 const cleanup=()=>{bridge.close();for(const [target,name,fn] of events.splice(0))try{target.removeEventListener(name,fn);}catch{}};
 const listen=(target,name,fn)=>{events.push([target,name,fn]);target.addEventListener(name,fn);};
 try{
  const locks=options.locks??globalThis.navigator?.locks;if(typeof locks?.request!=='function')throw Error('profile_publication_client_storage_unavailable');const storage=options.storage??globalThis.localStorage;
  const store=createProfilePublicationStore({getItem:async k=>storage.getItem(k),setItem:async(k,v)=>storage.setItem(k,v),removeItem:async k=>storage.removeItem(k)},options.backendOrigin,options.actor,(key,run)=>locks.request(key,{mode:'exclusive'},run));
  const rpc=createProfilePublicationTransport({...options,fetch:options.fetch??globalThis.fetch.bind(globalThis),sessionCurrent:bridge.sessionCurrent,onInvalidation:bridge.invalidate});
  const c=createTeacherProfilePublicationClient({...options,store,active,rpc,uuid:options.uuid??(()=>globalThis.crypto.randomUUID()),visible:()=>doc?.visibilityState!=='hidden',session:bridge.session,sessionCurrent:bridge.sessionCurrent,subscribeInvalidation:clear=>{const off=bridge.subscribe(clear);try{listen(doc,'visibilitychange',()=>{if(doc.visibilityState==='hidden')clear();});listen(win,'pagehide',clear);}catch(e){off();cleanup();throw e;}return()=>{off();cleanup();};}});
  if(!c.state.enabled)cleanup();return c;
 }catch(e){cleanup();throw e;}
}
