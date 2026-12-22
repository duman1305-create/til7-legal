import {subscriptionPriceReviewView,previewPriceState} from './subscription-price-review-view.mjs';
import {priceTeachers} from './subscriptionPriceReviewPage.mjs';
export function createPriceReviewPortal({S,epoch,render,PREVIEW,factory,shell,needLogin,esc}){
 let page=null,binding=null;const routeName='subscriptionPriceReview',current=()=>binding?.route===S.route&&binding?.epoch===epoch()&&binding?.actor===S.user?.id;
 const ensure=()=>{if(S.route.name!==routeName||!S.user||PREVIEW||!factory)return;if(page&&!current()){if(page.state.busy)return;page.close();page=null;S.subscriptionPriceState=null;}if(page)return;const route=S.route,e=epoch(),actor=S.user.id,active=()=>S.route===route&&e===epoch()&&S.user?.id===actor;const b={route,epoch:e,actor};binding=b;
  // Snapshot only already-loaded labels. Never call a teacher/workspace loader.
  const choices=priceTeachers([...(S.teachers||[]),...(S.workspace?.subscriptions||[]).map((p,i)=>({id:p.teacher_id,name:S.bookings?.find(b=>b.other_id===p.teacher_id)?.other_name||(S.lang==='zh'?'偏好中的老师 ':'Tutor from saved preference ')+(i+1)}))],actor);
  try{page=factory({actor,active,teachers:choices,teacherID:route.params?.id,onChange:value=>{if(binding===b&&(active()||!value.ready&&value.observation===null&&value.comparison===null)){S.subscriptionPriceState=value;render?.();}}});S.subscriptionPriceState=page.state;}catch{S.subscriptionPriceState={enabled:false,error:'subscription_price_review_unavailable'};render?.();}
 };
 const editable=(p,f)=>!PREVIEW&&current()&&S.route.name===routeName&&!!S.user&&!!page?.editable(Number(p),Number(f));
 return {ensure,busy:()=>!!page?.state.busy,clear:()=>{page?.clear();S.subscriptionPriceState=page?.state||null;},dispose:()=>{page?.close();page=null;S.subscriptionPriceState=null;},editable,select:(value,p,f)=>{if(editable(p,f))page.select(value,Number(p),Number(f));},
  async action(act,el){const p=el?.dataset?.pricePage,f=el?.dataset?.priceFrame;if(!editable(p,f)||act!=='query')return;await page.query(Number(p),Number(f));},
  view:()=>S.user?shell(subscriptionPriceReviewView({state:PREVIEW?previewPriceState:current()?S.subscriptionPriceState:null,esc,zh:S.lang==='zh',preview:PREVIEW})):'<div class="wrap page">'+needLogin(S.lang==='zh'?'核对当前课程价格':'Check current lesson prices')+'</div>'
 };
}
