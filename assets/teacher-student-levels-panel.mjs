import {createTeacherStudentLevels,teacherLevelsDisclaimer,teacherLevelsDirty,teacherLevelStatus,teacherLevelResult} from './teacherStudentLevels.mjs';import {goalLevels} from './learningGoalsProtocol.mjs';
export function createWebTeacherStudentLevelsPanel(options){
 const {document:doc}=options;let root=null,view=0,closed=false;const c=(options.factory??createTeacherStudentLevels)({...options,onChange:()=>draw()});
 function draw(){if(closed||!root||root.isConnected===false)return;const s=c.state,f=s.frame,v=++view;root.replaceChildren();
  const text=(tag,value)=>{const el=doc.createElement(tag);el.textContent=value;el.style.whiteSpace='pre-wrap';el.style.overflowWrap='anywhere';root.append(el);return el;};
  const live=()=>!closed&&root?.isConnected!==false&&v===view,locked=s.busy||!!s.pending||!!s.review;
  const button=(label,disabled,action)=>{const el=text('button',label);el.type='button';el.className='btn ghost';el.disabled=disabled;el.addEventListener('click',()=>{if(live())void action();});return el;};
  text('h2','教师自报适教范围');text('p',teacherLevelsDisclaimer);if(s.error)text('p','本次声明尚未确认，请重新核对来源/语种/版本。有原编号时先查询，不会自动重发。').setAttribute('role','alert');if(s.busy)text('p','正在核对，请等原操作结束。').setAttribute('role','status');
  button('读取本人适教范围与原请求',s.busy,()=>c.load());button('只查询原适教声明请求',s.busy||!s.pending,()=>c.query(f));
  if(s.context){text('p','教师状态：'+teacherLevelStatus(s.context.status));text('p','资料来源：'+(s.context.source??'未知'));text('p','资料或所教语言变化后旧声明不再公开，需按新来源明确重核。');for(const r of s.context.languages)text('p',r.language+' · '+(r.current?'v'+r.current.version+' '+(r.current.levels.join(' / ')||'已撤回')+(r.current.source!==s.context.source?'（来源已变，需重核）':''):'未知（未声明）'));}
  if(s.draft&&s.context?.status==='approved'){text('h3','本页适教草稿 · 仅对应所选教学语言');for(const row of s.context.languages)button('教学语言 '+row.language,locked,()=>c.language(row.language,f)).setAttribute('aria-pressed',String(s.draft.language===row.language));text('p','已选：'+s.draft.language+' · '+(s.draft.levels.join(' / ')||'未选水平'));for(const level of goalLevels)button('适教 '+level,locked,()=>c.toggle(level,f)).setAttribute('aria-pressed',String(s.draft.levels.includes(level)));button('核对发布适教范围',locked,()=>c.review(false,f));button('核对撤回此语种声明',locked,()=>c.review(true,f));}
  if(s.review){text('h3','请核对：'+(s.review.levels.length?'立即公开教师自报适教范围':'撤回此语种公开声明'));text('p',s.review.language+' · '+(s.review.levels.join(' / ')||'撤回')+' · 原v'+s.review.expected);text('p','不表示平台认证，不更改资料/价格或预约。');button('确认一次提交适教声明',s.busy,()=>c.confirm(f));button('取消适教声明核对',s.busy,()=>c.cancel(f));}
  if(s.pending){text('h3','本机原适教声明编号');text('p',s.pending.request);text('p',s.pending.form.language+' · 原v'+s.pending.form.expected);}
  if(s.receipt){text('h3','原请求结果（不是当前公开范围）');if(s.receipt.found){text('p',teacherLevelResult(s.receipt.receipt));button('核实清理本机适教声明编号',s.busy,()=>c.clearRecord(f));}else{text('p','暂未找到不代表未执行，不会自动重发。');button('封口未登记的原适教请求',s.busy,()=>c.closeMissing(f));}}
 }
 const visibility=()=>{if(doc.visibilityState==='hidden'){c.invalidate();draw();}},hide=()=>{c.invalidate();draw();};doc.addEventListener('visibilitychange',visibility);options.window?.addEventListener('pagehide',hide);
 return {mount(el){root=el;draw();},get state(){return c.state;},shouldWarnLeave(){return c.state.busy||teacherLevelsDirty(c.state);},allowLeave(){return !c.state.busy&&(!teacherLevelsDirty(c.state)||options.confirmLeave?.()===true);},close(){closed=true;view++;c.close();root=null;doc.removeEventListener('visibilitychange',visibility);options.window?.removeEventListener('pagehide',hide);}};
}
