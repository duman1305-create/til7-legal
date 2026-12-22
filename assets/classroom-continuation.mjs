// Navigation only: each target owns its independent explicit private reader.
export function createClassroomContinuation({S,epoch,resolve,source,target,go,composing,blocked,preview}){
 let binding=null,paint=0;
 const keys=['booking_id','actor','role','peer_id','status','starts_at','ends_at','duration_min'];
 const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(v);
 function close(){const b=binding;binding=null;if(b){b.valid=false;for(const off of b.off)try{off();}catch{}}}
 function current(b,name){try{
  const c=S.classroomState?.context,client=resolve(),s=source(),config=target(name),expected=b.targets[name];
  return binding===b&&b.valid&&!preview&&!S.loading&&!S.error&&!S.portalBusy&&!blocked()&&!composing()&&
   b.doc?.visibilityState==='visible'&&S.route===b.route&&S.route.name==='classroom'&&S.route.params===b.params&&S.route.params.id===b.booking&&
   S.user?.id===b.actor&&S.role===b.role&&S.me?.status===b.teacherStatus&&epoch()===b.epoch&&S.classroomState?.ready===true&&
   c===b.context&&keys.every(k=>c[k]===b.facts[k])&&client===b.client&&client?.auth===b.auth&&
   Object.keys(b.source).every(k=>s?.[k]===b.source[k])&&expected&&config===expected.config&&config?.enabled===true&&config.environment==='isolated'&&
   (name==='teacherCourseWorkspace'?b.role==='teacher'&&b.teacherStatus==='approved':b.role==='student')&&
   !S.classroomConnection?.busy&&!['authorizing','connecting','connected'].includes(S.classroomConnection?.phase);
 }catch{return false;}}
 function view(){
  close();const frame=++paint,c=S.classroomState?.context,route=S.route,doc=globalThis.document,win=globalThis.window;let client,s;try{client=resolve?.();s=source?.();}catch{return null;}
  if(preview||!c||!uuid(c.booking_id)||!uuid(c.actor)||c.booking_id!==route?.params?.id||c.actor!==S.user?.id||c.role!==S.role||!s||!doc)return null;
  const b={valid:true,flight:false,off:[],frame,doc,route,params:route.params,context:c,booking:c.booking_id,actor:c.actor,role:c.role,teacherStatus:S.me?.status,epoch:epoch(),client,auth:client?.auth,source:{...s},facts:Object.fromEntries(keys.map(k=>[k,c[k]])),targets:{}};binding=b;
  const revoke=()=>{b.valid=false;};
  try{
   for(const [surface,event] of [[doc,'visibilitychange'],[win,'blur'],[win,'pagehide']])if(surface?.addEventListener){const fn=event==='visibilitychange'?()=>{if(doc.visibilityState!=='visible')revoke();}:revoke;surface.addEventListener(event,fn);b.off.push(()=>surface.removeEventListener(event,fn));}
   if(typeof b.auth?.onAuthStateChange==='function'){const sub=b.auth.onAuthStateChange((event,session)=>{try{if(event==='INITIAL_SESSION'&&session?.user?.id===b.actor)return;}catch{}revoke();});b.off.push(()=>sub?.data?.subscription?.unsubscribe());}
   for(const name of ['studentCourseWorkspace','teacherCourseWorkspace','lessonOrder']){const config=target(name);if(config?.enabled===true&&config.environment==='isolated')b.targets[name]={config};}
  }catch{close();return null;}
  return {frame,targets:Object.keys(b.targets).filter(name=>current(b,name))};
 }
 async function open(name,el){
  const b=binding;if(!b||b.flight||Number(el?.dataset?.classroomContinuationFrame)!==b.frame||el?.dataset?.id!==b.booking||!current(b,name))return;
  const field=b.doc.getElementById('portal-note'),draft=field?.value;if(typeof draft!=='string')return;
  const guard=()=>current(b,name)&&field===b.doc.getElementById('portal-note')&&field.value===draft;
  b.flight=true;try{await go(name,{id:b.booking},guard);}finally{if(binding===b)b.flight=false;}
 }
 return {view,open,close};
}
