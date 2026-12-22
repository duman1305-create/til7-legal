import {createLessonCancellationOutcomeWorkspace} from './lessonCancellationOutcomeWorkspace.mjs';
import {createWebLessonCancellationJournal} from './lessonCancellationWebJournal.mjs';
import {renderLessonCancellationOutcomeWorkspace} from './lessonCancellationOutcomeWorkspaceView.mjs';

// An executable local fixture. It never fetches a backend, reads user storage,
// loads config.js, creates an order, or changes real funds.
const host=document.getElementById('workspace'),summary=document.getElementById('summary'),restart=document.getElementById('restart'),scenario=document.getElementById('scenario'),nextLesson=document.getElementById('next-lesson');
const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
let page=null,run=0,next=()=>{};
if(!local){host.textContent='此演练仅能在本机预览服务器运行。';restart.disabled=true;scenario.disabled=true;nextLesson.disabled=true;}
else await reset();

async function reset(){
 if(!local)return;
 if(page?.state.busy)return;
 page?.close();nextLesson.disabled=true;const generation=++run,mode=scenario.value,actor='11111111-1111-4111-8111-111111111111',request='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
 const config={enabled:true,environment:'isolated'},backendOrigin='https://cancellation-demo.example.invalid',map=new Map(),fresh=mode.startsWith('fresh-');let booking='22222222-2222-4222-8222-222222222222',lessonIndex=0,ids=0,writers=0,ruleChanged=false;
 const old={p_actor:actor,p_request:request,p_booking:booking,p_role:'student',p_window:720,p_expected_late:false};
 const outcomes=new Map(fresh?[]:[[request,{kind:'rejected',result:{version:2,actor,request_id:request,booking_id:booking,role:'student',window_minutes:720,expected_late:false,rejection_code:'cancellation_changed',rejected_at:'2026-10-14T03:00:00.123456Z'}}]]);
 const journal=createWebLessonCancellationJournal({config,actor,backendOrigin,storage:{async getItem(k){return map.get(k)??null;},async setItem(k,v){map.set(k,v);},async removeItem(k){map.delete(k);}},locks:navigator.locks,active:()=>run===generation});
 if(!journal){host.textContent='当前浏览器未提供所需的本机独占锁。请使用支持 Web Locks 的浏览器打开本机预览。';return;}
 try{if(!fresh)await journal.reserve(old);}
 catch{if(run===generation)host.textContent='本地演练初始化失败，请重置后重试。';return;}
 if(run!==generation)return;
 const identity={session:async()=>({actor,token:'isolated.demo'}),sessionCurrent:v=>run===generation&&v.actor===actor&&v.token==='isolated.demo',subscribe:()=>()=>{},invalidate(){}};
 const draw=()=>{
  if(!page||run!==generation)return;
  const state=page.state;host.replaceChildren(renderLessonCancellationOutcomeWorkspace(state,page));
  restart.disabled=state.busy;scenario.disabled=state.busy;nextLesson.disabled=state.busy||state.recovery?.phase!=='retired';summary.textContent=`示例课程：${lessonIndex+1} · 模拟提交次数：${writers} · 本轮确认编号数：${ids}。核对、刷新及清理本机记录都不会再次取消。`;
 };
 const open=()=>{page=createLessonCancellationOutcomeWorkspace({config,actor,backendOrigin,journal,identity,...(fresh||lessonIndex>0?{initialLesson:{bookingId:booking,payMode:'wallet'}}:{}),apiKey:'sb_publishable_placeholder',active:()=>run===generation,visible:()=>document.visibilityState==='visible',onChange:draw,uuid:()=>{ids++;return crypto.randomUUID();},fetch:async(url,init)=>{
  const name=url.split('/').at(-1),a=JSON.parse(init.body);let value;
  if(name==='lesson_cancellation_contract')value={version:2,write:'cancel_lesson_for_actor',read:'my_lesson_cancellation',binding:'actor_booking_request',replay:'same_frozen_tuple',receipt:'immutable_original_outcome',outcomes:['cancelled','rejected'],rejection:'changed_policy_only',policy_basis:'current_checked_student_legacy_teacher',refund_destination:'wallet_or_original_credits',purchase_version_policy:false,client_enabled:false,durable_client_journal:false,automatic_submit:false};
  else if(name==='my_lesson_cancellation'){const receipt=mode==='missing'?null:outcomes.get(a.p_request)??null;value={actor,request_id:a.p_request,booking_id:a.p_booking,found:!!receipt,receipt};}
  else if(name==='cancellation_quote')value={booking_id:booking,minutes:fresh&&!ruleChanged?720:60,late:fresh?ruleChanged:true,pay_mode:'wallet',quoted_at:new Date().toISOString()};
  else if(name==='cancel_lesson_for_actor'){
   writers++;
   if(mode==='fresh-change'&&!ruleChanged){ruleChanged=true;value={kind:'rejected',result:{version:2,actor,request_id:a.p_request,booking_id:booking,role:'student',window_minutes:a.p_window,expected_late:a.p_expected_late,rejection_code:'cancellation_changed',rejected_at:new Date().toISOString()}};}
   else value={kind:'cancelled',result:{version:1,actor,request_id:a.p_request,booking_id:booking,role:'student',window_minutes:a.p_window,expected_late:a.p_expected_late,result_status:a.p_expected_late?'cancelled_late':'cancelled_by_student',executed_at:new Date().toISOString()}};
   outcomes.set(a.p_request,value);
   if(mode==='lost'||mode==='fresh-lost')throw Error('Simulated response loss');
  }else throw Error('Unexpected fixture endpoint');
  return new Response(JSON.stringify(value),{status:200,headers:{'Content-Type':'application/json'}});
 }});};
 next=()=>{if(!local||run!==generation||page?.state.busy||page?.state.recovery?.phase!=='retired')return;page.close();lessonIndex++;booking='22222222-2222-4222-8222-'+String(lessonIndex).padStart(12,'0');open();draw();};
 open();
 draw();
}
restart.addEventListener('click',()=>void reset());scenario.addEventListener('change',()=>void reset());
nextLesson.addEventListener('click',()=>next());
document.addEventListener('visibilitychange',()=>{if(page)host.replaceChildren(renderLessonCancellationOutcomeWorkspace(page.state,page));});
window.addEventListener('pagehide',()=>page?.close());
