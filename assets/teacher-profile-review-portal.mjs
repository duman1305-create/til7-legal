import {teacherProfileReviewView,previewProfileReviewState} from './teacher-profile-review-view.mjs';
export function createProfileReviewPortal({S,epoch,render,PREVIEW,factory,shell,needLogin,esc,navigate}){
 let page=null,generation=0;const routeName='teacherProfileCases';
 const modal=()=>{if(S.modal?.type==='leave-profile-case')S.modal=null;};
 const clear=()=>{generation++;page?.clear();S.teacherProfileReviewState=page?.state||null;modal();};
 const dispose=()=>{generation++;page?.close();page=null;S.teacherProfileReviewState=null;modal();};
 const load=async()=>{if(S.route.name!==routeName||!S.user||PREVIEW||!factory||page?.state.busy||page?.state.review)return;const route=S.route,e=epoch(),actor=S.user.id,active=()=>S.route===route&&e===epoch()&&S.user?.id===actor;
  if(!page){try{page=factory({actor,active,onChange:v=>{if(active()){generation++;modal();S.teacherProfileReviewState=v;render?.();}}});S.teacherProfileReviewState=page.state;}catch{S.teacherProfileReviewState={enabled:false,error:'profile_case_client_unavailable'};render?.();return;}}const s=page.state;await page.load(s.pageKey,s.workspaceKey);
 };
 const leave=()=>page?{actor:S.user?.id,route:S.route,epoch:epoch(),generation:++generation,nonce:String(generation),controller:page}:null;
 const discard=target=>{if(!target||target.controller!==page||target.actor!==S.user?.id||target.route!==S.route||target.epoch!==epoch()||target.generation!==generation||page.state.busy)return false;target.controller=null;clear();return true;};
 return {load,clear,dispose,busy:()=>!!page?.state.busy,leave,discard,
  view:()=>S.user?shell(teacherProfileReviewView({state:PREVIEW?previewProfileReviewState:S.teacherProfileReviewState,esc,zh:S.lang==='zh',preview:PREVIEW})):'<div class="wrap page">'+needLogin(S.lang==='zh'?'候选资料审核':'Candidate profile review')+'</div>',
  async action(act,el){if(PREVIEW||S.route.name!==routeName||!S.user||S.modal?.type==='leave-profile-case'||!page)return;const c=page,s=c.state,p=Number(el?.dataset?.casePage),w=Number(el?.dataset?.caseWorkspace);if(!Number.isSafeInteger(p)||!Number.isSafeInteger(w)||p!==s.pageKey||w!==s.workspaceKey)return;
   if(act==='load')await c.load(p,w);else if(act==='more')await c.more(p,w);else if(act==='inspect')await c.inspect(el.dataset.caseTeacher,el.dataset.caseRequest,p,w);else if(act==='publication'){const id=c.publicationTarget(p,w);if(id)await navigate?.('teacherProfilePublication',{id});}else if(act==='open')await c.reviewOpen(p,w);else if(act==='decision')await c.reviewDecision(el.dataset.caseDecision,el.dataset.caseReason,p,w);else if(act==='clear')await c.reviewClear(p,w);else if(act==='confirm')await c.confirm(Number(el.dataset.caseReview),p,w);else if(act==='cancel')c.cancel(Number(el.dataset.caseReview),p,w);
  }
 };
}
