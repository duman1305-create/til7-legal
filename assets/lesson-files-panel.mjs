import {createLessonFiles,visibleLessonFiles} from './lesson-files.mjs';
import {createWebFileReportsPanel} from './lesson-file-reports-panel.mjs';
import {decodeImageBytes} from './board-image-bytes.mjs';
import {readWebLessonImage} from './lesson-file-input.mjs';

// Only a verified, explicitly opened PNG gets a local download URL. No public URL.
export function createWebLessonFilesPanel(o){
 const doc=o.document,url=o.window.URL;let root=null,nodes=null,closed=false,paint=0,updating=false,download=null,reports=null,reportTarget=null;
 const live=()=>!closed&&root?.isConnected!==false&&o.active()&&o.visible();
 const c=createLessonFiles({...o,blocked:()=>o.blocked?.()===true||!!reports?.state.busy,onChange:()=>{draw();if(!updating){updating=true;try{o.redrawRoot?.();}finally{updating=false;}}}});
 function revoke(){if(download){url.revokeObjectURL(download.url);download=null;}}
 function pixels(){revoke();if(nodes){nodes.preview.removeAttribute('src');nodes.opened.removeAttribute('src');nodes.input.value='';}}
 function draw(){
  if(!root)return;if(!live()){pixels();if(nodes){nodes.controls.replaceChildren();nodes.original.replaceChildren();nodes.list.replaceChildren();nodes.status.textContent='';nodes.error.textContent='';nodes.input.disabled=true;}reports?.refresh();return;}
  paint++;const s=c.state;
  if(!nodes){nodes={};const add=(key,tag,text='')=>{const el=doc.createElement(tag);el.textContent=text;root.append(el);nodes[key]=el;return el;};
   add('title','h3','本课附件');add('help','p','仅本课双方可读取。可选择静态8位RGB/RGBA PNG或8位YCbCr JPEG，原文件最多256KB、1024×1024；每课历史最多8张。JPEG在本机去除附加元数据、按照片方向转为PNG，不缩小或裁剪；转换后超过256KB会拒绝，请先缩小原图。先预览最终PNG并确认，再上传；列表不会自动下载。App须返回前台明确核验才转换预览。撤回不能收回已保存副本。PDF、Office、CMYK JPEG及动画暂未支持。');
   add('status','p').setAttribute('role','status');add('error','p').setAttribute('role','alert');
   const label=add('label','label','选择本课PNG或JPEG附件（不会自动上传）'),input=doc.createElement('input');input.type='file';input.accept='image/png,image/jpeg';input.setAttribute('aria-label','选择本课PNG或JPEG附件');label.append(input);nodes.input=input;
   input.addEventListener('change',()=>{if(!live()||nodes?.input!==input||o.blocked?.())return;const files=Array.from(input.files??[]),file=files[0];void c.select(async()=>{if(files.length===0)return null;if(files.length!==1)throw Error('invalid_file_content');return readWebLessonImage(file,{window:o.window,document:doc,active:()=>live()&&nodes?.input===input&&c.state.loaded});},c.state.frame).finally(()=>{input.value='';});});
   for(const [key,alt] of [['preview','仅本页待上传附件预览'],['opened','已核验的本课附件']]){const image=add(key,'img');image.alt=alt;image.style.maxWidth='100%';image.style.maxHeight='300px';}
   add('controls','div');add('list','section').setAttribute('aria-label','本课已上传附件');add('original','section');add('reports','section');reports?.mount(nodes.reports);
  }
  const f=s.frame,p=paint,busy=s.busy||!!reports?.state.busy||o.blocked?.()===true,can=o.readOnly!==true&&s.loaded&&s.snapshot?.can_share&&!s.pending&&!s.error;
  nodes.input.disabled=busy||!can||!!s.draft||(s.snapshot?.events.filter(e=>e.kind==='image').length??0)>=8;
  if(s.draft)nodes.preview.src='data:image/png;base64,'+s.draft;else nodes.preview.removeAttribute('src');nodes.preview.hidden=!s.draft;
  if(!s.content||download?.hash!==s.content.hash||download?.seq!==s.content.seq){revoke();if(s.content){const bytes=decodeImageBytes(s.content.base64);try{download={hash:s.content.hash,seq:s.content.seq,url:url.createObjectURL(new o.window.Blob([bytes],{type:'image/png'}))};}finally{bytes.fill(0);}}}
  if(s.content)nodes.opened.src='data:image/png;base64,'+s.content.base64;else nodes.opened.removeAttribute('src');nodes.opened.hidden=!s.content;
  nodes.status.textContent=(s.busy?'附件核对进行中。 ':'')+(s.loaded?'附件操作 '+s.snapshot.head+'/16。'+(!s.snapshot.can_share?'本课附件只读。':''):'')+(s.draft?'本页预览尚未确认上传。 ':'')+(s.notice==='cleared_read_again'?'原编号已核实清理，请重新读取列表。':'');
  nodes.error.textContent=s.error?'附件尚未确认。请检查PNG/JPEG类型、尺寸及转换后大小；浏览器须支持本机图片转换。需要时先缩小图片或改用PNG。若有原编号请先核对，不会自动重发。':'';
  nodes.controls.replaceChildren();nodes.list.replaceChildren();nodes.original.replaceChildren();
  const button=(parent,text,off,fn)=>{const b=doc.createElement('button');b.type='button';b.className='btn ghost';b.textContent=text;b.disabled=!!off;parent.append(b);b.addEventListener('click',()=>{if(live()&&p===paint&&!b.disabled&&o.blocked?.()!==true)void fn();});};
  button(nodes.controls,'读取本课附件列表与原请求',busy,()=>c.read(true,f));
  const openReports=target=>{if(reports?.state.dirty&&o.confirmLeave?.()!==true)return;reports?.close();reportTarget=target??{};const selected=reportTarget;reports=createWebFileReportsPanel({...o,config:o.reports,operator:false,target:target??undefined,active:()=>live()&&reportTarget===selected&&o.reports?.enabled===true&&o.reports.environment==='isolated'&&o.reportsActive?.()!==false,blocked:()=>c.state.busy||o.blocked?.()===true,onChange:()=>{draw();o.redrawRoot?.();}});reports.mount(nodes.reports);};
  if(o.reports?.enabled===true&&o.reports.environment==='isolated')button(nodes.controls,'查看本课全部举报与处理',busy||!!s.pending||!!s.draft,()=>openReports(null));
  button(nodes.controls,s.consent?'已确认有权向本课双方共享':'我确认有权向本课双方共享',busy||!can||!s.draft,()=>c.consent(!s.consent,f));
  button(nodes.controls,'明确上传本页附件',busy||!can||!s.draft||!s.consent,()=>c.save('image',null,f));
  button(nodes.controls,'放弃本页附件预览',busy||!s.draft||!!s.pending,()=>{if(o.confirmDiscard?.()===true)c.discard(f);});
  for(const e of visibleLessonFiles(s.snapshot?.events??[])){const row=doc.createElement('div'),label=doc.createElement('p');label.textContent='附件 #'+e.seq+' · '+e.payload.width+'×'+e.payload.height+' · '+e.payload.bytes+' bytes · '+(e.actor===o.actor?'本人上传':'对方上传');row.append(label);nodes.list.append(row);
   if(o.reports?.enabled===true&&o.reports.environment==='isolated')button(row,'举报或查看附件 #'+e.seq+' 处理',busy||!!s.pending||!!s.draft,()=>openReports({booking:o.booking,seq:e.seq,hash:e.payload.hash,student:s.snapshot.student_id,teacher:s.snapshot.teacher_id}));
   button(row,'读取附件 #'+e.seq,busy||!!s.pending,()=>c.open(e.seq,f));
   if(e.actor===o.actor)button(row,'撤回本人附件 #'+e.seq,busy||!can||!!s.draft,()=>{if(o.confirmHide?.()===true)return c.save('hide',e.seq,f);});
  }
  if(download){const frozen=download,a=doc.createElement('a');a.className='btn ghost';a.textContent='下载已核验PNG附件 #'+frozen.seq;a.download='til7-lesson-'+o.booking+'-'+frozen.seq+'.png';a.setAttribute('aria-disabled',String(!!busy));if(!busy)a.href=frozen.url;nodes.controls.append(a);
   // A connected native link preserves the user's download activation, including WebKit.
   a.addEventListener('click',e=>{if(!live()||p!==paint||busy||o.blocked?.()===true||download!==frozen||c.state.content?.hash!==frozen.hash){e?.preventDefault();return;}});
  }
  reports?.refresh();
  if(s.pending){const label=doc.createElement('p');label.textContent='原课程：'+s.pending.booking+' · 原请求：'+s.pending.request+(s.receipt?.found?' · '+s.receipt.receipt.code:' · 结果待核');nodes.original.append(label);
   button(nodes.original,'只核对原附件请求',busy,()=>c.inspect(false,f));button(nodes.original,'明确封口未落账的原附件请求',o.readOnly===true||busy||s.receipt?.found!==false,()=>{if(o.confirmClose?.()===true)return c.inspect(true,f);});button(nodes.original,'核实清理本机原附件编号',busy||!s.receipt?.found,()=>c.clear(f));
  }
 }
 const hidden=()=>{if(!live()){c.invalidate();reports?.invalidate();pixels();draw();}};doc.addEventListener?.('visibilitychange',hidden);
 return{mount(el){if(root!==el){pixels();root?.replaceChildren();root=el;nodes=null;}draw();},refresh:draw,get state(){const s=c.state;return{...s,busy:s.busy||!!reports?.state.busy};},get leaveState(){const s=c.state;return{busy:s.busy||!!reports?.state.busy,dirty:!!s.draft||!!reports?.state.dirty};},allowLeave:()=>reports?!(c.state.busy||reports.state.busy)&&(!(c.state.draft||reports.state.dirty)||o.confirmLeave?.()===true):c.allowLeave(),shouldWarnLeave:()=>c.shouldWarnLeave()||!!reports?.shouldWarnLeave(),invalidate(){c.invalidate();reports?.invalidate();pixels();draw();},close(){if(closed)return;closed=true;c.close();reports?.close();reportTarget=null;doc.removeEventListener?.('visibilitychange',hidden);pixels();root?.replaceChildren();root=null;nodes=null;}};
}
