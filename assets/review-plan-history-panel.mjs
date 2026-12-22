import {createReviewPlanHistory} from './reviewPlanHistory.mjs';
import {planHistoryDisclaimer,planHistoryHeading,planHistoryDetailLines} from './reviewPlanHistoryPresentation.mjs';
export function createWebReviewPlanHistoryPanel(options){let root=null,view=0,closed=false;const {document:doc}=options,client=createReviewPlanHistory({...options,onChange:()=>draw()});
 function draw(){if(closed||!root||root.isConnected===false)return;const s=client.state,f=s.frame,v=++view,zh=options.language()==='zh';root.replaceChildren();
  const text=(tag,value)=>{const el=doc.createElement(tag);el.textContent=value;el.style.whiteSpace='pre-wrap';el.style.overflowWrap='anywhere';root.append(el);return el;};
  const button=(label,disabled,action)=>{const b=text('button',label);b.type='button';b.className='btn ghost';b.disabled=disabled;b.addEventListener('click',()=>{if(!closed&&root?.isConnected!==false&&v===view)void action();});};
  text('h2',zh?'全部复习计划历史':'Complete review plan history');text('p',planHistoryDisclaimer(zh));if(!s.enabled){text('p',zh?'完整历史尚未开放或配置不可用。':'History is unavailable.');return;}
  if(s.error)text('p',zh?'历史读取失败；已有内容为上次观察，可重新读取。编辑草稿和保存确认保持原样。':'History read failed. Existing content is a previous observation. The editor draft and confirmation are unchanged.').setAttribute('role','alert');if(s.busy)text('p',zh?'正在读取历史…':'Reading history…').setAttribute('role','status');
  if(s.detail){text('h3',zh?'原计划与原发布详情':'Original plan and publication');for(const [k,value] of planHistoryDetailLines(s.detail,zh))text('p',k+'：'+value);if(s.detail.found&&options.openHomework)button(zh?'查看原发布 v'+s.detail.data.plan.source_version+' 的答案与反馈':'View answers and feedback for source v'+s.detail.data.plan.source_version,s.busy||!!s.error,()=>{const version=client.homeworkVersion(f);if(version)options.openHomework(version);});button(zh?'返回历史原页':'Return to history page',s.busy,()=>client.closeDetail(f));return;}
  if(s.loaded&&!s.items.length)text('p',zh?'本课暂无已保存的复习计划。':'No saved review plans for this lesson.');for(const r of s.items){text('p',planHistoryHeading(r,zh));text('small',r.updated_at+' · UTC');button(zh?'查看计划 v'+r.version+' 与原发布':'View plan v'+r.version+' and original publication',s.busy,()=>client.detail(r.version,f));}
  if(s.loaded)text('p',(zh?'页码：':'Page: ')+s.page+(zh?' · 本轮上界：':' · Current anchor: ')+(s.anchor??'—'));
  button(zh?(s.loaded?'刷新完整计划历史':'读取完整计划历史'):'Read complete plan history',s.busy,()=>client.load('refresh',f));button(zh?'历史上一页':'Previous history page',s.busy||s.page===1,()=>client.load('back',f));button(zh?'历史下一页（较早版本）':'Next history page (older)',s.busy||s.next===null,()=>client.load('next',f));
 }
 return {mount(el){root=el;draw();},close(){closed=true;view++;root=null;client.close();},get state(){return client.state;}};
}
