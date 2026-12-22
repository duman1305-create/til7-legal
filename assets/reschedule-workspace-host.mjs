import {createRescheduleWorkspace,rescheduleWorkspaceBusy} from './rescheduleWorkspace.mjs';
import {createRescheduler,rescheduleView} from './rescheduling.mjs';
// The ordinary route is separate from the exact-request notification route.
export function createRescheduleHost(o){
 const {S}=o;let binding=null,editor=null,paint=0,continuation=null,dispatching=null;const retired=new Set();
 const busy=()=>{for(const c of retired)if(!c.state.busy)retired.delete(c);return rescheduleWorkspaceBusy()||retired.size>0||!!editor?.state.busy;};
 function dispose(){continuation=null;paint++;binding=null;if(editor?.state.busy)retired.add(editor);editor?.close();editor=null;S.reschedulerState=null;}
 function sync(){if(binding&&!binding.active())dispose();}
 async function ensure(){
  sync();if(editor){if(!busy())await editor.start();return editor;}
  const route=S.route,params=route.params,actor=S.user?.id,booking=params?.id,role=S.role,epoch=o.epoch(),flag=o.config(),backend=o.backend(),key=o.key();
  if(route.name!=='reschedule'||params?.requestId!==undefined||Object.keys(params||{}).join(',')!=='id'||!actor)return null;
  const requested=!o.preview&&flag?.enabled===true&&flag.environment==='isolated';
  const client=requested?o.client():null,fetcher=requested?o.fetch():null,locks=requested?o.locks():null,raw=requested?o.storage():null,get=raw?.getItem,set=raw?.setItem,remove=raw?.removeItem,request=locks?.request;
  const auth=client?.auth,getSession=auth?.getSession,subscribe=auth?.onAuthStateChange,sdk=client?.rpc,enabled=flag?.enabled,environment=flag?.environment;
  const source={};let shown=o.preview||o.document?.visibilityState==='visible';binding=source;
  const active=()=>binding===source&&S.route===route&&route.name==='reschedule'&&route.params===params&&Object.keys(params).join(',')==='id'&&params.id===booking&&S.user?.id===actor&&S.role===role&&o.epoch()===epoch&&!S.error&&(o.preview||o.config()===flag&&flag?.enabled===enabled&&enabled===true&&flag.environment===environment&&environment==='isolated'&&client?.auth===auth&&auth?.getSession===getSession&&auth?.onAuthStateChange===subscribe&&client?.rpc===sdk&&o.backend()===backend&&o.key()===key&&o.client()===client&&o.fetch()===fetcher&&o.locks()===locks&&o.storage()===raw&&raw?.getItem===get&&raw?.setItem===set&&raw?.removeItem===remove&&locks?.request===request);
  const visible=()=>shown&&(o.preview||o.document?.visibilityState==='visible');source.active=active;source.visible=visible;
  const ports={client,fetch:fetcher,uuid:()=>globalThis.crypto.randomUUID(),storage:{getItem:async k=>get.call(raw,k),setItem:async(k,v)=>set.call(raw,k,v),removeItem:async k=>remove.call(raw,k)},lease:(key,work)=>{if(typeof request!=='function'||!key.startsWith('til7.reschedule.v1:'))return Promise.reject(Error('storage_failed'));return request.call(locks,'til7:reschedule:'+key,{mode:'exclusive'},work);}};
  const changed=value=>{if(active()&&visible()){S.reschedulerState=value;S.teachersAt=0;o.render?.();}};
  const c=o.preview?createRescheduler({rpc:o.rpc,userId:actor,bookingId:booking,preview:true,onChange:changed,active}):createRescheduleWorkspace({actor,booking,web:true,config:flag,backendOrigin:backend,apiKey:key,resolve:()=>ports,active,visible,onChange:changed,canStart:()=>retired.size===0,onSettled:()=>{retired.delete(c);o.render?.();}});
  editor=c;S.reschedulerState=c.state;
  const hide=()=>{shown=false;c.invalidate?.();S.reschedulerState=null;paint++;o.render?.();},show=()=>{shown=o.document?.visibilityState==='visible';if(active()){S.reschedulerState=c.state;o.render?.();}},change=()=>o.document?.visibilityState==='visible'?show():hide();
  o.document?.addEventListener('visibilitychange',change);for(const n of ['blur','pagehide'])o.window?.addEventListener(n,hide);for(const n of ['focus','pageshow'])o.window?.addEventListener(n,show);
  const close=c.close;c.close=()=>{o.document?.removeEventListener('visibilitychange',change);for(const n of ['blur','pagehide'])o.window?.removeEventListener(n,hide);for(const n of ['focus','pageshow'])o.window?.removeEventListener(n,show);close();};
  if(visible()&&!busy())await c.start();return c;
 }
 const ready=()=>!o.preview&&editor?.state.checked&&editor.state.snapshot&&!editor.state.selected&&!editor.state.review&&!editor.state.pending&&!editor.state.storageBlocked&&!editor.state.resolved;
 const targetReady=intent=>intent?.role==='teacher'||intent?.role==='student'&&o.orderTarget?.()===intent.flag&&intent.flag?.enabled===true&&intent.flag.environment==='isolated';
 function view(esc,stamp,money,link){sync();continuation=null;if(binding&&!binding.visible()){editor?.invalidate?.();S.reschedulerState=null;}const frame=++paint;let html=rescheduleView(S,esc,stamp,money,link,frame);
  if(ready()&&binding?.active()&&binding.visible()){
   const b=editor.state.snapshot.booking,role=b.student_id===S.user?.id?'student':b.teacher_id===S.user?.id?'teacher':null,intent={binding,editor,role,flag:o.orderTarget?.()};
   if(role===S.role&&targetReady(intent)){continuation=intent;html+='<section class="panel portal-card"><p>'+esc(S.lang==='zh'?'重新核对当前原课后继续；如课程或申请有变化，请先刷新。':'Recheck this original lesson before continuing. Refresh if the lesson or request changed.')+'</p><button class="btn ghost sm" data-act="portal-reschedule-continue"'+(busy()||dispatching?.source===binding||o.continuationBusy?.()?' disabled':'')+'>'+esc(S.lang==='zh'?(role==='student'?'核对这节原课的订单与流水':'返回这节原课的课堂准备'):(role==='student'?'Verify this original order':'Return to this lesson preparation'))+'</button></section>';}
  }
  return html.replace(/<button\b/g,'<button data-reschedule-owner="'+frame+'" data-reschedule-core="'+(editor?.state.frame??-1)+'"');}
 function current(el){sync();return editor&&binding?.active()&&binding.visible()&&!busy()&&dispatching?.source!==binding&&el?.dataset?.rescheduleOwner===String(paint)&&el.dataset.rescheduleCore===String(editor.state.frame??-1)?editor:null;}
 async function action(act,el){const c=current(el);if(!c)return;if(act==='continue'){
   const intent=continuation,source=binding;if(!intent||intent.used||intent.binding!==source||intent.editor!==c||!ready()||!targetReady(intent)||o.continuationBusy?.())return;
   const ticket=await c.destination();
   const allowed=()=>binding===source&&editor===c&&source.active()&&source.visible()&&!busy()&&!o.continuationBusy?.()&&ticket?.frame===c.state.frame&&ticket.role===intent.role&&targetReady(intent);
   if(!ticket||!allowed()||!c.consumeDestination(ticket))return;
   intent.used=true;const flight={source};dispatching=flight;
   try{await o.navigate?.(ticket.role==='student'?'lessonOrder':'classroom',{id:ticket.bookingId});}
   finally{if(dispatching===flight)dispatching=null;o.render?.();}return;
  }if(act==='select')c.select(el.dataset.v);else if(act==='review')c.review();else if(act==='decision')c.review(el.dataset.v,el.dataset.id);else if(act==='send')await c.send();else if(act==='retry')await c.send(true);else if(act==='inspect')await c.start();else if(act==='week')await c.slots(Number(el.dataset.v));else if(act==='reset')c.reset();}
 function intent(){sync();return binding?.active()&&binding.visible()&&!busy()?{binding,editor,frame:editor?.state.frame,paint}:null;}
 function consume(v){sync();if(!v||v.binding!==binding||v.editor!==editor||v.frame!==editor?.state.frame||!binding?.active()||!binding.visible()||busy())return false;editor?.reset();return true;}
 return {ensure,dispose,sync,view,action,busy,intent,consume};
}
