import {createTeacherTrust,teacherTrustLines} from './teacher-trust.mjs';
export function createWebTeacherTrustPanel(o){let root=null,alive=true;const c=createTeacherTrust({...o,onChange:()=>paint()});
 const add=(tag,text,parent=root)=>{const e=o.document.createElement(tag);e.textContent=text;parent.append(e);return e;};
 const tx=(a,b)=>o.zh===false?b:a;
 function paint(){if(!root||!alive)return;root.replaceChildren();const s=c.state,f=s.frame;
  add('p',tx('平台标记与公开资料审核范围不同；本页不披露私有材料或内部记录。','Platform markers and public profile review have different scopes; no private materials or internal records are disclosed.'));
  const b=add('button',tx('读取当前公开依据','Read current public basis'));b.type='button';b.disabled=s.busy;b.addEventListener('click',()=>{if(alive&&c.state.frame===f)void c.read(f);});
  if(s.busy){const e=add('p',tx('正在读取公开快照…','Reading public snapshot…'));e.setAttribute('role','status');}if(s.error){const e=add('p',tx('公开依据未确认，请明确重新读取。','Public basis is unconfirmed; read again explicitly.'));e.setAttribute('role','alert');}
  if(s.loaded&&!s.value)add('p',tx('当前没有可公开查看的这位老师，不能展示旧标识依据。','This tutor is not currently public; no old marker basis is shown.'));
  const v=s.value;if(!v)return;add('h2',v.teacher.name||tx('老师','Tutor'));for(const line of teacherTrustLines(v,o.zh!==false))add('p',line);
  add('h3',tx('与以上依据同一次读取的公开内容','Public content read in the same snapshot'));add('p',tx('简介：','Bio: ')+(v.teacher.bio||'—'));add('p',tx('视频链接：','Video link: ')+(v.teacher.video||'—'));add('p',tx('标签：','Tags: ')+v.teacher.tags.join(', '));
  const a=add('a',tx('返回这位老师并选择时间','Return to this tutor and choose a time'));a.href='#/teacher/'+encodeURIComponent(v.teacher.id);a.addEventListener('click',e=>{e.preventDefault();if(alive&&c.state.frame===f&&c.state.value?.teacher.id===o.teacher)o.openTeacher?.(o.teacher);});
 }
 const hide=()=>c.invalidate();o.document.addEventListener('visibilitychange',hide);o.window.addEventListener('blur',hide);o.window.addEventListener('pagehide',hide);
 return{get state(){return c.state;},mount(r){root=r;paint();},close(){if(!alive)return;alive=false;c.close();o.document.removeEventListener('visibilitychange',hide);o.window.removeEventListener('blur',hide);o.window.removeEventListener('pagehide',hide);root?.replaceChildren();root=null;}};
}
