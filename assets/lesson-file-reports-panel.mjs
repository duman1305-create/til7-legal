import {createLessonFileReports} from './lesson-file-reports.mjs';
const status={open:'待处理',quarantined:'已隔离',released:'已解除隔离',dismissed:'已驳回',appealed:'申诉待复核'};
export function createWebFileReportsPanel(o){
 const doc=o.document;let root=null,nodes=null,closed=false,paint=0,composition=null;
 const live=()=>!closed&&o.active()&&o.visible()&&doc.visibilityState!=='hidden';
 const erase=el=>{if(!el)return;for(const child of Array.from(el.children??[]))erase(child);if('value' in el)el.value='';el.removeAttribute?.('src');el.textContent='';};
 const erasePrivate=()=>{composition=null;if(!nodes)return;for(const key of ['list','detail','original','field','image','status','error','source'])erase(nodes[key]);};
 const c=createLessonFileReports({...o,onChange:()=>{draw();o.onChange?.();}});
 function draw(){if(!root)return;const s=c.state;if(composition&&live()&&!s.busy&&composition.frame===s.frame)return;composition=null;const p=++paint;
  if(!nodes){nodes={};const add=(key,tag,text='')=>{const e=doc.createElement(tag);e.textContent=text;root.append(e);nodes[key]=e;return e;};
   add('title','h3',o.recoveryOnly?'附件处理原请求恢复':o.operator?'附件举报运营处理':'举报原附件与处理结果');
   add('help','p','举报绑定原课程、原附件编号与摘要，保留原文件证据。举报/申诉正文仅提交者与授权运营可见，处理意见向本课双方可见。没有自动扫描或处理时限承诺；隔离阻止后续服务端下载，无法收回已保存副本，不会取消课程、退款或通知外部人员。');
   add('status','p').setAttribute('role','status');add('error','p').setAttribute('role','alert');
   add('source','p');add('list','section');add('detail','section');add('image','img').alt='运营明确读取的原举报附件';nodes.image.style.maxWidth='100%';nodes.image.style.maxHeight='300px';
   const label=add('label','label','举报、申诉或处理说明（最多1000字）'),field=doc.createElement('textarea');field.maxLength=1000;field.setAttribute('aria-label','附件举报处理说明');field.setAttribute('data-file-report-field','text');field.id='file-report-ops-text';label.append(field);nodes.field=field;
   field.addEventListener('compositionstart',()=>{if(nodes?.field===field&&live()&&!field.disabled)composition={field,frame:c.state.frame};});
   field.addEventListener('compositionend',()=>{if(nodes?.field!==field||composition?.field!==field)return;const ticket=composition;composition=null;if(live()&&!field.disabled&&ticket.frame===c.state.frame)c.edit('text',field.value,ticket.frame);draw();o.onCompositionEnd?.();});
   field.addEventListener('input',()=>{if(nodes?.field===field&&!composition&&live()&&!field.disabled)c.edit('text',field.value,c.state.frame);});add('options','div');add('controls','div');add('original','section');
  }
  if(!live()){erasePrivate();nodes.field.value='';nodes.field.disabled=true;nodes.image.removeAttribute('src');for(const k of ['status','error','source'])nodes[k].textContent='';for(const k of ['list','detail','options','controls','original']){erase(nodes[k]);nodes[k].replaceChildren();}return;}
  const busy=s.busy||o.blocked?.()===true,f=s.frame,caseData=s.detail?.case;
  nodes.field.disabled=busy||!!s.pending||o.recoveryOnly===true;nodes.label.hidden=o.recoveryOnly===true;nodes.field.value=s.text;
  nodes.status.textContent=s.busy?'正在核对原附件举报…':o.recoveryOnly&&!s.pending?(s.loaded?'本机没有可恢复的原处理编号；不会搜索其他案件。':'请明确读取本机原处理编号，不会读取案件队列。'):s.receipt?.found?'原请求已核实：'+(s.receipt.receipt.outcome==='applied'?'已登记版本 '+s.receipt.receipt.version:'已封口，不会执行'):'请手动读取案件；文件字节不会自动下载。';
  nodes.error.textContent=s.error?'本次结果尚未确认。请检查身份/权限/原文件与版本，核对原请求；不会自动重发。':'';
  nodes.source.textContent=o.target?'原课程 '+o.target.booking+' · 附件 #'+o.target.seq+' · SHA-256 '+o.target.hash:o.recoveryOnly?'当前权限仅能核对本人本机原处理编号；不能读取队列、正文、证据或提交处理。':o.operator?'仅当前运营权限可检索；打开正文及证据会记录访问。':'原课程 '+o.booking;
  for(const k of ['list','detail','options','controls','original']){erase(nodes[k]);nodes[k].replaceChildren();}
  const button=(parent,text,disabled,fn)=>{const e=doc.createElement('button');e.type='button';e.className='btn ghost';e.textContent=text;e.disabled=!!disabled;parent.append(e);e.addEventListener('click',()=>{if(p===paint&&!composition&&live()&&!e.disabled&&!o.blocked?.())void fn();});};
  button(nodes.controls,o.recoveryOnly?'读取本机原处理编号':o.operator?'读取举报队列':'读取本课举报与原请求',busy||s.dirty&&s.loaded,()=>c.load(false,f));
  if(!o.recoveryOnly&&o.seed)button(nodes.controls,'明确读取原案件 '+o.seed,busy||!!s.pending||s.dirty&&s.draftCase!==o.seed,()=>c.open(o.seed,f));
  if(s.dirty&&s.draftCase)button(nodes.controls,'重新读取原案件并保留本页说明',busy||!!s.pending,()=>c.open(s.draftCase,f));
  if(s.dirty&&!s.pending)button(nodes.controls,'清除本页未提交说明',busy,()=>c.edit('text','',f));
  if(s.next)button(nodes.controls,'读取下一页举报',busy||!!s.pending,()=>c.load(true,f));
  for(const r of s.items.filter(x=>!o.target||x.booking===o.target.booking&&x.seq===o.target.seq)){const el=doc.createElement('p');el.textContent='附件 #'+r.seq+' · '+status[r.status]+' · 版本 '+r.version+' · 案件 '+r.id;nodes.list.append(el);button(nodes.list,'读取案件 '+r.id,busy||!!s.pending||s.dirty&&s.draftCase!==r.id,()=>c.open(r.id,f));}
  if(caseData){const el=doc.createElement('p');el.textContent='案件 '+caseData.id+' · 原课程 '+caseData.booking+' · 附件 #'+caseData.seq+' · '+status[caseData.status]+' · '+(caseData.quarantined?'读取时下载被隔离':'读取时未被运营隔离')+' · 原摘要 '+caseData.evidence.hash;nodes.detail.append(el);
   for(const e of s.detail.events){const text=doc.createElement('p');text.textContent='版本 '+e.version+' · '+status[e.status]+' · '+(e.text===null?'其他参与者提交的私有说明':e.text);nodes.detail.append(text);}
   if(o.operator){button(nodes.controls,'明确读取原举报PNG证据',busy||!!s.pending,()=>c.evidence(f));for(const [value,label] of [['quarantined','隔离后续下载'],['released','解除隔离'],['dismissed','驳回并解除隔离']])button(nodes.options,(s.decision===value?'已选：':'')+label,busy||!!s.pending,()=>c.edit('decision',value,f));button(nodes.controls,'按原版本提交处理',busy||!!s.pending||!s.text.trim()||caseData.version>=32,()=>c.send('decide',f));}
   else button(nodes.controls,'按原版本提交申诉',busy||!!s.pending||!s.text.trim()||!['quarantined','released','dismissed'].includes(caseData.status)||caseData.version>=32,()=>c.send('appeal',f));
  }
  if(!o.operator&&o.target&&!s.items.some(x=>x.seq===o.target.seq&&x.booking===o.target.booking)){
   for(const [value,label] of [['privacy','隐私泄露'],['inappropriate','不当内容'],['safety','安全风险'],['other','其他']])button(nodes.options,(s.reason===value?'已选：':'')+label,busy||!!s.pending,()=>c.edit('reason',value,f));
   button(nodes.controls,'明确提交原附件举报',busy||!!s.pending||!s.loaded||!s.text.trim(),()=>c.send('report',f));
  }
  if(s.bytes&&o.operator)nodes.image.src='data:image/png;base64,'+s.bytes;else nodes.image.removeAttribute('src');nodes.image.hidden=!s.bytes;
  if(s.pending){const el=doc.createElement('p');el.textContent='原案件 '+s.pending.report+' · 原请求 '+s.pending.request;nodes.original.append(el);button(nodes.original,'只核对原举报处理请求',busy,()=>c.inspect(false,f));button(nodes.original,'明确封口未登记的原请求',busy||s.receipt?.found!==false,()=>{if(o.confirmClose?.()===true)return c.inspect(true,f);});button(nodes.original,'核实清理本机举报原编号',busy||!s.receipt?.found,()=>c.clear(f));}
 }
 const hidden=()=>{if(!live()){composition=null;c.invalidate();draw();}};doc.addEventListener('visibilitychange',hidden);o.window.addEventListener('pagehide',hidden);
 return{mount(el){if(root!==el){erasePrivate();root?.replaceChildren();root=el;nodes=null;}draw();},refresh:draw,get state(){return c.state;},retainComposition(){if(composition&&(!live()||composition.frame!==c.state.frame)){composition=null;c.invalidate();draw();}return !!composition;},get leaveState(){return{busy:c.state.busy,dirty:c.state.dirty||!!composition};},shouldWarnLeave:()=>c.state.busy||c.state.dirty||!!composition,allowLeave(){const s=c.state,p=paint,field=nodes?.field,value=field?.value;if(s.busy||composition||o.blocked?.())return false;if(!s.dirty)return true;if(o.confirmLeave?.()!==true)return false;return live()&&!c.state.busy&&!composition&&c.state.frame===s.frame&&paint===p&&nodes?.field===field&&field?.value===value&&!o.blocked?.();},invalidate(){composition=null;c.invalidate();draw();},close(){if(closed)return;closed=true;c.close();erasePrivate();doc.removeEventListener('visibilitychange',hidden);o.window.removeEventListener('pagehide',hidden);root?.replaceChildren();root=null;nodes=null;}};
}
