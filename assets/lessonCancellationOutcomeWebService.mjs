import {createLessonCancellationOutcomeWorkspace} from './lessonCancellationOutcomeWorkspace.mjs';
import {createWebLessonCancellationJournal} from './lessonCancellationWebJournal.mjs';
import {createLessonCancellationSession,lessonCancellationPublicKey} from './lessonCancellationRecoveryRuntime.mjs';
import {cancellationActor,cancellationBackend} from './lessonCancellationJournal.mjs';
import {lessonCancellationOutcome} from './lessonCancellation.mjs';

// Resolving browser storage, Web Locks and SDK identity is opt-in. Mounting
// creates a controller only; all journal/RPC work remains explicit.
export function createWebLessonCancellationOutcomeService(options={}){
 const disabled=()=>createLessonCancellationOutcomeWorkspace({});
 if(options.preview||options.config?.enabled!==true)return disabled();
 try{if(options.config.environment!=='isolated'||!cancellationActor(options.actor)||cancellationBackend(options.backendOrigin)!==options.backendOrigin||!lessonCancellationPublicKey(options.apiKey))return disabled();}catch{return disabled();}
 const {config,actor,backendOrigin}=options;let storage,locks,client,doc,win,fetch,uuid;
 try{({storage,locks,client,doc,win,fetch,uuid}=options.resolve());}catch{return disabled();}
 // Do not let adapter defaults borrow another realm's globals when a resolved
 // capability is missing (including unsupported/private browser contexts).
 try{if(!storage||!['getItem','setItem','removeItem'].every(k=>typeof storage[k]==='function')||typeof locks?.request!=='function')return disabled();}catch{return disabled();}
 let alive=true,visible=false,ownerCurrent=true,workspace=null,identity=null,authSource=null,off=()=>{};const events=[];
 const scope=()=>{try{return alive&&ownerCurrent&&options.config===config&&options.actor===actor&&options.backendOrigin===backendOrigin&&(options.active?.()??true)===true;}catch{return false;}};
 const changed=()=>{if(alive&&workspace)try{options.onChange?.(workspace.state);}catch{}};
 const cleanup=()=>{off();identity?.close();try{authSource?.data?.subscription?.unsubscribe();}catch{}for(const [target,name,fn] of events.splice(0))try{target.removeEventListener(name,fn);}catch{}};
 const listen=(target,name,fn)=>{target.addEventListener(name,fn);events.push([target,name,fn]);};
 try{
  visible=doc.visibilityState==='visible';identity=createLessonCancellationSession(client.auth,()=>scope()&&visible);
  const journal=createWebLessonCancellationJournal({config,actor,backendOrigin,storage,locks,active:scope});if(!journal)throw Error('lesson_cancellation_storage_unavailable');
  off=identity.subscribe(changed);authSource=client.auth.onAuthStateChange((_event,session)=>{try{ownerCurrent=session?.user?.id===actor;}catch{ownerCurrent=false;}changed();});
  workspace=createLessonCancellationOutcomeWorkspace({...options,journal,identity,fetch,active:scope,visible:()=>visible,onChange:changed,uuid:options.uuid??uuid});
  listen(doc,'visibilitychange',()=>{visible=doc.visibilityState==='visible';if(!visible)identity.invalidate();changed();});
  listen(win,'pagehide',()=>{visible=false;identity.invalidate();changed();});
  listen(win,'pageshow',()=>{visible=doc.visibilityState==='visible';changed();});
  return {...workspace,get state(){return workspace.state;},async verifyOrder(frame,booking,active){
   const original=workspace.state,known=original.submission??original.recovery;
   const valid=()=>{try{const s=workspace.state,fact=s.submission??s.recovery;if(!scope()||!visible||active()!==true||!s.enabled||s.busy||s.frame!==frame||!['found','retired'].includes(fact?.phase)||JSON.stringify(fact)!==JSON.stringify(known))return false;const value=lessonCancellationOutcome(fact.outcome,fact.record.args);return value.kind==='cancelled'&&value.result.actor===actor&&value.result.role==='student'&&value.result.booking_id===booking;}catch{return false;}};
   try{if(!valid())return false;const who=await identity.session();return valid()&&who.actor===actor&&identity.sessionCurrent(who)===true;}catch{return false;}
  },close(){if(!alive)return;alive=false;workspace.close();cleanup();}};
 }catch{alive=false;workspace?.close();cleanup();return disabled();}
}
