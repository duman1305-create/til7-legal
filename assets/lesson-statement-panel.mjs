import {createLessonStatement,statementDisclaimer} from './lessonStatement.mjs';
export function createWebLessonStatementPanel(o){
 const doc=o.document;let root=null,closed=false,paint=0;const c=(o.factory??createLessonStatement)({...o,onChange:()=>draw()});
 function draw(){if(closed||!root||root.isConnected===false)return;const s=c.state,f=s.frame,v=++paint,busy=s.busy||o.blocked?.()===true;root.replaceChildren();
 const live=()=>!closed&&v===paint&&root?.isConnected!==false&&o.active()&&o.visible()&&!o.blocked?.();
 const text=(value,tag='p')=>{const e=doc.createElement(tag);e.textContent=value;e.style.whiteSpace='pre-wrap';e.style.overflowWrap='anywhere';root.append(e);return e;};
 const button=(label,disabled,action)=>{const b=text(label,'button');b.type='button';b.className='btn ghost';b.disabled=disabled;b.addEventListener('click',()=>{if(live()&&!b.disabled)void action();});};
 const lines=src=>{text('原课号：'+src.booking);text('原学生：'+src.student+'；原老师：'+src.teacher);text('原UTC时段：'+src.starts_at+' → '+src.ends_at);text('当前状态：'+src.status+'；原支付方式：'+src.pay_mode+'；陈述版本：'+src.version);text(src.held?'该课结算已冻结，等待人工核对。':'当前没有明确异议冻结记录。');};
 text('本课课后确认与异常','h2');text(statementDisclaimer);if(s.error)text(s.pending?'原请求结果未核实。保留编号，只查询原请求，不自动重发。':'身份或原课程来源无法核验，请重新读取。').setAttribute('role','alert');if(busy)text('正在核对原课号，请稍候。').setAttribute('role','status');
 button('读取本课陈述与本机请求',busy||!!s.review,()=>c.load(f));button('只读本人原课后陈述历史',busy||!!s.review||!!s.pending,()=>c.readHistory(f));button('查询原课后请求',busy||!s.pending,()=>c.query(false,f));
 if(s.source){lines(s.source);button('核对：本人已收到这节课',busy||!!s.pending||!!s.review,()=>c.review('ack',f));button('核对：本课存在异常',busy||!!s.pending||!!s.review,()=>c.review('dispute',f));}
 if(s.review){text('请明确核对本次陈述：'+(s.review.action==='dispute'?'本课存在异常，需要人工核对':'本人已收到这节课'),'h3');lines(s.review.source);text(statementDisclaimer);text('离开前请提交或取消本次核对。');button('确认一次提交课后陈述',busy,()=>c.confirm(f));button('取消本次课后核对',busy,()=>c.cancelReview(f));}
 if(s.pending){text('本机原请求：'+s.pending.request);text('原课：'+s.pending.booking+'；动作：'+s.pending.action+'；期望版本：'+s.pending.expected);}
 if(s.receipt){text('原请求回执（独立于课程当前状态）','h3');if(s.receipt.found){const r=s.receipt.receipt;text(r.outcome==='applied'?'原陈述已保存 v'+r.version+'；'+(r.held?'结算冻结已保留。':r.code==='post_settlement'?'后置异议已记录，未自动冲账。':'未触发完课或结算。'):r.outcome==='closed'?'原请求已封口，迟到请求不再写入。':(r.code==='dispute_window_closed'?'已超过课后48小时异议期，未登记异议；如有问题请联系客服。':'原请求未应用：'+r.code));button('核实并清理本机课后请求',busy,()=>c.clear(f));}else{text('暂未找到不表示未执行。');button('封口尚未登记的原课后请求',busy,()=>c.query(true,f));}}
 if(s.history){text('本人不可变原陈述（每页20条）','h3');for(const r of s.history.items){text('v'+r.version+' · '+(r.action==='ack'?'本人确认收到':'本人报告异常')+' · '+r.recorded_at);text('原请求：'+r.request);text('提交时原时段：'+r.source.starts_at+' → '+r.source.ends_at+'；'+(r.held?'该次异议建立冻结':'该条记录未新建冻结'));}button('更早本人课后陈述',busy||s.history.next===null,()=>c.older(f));}
 if(o.supportEnabled?.())button('本课异常与求助工作区',busy||!!s.review,()=>{if(o.supportEnabled?.())o.openSupport?.(o.booking);});
 }
 const hide=()=>{c.invalidate();draw();},visibility=()=>{if(doc.visibilityState!=='visible')hide();};doc.addEventListener('visibilitychange',visibility);o.window?.addEventListener('pagehide',hide);
 return{mount(el){root=el;draw();},refresh:draw,get state(){return c.state;},allowLeave(){return !c.state.busy&&!o.blocked?.()&&!c.state.review;},shouldWarnLeave(){return c.state.busy||!!c.state.review||o.blocked?.()===true;},close(){closed=true;paint++;c.close();root=null;doc.removeEventListener('visibilitychange',visibility);o.window?.removeEventListener('pagehide',hide);}};
}
