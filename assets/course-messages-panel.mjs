import {createCourseMessages} from './courseMessages.mjs';
export function createWebCourseMessagesPanel(options){
 const {document:doc,window:win}=options;let root=null,closed=false,view=0,composing=null,visible=true,ui=null,editorTicket=null,lastStamp='',lastBusy=false;
 const permitted=()=>!closed&&options.active()&&options.visible()&&visible&&doc.visibilityState!=='hidden';
 const client=createCourseMessages({...options,visible:permitted,onChange:()=>{const s=client.state,busyChanged=lastBusy!==s.busy;lastBusy=s.busy;if(composing&&s.context&&!s.sending){if(!composing.ended||s.busy||options.blocked?.()){if(busyChanged)options.redrawRoot?.();return;}const value=composing.element.value;composing=null;if(permitted())void client.action('edit',s.frame,value);options.redrawRoot?.();return;}composing=null;draw();if(busyChanged)options.redrawRoot?.();}});
 const hidden=()=>{if(doc.visibilityState==='hidden'){visible=false;composing=null;client.invalidate();}else visible=true;},hide=()=>{visible=false;composing=null;client.invalidate();},show=()=>{visible=doc.visibilityState!=='hidden';};
 doc.addEventListener('visibilitychange',hidden);win.addEventListener('pagehide',hide);win.addEventListener('pageshow',show);
 function flushComposition(){if(composing?.ended&&permitted()&&client.state.context&&!client.state.busy&&!options.blocked?.()){const value=composing.element.value;composing=null;void client.action('edit',client.state.frame,value);}}
 function draw(){
  if(closed||!root||root.isConnected===false)return;const s=client.state,f=s.frame,v=++view,m=s.message,c=s.context,zh=options.language()==='zh',tx=(a,b)=>zh?a:b;
  const blocked=options.blocked?.()===true;
  if(!ui){const top=doc.createElement('div'),label=doc.createElement('label'),caption=doc.createElement('span'),e=doc.createElement('textarea'),after=doc.createElement('div');e.id='course-message-body';e.dataset.courseMessageField='body';e.maxLength=2000;e.style.width='100%';e.style.boxSizing='border-box';label.append(caption,e);root.replaceChildren(top,label,after);const shell=ui={top,label,caption,e,after};
   const validEditor=()=>ui===shell&&permitted()&&!options.blocked?.()&&root?.isConnected!==false&&editorTicket?.v===view&&editorTicket.f===client.state.frame&&!e.disabled;
   e.addEventListener('compositionstart',()=>{if(validEditor())composing={element:e,v:view,ended:false};});
   e.addEventListener('input',()=>{if(composing?.element===e){if(permitted()&&composing.v===view)void client.action('edit',client.state.frame,e.value);}else if(validEditor())void client.action('edit',editorTicket.f,e.value);});
   e.addEventListener('compositionend',()=>{if(composing?.element!==e)return;composing.ended=true;if(client.state.busy||options.blocked?.())return;const token=composing;composing=null;if(permitted()&&token.v===view)void client.action('edit',client.state.frame,e.value);options.redrawRoot?.();});
  }
  const {top,label,caption,e,after}=ui;top.replaceChildren();after.replaceChildren();label.hidden=!c||!m;caption.textContent=tx('消息内容','Message content');e.value=c&&m?m.draft:'';e.disabled=blocked||s.busy||!m?.ready||!!m?.pending||!!m?.storageBlocked;editorTicket=c&&m?{v,f}:null;
  lastStamp=JSON.stringify([f,options.language(),blocked,permitted()]);
  const text=(tag,value,parent=top)=>{const el=doc.createElement(tag);el.textContent=value;el.style.whiteSpace='pre-wrap';el.style.overflowWrap='anywhere';parent.append(el);return el;};
  const valid=()=>permitted()&&root?.isConnected!==false&&v===view&&f===client.state.frame;
  const btn=(label,kind,disabled=false,parent=top)=>{const b=text('button',label,parent);b.type='button';b.className='btn ghost';b.disabled=blocked||disabled;b.addEventListener('click',async()=>{if(!valid()||composing||options.blocked?.())return;if(kind==='files'){if(client.state.busy)return;await options.openFiles?.(options.bookingId);return;}if(kind==='back'){if(client.state.busy)return;await options.openCourse(options.bookingId);return;}await client.action(kind,f);});return b;};
  text('h2',tx('这节课的师生消息','Messages with this lesson partner'));
  text('p',tx('这是双方共享的会话，包含其他课程的消息；不会自动发送课号、改约、退款、完课或结算。','This conversation includes messages about your other lessons together. It does not automatically send a lesson ID, reschedule, refund, complete or settle a lesson.'));
  text('p',tx('隐藏页面或切换账号会清除未发送草稿。原发送记录保存在当前浏览器，按平台与本人账号隔离；不与App或其他浏览器同步。回来后请明确读取核对。','Hiding this page or changing accounts clears unsent drafts. Original send records are kept in this browser, separated by platform and account; they do not sync with the App or other browsers. Explicitly read again on return.'));
  btn(tx('读取课程消息与原发送结果','Read course messages and original send result'),'load',s.busy);
  if(s.busy)text('p',tx('正在核对…','Checking…')).setAttribute('role','status');
  if(s.error)text('p',tx(s.error==='scope_changed'?'消息显示已关闭，请核对当前账号后重新读取。':'未能核对这节课的会话，请从本人课程进入并重试。',s.error==='scope_changed'?'Message view closed. Verify your account and read again.':'Could not verify this lesson conversation. Open your own lesson and retry.')).setAttribute('role','alert');
  if(!c)return;
  text('h3',c.name||tx(c.role==='student'?'老师':'学生',c.role==='student'?'Tutor':'Student'));text('p',(options.stamp||String)(c.starts_at)+' · '+c.duration_min+tx('分钟',' minutes'));text('p',tx('原课程编号：','Original lesson ID: ')+c.bookingId);
  if(!options.embedded&&options.filesEnabled?.())btn(tx('读取这节课的共享附件','Read this lesson shared files'),'files',s.busy);
  if(!options.embedded)btn(tx('返回这节课的课堂准备','Return to this lesson classroom'),'back',s.busy);
  if(!m)return;
  text('p',tx(m.status==='connected'?'实时连接已建立':'实时连接暂不可用，请明确读取核对',m.status==='connected'?'Realtime connected':'Realtime unavailable; explicitly read to check'));
  if(m.error){const errors={result_unknown:tx('发送结果未知；先读取原发送结果，不要另发一条。','Send result unknown. Read the original result before sending again.'),storage_failed:tx('浏览器原发送存储或独占锁不可用，发送已锁定；可核对已读消息。','Browser original-send storage or exclusive locks unavailable. Sending is locked; you may check loaded messages.'),read_unconfirmed:tx('已读结果未确认，请读取后核对。','Read status unconfirmed. Read again to check.')};text('p',errors[m.error]||tx('消息未能核对，请明确重读。','Could not verify messages. Explicitly read again.')).setAttribute('role','alert');}
  if(m.notice)text('p',tx(m.notice==='message_sent'?'原消息已核对发送成功。':'已核对会话已读。',m.notice==='message_sent'?'Original message verified as sent.':'Conversation read status verified.')).setAttribute('role','status');
  btn(tx(m.needsSync?'继续同步新消息':'核对新消息',m.needsSync?'Continue syncing':'Check new messages'),'sync',s.busy||!m.ready);btn(tx('加载更早消息','Load earlier messages'),'older',s.busy||!m.hasOlder);
  const log=text('div','');log.className='portal-chat-log';log.setAttribute('aria-live','polite');
  for(const row of m.items){const box=text('article','',log);box.className='chat-bubble'+(row.sender_id===options.actor?' mine':'');text('p',row.body,box);text('small',(options.stamp||String)(row.created_at)+(row.sender_id===options.actor&&(row.read_at||m.readIds.includes(row.id))?tx(' · 对方已读',' · Read by partner'):''),box);}
  if(!m.items.length)text('p',tx('目前未读到消息。','No messages loaded.'),log);
  btn(tx('发送消息','Send message'),'send',s.busy||!m.ready||!m.checked||m.storageBlocked||!!m.pending||!m.draft.trim(),after);
  btn(tx('将此会话标为已读','Mark this conversation read'),'read',s.busy||!m.ready,after);
  if(m.pending){text('p',tx(m.pending.p_peer===c.peer?'原发送记录保留，请先读取结果；仅在核对后可重试同一个请求。':'另一会话的原发送记录仍保留。本课不能重发；请从本人课程重新打开原会话，核对原请求。',m.pending.p_peer===c.peer?'Original send retained. Read its result first; only the same checked request can be retried.':'An original send for another conversation is retained. This lesson cannot retry it. Reopen its original owned lesson to check the request.'),after);btn(tx('重试已核对的原消息','Retry checked original message'),'retry',s.busy||!m.ready||!m.checked||m.storageBlocked||m.resolved||m.pending.p_peer!==c.peer,after);}
  text('p',tx('文字最多2000字；附件、语音和外部推送尚未开放。','Up to 2000 characters. Attachments, voice messages and external push are not available.'),after);
 }
 return {get state(){return client.state;},get leaveState(){const s=client.state;return{frame:s.frame,view,busy:s.busy,composing:!!composing,dirty:!!s.message?.draft.trim()};},retainComposition(){flushComposition();return !!composing&&permitted()&&!!client.state.context;},mount(el){if(root!==el){composing=null;ui=null;editorTicket=null;lastStamp='';root=el;}flushComposition();const stamp=JSON.stringify([client.state.frame,options.language(),options.blocked?.()===true,permitted()]);if(stamp!==lastStamp&&(!composing||!client.state.context))draw();},mayLeave(){const s=client.state;if(s.busy||composing)return false;if(!s.message?.draft.trim())return true;const v=view,c=s.context;if(!win.confirm(options.language()==='zh'?'放弃未发送草稿并离开？原发送记录会保留。':'Discard unsent draft and leave? The original send record is retained.'))return false;return permitted()&&v===view&&c?.bookingId===client.state.context?.bookingId&&s.frame===client.state.frame;},warnLeave(){return !!composing||client.state.busy||!!client.state.message?.draft.trim();},close(){if(closed)return;closed=true;view++;composing=null;editorTicket=null;if(ui)ui.e.value='';ui=null;root?.replaceChildren();root=null;client.close();doc.removeEventListener('visibilitychange',hidden);win.removeEventListener('pagehide',hide);win.removeEventListener('pageshow',show);}};
}
