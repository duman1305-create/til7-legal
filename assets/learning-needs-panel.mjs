import {createLearningNeeds,needsDisclaimer,needsLevelDisclaimer,needsMatchExplanation,needPeriods,needLines,needMatchLines,needsDirty} from './learningNeeds.mjs';
import {goalLevels} from './learningGoalsProtocol.mjs';import {civilAdd} from './accountTimezone.mjs';
const messages={needs_levels_unavailable:'教师适教范围无法核验，请明确重新查询；不会忽略水平条件。',needs_matches_changed:'老师的当前范围、价格或空位已变化，请重新查询或修改保存的需求。',needs_invalid_form:'请核对语言、水平、1–500字目标、1–10000元预算、日期与时段。',needs_reselect_time:'日期已过期、账户时区或语言已变化；请按当前账户时区重新填写并保存，不会放宽时间条件。',needs_changed:'需求已在其他页面修改，请重新读取并核对。',needs_review_expired:'核对已过期，请重新核对后再确认。',needs_save_draft_first:'页面草稿与已保存需求不同，请先核对保存，或重新读取原需求。',needs_request_unknown:'原保存结果未知，请保留原编号并查询，不自动重发。',needs_storage_invalid:'本机原请求无法核验，暂停新增；请保留记录并查询原结果。',needs_storage_changed:'本机原请求发生变化，暂停新增且不覆盖其他记录。'};
export function createWebLearningNeedsPanel(options){
 const {document:doc}=options;let root=null,view=0,closed=false,departing=false;const c=(options.factory??createLearningNeeds)({...options,onChange:()=>draw()});
 function draw(){if(closed||!root||root.isConnected===false)return;const s=c.state,f=s.frame,v=++view,focused=doc.activeElement,field=focused?.getAttribute?.('data-needs-field'),start=focused?.selectionStart,end=focused?.selectionEnd,fields={};root.replaceChildren();
  const text=(tag,value)=>{const el=doc.createElement(tag);el.textContent=value;el.style.whiteSpace='pre-wrap';el.style.overflowWrap='anywhere';root.append(el);return el;};
  const live=()=>!closed&&!departing&&root?.isConnected!==false&&v===view;
  const button=(label,disabled,action)=>{const el=text('button',label);el.type='button';el.className='btn ghost';el.disabled=disabled;el.addEventListener('click',()=>{if(live())void action();});return el;};
  const input=(name,label,choices=null)=>{const l=text('label',label),el=doc.createElement(choices?'select':name==='goal'?'textarea':'input');el.id='needs-field-'+name;el.setAttribute('data-needs-field',name);el.disabled=s.busy||!!s.pending||!!s.review;el.style.width='100%';el.style.maxWidth='100%';el.style.boxSizing='border-box';el.maxLength=name==='goal'?1001:name==='max_price25'?5:32;if(choices)for(const [value,label] of choices){const o=doc.createElement('option');o.value=value;o.textContent=label;el.append(o);}el.value=s.draft[name];l.append(el);fields[name]=el;el.addEventListener(choices?'change':'input',()=>{if(live())c.edit(name,el.value,f);});};
  text('h2','找老师学习需求');text('p',s.levelMatching?needsLevelDisclaimer:needsDisclaimer);
  if(s.error)text('p',messages[s.error]??'当前来源或服务不可核验，请明确重新读取。').setAttribute('role','alert');if(s.busy)text('p','正在核对，请等原操作结束。').setAttribute('role','status');
  button('读取本人需求与本机请求',s.busy,()=>c.load());button('查询原需求保存请求',s.busy||!s.pending,()=>c.query(f));
  if(s.context?.current){text('h3','本人已保存需求 v'+s.context.current.version);needLines(s.context.current.form).forEach(x=>text('p',x));text('p','保存时间：'+s.context.current.changed_at);button('按此已保存需求找老师',s.busy||!!s.pending||!!s.review,()=>c.match(f));}
  if(s.draft&&s.context){text('h3','本人需求草稿');text('p','当前账户时区：'+s.context.timezone+'；日期按此时区解释，不修改账户设置。');
   input('language','学习语言',[['','请选择'],...s.context.languages.map(x=>[x,options.languageLabel?.(x)??x])]);input('level','当前水平（自报）',goalLevels.map(x=>[x,x]));input('goal','具体目标（1–500字）');input('max_price25','25分钟公开最高价预算（CNY整数）');
   const days=Array.from({length:7},(_,i)=>civilAdd(s.context.today,i)),old=s.draft.day&&!days.includes(s.draft.day)?[[s.draft.day,s.draft.day+'（过期，请重选）']]:[];
   input('day','可用日期（今天起7天）',[...old,...days.map(x=>[x,x])]);input('period','原空位开始时段',Object.entries(needPeriods));
   button('按当前账户时区新建空白需求草稿',s.busy||!!s.pending,()=>c.resetDraft(f));button('核对保存找老师需求',s.busy||!!s.pending||!!s.review,()=>c.review(f));
  }
  if(s.review){text('h3','请核对：仅保存本人需求，不预约、不分享');needLines(s.review).forEach(x=>text('p',x));button('确认一次保存本人需求',s.busy||!!s.pending,()=>c.confirm(f));button('取消本次需求核对',s.busy,()=>c.cancelReview(f));}
  if(s.pending){text('h3','本机原保存编号（不含需求正文）');text('p',s.pending.request);text('p','原期望版本：'+s.pending.expected);}
  if(s.receipt){text('h3','原请求结果（不是当前需求）');if(s.receipt.found){const r=s.receipt.receipt;text('p',r.outcome==='applied'?'原需求已保存 v'+r.data.version:r.outcome==='cancelled'?'原请求已关闭，迟到请求不会保存。':'原请求未应用：'+r.code);if(r.data)needLines(r.data.form).forEach(x=>text('p',x));button('核实并清理本机需求请求',s.busy,()=>c.clearRecord(f));}else{text('p','暂未找到不代表未执行，不自动重发。');button('关闭尚未登记的原需求请求',s.busy,()=>c.closeMissing(f));}}
  if(s.matches&&s.matched){text('h3','按已保存需求 v'+s.matched.version+' 查询：'+s.matches.length+' 位老师 · 第'+s.page+'页');text('p',needsMatchExplanation(s.levelMatching));if(!s.matches.length)text('p',s.levelMatching?'暂无同时满足语言、自报适教水平、预算及指定时段的老师；未知范围不命中。可修改需求后保存，或自主浏览全部老师。':'暂无同语言、预算和指定时段的空位；可修改需求后保存，或自主浏览全部老师。');
   for(const row of s.matches.slice((s.page-1)*6,s.page*6)){text('h4',row.teacher.name);needMatchLines(row,s.matched.form,s.levelMatching).forEach(x=>text('p',x));button('查看老师 '+row.teacher.name,s.busy,async()=>{const controller=c,target=await controller.teacher(row.teacher.id,f),now=controller.state;if(target&&!closed&&!departing&&root?.isConnected!==false&&options.active()&&options.visible()&&!now.busy&&now.frame===target.frame&&now.matched?.version===s.matched.version&&now.matches?.some(x=>x.teacher.id===target.id))options.openTeacher?.(target.id);});}
   button('匹配结果上一页',s.busy||s.page<=1,()=>c.page(s.page-1,f));button('匹配结果下一页',s.busy||s.page>=Math.max(1,Math.ceil(s.matches.length/6)),()=>c.page(s.page+1,f));
  }
  button('自主浏览全部老师',s.busy,()=>options.browse?.());
  if(field&&fields[field]){fields[field].focus?.({preventScroll:true});if(typeof start==='number')fields[field].setSelectionRange?.(start,end);}
 }
 const visibility=()=>{if(doc.visibilityState==='hidden'){c.invalidate();draw();}},hide=()=>{c.invalidate();draw();};doc.addEventListener('visibilitychange',visibility);options.window?.addEventListener('pagehide',hide);
 return {mount(el){root=el;draw();},get state(){return c.state;},shouldWarnLeave(){const s=c.state;return s.busy||needsDirty(s);},allowLeave(){const s=c.state;if(s.busy)return false;if(needsDirty(s)&&options.confirmLeave?.()!==true)return false;return true;},close(){closed=true;view++;c.close();root=null;doc.removeEventListener('visibilitychange',visibility);options.window?.removeEventListener('pagehide',hide);}};
}
