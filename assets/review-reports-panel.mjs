import {createReviewReports} from './review-reports.mjs';
const status={unreported:'尚未举报',open:'举报待处理',hidden:'已隐藏',restored:'已恢复',appealed:'申诉待复核'};
export function createWebReviewReportsPanel(o){
 const doc=o.document;let root=null,nodes=null,closed=false,paint=0,composition=null,confirmation=null;
 const live=()=>!closed&&o.active()&&o.visible()&&doc.visibilityState!=='hidden';
 const erase=el=>{if(!el)return;for(const c of Array.from(el.children??[]))erase(c);if('value'in el)el.value='';el.textContent='';};
 const c=createReviewReports({...o,onChange:()=>{draw();o.onChange?.();}});
 function draw(){if(!root)return;const s=c.state;if(confirmation&&confirmation.frame!==s.frame)confirmation=null;if(composition&&live()&&!s.busy&&composition.frame===s.frame&&(s.detail||s.source))return;composition=null;const p=++paint;
  if(!nodes){nodes={};for(const [key,tag,text] of [['title','h3',o.operator?'评价运营处理':'我的课程评价与申诉'],['help','p','仅原课双方可举报或申诉。举报与申诉不自动隐藏评价；运营明确隐藏或恢复时，公开正文与平均分按同一可见集合更新。举报/申诉说明仅本人及授权运营可见，运营处理理由向原课双方可见。保留原评价、一课一评及原资金记录，不自动退款、发送通知或承诺处理时限。'],['status','p',''],['error','p',''],['list','section',''],['detail','section',''],['label','label','说明（最多1000字）'],['options','div',''],['controls','div',''],['original','section','']]){const e=doc.createElement(tag);e.textContent=text;root.append(e);nodes[key]=e;}
   nodes.status.setAttribute('role','status');nodes.error.setAttribute('role','alert');const field=doc.createElement('textarea');nodes.field=field;field.maxLength=1000;field.setAttribute('aria-label','评价举报申诉或处理说明');nodes.label.append(field);
   field.addEventListener('compositionstart',()=>{if(live()&&!field.disabled)composition={field,frame:c.state.frame};});
   field.addEventListener('compositionend',()=>{if(composition?.field!==field)return;const t=composition;composition=null;if(live()&&!field.disabled&&t.frame===c.state.frame)c.edit('text',field.value,t.frame);draw();o.onCompositionEnd?.();});
   field.addEventListener('input',()=>{if(!composition&&live()&&!field.disabled)c.edit('text',field.value,c.state.frame);});
  }
  if(!live()){for(const k of ['status','error','list','detail','options','controls','original','field'])erase(nodes[k]);nodes.field.disabled=true;return;}
  const busy=s.busy||o.blocked?.()===true,f=s.frame,d=s.detail?.case,src=s.source;
  nodes.field.disabled=busy||!!confirmation||!!s.pending||o.recoveryOnly===true||!d&&!src;nodes.field.value=s.text;nodes.label.hidden=o.recoveryOnly===true;
  nodes.status.textContent=busy?'正在核对原评价…':s.receipt?.found?'原请求已核实：'+(s.receipt.receipt.outcome==='applied'?'已登记版本 '+s.receipt.receipt.version:'已封口，不会执行'):o.recoveryOnly?'当前只可恢复本机本人原请求；不能读取案件或提交处理。':'请手动读取本人评价或举报队列，按原课程选择。';
  nodes.error.textContent=s.error?'结果未确认或原来源已变化。不会重发；如有原请求，请只核对原编号。':' ';for(const k of ['list','detail','options','controls','original']){erase(nodes[k]);nodes[k].replaceChildren();}
  const button=(parent,label,disabled,fn,confirmControl=false)=>{const e=doc.createElement('button');e.type='button';e.className='btn ghost';e.textContent=label;e.disabled=!!disabled||!!confirmation&&!confirmControl;parent.append(e);e.addEventListener('click',()=>{if(p===paint&&!composition&&live()&&!e.disabled&&!o.blocked?.())void fn();});};
  const review=(action,label)=>{confirmation={frame:f,action,label,text:s.text};draw();};
  button(nodes.controls,o.recoveryOnly?'读取本机原请求':o.operator?'读取评价举报队列':'读取本人评价与原请求',busy||s.dirty,()=>c.load(false,f));
  if(s.next)button(nodes.controls,'读取下一页',busy||s.dirty||!!s.pending,()=>c.load(true,f));
  if(s.dirty&&!s.pending)button(nodes.controls,'清除本页未提交说明',busy,()=>c.edit('text','',f));
  if(s.dirty&&s.draftCase)button(nodes.controls,'重读原案件并保留说明',busy||!!s.pending,()=>c.reopenDraft(f));
  if(o.seed&&!s.dirty&&!s.pending&&!o.operator)button(nodes.controls,'明确读取该课程原评价',busy||!s.loaded,()=>c.openSource(o.seed,f));
  for(const r of s.items){const el=doc.createElement('p');el.textContent='原课程 '+r.booking+' · '+status[r.status]+' · 版本 '+r.version;nodes.list.append(el);button(nodes.list,r.id?'读取案件 '+r.id:'读取原评价 '+r.booking,busy||!!s.pending||s.dirty,()=>r.id?c.open(r.id,f):c.openSource(r.booking,f));}
  if(d||src){const x=d??src,e=x.evidence,el=doc.createElement('p');el.textContent='原课程 '+x.booking+' · 原评价 #'+e.id+' · '+e.rating+' 星 · '+e.created_at+'\n'+e.comment+(d?'\n案件 '+d.id+' · '+status[d.status]+' · 版本 '+d.version+' · '+(d.hidden?'读取时已隐藏':'读取时公开可见'):'');nodes.detail.append(el);}
  if(d){for(const v of s.detail.events){const el=doc.createElement('p');el.textContent='版本 '+v.version+' · '+status[v.status]+' · '+(v.text??'其他参与者的私有说明');nodes.detail.append(el);}
   if(o.operator&&!o.recoveryOnly){for(const [value,label] of [['hidden','隐藏公开评价与评分'],['restored','恢复原评价与评分']])button(nodes.options,(s.decision===value?'已选：':'')+label,busy||!!s.pending,()=>c.edit('decision',value,f));button(nodes.controls,'核对并提交运营处理',busy||!!s.pending||!s.text.trim()||d.version>=32,()=>review('decide',s.decision==='hidden'?'隐藏原评价与对应评分':'恢复原评价与对应评分'));}
   else if(!o.operator)button(nodes.controls,'核对并提交私有申诉',busy||!!s.pending||!s.text.trim()||!['hidden','restored'].includes(d.status)||d.version>=32,()=>review('appeal','登记本次私有申诉，保持当前公开状态'));
  }
  if(src&&!o.operator)button(nodes.controls,'核对并提交原评价举报',busy||!!s.pending||!s.loaded||!s.text.trim(),()=>review('report','登记原评价举报，不自动隐藏'));
  if(confirmation){const ticket=confirmation,el=doc.createElement('p');el.textContent='请核对：'+ticket.label+' · '+(d?'案件 '+d.id+' / 原版本 '+d.version:'原课程 '+src?.booking)+' · 本次说明：'+ticket.text;nodes.controls.append(el);button(nodes.controls,'确认一次登记评价处理',busy,()=>{if(confirmation!==ticket||c.state.frame!==ticket.frame)return;confirmation=null;return c.send(ticket.action,ticket.frame);},true);button(nodes.controls,'返回修改说明',busy,()=>{confirmation=null;draw();},true);}
  if(s.pending){const el=doc.createElement('p');el.textContent='原案件 '+s.pending.report+' · 原请求 '+s.pending.request;nodes.original.append(el);button(nodes.original,'只核对原评价处理请求',busy,()=>c.inspect(false,f));button(nodes.original,'明确封口未登记的原请求',busy||s.receipt?.found!==false,()=>{if(o.confirmClose?.()===true)return c.inspect(true,f);});button(nodes.original,'核实清理本机原编号',busy||!s.receipt?.found,()=>c.clear(f));}
 }
 const pagehide=()=>{composition=null;c.invalidate();draw();};const hidden=()=>{if(!live()){composition=null;c.invalidate();draw();}};doc.addEventListener('visibilitychange',hidden);o.window.addEventListener('pagehide',pagehide);
 return{mount(el){if(root!==el){if(nodes)for(const k of ['list','detail','field','original'])erase(nodes[k]);root?.replaceChildren();root=el;nodes=null;}draw();},refresh:draw,get state(){return c.state;},retainComposition(){if(composition&&(!live()||composition.frame!==c.state.frame||!c.state.detail&&!c.state.source)){composition=null;c.invalidate();draw();}return !!composition;},shouldWarnLeave:()=>c.state.busy||c.state.dirty||!!composition,allowLeave(){const s=c.state,p=paint,value=nodes?.field.value;if(s.busy||composition||o.blocked?.())return false;if(!s.dirty)return true;if(o.confirmLeave?.()!==true)return false;return live()&&!c.state.busy&&!composition&&c.state.frame===s.frame&&paint===p&&nodes?.field.value===value&&!o.blocked?.();},invalidate(){confirmation=null;composition=null;c.invalidate();draw();},close(){if(closed)return;closed=true;confirmation=null;c.close();if(nodes)for(const k of ['list','detail','field','original'])erase(nodes[k]);doc.removeEventListener('visibilitychange',hidden);o.window.removeEventListener('pagehide',pagehide);root?.replaceChildren();root=null;nodes=null;}};
}
