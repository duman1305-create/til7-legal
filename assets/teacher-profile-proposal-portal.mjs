import {teacherProfileProposalView,previewProposalState} from './teacher-profile-proposal-view.mjs';
export function createProfileProposalPortal({S,epoch,render,PREVIEW,factory,shell,needLogin,esc,navigate}){
 let page=null,generation=0;const routeName='teacherProfileProposal';
 const modal=()=>{if(S.modal?.type==='leave-proposal')S.modal=null;};
 const clear=()=>{generation++;page?.clear();S.teacherProfileProposalState=page?.state||null;modal();};
 const dispose=()=>{generation++;page?.close();page=null;S.teacherProfileProposalState=null;modal();};
 const instance=key=>!!page&&Number(key)===page.state.pageKey;
 const editable=key=>S.route.name===routeName&&!!S.user&&!PREVIEW&&S.modal?.type!=='leave-proposal'&&instance(key)&&!!page?.state.canEdit;
 const load=async()=>{if(S.route.name!==routeName||!S.user||PREVIEW||!factory||page?.state.busy||page?.state.review)return;const route=S.route,e=epoch(),actor=S.user.id,active=()=>S.route===route&&e===epoch()&&S.user?.id===actor;
  if(!page){try{page=factory({actor,active,onChange:v=>{if(active()){generation++;modal();S.teacherProfileProposalState=v;render?.();}}});S.teacherProfileProposalState=page.state;}catch{S.teacherProfileProposalState={enabled:false,error:'profile_proposal_unavailable'};render?.();return;}}await page.load();};
 const leave=()=>page?{actor:S.user?.id,route:S.route,epoch:epoch(),generation:++generation,nonce:String(generation),controller:page}:null;
 const discard=target=>{if(!target||target.controller!==page||target.actor!==S.user?.id||target.route!==S.route||target.epoch!==epoch()||target.generation!==generation||page.state.busy)return false;target.controller=null;clear();return true;};
 return {load,clear,dispose,busy:()=>!!page?.state.busy,editable,leave,discard,
  field:(name,value,key=page?.state.pageKey)=>{if(editable(key))page.edit(name,value);},tag:(code,key=page?.state.pageKey)=>{if(editable(key))page.toggle(code);},
  view:()=>S.user?shell(teacherProfileProposalView({state:PREVIEW?previewProposalState:S.teacherProfileProposalState,esc,zh:S.lang==='zh',preview:PREVIEW})):'<div class="wrap page">'+needLogin(S.lang==='zh'?'候选资料与审核反馈':'Candidate profile & feedback')+'</div>',
  async action(act,el){if(PREVIEW||S.route.name!==routeName||!S.user||S.modal?.type==='leave-proposal'||!instance(el?.dataset?.proposalPage))return;const c=page;if(act==='feedback'){const id=c.ownerFeedbackTarget(Number(el.dataset.proposalPage),el.dataset.candidate);if(id)await navigate?.('teacherProfileOwnerFeedback',{id});}else if(act==='load')await c.load();else if(act==='review')await c.reviewSubmit();else if(act==='clear')await c.reviewClear();else if(act==='confirm')await c.confirm(Number(el?.dataset?.proposalReview));else if(act==='cancel')c.cancel(Number(el?.dataset?.proposalReview));else if(act==='keep'||act==='adopt')c.chooseDraft(act==='keep');}
 };
}
