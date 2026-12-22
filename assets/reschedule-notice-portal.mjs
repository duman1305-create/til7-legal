import {isCourseNotice,isSettlementNotice,settlementNoticeContract,courseNoticeContract,parseNotificationCourse,courseNoticeStatus} from './courseNotice.mjs';
import {createProfileProposalSession} from './teacherProfileProposalRuntime.mjs';
import {createRescheduler,rescheduleView} from './rescheduling.mjs?v=20261011-timezone';
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const date=v=>typeof v==='string'&&Number.isFinite(Date.parse(v));
const statuses=new Set(['pending','accepted','declined','withdrawn','expired','superseded']);
const events=new Set(['reschedule_requested','reschedule_accepted','reschedule_declined','reschedule_withdrawn']);
// Narrow projections discard class links, internal financial details and unrelated requests.
export function rescheduleNotice(value,actor,id){
 if(!value||value.actor!==actor||value.notice_id!==id||typeof value.found!=='boolean')throw Error('invalid_notice');
 if(!value.found){if(value.notice!==null)throw Error('invalid_notice');return null;}
 const n=value.notice;if(!n||n.id!==id||n.kind!=='lesson'||typeof n.body!=='string'||n.body.length>8000||!date(n.created_at)||!(n.read_at===null||date(n.read_at))||!(n.peer_id===null||uuid(n.peer_id)))throw Error('invalid_notice');
 const linked=uuid(n.booking_id)&&uuid(n.reschedule_id)&&events.has(n.event),legacy=n.booking_id===null&&n.reschedule_id===null&&n.event===null;
 if(!linked&&!legacy&&!isCourseNotice(n))throw Error('invalid_notice');
 return {id,body:n.body,created_at:n.created_at,booking_id:n.booking_id,reschedule_id:n.reschedule_id,event:n.event};
}
export function rescheduleSnapshot(value,actor,bookingId,target){
 const b=value?.booking;if(!b||b.id!==bookingId||!uuid(b.student_id)||!uuid(b.teacher_id)||b.student_id===b.teacher_id||![b.student_id,b.teacher_id].includes(actor)||!date(b.starts_at)||!date(b.ends_at)||![25,50].includes(b.duration_min)||typeof b.status!=='string'||!['wallet','credits'].includes(b.pay_mode)||!Number.isFinite(Number(b.student_paid))||Number(b.student_paid)<0||!Number.isInteger(b.credits_used)||b.credits_used<0||!Number.isInteger(value.window_minutes)||value.window_minutes<0||!date(value.deadline)||typeof value.eligible!=='boolean'||!Array.isArray(value.requests)||value.requests.length>20)throw Error('invalid_reschedule');
 const seen=new Set(),requests=[];
 for(const r of value.requests){if(!r||!uuid(r.id)||seen.has(r.id)||![b.student_id,b.teacher_id].includes(r.requester_id)||!statuses.has(r.status)||!date(r.old_start)||!date(r.new_start)||!date(r.created_at)||!date(r.expires_at))throw Error('invalid_reschedule');seen.add(r.id);if(r.id===target)requests.push({id:r.id,requester_id:r.requester_id,status:r.status,old_start:r.old_start,new_start:r.new_start,expires_at:r.expires_at,created_at:r.created_at});}
 return {booking:Object.fromEntries(['id','student_id','teacher_id','starts_at','ends_at','duration_min','status','pay_mode','student_paid','credits_used'].map(k=>[k,b[k]])),window_minutes:value.window_minutes,deadline:value.deadline,eligible:value.eligible,requests};
}
// Explicit notice/original-request routes only. No workspace aggregate or peer inference.
export function createRescheduleNoticePortal({S,epoch,render,PREVIEW,resolve,navigate,shell,needLogin,esc,stamp,money,link,namespace,storage,document:doc=globalThis.document,window:win=globalThis.window}){
 let binding=null,client=null,identity=null,off=null,controller=null,revoked=true,closed=true,pending=0,frame=0,lifecycle=0;
 const state={notice:null,found:null,course:null,courseFound:null,error:''};
 const tx=(zh,en)=>S.lang==='zh'?zh:en;
 const handles=()=>S.route.name==='lessonNotice'||S.route.name==='reschedule'&&S.route.params?.requestId!==undefined;
 const current=()=>{try{return !closed&&binding?.route===S.route&&binding.name===S.route.name&&binding.id===S.route.params?.id&&binding.target===S.route.params?.requestId&&binding.actor===S.user?.id&&binding.epoch===epoch()&&resolve?.()===client;}catch{return false;}};
 const visible=()=>doc?.visibilityState!=='hidden';
 const allowed=()=>current()&&!revoked&&visible();
 const changed=()=>{frame++;render?.();};
 function clear(){state.notice=null;state.found=null;state.course=null;state.courseFound=null;S.reschedulerState=null;}
 function revoke(){if(closed||revoked)return;revoked=true;controller?.close();controller=null;clear();state.error='scope_changed';S.reschedulerState={busy:pending>0};changed();}
 const hidden=()=>{if(!visible())identity?.invalidate();},hide=()=>identity?.invalidate();
 function dispose(){closed=true;revoked=true;frame++;lifecycle++;pending=0;controller?.close();controller=null;off?.();identity?.close();off=null;identity=null;client=null;binding=null;clear();state.error='';doc?.removeEventListener?.('visibilitychange',hidden);win?.removeEventListener?.('pagehide',hide);}
 function ensure(){
  if(pending)return false;dispose();
  if(PREVIEW||!handles()||!S.user||typeof resolve!=='function')return false;
  binding={route:S.route,name:S.route.name,id:S.route.params?.id,target:S.route.params?.requestId,actor:S.user.id,epoch:epoch()};
  if(!uuid(binding.id)||binding.name==='reschedule'&&!uuid(binding.target)){state.error='invalid_link';changed();return false;}
  closed=false;revoked=false;
  try{client=resolve();identity=createProfileProposalSession(client.auth,allowed);off=identity.subscribe(revoke);doc?.addEventListener?.('visibilitychange',hidden);win?.addEventListener?.('pagehide',hide);return true;}
  catch{dispose();state.error='unavailable';changed();return false;}
 }
 async function rpc(name,args={}){
  const b=binding,api=client,bridge=identity;
  if(!allowed())throw Error('scope_changed');
  const keys=Object.keys(args).sort().join(',');
  const permitted=b.name==='lessonNotice'?(['reschedule_notification_contract','course_notification_contract','settlement_notification_contract'].includes(name)&&keys===''||['my_workspace_notification','my_notification_course','my_notification_settlement'].includes(name)&&keys==='p_notice,p_user'&&args.p_user===b.actor&&args.p_notice===b.id):(name==='my_reschedules'&&keys==='p_actor,p_booking'||name==='respond_reschedule'&&keys==='p_actor,p_booking,p_decision,p_request'&&args.p_request===b.target&&['accepted','declined','withdrawn'].includes(args.p_decision))&&args.p_booking===b.id&&args.p_actor===b.actor;
  if(!permitted)throw Error('reschedule_scope_forbidden');
  try{
   const who=await bridge.session();if(!allowed()||b!==binding||bridge!==identity||who.actor!==b.actor||!bridge.sessionCurrent(who))throw Error('scope_changed');
   const result=await api.rpc(name,args);if(!allowed()||b!==binding||bridge!==identity||!bridge.sessionCurrent(who))throw Error('scope_changed');
   if(result?.error)throw result.error;
   return b.name==='reschedule'?rescheduleSnapshot(result?.data,b.actor,b.id,b.target):result?.data;
  }catch(e){if(b===binding&&!closed&&(!allowed()||e?.message==='scope_changed'||e?.message==='not_authenticated'||e?.message==='forbidden'||[401,403].includes(e?.status)||['PGRST301','PGRST303','42501'].includes(e?.code)))revoke();throw e;}
 }
 async function run(task){
  if(pending||!allowed())return;const b=binding,lease=lifecycle;pending++;state.error='';
  try{await task();}catch{if(b===binding&&allowed()){clear();state.error='unavailable';}}
  finally{if(lease===lifecycle)pending--;if(b===binding&&!closed){if(revoked)S.reschedulerState={busy:false};changed();}}
 }
 async function load(){
  if(!ensure()||!visible())return;
  if(binding.name==='lessonNotice'){const b=binding;await run(async()=>{const c=await rpc('reschedule_notification_contract');if(b!==binding||!allowed())return;if(c?.version!==1||c.read!=='my_workspace_notification'||c.linked!=='reschedule'||c.external!==false)throw Error('unavailable');const value=await rpc('my_workspace_notification',{p_user:b.actor,p_notice:b.id});if(b!==binding||!allowed())return;state.notice=rescheduleNotice(value,b.actor,b.id);state.found=value.found;});}
  else{
   const b=binding;let local;
   // Storage is accessed lazily inside the existing recovery core's try/catch.
   const store={getItem:k=>(storage?.()??globalThis.localStorage).getItem(k),setItem:(k,v)=>(storage?.()??globalThis.localStorage).setItem(k,v),removeItem:k=>(storage?.()??globalThis.localStorage).removeItem(k)};
   local=createRescheduler({rpc,userId:b.actor,bookingId:b.id,targetRequest:b.target,namespace,storage:store,active:()=>b===binding&&allowed(),onChange:value=>{if(b===binding&&allowed()){S.reschedulerState=value;if(value.snapshot)S.role=value.snapshot.booking.teacher_id===b.actor?'teacher':'student';changed();}}});controller=local;await run(()=>local.start());
  }
 }
 function button(label,action,disabled=false){return '<button class="btn ghost sm" data-act="portal-notice-'+action+'" data-reschedule-frame="'+frame+'"'+(pending||disabled?' disabled':'')+'>'+esc(label)+'</button>';}
 function view(){
  frame++;if(!S.user)return '<div class="wrap page">'+needLogin(tx('原课程通知','Original lesson notice'))+'</div>';
  if(!closed&&!allowed()&&!revoked)revoke();
  const title=tx(S.route.name==='lessonNotice'?'原课程通知':'处理原改约申请',S.route.name==='lessonNotice'?'Original lesson notice':'Original reschedule request');
  let body='<h1>'+esc(title)+'</h1>';
  if(!allowed())body+='<section class="panel"><p role="status">'+esc(state.error==='invalid_link'?tx('通知或原申请链接无效。','Invalid notice or original-request link.'):PREVIEW?tx('只读预览不读取私人通知。','Preview does not read private notifications.'):tx('身份或页面已变化，请明确重新核对。','Identity or page changed. Verify again explicitly.'))+'</p>'+button(tx('重新核对','Verify again'),'load')+'</section>';
  else if(binding.name==='lessonNotice'){
   const n=state.notice;body+='<section class="panel"><p role="status">'+esc(state.error?tx('通知读取失败，请重试。','Notice unavailable; retry.'):state.found===false?tx('本人账户中没有此通知。','This notice was not found in your account.'):n?n.body:tx('正在读取本人通知…','Reading your notice…'))+'</p>';
   if(n){body+='<small>'+esc(stamp(n.created_at))+'</small><p>'+esc(tx('这是历史通知；课程或申请的当前状态将在打开后重新核对。','This is a historical notice. Verify the current lesson or request separately.'))+'</p>'+(n.reschedule_id?button(tx('核对这条原改约申请','Verify this original request'),'open'):isCourseNotice(n)?button(tx('核对这节原课程','Verify this original lesson'),'course'):'<p>'+esc(tx('此通知缺少可验证的课程和申请关联，请查看本人课表。','This notice has no verifiable lesson/request link. Check your lesson list.'))+'</p>');}
   if(state.course){const c=state.course;body+='<div class="notice"><h2>'+esc(tx('重新核对的当前课程','Verified current lesson'))+'</h2><p>'+esc(courseNoticeStatus(c.booking.status,S.lang==='zh'))+' · '+esc(stamp(c.booking.starts_at))+' · '+esc(c.booking.duration_min)+tx(' 分钟',' minutes')+'</p><p>'+esc(tx('原课程编号：','Original lesson: '))+esc(c.booking.id)+'</p><p>'+esc(tx('原事件记录：','Original event: '))+esc(courseNoticeStatus(c.source.status,S.lang==='zh'))+'</p><p>'+esc(c.source.kind==='settlement_ledger'?tx('原课酬流水编号：','Original earnings entry: '):tx('原请求编号：','Original request: '))+esc(c.source.kind==='settlement_ledger'?c.source.ledger_id:c.source.request_id)+'</p><p>'+esc(tx('这是重新读取的课程。完课记录不证明真实出勤，课酬记账不是银行打款；退款或课时以原订单和流水为准。','This is a new lesson read. Completion records do not prove attendance; earnings entries are not bank payouts. Check refunds or credits in the original order.'))+'</p>'+(c.event==='lesson_completed'&&c.booking.student_id===binding.actor?button(tx('查看这节课的总结与练习','Read this lesson summary and practice'),'study'):'')+(c.event==='lesson_earned'&&c.booking.teacher_id===binding.actor?button(tx('查看这节课的课酬与流水','Read this lesson earnings and ledger'),'income'):'')+button(tx('打开这节课的当前记录','Open this lesson record'),'course-open')+'</div>';}
   else if(state.courseFound===false)body+='<p role="status">'+esc(tx('本人通知中没有可核验的当前原课程或事件，请从课表或客服核对。','No verifiable current lesson or event for this notice. Check your lesson list or support.'))+'</p>';
   body+=button(tx('重新读取通知','Reload notice'),'load')+link('notifications',tx('返回通知','Back to notifications'))+link('lessons',tx('本人课表','My lessons'))+'</section>';
  }else body+=rescheduleView(S,esc,stamp,money,link,frame);
  return shell(body);
 }
 async function action(a,el){
  if(!handles()||el?.dataset?.rescheduleFrame!==String(frame)||pending)return;
  if(a==='notice-load'){await load();changed();return;}
  if(!allowed()){revoke();return;}
  if(a==='notice-open'){const n=state.notice;if(n?.reschedule_id)await navigate('reschedule',{id:n.booking_id,requestId:n.reschedule_id});return;}
  if(a==='notice-course'){
   const selected=state.notice,b=binding;if(!isCourseNotice(selected))return;
   await run(async()=>{state.course=null;state.courseFound=null;const settlement=isSettlementNotice(selected),c=await rpc(settlement?'settlement_notification_contract':'course_notification_contract');if(b!==binding||!allowed()||state.notice!==selected)return;if(!(settlement?settlementNoticeContract(c):courseNoticeContract(c)))throw Error('unavailable');const data=await rpc(settlement?'my_notification_settlement':'my_notification_course',{p_user:b.actor,p_notice:b.id});if(b!==binding||!allowed()||state.notice!==selected)return;state.course=parseNotificationCourse(data,b.actor,b.id,selected.booking_id,selected.event);state.courseFound=data.found;});return;
  }
  if(['notice-course-open','notice-income','notice-study'].includes(a)){
   const c=state.course,b=binding,bridge=identity;if(!c||a==='notice-income'&&(c.event!=='lesson_earned'||c.booking.teacher_id!==b.actor)||a==='notice-study'&&(c.event!=='lesson_completed'||c.booking.student_id!==b.actor))return;let verified=false;
   await run(async()=>{const who=await bridge.session();verified=b===binding&&bridge===identity&&allowed()&&state.course===c&&who.actor===b.actor&&bridge.sessionCurrent(who);});
   if(verified&&b===binding&&bridge===identity&&allowed()&&state.course===c){S.role=c.booking.student_id===b.actor?'student':'teacher';await navigate(a==='notice-income'?'income':a==='notice-study'?'review':'classroom',{id:c.booking.id});}return;
  }
  if(binding.name!=='reschedule'||!controller)return;
  if(a==='reschedule-inspect'){await run(()=>controller.inspect());return;}
  if(a==='reschedule-decision'){controller.review(el.dataset.v,el.dataset.id);return;}
  if(a==='reschedule-reset'){controller.reset();return;}
  if(a==='reschedule-send'||a==='reschedule-retry')await run(()=>controller.send(a==='reschedule-retry'));
 }
 return {handles,load,view,action,dispose,state,busy:()=>pending>0};
}
