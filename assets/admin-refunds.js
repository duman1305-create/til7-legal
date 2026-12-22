// Ops refund desk for admin.html (classic script; also loadable in tests). Policy (migration 106): ops request,
// a different admin approves or rejects, only the unused balance of that top-up, within 90 days, amount held at once.
(function(root){
 'use strict';
 const PROV={alipay:'支付宝',wechatpay:'微信支付'};
 const ST={requested:['待复核','warn'],approved:['已批准，待渠道处理',''],processing:['渠道处理中',''],abnormal:['渠道异常，需人工','bad'],succeeded:['已退款','ok'],failed:['渠道失败，已解冻','bad'],rejected:['已驳回，已解冻','bad']};
 const ERR={refund_exceeds_topup:'超过该笔充值剩余可退金额',refund_exceeds_balance:'超过学员当前可用学习金（已用于上课的部分不能退）',refund_window_closed:'已超过充值后90天退款期限',refund_not_credited:'该充值尚未入账',refund_provider_unsupported:'只支持支付宝/微信充值退款',refund_second_reviewer_required:'需由另一位管理员复核',refund_changed:'记录已变化，请刷新后再试',refund_request_conflict:'同一退款编号的内容不一致',invalid_refund_request:'请检查输入',payment_not_found:'没有找到这笔充值',refund_not_found:'退款记录不存在',forbidden:'没有权限'};
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
 function enabled(cfg){const f=cfg&&cfg.PAYMENT_REFUNDS;return !!f&&f.enabled===true&&f.environment==='isolated';}
 function parseYuan(t){const v=String(t==null?'':t).trim();if(!/^(0|[1-9]\d{0,6})(\.\d{1,2})?$/.test(v))return null;const p=v.split('.');const n=Number(p[0])*100+Number(((p[1]||'')+'00').slice(0,2));return n>0?n:null;}
 function error(e){const m=String((e&&e.message)||e||'');const k=Object.keys(ERR).find(x=>m.includes(x));return k?ERR[k]:'操作失败，请稍后重试';}
 const money=n=>'¥'+(Number(n||0)/100).toFixed(2);
 function view(s,{esc,dt,me}){
  s=s||{};const tag=x=>{const t=ST[x]||[x,''];return '<span class="tag '+t[1]+'">'+esc(t[0])+'</span>';};
  let h='<h1>退款</h1><div class="card" role="note"><b>退款规则</b><p class="muted">仅运营发起，另一位管理员复核；只退该笔支付宝/微信充值中尚未使用的学习金；发起即冻结，渠道确认成功后为最终退款，失败或驳回自动解冻；充值入账后90天内。当前为隔离测试环境。</p></div>';
  h+='<div class="card"><h2>按学员查找充值</h2><label>学员手机号或邮箱 <input id="rf-user" maxlength="80" value="'+esc(s.ident||'')+'" placeholder="例如 13800000000 或 a@b.com"></label> <button class="btn sm" data-act="rf-user-find"'+(s.busy?' disabled':'')+'>查找</button>';
  if(s.student===false)h+='<p class="muted">没有找到这个用户</p>';
  else if(s.student){const t=s.student.topups||[];h+='<p>'+esc(s.student.name||'—')+(s.student.email?' · '+esc(s.student.email):'')+(s.student.phone?' · '+esc(s.student.phone):'')+'</p>';
   if(!t.length)h+='<p class="muted">没有支付宝/微信充值记录</p>';
   else h+='<table><thead><tr><th>充值时间</th><th>渠道</th><th>金额</th><th>可退</th><th></th></tr></thead><tbody>'+t.map(x=>'<tr><td>'+esc(dt(x.created_at))+'</td><td>'+esc(PROV[x.provider]||x.provider)+'</td><td>'+money(x.amount_minor)+'</td><td>'+(x.credited?money(x.capacity&&x.capacity.refundable_minor):'<span class="tag warn">未入账</span>')+'</td><td>'+(x.credited&&x.capacity&&x.capacity.refundable_minor>0?'<button class="btn ghost sm" data-act="rf-pick" data-id="'+esc(x.intent_id)+'"'+(s.busy?' disabled':'')+'>选择</button>':'')+'</td></tr>').join('')+'</tbody></table>';}
  h+='</div>';
  h+='<div class="card"><h2>查询可退金额</h2><label>充值记录编号 <input id="rf-intent" maxlength="36" value="'+esc(s.intent||'')+'" placeholder="支付记录编号"></label> <button class="btn sm" data-act="rf-cap"'+(s.busy?' disabled':'')+'>查询</button>';
  const c=s.capacity;
  if(c){h+='<p>'+esc(PROV[c.provider]||c.provider)+' · 充值'+money(c.topup_minor)+' · 已退/冻结'+money(c.refunded_or_held_minor)+' · 学员当前可用'+money(c.wallet_minor)+'</p><p><b>本笔最多可退 '+money(c.refundable_minor)+'</b>'+(c.within_window?'':' <span class="tag bad">已超过90天</span>')+(c.credited?'':' <span class="tag bad">未入账</span>')+'</p>';
   if(c.refundable_minor>0)h+='<label>退款金额（元）<input id="rf-amount" inputmode="decimal" maxlength="10" value="'+esc(s.amount||'')+'"></label> <label>原因 <input id="rf-reason" maxlength="80" value="'+esc(s.reason||'')+'"></label> <button class="btn sm" data-act="rf-request"'+(s.busy?' disabled':'')+'>发起退款（立即冻结）</button>';}
  if(s.error)h+='<p class="err" role="alert">'+esc(s.error)+'</p>';
  h+='</div><div class="card"><h2>退款记录</h2><label>状态 <select id="rf-filter" data-act="rf-filter">'+[['','全部']].concat(Object.keys(ST).map(k=>[k,ST[k][0]])).map(([k,l])=>'<option value="'+k+'"'+((s.filter||'')===k?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
  const list=s.list||[];
  if(!list.length)h+='<p class="muted">暂无记录</p>';
  else h+='<table><thead><tr><th>发起时间</th><th>渠道</th><th>金额</th><th>原因</th><th>状态</th><th>操作</th></tr></thead><tbody>'+list.map(r=>'<tr><td>'+esc(dt(r.requested_at))+'</td><td>'+esc(PROV[r.provider]||r.provider)+'</td><td>'+money(r.amount_minor)+'</td><td>'+esc(r.reason)+(r.review_note?'<div class="muted small">复核：'+esc(r.review_note)+'</div>':'')+'</td><td>'+tag(r.status)+'</td><td>'+
   (r.status==='requested'?(r.requested_by===me?'<span class="muted small">本人发起，需另一位管理员复核</span>':'<input id="rf-note-'+esc(r.id)+'" maxlength="200" placeholder="复核备注"> <button class="btn sm" data-act="rf-approve" data-id="'+esc(r.id)+'" data-v="'+esc(r.version)+'"'+(s.busy?' disabled':'')+'>批准</button> <button class="btn ghost sm" data-act="rf-reject" data-id="'+esc(r.id)+'" data-v="'+esc(r.version)+'"'+(s.busy?' disabled':'')+'>驳回</button>'):'')+'</td></tr>').join('')+'</tbody></table>';
  return h+'</div>';
 }
 // Actions; rpc is the page's supabase rpc wrapper. Returns the next state.
 function create({rpc,newId}){
  let s={ident:'',student:null,intent:'',capacity:null,amount:'',reason:'',list:[],filter:'',error:'',busy:false};
  const run=async fn=>{if(s.busy)return s;s={...s,busy:true,error:''};try{await fn();}catch(e){s={...s,error:error(e)};}s={...s,busy:false};return s;};
  const reload=async()=>{s={...s,list:await rpc('admin_payment_refunds',{p_status:s.filter||null,p_limit:50})||[]};};
  return {state:()=>s,load:()=>run(reload),
   findUser:ident=>run(async()=>{const v=String(ident||'').trim().slice(0,80);s={...s,ident:v,student:null};if(!v)throw Error('invalid_refund_request');const u=await rpc('admin_find_user',{p_ident:v});
    if(!u||!u.found){s={...s,student:false};return;}const t=await rpc('admin_user_provider_topups',{p_user:u.id,p_limit:50});s={...s,student:{id:u.id,name:u.name,email:u.email,phone:u.phone,topups:(t&&Array.isArray(t.items))?t.items:[]}};}),
   capacity:intent=>run(async()=>{const v=String(intent||'').trim();s={...s,intent:v,capacity:null};if(!uuid.test(v))throw Error('invalid_refund_request');s={...s,capacity:await rpc('admin_refund_capacity',{p_intent:v.toLowerCase()})};}),
   request:(amountText,reason)=>run(async()=>{s={...s,amount:amountText,reason};const amount=parseYuan(amountText),c=s.capacity;
    if(!c||!amount||!String(reason||'').trim())throw Error('invalid_refund_request');if(amount>c.refundable_minor)throw Error(amount>c.topup_minor-c.refunded_or_held_minor?'refund_exceeds_topup':'refund_exceeds_balance');
    await rpc('admin_request_refund',{p_refund:newId(),p_intent:c.intent_id,p_amount_minor:amount,p_reason:String(reason).trim()});
    s={...s,amount:'',reason:'',capacity:await rpc('admin_refund_capacity',{p_intent:c.intent_id})};await reload();}),
   review:(id,approve,version,note)=>run(async()=>{await rpc('admin_review_refund',{p_refund:id,p_approve:!!approve,p_version:Number(version),p_note:note?String(note).slice(0,200):null});await reload();}),
   filter:v=>run(async()=>{s={...s,filter:ST[v]?v:''};await reload();})};
 }
 root.TIL7AdminRefunds={enabled,parseYuan,error,view,create,STATUS:ST};
})(typeof window!=='undefined'?window:globalThis);
