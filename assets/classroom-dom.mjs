// Patch only a verified, same-source classroom. The live ancestor chain and
// island never leave the document, so capture, file selection and media survive.
export function patchClassroomPage({document,root,html}){
 const wanted=document.createElement('div');wanted.innerHTML=html;
 const one=(r,id)=>{const all=r.querySelectorAll('[id="'+id+'"]');return all.length===1?all[0]:null;};
 const old=one(root,'classroom-live-root'),next=one(wanted,'classroom-live-root');if(!old||!next)return false;
 const chain=(el,top)=>{const a=[];for(let p=el;p;p=p.parentNode){a.unshift(p);if(p===top)return a;}return null;},a=chain(old,root),b=chain(next,wanted);
 if(!a||!b||a.length!==b.length||a.some((n,i)=>i>0&&(n.tagName!==b[i].tagName||n.id!==b[i].id)))return false;
 const slots=['classroom-context-view','classroom-rtc-view','classroom-note-controls','classroom-board-controls','classroom-message-controls','classroom-document-controls','classroom-file-controls'];
 const text=['classroom-notes-title','classroom-note-label'];
 const held=['portal-note','portal-note-version','classroom-screen-media','classroom-screen-local-wrap','classroom-screen-remote-wrap','classroom-screen-local','classroom-screen-remote','classroom-media-persistent','classroom-rtc-local','classroom-rtc-remote','classroom-rtc-audio','lesson-whiteboard-root','course-messages-root','lesson-documents-root','lesson-files-root'];
 const ids=[...slots,...text,...held],pairs=new Map();for(const id of ids){const x=one(old,id),y=one(next,id);if(!x||!y||x.tagName!==y.tagName)return false;pairs.set(id,[x,y]);}
 const attrs=(x,y)=>{for(const n of x.getAttributeNames())if(!y.hasAttribute(n))x.removeAttribute(n);for(const n of y.getAttributeNames())if(x.getAttribute(n)!==y.getAttribute(n))x.setAttribute(n,y.getAttribute(n));};
 // Replace siblings around the protected path, never the path itself.
 for(let i=0;i<a.length-1;i++){const parent=a[i],keep=a[i+1],target=b[i],targetKeep=b[i+1];if(i)attrs(parent,target);for(const child of [...parent.childNodes])if(child!==keep)child.remove();let before=true;for(const child of [...target.childNodes]){if(child===targetKeep){before=false;continue;}const copy=child.cloneNode(true);if(before)parent.insertBefore(copy,keep);else parent.append(copy);}}
 attrs(old,next);
 for(const id of slots){const [x,y]=pairs.get(id);attrs(x,y);x.replaceChildren(...[...y.childNodes].map(n=>n.cloneNode(true)));}
 for(const id of text){const [x,y]=pairs.get(id);x.textContent=y.textContent;}
 for(const id of held){const [x,y]=pairs.get(id);attrs(x,y);if(id==='portal-note'||id==='portal-note-version')x.value=y.value;}
 return true;
}
