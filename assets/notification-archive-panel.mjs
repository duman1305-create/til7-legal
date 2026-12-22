import {archiveKinds,archiveKindNames,archiveLimits,archivedTarget,createNotificationArchive} from './notificationArchive.mjs';
export function createWebNotificationArchivePanel(o){
 let root=null,alive=true,departed=false,shown=o.document.visibilityState==='visible',paints=0;
 const valid=()=>shown&&alive&&!departed&&root?.isConnected!==false&&o.active()&&o.visible();
 const c=createNotificationArchive({...o,active:()=>valid(),onChange:()=>paint()});
 function paint(){
  if(!root||!alive)return;const ticket=++paints;root.replaceChildren();const s=c.state;if(!valid())return;const f=s.frame,v=s.value;
  const current=()=>paints===ticket&&valid()&&c.state.frame===f;
  const add=(tag,text)=>{const e=o.document.createElement(tag);e.textContent=text;e.style.whiteSpace='pre-wrap';e.style.overflowWrap='anywhere';root.append(e);return e;};
  const button=(label,disabled,fn,id)=>{const b=add('button',label);b.type='button';b.className='btn ghost';b.disabled=disabled;if(id)b.setAttribute('data-notification-archive',id);b.addEventListener('click',()=>{if(!b.disabled&&current()&&!o.blocked?.())fn();});};
  const read=(kind,unread,direction='refresh')=>void c.read(kind,unread,f,direction);
  const open=id=>{const host=root;void c.open(id,f,()=>valid()&&root===host&&host?.isConnected!==false,target=>{if(!valid()||root!==host||host?.isConnected===false)return;departed=true;c.close();root.replaceChildren();o.navigate(target.name,{id:target.id});});};
  add('p',archiveLimits);
  for(const kind of archiveKinds)button('读取'+archiveKindNames[kind],s.busy,()=>read(kind,v?.unread??false));
  button(v?.unread?'读取当前种类全部状态':'读取当前种类未读',s.busy,()=>read(v?.kind??'all',!v?.unread));
  if(s.busy)add('p','正在核对本人通知…').setAttribute('role','status');
  if(s.error)add('p','通知或关联来源尚未确认，旧内容已撤显，请明确重读。').setAttribute('role','alert');
  if(!v)return;
  add('p',archiveKindNames[v.kind]+' · '+(v.unread?'仅未读':'全部已读状态')+' · 第'+s.page+'页');add('p','本次观察UTC：'+v.observed_at);
  for(const r of v.items){add('h2',archiveKindNames[r.kind]+' · '+(r.read_at?'已读':'未读'));add('p',r.body);add('p','通知编号：'+r.id);add('p','记录UTC：'+r.created_at);const target=archivedTarget(r);if(target)button(target.label,s.busy,()=>open(r.id),'original-'+r.id);}
  if(!v.items.length)add('p','本页没有符合筛选的通知；可刷新重新核对。');
  button('刷新当前通知筛选',s.busy,()=>read(v.kind,v.unread));button('通知档案上一页',s.busy||s.page===1,()=>read(v.kind,v.unread,'back'));button('通知档案下一页',s.busy||!v.next,()=>read(v.kind,v.unread,'next'));
 }
 const hide=()=>{shown=false;c.invalidate();},show=()=>{shown=o.document.visibilityState==='visible';paint();},visibility=()=>o.document.visibilityState==='visible'?show():hide();
 o.document.addEventListener('visibilitychange',visibility);o.window.addEventListener('blur',hide);o.window.addEventListener('pagehide',hide);o.window.addEventListener('focus',show);o.window.addEventListener('pageshow',show);
 return {get state(){return c.state;},mount(r){if(root!==r){root?.replaceChildren();root=r;}paint();},close(){if(!alive)return;alive=false;c.close();o.document.removeEventListener('visibilitychange',visibility);o.window.removeEventListener('blur',hide);o.window.removeEventListener('pagehide',hide);o.window.removeEventListener('focus',show);o.window.removeEventListener('pageshow',show);root?.replaceChildren();root=null;}};
}
