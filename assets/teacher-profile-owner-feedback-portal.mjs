import {teacherProfileOwnerFeedbackView,previewOwnerFeedbackState} from './teacher-profile-owner-feedback-view.mjs';
export function createOwnerFeedbackPortal({S,epoch,render,PREVIEW,factory,shell,needLogin,esc}){
 let page=null,binding=null;const routeName='teacherProfileOwnerFeedback',current=()=>binding?.route===S.route&&binding?.epoch===epoch()&&binding?.actor===S.user?.id;
 const ensure=()=>{if(S.route.name!==routeName||!S.user||PREVIEW||!factory)return;if(page&&!current()){if(page.state.busy)return;page.close();page=null;S.teacherProfileOwnerFeedbackState=null;}if(page)return;const route=S.route,e=epoch(),actor=S.user.id,active=()=>S.route===route&&e===epoch()&&S.user?.id===actor;binding={route,epoch:e,actor};try{page=factory({actor,active,candidateID:route.params?.id,onChange:value=>{if(active()){S.teacherProfileOwnerFeedbackState=value;render?.();}}});S.teacherProfileOwnerFeedbackState=page.state;}catch{S.teacherProfileOwnerFeedbackState={enabled:false,error:'profile_owner_feedback_unavailable'};render?.();}};
 const editable=(p,f)=>!PREVIEW&&current()&&S.route.name===routeName&&!!S.user&&!!page?.editable(Number(p),Number(f));
 return {ensure,busy:()=>!!page?.state.busy,clear:()=>{page?.clear();S.teacherProfileOwnerFeedbackState=page?.state||null;},dispose:()=>{page?.close();page=null;S.teacherProfileOwnerFeedbackState=null;},editable,
  field:(value,p,f)=>{if(editable(p,f))page.edit(value,Number(p),Number(f));},
  async action(act,el){const p=el?.dataset?.ownerFeedbackPage,f=el?.dataset?.ownerFeedbackFrame;if(!editable(p,f)||act!=='query')return;await page.query(Number(p),Number(f));},
  view:()=>S.user?shell(teacherProfileOwnerFeedbackView({state:PREVIEW?previewOwnerFeedbackState:current()?S.teacherProfileOwnerFeedbackState:null,esc,zh:S.lang==='zh',preview:PREVIEW})):'<div class="wrap page">'+needLogin(S.lang==='zh'?'本人候选与发布反馈':'My candidate & publication feedback')+'</div>'
 };
}
