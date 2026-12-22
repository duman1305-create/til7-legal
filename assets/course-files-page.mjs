import {createCourseFileContext} from './course-file-context.mjs';
import {createWebLessonFilesPanel} from './lesson-files-panel.mjs';
// Standalone owned-course reader. It does not create a messenger or RTC session.
export function createWebCourseFilesPage(o){
 const doc=o.document;let root=null,nodes=null,closed=false,files=null,binding=null,paint=0;const retired=new Set();
 const live=()=>!closed&&o.active()&&o.visible()&&doc.visibilityState!=='hidden';
 const retire=()=>{const p=files;files=null;binding=null;if(p?.state.busy)retired.add(p);p?.close();};
 const busy=()=>{for(const p of retired)if(!p.state.busy)retired.delete(p);return reader.state.busy||!!files?.state.busy||retired.size>0;};
 const reader=createCourseFileContext({...o,onChange:()=>{draw();o.redrawRoot?.();},blocked:()=>!!files?.state.busy||retired.size>0||o.blocked?.(),onSettled:o.onSettled});
 function draw(){if(!root)return;const state=reader.state,p=++paint;
  if(!nodes){const controls=doc.createElement('div'),notice=doc.createElement('p'),body=doc.createElement('section');root.replaceChildren(controls,notice,body);nodes={controls,notice,body};}
  nodes.controls.replaceChildren();const b=doc.createElement('button');b.type='button';b.className='btn ghost';b.textContent='重新核验原课程附件身份';b.disabled=!live()||busy()||o.blocked?.();nodes.controls.append(b);b.addEventListener('click',()=>{if(p===paint&&live()&&!busy()&&!o.blocked?.()){retire();void reader.load(state.frame);}});
  nodes.notice.textContent=state.busy?'正在核验原课程双方…':state.error?'未能核验本人的原课程。请明确重读，不会改取其他课程或连接音视频。':'';nodes.notice.setAttribute('role',state.error?'alert':'status');
  const context=live()?state.context:null;if(!context){retire();nodes.body.replaceChildren();return;}
  if(!files||binding!==state.frame){retire();const frame=state.frame,peer=context.peer;binding=frame;files=createWebLessonFilesPanel({...o,readOnly:true,expectedPeer:peer,active:()=>live()&&reader.state.frame===frame&&reader.state.context?.peer===peer,redrawRoot:()=>{draw();o.redrawRoot?.();}});files.mount(nodes.body);}
 }
 const hidden=()=>{if(doc.visibilityState==='hidden'){reader.invalidate();retire();draw();}},hide=()=>{reader.invalidate();retire();draw();};doc.addEventListener('visibilitychange',hidden);o.window.addEventListener('pagehide',hide);
 return{
  mount(el){if(root!==el){retire();root?.replaceChildren();root=el;nodes=null;}draw();},
  refresh:draw,
  get state(){return{busy:busy(),context:reader.state.context,error:reader.state.error};},
  get leaveState(){return{busy:busy(),dirty:false};},
  shouldWarnLeave:()=>busy()||!!files?.shouldWarnLeave(),allowLeave:()=>!busy()&&(!files||files.allowLeave()),
  invalidate(){reader.invalidate();retire();draw();},
  close(){if(closed)return;closed=true;reader.close();retire();doc.removeEventListener('visibilitychange',hidden);o.window.removeEventListener('pagehide',hide);root?.replaceChildren();root=null;nodes=null;}
 };
}
