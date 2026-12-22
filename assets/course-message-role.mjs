import {createProfileProposalSession} from './teacherProfileProposalRuntime.mjs';
import {coursePeer} from './courseMessages.mjs';
// A dual-role tutor may open a lesson they bought as a student. Resolve the role
// from the owned course, then the conversation core independently verifies it again.
export async function readWebCourseRole({actor,bookingId,resolve,active,onRole=()=>{},document:doc=globalThis.document,window:win=globalThis.window}){
 const client=resolve();let revoked=false;const hide=()=>{revoked=true;},change=()=>{if(doc?.visibilityState==='hidden')hide();};
 const allowed=()=>{try{return !revoked&&active()&&resolve()===client&&doc?.visibilityState!=='hidden';}catch{return false;}};
 const identity=createProfileProposalSession(client.auth,allowed),off=identity.subscribe(hide);doc?.addEventListener?.('visibilitychange',change);win?.addEventListener?.('pagehide',hide);
 try{const who=await identity.session();if(!allowed()||who.actor!==actor||!identity.sessionCurrent(who))throw Error('scope_changed');const result=await client.rpc('my_lessons',{});if(!allowed()||!identity.sessionCurrent(who))throw Error('scope_changed');if(result?.error)throw result.error;const matches=Array.isArray(result?.data)?result.data.filter(b=>b?.booking_id===bookingId):[];if(matches.length!==1)throw Error('course_unavailable');const c=coursePeer(result.data,bookingId,matches[0].my_role);if(c.peer===actor)throw Error('course_unavailable');if(!allowed()||!identity.sessionCurrent(who))throw Error('scope_changed');onRole(c.role,client);return c.role;}
 finally{off();identity.close();doc?.removeEventListener?.('visibilitychange',change);win?.removeEventListener?.('pagehide',hide);}
}
