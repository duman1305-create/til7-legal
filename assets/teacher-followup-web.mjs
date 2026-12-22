import {createTeacherFollowup} from './teacherFollowup.mjs';
export function createWebTeacherFollowup(options={}){
 if(options.preview||options.config?.enabled!==true)return createTeacherFollowup();
 const doc=options.doc??globalThis.document,win=options.win??globalThis.window;
 return createTeacherFollowup({...options,visible:()=>doc?.visibilityState!=='hidden',subscribeInvalidation:clear=>{
  const hidden=()=>{if(doc?.visibilityState==='hidden')clear();};
  doc?.addEventListener('visibilitychange',hidden);win?.addEventListener('pagehide',clear);
  const off=options.subscribeSession?.(clear);
  return ()=>{doc?.removeEventListener('visibilitychange',hidden);win?.removeEventListener('pagehide',clear);off?.();};
 }});
}
