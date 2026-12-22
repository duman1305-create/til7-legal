// Ops desk for disputed lessons (migration 112). Classic script; also loadable in tests.
// Rule (user decision 2026-10-27): teacher cancels or does not show up -> full refund to the student; otherwise the
// hold is released and the lesson settles to the teacher. One decision per lesson, note required.
(function(root){
 'use strict';
 const ERR={invalid_resolution:'请选择处理结果并填写至少2个字的处理说明',dispute_not_open:'这节课已不在争议冻结中，请刷新',dispute_already_resolved:'这节课已经处理过',forbidden:'没有权限'};
 function enabled(cfg){const f=cfg&&cfg.LESSON_DISPUTES;return !!f&&f.enabled===true&&f.environment==='isolated';}
 function error(e){const m=String((e&&e.message)||e||'');const k=Object.keys(ERR).find(x=>m.includes(x));return k?ERR[k]:'操作失败，请稍后重试';}
 function view(s,{esc,dt}){
  s=s||{};let h='<h1>课程争议</h1><div class="card" role="note"><b>处理规则</b><p class="muted">学生在课后48小时内提出异议的课程会冻结结算。核实后二选一：老师取消或缺席→全额退回学生（课时退回或学习金退回钱包）；课程正常完成→解除冻结并结算给老师。每节课只能处理一次，必须写处理说明。</p></div>';
  if(s.error)h+='<p class="err" role="alert">'+esc(s.error)+'</p>';
  const list=s.list||[];
  if(!list.length)return h+'<p class="muted">没有待处理的争议课程</p>';
  return h+'<table><thead><tr><th>上课时间</th><th>学生 / 老师</th><th>支付</th><th>冻结时间</th><th>处理</th></tr></thead><tbody>'+list.map(d=>'<tr><td>'+esc(dt(d.starts_at))+'<div class="muted small">'+esc(d.duration_min)+'分钟'+(d.is_trial?' · 体验课':'')+'</div></td><td>'+esc(d.student_name||'—')+' / '+esc(d.teacher_name||'—')+'</td><td>'+(d.pay_mode==='credits'?'课时':'学习金 ¥'+Number(d.student_paid).toFixed(2))+'</td><td>'+esc(dt(d.held_since))+'</td><td><input id="dp-note-'+esc(d.booking)+'" maxlength="500" placeholder="处理说明（必填）"> <button class="btn sm" data-act="dp-refund" data-id="'+esc(d.booking)+'"'+(s.busy?' disabled':'')+'>全额退回学生</button> <button class="btn ghost sm" data-act="dp-release" data-id="'+esc(d.booking)+'"'+(s.busy?' disabled':'')+'>解除冻结并结算</button></td></tr>').join('')+'</tbody></table>';
 }
 function create({rpc}){
  let s={list:[],error:'',busy:false};
  const run=async fn=>{if(s.busy)return s;s={...s,busy:true,error:''};try{await fn();}catch(e){s={...s,error:error(e)};}s={...s,busy:false};return s;};
  const reload=async()=>{s={...s,list:await rpc('admin_lesson_disputes',{})||[]};};
  return {state:()=>s,load:()=>run(reload),
   resolve:(booking,outcome,note)=>run(async()=>{if(!['refund_student','release'].includes(outcome)||String(note||'').trim().length<2)throw Error('invalid_resolution');
    await rpc('admin_resolve_lesson_dispute',{p_booking:booking,p_outcome:outcome,p_note:String(note).trim().slice(0,500)});await reload();})};
 }
 root.TIL7AdminDisputes={enabled,error,view,create};
})(typeof window!=='undefined'?window:globalThis);
