import {teacherProfilePublicationView,previewProfilePublicationState} from './teacher-profile-publication-view.mjs';
export function createProfilePublicationPortal({S,epoch,render,PREVIEW,factory,shell,needLogin,esc,navigate}){
 let page=null,generation=0;const routeName='teacherProfilePublication';
 const modal=()=>{if(S.modal?.type==='leave-publication')S.modal=null;};
 const clear=()=>{generation++;page?.clear();S.teacherProfilePublicationState=page?.state||null;modal();};
 const dispose=()=>{generation++;page?.close();page=null;S.teacherProfilePublicationState=null;modal();};
 const load=async()=>{if(S.route.name!==routeName||!S.user||PREVIEW||!factory||page?.state.busy||page?.state.review)return;const route=S.route,e=epoch(),actor=S.user.id,active=()=>S.route===route&&e===epoch()&&S.user?.id===actor;
  if(!page){try{page=factory({actor,active,caseID:route.params?.id,onChange:v=>{if(active()){generation++;modal();S.teacherProfilePublicationState=v;render?.();}}});S.teacherProfilePublicationState=page.state;}catch{S.teacherProfilePublicationState={enabled:false,error:'profile_publication_client_unavailable'};render?.();return;}}const s=page.state;await page.load(s.pageKey,s.workspaceKey);
 };
 const leave=()=>page?{actor:S.user?.id,route:S.route,epoch:epoch(),generation:++generation,nonce:String(generation),controller:page}:null;
 const discard=target=>{if(!target||target.controller!==page||target.actor!==S.user?.id||target.route!==S.route||target.epoch!==epoch()||target.generation!==generation||page.state.busy)return false;target.controller=null;clear();return true;};
 return {load,clear,dispose,busy:()=>!!page?.state.busy,leave,discard,
  view:()=>S.user?shell(teacherProfilePublicationView({state:PREVIEW?previewProfilePublicationState:S.teacherProfilePublicationState,esc,zh:S.lang==='zh',preview:PREVIEW})):'<div class="wrap page">'+needLogin(S.lang==='zh'?'公开资料发布':'Publish public profile')+'</div>',
  async action(act,el){if(PREVIEW||S.route.name!==routeName||!S.user||S.modal?.type==='leave-publication'||!page)return;const c=page,s=c.state,p=Number(el?.dataset?.publicationPage),w=Number(el?.dataset?.publicationWorkspace);if(!Number.isSafeInteger(p)||!Number.isSafeInteger(w)||p!==s.pageKey||w!==s.workspaceKey)return;
   if(act==='load')await c.load(p,w);else if(act==='inspect')await c.inspect(p,w);else if(act==='publish')await c.reviewPublish(p,w);else if(act==='clear')await c.reviewClear(p,w);else if(act==='confirm')await c.confirm(Number(el.dataset.publicationReview),p,w);else if(act==='cancel')c.cancel(Number(el.dataset.publicationReview),p,w);
  }
 };
}
