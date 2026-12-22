import {followupText} from './teacherFollowup.mjs';
export function teacherFollowupView({state:s,esc,zh=true,preview=false}){
 const tx=(a,b)=>zh?a:b,text=v=>esc(followupText(v,zh)),d=s?.data;
 let body='<section class="panel teacher-followup"><h2>'+tx('申请审核与补件跟进','Application review & follow-up')+'</h2><p>'+tx('只查询本人申请与材料状态。查询不会登记、上传或重新提交。','Read your own application and material status. Queries do not register, upload or resubmit.')+'</p>';
 if(preview)body+='<p class="notice">'+tx('虚构的跟进示例 · 所有查询与提交按钮关闭','Fictional follow-up example · query and submission buttons disabled')+'</p>';
 else if(!s?.enabled)body+='<p>'+tx('申请跟进查询暂未开放。','Application follow-up queries are not open yet.')+'</p>';
 body+='<button class="btn ghost" data-act="portal-followup-load"'+(preview||!s?.enabled||s.busy?' disabled':'')+'>'+tx('查询审核与补件进度','Check review & material progress')+'</button>';
 if(s?.waiting)body+='<p role="status">'+tx('上次查询尚未结束，请稍候。','The previous query is still running; please wait.')+'</p>';
 else if(s?.busy)body+='<p role="status">'+tx('正在查询…','Checking…')+'</p>';
 if(s?.error)body+='<p role="alert">'+tx('申请跟进结果暂未确认，请稍后手动查询。不会重复提交申请或材料。','Follow-up is unconfirmed. Check manually later; no application or material is resubmitted.')+'</p>';
 if(s?.ready&&d){
  body+='<h3>'+tx('当前申请','Current application')+'</h3><p>'+text(d.status)+'</p>';
  if(!d.application_request)body+='<p>'+tx(d.status===null?'尚未查到本人老师申请。':'原申请指针尚未确认，请联系平台核对；不要据此重复申请。',d.status===null?'No tutor application was found for this account.':'The original application reference is unconfirmed. Contact support; do not resubmit based on this result.')+'</p>';
  else {body+='<details><summary>'+tx('当前申请编号与版本','Current application ID & version')+'</summary><p class="material-id">'+esc(d.application_request)+'</p><p class="material-id">'+esc(d.application_version)+'</p></details>';
   body+='<h3>'+tx('审核原因与原版本记录','Review reasons & original versions')+'</h3><p>'+tx('最多显示本申请20条记录。历史理由属于原版本；新增补件不代表已经审核。','Up to 20 records for this application. Historical reasons belong to their original versions; new material does not mean it has been reviewed.')+'</p>';
   if(!d.cases.length)body+='<p>'+tx('本申请暂未查到审核记录，不能据此判断已批准。','No review record was found for this application; this does not mean approval.')+'</p>';
   for(const c of d.cases)body+='<article class="material-card"><h4>'+text(c.state)+'</h4><p>'+tx(c.current?'与当前资料一致':'历史审核记录 · 原版本理由',c.current?'Matches current evidence':'Historical review · original-version reason')+'</p>'+(c.reason?'<p>'+text(c.reason)+'</p>':'')+'<p>'+esc(c.decided_at||c.created_at)+' UTC</p><details><summary>'+tx('审核编号与原版本','Review ID & original version')+'</summary><p class="material-id">'+esc(c.id)+'</p><p class="material-id">'+esc(c.application_version)+'</p></details></article>';
   body+='<h3>'+tx('当前申请的材料状态','Material status for this application')+'</h3><p>'+tx('包含原版本历史材料；单份材料通过不代表老师账号已获批。','Includes historical material from original versions. Acceptance of one material does not approve the tutor account.')+'</p>';
   if(!d.materials.length)body+='<p>'+tx('本申请暂未查到材料。未知上传结果请继续按原编号核对。','No material was found for this application. Check unknown uploads by their original IDs.')+'</p>';
   for(const m of d.materials)body+='<article class="material-card"><h4>'+tx(m.kind==='photo'?'老师照片':'资格材料',m.kind==='photo'?'Tutor photo':'Qualification')+'</h4><p>'+text(m.state)+'</p><p>'+tx(m.current?'当前版本材料':'历史材料 · 原版本',m.current?'Current-version material':'Historical material · original version')+'</p>'+(m.reason?'<p>'+text(m.reason)+'</p>':'')+'<details><summary>'+tx('材料编号与版本','Material ID & version')+'</summary><p class="material-id">'+esc(m.id)+'</p><p class="material-id">'+esc(m.application_version)+'</p></details></article>';
  }
 }
 return body+'</section>';
}
const id=n=>`${n.repeat(8)}-${n.repeat(4)}-4${n.repeat(3)}-8${n.repeat(3)}-${n.repeat(12)}`;
export const previewFollowupState={enabled:false,ready:true,busy:false,waiting:false,error:'',data:{actor:id('1'),status:'pending',application_request:id('2'),application_version:id('3'),cases:[{id:id('4'),application_version:id('3'),state:'needs_changes',reason:'unclear_material',current:false,created_at:'2026-10-12T16:00:00Z',decided_at:'2026-10-12T16:20:00Z'}],materials:[{id:id('5'),application_version:id('3'),kind:'qualification',state:'needs_changes',reason:'unclear',current:true},{id:id('6'),application_version:id('3'),kind:'qualification',state:'quarantined',reason:null,current:true}]}};
