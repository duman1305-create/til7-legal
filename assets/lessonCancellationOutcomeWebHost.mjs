import {renderLessonCancellationOutcomeWorkspace} from './lessonCancellationOutcomeWorkspaceView.mjs';
import {createLessonCancellationOutcomeWorkspace} from './lessonCancellationOutcomeWorkspace.mjs';
import {lessonCancellationOutcome} from './lessonCancellation.mjs';

// One owner-bound modal, including course-independent recovery. The host keeps
// closed controllers until their actual operations end, even after forced Auth.
// Display only: the host's account-timezone formatter when given, otherwise the original ISO value.
const lessonTime=(options,value)=>{try{const ts=Date.parse(value);if(typeof options.formatTime==='function'&&Number.isFinite(ts)){const v=options.formatTime(ts);if(typeof v==='string'&&v)return v;}}catch{}return String(value??'');};
export function createWebLessonCancellationOutcomeHost(options){
 const {S,epoch,factory}=options;let current=null,retiring=[],serial=0,mounting=false,scheduled=false;const hops=new Set();
 const contextBound=c=>{try{return !!c&&!S.loading&&c.modal.actor===S.user?.id&&c.modal.epoch===epoch()&&c.modal.route===S.route&&c.modal.routeName===S.route.name&&c.modal.params===S.route.params&&c.modal.routeID===S.route.params?.id&&c.modal.role===S.role&&options.sourceCurrent(c.source)===true;}catch{return false;}};
 const bound=c=>contextBound(c)&&S.modal===c.modal&&!c.leaving;
 const observe=(c,state)=>{if(!c)return;if(state?.recovery?.phase==='retired')c.pending=false;else if(state?.submission?.sealed||state?.submission?.record||state?.recovery?.record||state?.confirmation?.phase==='handed_off')c.pending=true;};
 const state=c=>{const s=c.controller?.state??{enabled:false,frame:0};observe(c,s);return s;};
 const busy=()=>{retiring=retiring.filter(c=>c.state.busy===true);return hops.size>0||retiring.length>0||current?.controller?.state.busy===true;};
 const notify=()=>{if(mounting){if(!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;options.onChange?.();});}}else options.onChange?.();};
 const close=c=>{if(!c)return;c.leaving=true;c.controller?.close();if(c.controller?.state.busy)retiring.push(c.controller);if(current===c)current=null;if(S.modal===c.modal)S.modal=null;};
 const blocked=()=>{const active=busy();if(current)state(current);return active||!!current?.pending;};
 const matches=(c,s)=>{const a=(s.submission?.record??s.recovery?.record)?.args,b=c.modal.lesson;return !b||!a||a.p_booking===b.booking_id&&a.p_role===b.my_role;};
 const orderFor=(c,s)=>{try{const fact=s.submission??s.recovery;if(!s.enabled||s.busy||!matches(c,s)||!['found','retired'].includes(fact?.phase)||options.orderEnabled?.(c.source)!==true||S.role==='teacher')return null;const value=lessonCancellationOutcome(fact.outcome,fact.record.args);return value.kind==='cancelled'&&value.result.actor===c.modal.actor&&value.result.role==='student'?value.result.booking_id:null;}catch{return null;}};
 function reconcile(){if(!current)return;if(!contextBound(current)){close(current);return;}if(S.modal!==current.modal){if(blocked())S.modal=current.modal;else close(current);}}
 function open(lesson){
  reconcile();if(blocked()||current||S.modal||!S.user||options.requested()!==true)return false;
  const source=options.source(),m={type:'cancel-outcome',actor:S.user.id,epoch:epoch(),route:S.route,routeName:S.route.name,params:S.route.params,routeID:S.route.params?.id,role:S.role,lesson:lesson?Object.freeze({...lesson}):null,nonce:++serial},c={modal:m,source,controller:null,leaving:false,pending:false,view:0};S.modal=m;
  const active=()=>current===c&&bound(c);current=c;
  try{c.controller=factory({actor:m.actor,active,initialLesson:lesson?{bookingId:lesson.booking_id,payMode:lesson.pay_mode,role:lesson.my_role}:undefined,onChange:s=>{observe(c,s);if(current===c&&bound(c))notify();}},source);}catch{c.controller=createLessonCancellationOutcomeWorkspace({});}
  notify();return true;
 }
 function mount(root,doc,language='zh'){
  reconcile();const c=current;if(!root||!c||!c.controller||!bound(c))return;
  mounting=true;
  try{
   c.root=root;const s=state(c),frame=s.frame,view=++c.view,zh=language==='zh',valid=()=>current===c&&bound(c)&&c.view===view&&c.root===root&&root.isConnected!==false;
   const paragraph=text=>{const el=doc.createElement('p');el.textContent=text;root.append(el);};root.replaceChildren();
   if(!s.enabled)paragraph(zh?'取消核对服务暂未开放或配置不可用。不会改用旧接口提交。':'Cancellation checking is unavailable. No legacy cancellation will be submitted.');
   else if(!matches(c,s))paragraph(zh?'本机保存的是另一节课程或另一身份的取消请求。请保留记录并返回，在“核对已保存的取消请求”中继续核对。当前选择的课程尚未确认取消。':'The saved request belongs to another lesson or role. Keep it and use the saved-request entry. The selected lesson is not confirmed cancelled.');
   else{
    if(c.modal.lesson){const lesson=c.modal.lesson;paragraph(lesson.other_name||(lesson.my_role==='teacher'?lesson.student_name:lesson.teacher_name)||'');paragraph((zh?'课程时间：':'Lesson time: ')+lessonTime(options,lesson.starts_at));}
    const proxy=Object.fromEntries(['recover','retire','loadInitialRules','confirmInitial','backInitial','refreshCurrentRules','review','confirm','back'].map(name=>[name,async expected=>{if(!valid()||busy()||!matches(c,state(c)))return;await c.controller[name](expected);if(valid())notify();}]));
    root.append(renderLessonCancellationOutcomeWorkspace(s,proxy,{document:doc,language}));
    const orderId=orderFor(c,s);if(orderId){const order=doc.createElement('button');order.type='button';order.className='btn soft';order.textContent=zh?'查看取消课程的订单与流水':'Read cancelled lesson order and activity';order.disabled=busy();order.addEventListener('click',async()=>{
     if(!valid()||busy()||state(c).frame!==frame||orderFor(c,state(c))!==orderId)return;
     const ticket={},target=c.source;c.orderTicket=ticket;c.orderError='';hops.add(c);notify();const active=()=>current===c&&bound(c)&&c.root?.isConnected!==false&&c.orderTicket===ticket&&c.source===target&&state(c).frame===frame&&orderFor(c,state(c))===orderId;let verified=false;
     try{verified=await c.controller.verifyOrder?.(frame,orderId,active)===true;}catch{}finally{hops.delete(c);}
     if(verified&&active()){c.orderTicket=null;close(c);notify();options.openOrder?.(orderId);return;}
     if(current===c&&bound(c)){c.orderError=zh?'原取消结果或身份已变化，请重新核对；未重发取消，也未改动本机记录。':'The original result or identity changed. Check again; no cancellation was resent and local records were not changed.';notify();}
    });root.append(order);}
    if(hops.has(c))paragraph(zh?'正在核对原取消结果…':'Checking the original cancellation result…');if(c.orderError)paragraph(c.orderError);
   }
   paragraph(zh?'提交前会将原请求保存在本机。返回或重新打开不会再次发送；只有核实成功后才能手动清理本机记录。':'The original request is saved locally before submission. Reopening never resubmits it. Only verified success allows explicit local cleanup.');
   const leave=doc.createElement('button');leave.type='button';leave.className='btn ghost';leave.dataset.cancellationLeave='';leave.disabled=busy();leave.textContent=c.pending?(zh?'保留记录并返回':'Keep record and return'):(zh?'返回课表':'Return to schedule');
   leave.addEventListener('click',async()=>{if(!valid()||busy())return;const latest=state(c);if(latest.frame!==frame)return;const result=latest.submission??latest.recovery,success=latest.enabled&&matches(c,latest)&&['found','retired'].includes(result?.phase)&&result.outcome?.kind==='cancelled',m=c.modal;close(c);notify();try{await options.onDone?.(m,success);}catch{if(S.user?.id===m.actor&&epoch()===m.epoch&&S.route===m.route&&!S.modal)options.onRefreshError?.();}});root.append(leave);
  }finally{mounting=false;}
 }
 return {open,mount,reconcile,blocked,busy,bound:m=>!!current&&current.modal===m&&bound(current),beforeNavigate(){reconcile();if(blocked())return false;close(current);return true;},invalidate(){close(current);},get modal(){return current?.modal??null;}};
}
