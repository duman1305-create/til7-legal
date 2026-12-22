import {createLessonCancellationSession} from './lessonCancellationRecoveryRuntime.mjs';
const reads=new Set(['homework_contract','my_homework','homework_history_contract','my_homework_history']);
// The existing SDK supplies identity and the four fixed read-only RPCs only.
// Invalidating this scope never saves/discards the separate plan editor draft.
export function createStudyReadScope({actor,active,resolve,onInvalidate=()=>{},document:doc=globalThis.document,window:win=globalThis.window}){
 let alive=true,revoked=false;const visible=()=>!doc||doc.visibilityState!=='hidden';
 const allowed=()=>alive&&!revoked&&visible()&&active();
 const client=resolve(),identity=createLessonCancellationSession(client.auth,allowed);
 const revoke=()=>{if(!alive||revoked)return;revoked=true;onInvalidate();};
 const off=identity.subscribe(revoke),hide=()=>{identity.invalidate();},change=()=>{if(!visible())hide();};
 doc?.addEventListener?.('visibilitychange',change);win?.addEventListener?.('pagehide',hide);
 async function authorize(){if(!allowed())throw Error('not_authenticated');const who=await identity.session();if(!allowed()||who.actor!==actor||!identity.sessionCurrent(who))throw Error('not_authenticated');return who;}
 return {allowed,authorize,async rpc(name,args){if(!reads.has(name))throw Error('study_read_forbidden');const who=await authorize();const value=await client.rpc(name,args);if(!allowed()||!identity.sessionCurrent(who))throw Error('not_authenticated');if(value?.error)throw value.error;return value?.data;},close(){if(!alive)return;alive=false;off();identity.close();doc?.removeEventListener?.('visibilitychange',change);win?.removeEventListener?.('pagehide',hide);}};
}
