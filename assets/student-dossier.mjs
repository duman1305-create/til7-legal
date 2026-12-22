import {createProfileProposalSession} from './teacherProfileProposalRuntime.mjs';

const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const statuses=new Set(['confirmed','completed','cancelled_late','cancelled_by_student','cancelled_by_teacher','cancelled_by_admin']);
const pageSize=10;
// Project only shared course fields; never retain the returned classroom URL or billing fields.
export function studentLessonRows(value){
 if(!Array.isArray(value))throw Error('invalid_student_lessons');const seen=new Set(),out=[];
 for(const b of value){
  if(!b||!['student','teacher'].includes(b.my_role))throw Error('invalid_student_lessons');
  if(b.my_role!=='teacher')continue;
  if(!uuid(b.booking_id)||!uuid(b.other_id)||seen.has(b.booking_id)||!(b.other_name===null||typeof b.other_name==='string'&&b.other_name.length<=500)||!Number.isFinite(Date.parse(b.starts_at))||!Number.isFinite(Date.parse(b.ends_at))||Date.parse(b.ends_at)<=Date.parse(b.starts_at)||![25,50].includes(b.duration_min)||!statuses.has(b.status))throw Error('invalid_student_lessons');
  seen.add(b.booking_id);out.push({booking_id:b.booking_id,peer_id:b.other_id,name:b.other_name||'',starts_at:b.starts_at,ends_at:b.ends_at,duration_min:b.duration_min,status:b.status});
 }
 return out.sort((a,b)=>Date.parse(b.starts_at)-Date.parse(a.starts_at)||a.booking_id.localeCompare(b.booking_id));
}
export function studentGroups(rows,now=Date.now()){
 const groups=new Map();
 for(const b of rows){let g=groups.get(b.peer_id);if(!g){g={id:b.peer_id,name:b.name,total:0,completed:0,next:null};groups.set(g.id,g);}g.total++;if(b.status==='completed')g.completed++;if(b.status==='confirmed'&&Date.parse(b.ends_at)>now&&(!g.next||Date.parse(b.starts_at)<Date.parse(g.next.starts_at)))g.next=b;}
 return [...groups.values()].sort((a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
}
function noteProjection(v,actor,booking){
 if(!v||v.actor!==actor||v.booking_id!==booking||typeof v.body!=='string'||[...v.body].length>5000||!Number.isInteger(v.version)||v.version<0||v.version>2147483647||!(v.updated_by===null||uuid(v.updated_by))||!(v.updated_at===null||typeof v.updated_at==='string'&&Number.isFinite(Date.parse(v.updated_at)))||v.version===0&&(v.body!==''||v.updated_by!==null||v.updated_at!==null)||v.version>0&&(!v.updated_by||!v.updated_at))throw Error('invalid_student_note');
 return {booking_id:booking,body:v.body,version:v.version,updated_at:v.updated_at};
}

export function createStudentDossierPortal({teacherStudentCoursesRequested=()=>false,teacherStudentDirectoryRequested=()=>false,studentFeedbackRequested=()=>false,S,epoch,render,PREVIEW,resolve,navigate,shell,needLogin,esc,stamp,document:doc=globalThis.document,window:win=globalThis.window,documentArchiveRequested=()=>false,lessonDocumentsRequested=()=>false,noteHistoryRequested=()=>false,teacherCourseWorkspaceRequested=()=>false}){
 let binding=null,client=null,identity=null,off=null,revoked=false,closed=true,sequence=0,pending=0,frame=0,lifecycle=0;
 const state={rows:null,note:null,noteBooking:null,error:'',page:0};
 const tx=(zh,en)=>S.lang==='zh'?zh:en;
 const routeOK=()=>['students','student'].includes(S.route.name);
 const sourceOK=()=>{try{return !!client&&resolve?.()===client;}catch{return false;}};
 const current=()=>!closed&&binding?.actor===S.user?.id&&binding.route===S.route&&binding.name===S.route.name&&binding.peer===(S.route.params?.id||'')&&binding.epoch===epoch()&&S.role==='teacher'&&S.me?.status==='approved'&&sourceOK();
 const visible=()=>!doc||doc.visibilityState!=='hidden';
 const allowed=()=>current()&&!revoked&&visible();
 const clear=()=>{state.rows=null;state.note=null;state.noteBooking=null;state.page=0;};
 const changed=()=>{frame++;render?.();};
 function revoke(){if(closed||revoked)return;revoked=true;sequence++;clear();state.error='scope_changed';changed();}
 const hidden=()=>{if(!visible())identity?.invalidate();},hide=()=>identity?.invalidate();
 function dispose(){closed=true;sequence++;frame++;lifecycle++;pending=0;clear();state.error='';off?.();identity?.close();off=null;identity=null;client=null;binding=null;doc?.removeEventListener?.('visibilitychange',hidden);win?.removeEventListener?.('pagehide',hide);}
 function ensure(){
  if(current())return true;dispose();
  if(PREVIEW||!routeOK()||!S.user||S.role!=='teacher'||S.me?.status!=='approved'||typeof resolve!=='function')return false;
  binding={actor:S.user.id,route:S.route,name:S.route.name,peer:S.route.params?.id||'',epoch:epoch()};closed=false;revoked=false;
  try{client=resolve();identity=createProfileProposalSession(client.auth,allowed);off=identity.subscribe(revoke);doc?.addEventListener?.('visibilitychange',hidden);win?.addEventListener?.('pagehide',hide);return true;}catch{dispose();state.error='unavailable';return false;}
 }
 async function authorize(){if(!allowed())throw Error('scope_changed');const scope=binding,bridge=identity,n=sequence,who=await bridge.session();if(!allowed()||scope!==binding||bridge!==identity||n!==sequence||who.actor!==scope.actor||!bridge.sessionCurrent(who))throw Error('scope_changed');return who;}
 async function read(name,args){
  if(!['my_lessons','lesson_notes_contract','my_lesson_note'].includes(name))throw Error('student_read_forbidden');
  const scope=binding,bridge=identity,api=client,n=sequence;
  const same=()=>scope===binding&&bridge===identity&&api===client&&n===sequence&&allowed();
  try{const who=await authorize();if(!same())throw Error('scope_changed');const value=await api.rpc(name,args);if(!same()||!bridge.sessionCurrent(who))throw Error('scope_changed');if(value?.error)throw value.error;return value?.data;}
  catch(e){if(same()&&(['not_authenticated','forbidden'].includes(e?.message)||['PGRST301','PGRST303','42501'].includes(e?.code)||[401,403].includes(e?.status)))revoke();throw e;}
 }
 async function run(task){
  if(pending||closed)return;const n=++sequence,lease=lifecycle;pending++;state.error='';changed();
  try{await task(n);}catch(e){if(!closed&&n===sequence&&current()){if(e?.message==='scope_changed'||!allowed())revoke();else state.error='unavailable';}}
  finally{if(lease===lifecycle){pending--;if(!closed)changed();}}
 }
 async function refresh(){
  if(pending||!ensure()||!visible())return;
  if(binding.name==='student'&&!uuid(binding.peer)){clear();state.error='invalid_student';changed();return;}
  revoked=false;clear();
  await run(async n=>{const rows=studentLessonRows(await read('my_lessons',{}));if(n===sequence&&allowed())state.rows=rows;});
 }
 const peerRows=()=>state.rows?.filter(b=>b.peer_id===binding?.peer)||[];
 const ownBooking=id=>peerRows().find(b=>b.booking_id===id);
 const status=b=>({confirmed:tx('已确认','Confirmed'),completed:tx('已完课','Completed'),cancelled_late:tx('迟取消','Late cancellation'),cancelled_by_student:tx('学生取消','Cancelled by student'),cancelled_by_teacher:tx('老师取消','Cancelled by tutor'),cancelled_by_admin:tx('运营取消','Cancelled by operations')})[b.status];
 function button(label,act,id='',target='',disabled=false){return '<button type="button" class="btn ghost sm" data-act="portal-dossier-'+act+'" data-dossier-frame="'+frame+'" data-id="'+esc(id)+'" data-target="'+esc(target)+'"'+(disabled||pending?' disabled':'')+'>'+esc(label)+'</button>';}
 function pager(total){const pages=Math.max(1,Math.ceil(total/pageSize));return '<div class="portal-toolbar">'+button(tx('上一页','Previous page'),'previous','', '',state.page===0)+'<span>'+esc(tx('第 ','Page ')+(state.page+1)+' / '+pages)+'</span>'+button(tx('下一页','Next page'),'next','','',state.page>=pages-1)+'</div>';}
 function linkArchive(){return '<a class="btn ghost" href="#/documentArchive'+(S.route.name==='student'&&uuid(S.route.params.id)?'/'+encodeURIComponent(S.route.params.id):'')+'">查找全部已发布教学文档</a>';}
 function view(){
  frame++;const heading=tx(S.route.name==='student'?'学生课程档案':'我的学生',S.route.name==='student'?'Student lesson record':'My students');
  if(!S.user)return '<div class="wrap page">'+needLogin(heading)+'</div>';
  let body='<div class="portal-heading"><h1>'+esc(heading)+'</h1></div>';
  if(documentArchiveRequested())body+=linkArchive();
  if(S.role!=='teacher'||S.me?.status!=='approved')return shell(body+'<p>'+esc(tx('请切换至已审核的老师账号。','Use an approved tutor account in tutor mode.'))+'</p>');
  if(PREVIEW)return shell(body+'<p>'+esc(tx('只读预览不会读取学生课程档案。','Read-only preview does not load student records.'))+'</p>');
  const valid=current(),ready=valid&&allowed()&&state.rows!==null;
  body+='<div class="portal-toolbar">'+button(tx('读取最新课程记录','Read latest lesson records'),'refresh')+(S.route.name==='student'?button(tx('返回我的学生','Back to my students'),'list'):'')+'</div>';
  if(pending)body+='<p role="status">'+esc(tx('正在核对身份和课程记录…','Checking identity and lesson records…'))+'</p>';
  if(valid&&state.error||!valid&&state.error)body+='<p role="alert">'+esc(state.error==='invalid_student'?tx('学生编号无效。','Invalid student identifier.'):state.error==='scope_changed'?tx('档案显示已关闭，确认当前账号后请重新读取。','Record view closed. Verify your account and reload.'):tx('未能读取记录；不会将失败显示为空笔记。请明确重读。','Records could not be read. A failed read is not an empty note. Explicitly reload.'))+'</p>';
  if(!ready)return shell(body);
  body+='<p class="muted">'+esc(tx('仅显示你与学生共享的课程记录；统计基于本次读取的记录，课程状态不证明出勤或银行结算。私人目标默认不共享，可逐课读取学生明确共享的固定版本。','Only lessons shared with you are shown. Counts use this read snapshot; lesson status does not prove attendance or bank settlement. Private goals are excluded; each lesson can show an explicitly shared fixed revision.'))+'</p>';
  if(S.route.name==='students'){
   if(teacherStudentDirectoryRequested())body+=button('检索我的学生','directory');
   const groups=studentGroups(state.rows);body+='<p>'+esc(tx('学生数：','Students: ')+groups.length)+'</p><div class="portal-grid">'+groups.slice(state.page*pageSize,(state.page+1)*pageSize).map(g=>'<section class="panel"><h2>'+esc(g.name||tx('学生','Student'))+'</h2><p>'+esc(tx('课程记录 ','Lesson records ')+g.total+tx(' · 已完课 ',' · Completed ')+g.completed)+'</p>'+(g.next?'<p>'+esc(tx('下次课程：','Next lesson: ')+stamp(g.next.starts_at))+'</p>':'')+button(tx('打开课程档案','Open lesson record'),'open',g.id)+'</section>').join('')+'</div>';
   if(!groups.length)body+='<p>'+esc(tx('学生首次预约后会出现在这里。','Students appear after their first booking.'))+'</p>';body+=pager(groups.length);
  }else{
   const rows=peerRows(),group=studentGroups(rows)[0];
   if(!group)return shell(body+'<p>'+esc(tx('当前记录没有你与该学生的共享课程。','No shared lessons with this student were found in the current records.'))+'</p>');
   body+=(teacherStudentCoursesRequested()?button('核对这位学生全部课程','studentCourses',binding.peer):'');
   body+=(studentFeedbackRequested()?button('这位学生的全部待反馈','feedback',binding.peer):'');
   body+='<section class="panel"><h2>'+esc(group.name||tx('学生','Student'))+'</h2><p>'+esc(tx('课程记录 ','Lesson records ')+group.total+tx(' · 已完课 ',' · Completed ')+group.completed)+'</p>'+button(tx('联系这位学生','Message this student'),'message',group.id)+(group.next?'<p>'+esc(tx('下次课程：','Next lesson: ')+stamp(group.next.starts_at))+' '+button(tx('打开下次课堂','Open next classroom'),'course',group.next.booking_id,'classroom')+'</p>':'')+'</section>';
   body+='<div class="portal-grid">'+rows.slice(state.page*pageSize,(state.page+1)*pageSize).map(b=>'<article class="panel"><h3>'+esc(stamp(b.starts_at))+'</h3><p>'+esc(b.duration_min+tx('分钟 · ',' minutes · ')+status(b))+'</p><div class="portal-toolbar">'+[...(teacherCourseWorkspaceRequested()?[['teacherCourseWorkspace','本课教学工作区']]:[]),['courseMessages',tx('就这节课联系学生','Message this lesson student')],['review',tx('课程总结','Lesson summary')],['homework',tx('作业与反馈','Homework & feedback')],['homeworkHistory',tx('作业完整历史','Homework history')],['reviewPlan',tx('学生复习计划（只读）','Student review plan (read-only)')],['classroom',tx('课堂准备','Classroom preparation')],['income',tx('本课课酬与流水','This lesson earnings')],['courseGoals',tx('学生为本课共享的目标','Student-shared goal for this lesson')],...(lessonDocumentsRequested()?[['lessonDocuments','教学文档与历史']]:[]),...(noteHistoryRequested()?[['noteHistory',tx('共享笔记版本历史','Shared note versions')]]:[])].map(([target,label])=>button(label,'course',b.booking_id,target)).join('')+button(tx('读取共享笔记','Read shared note'),'note',b.booking_id)+'</div>'+(state.noteBooking===b.booking_id?'<section><h4>'+esc(tx('本课共享笔记','Shared lesson note'))+'</h4>'+(state.note?'<p>'+esc('v'+state.note.version+(state.note.updated_at?' · '+stamp(state.note.updated_at):''))+'</p><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(state.note.body||tx('当前共享笔记为空。','The current shared note is empty.'))+'</p>':'<p>'+esc(tx('笔记尚未读到；请明确重读。','Note not loaded. Explicitly read again.'))+'</p>')+'</section>':'')+'</article>').join('')+'</div>'+pager(rows.length);
  }
  return shell(body);
 }
 async function action(act,el){
  if(!routeOK()||PREVIEW||String(el?.dataset?.dossierFrame)!==String(frame)||pending)return;
  if(act==='refresh'){await refresh();return;}
  if(!allowed()||state.rows===null&&act!=='list')return;const id=el.dataset.id,target=el.dataset.target;if(act==='directory'&&(binding.name!=='students'||!teacherStudentDirectoryRequested()))return;
  const groups=studentGroups(state.rows||[]),rows=binding.name==='student'?peerRows():groups;
  if(act==='open'&&(binding.name!=='students'||!groups.some(g=>g.id===id)))return;
  if(['course','note'].includes(act)&&!ownBooking(id))return;
  if(act==='course'&&target==='teacherCourseWorkspace'&&!teacherCourseWorkspaceRequested())return;
  if(act==='course'&&![ 'teacherCourseWorkspace','lessonDocuments','courseMessages','review','homework','homeworkHistory','reviewPlan','classroom','income','courseGoals','noteHistory'].includes(target))return;
  if(act==='studentCourses'&&(!teacherStudentCoursesRequested()||binding.name!=='student'||id!==binding.peer||!peerRows().length))return;
  if(act==='feedback'&&(!studentFeedbackRequested()||binding.name!=='student'||id!==binding.peer||!peerRows().length))return;
  if(act==='message'&&(binding.name!=='student'||id!==binding.peer||!peerRows().length))return;
  if(!['studentCourses','directory','feedback','open','list','course','note','message','previous','next'].includes(act))return;
  if(act==='note'){state.note=null;state.noteBooking=id;}
  let destination=null,navigationSequence=0;
  await run(async n=>{
   await authorize();if(n!==sequence||!allowed()||act==='studentCourses'&&!teacherStudentCoursesRequested()||act==='feedback'&&!studentFeedbackRequested()||act==='course'&&target==='teacherCourseWorkspace'&&!teacherCourseWorkspaceRequested())return;
   if(act==='note'){const c=await read('lesson_notes_contract',{});if(c?.version!==1||c.read!=='my_lesson_note'||c.max_chars!==5000)throw Error('student_notes_unavailable');const note=noteProjection(await read('my_lesson_note',{p_user:binding.actor,p_booking:id}),binding.actor,id);if(n===sequence&&allowed()&&ownBooking(id))state.note=note;return;}
   if(act==='previous'||act==='next'){state.page=Math.max(0,Math.min(Math.max(0,Math.ceil(rows.length/pageSize)-1),state.page+(act==='next'?1:-1)));state.note=null;state.noteBooking=null;return;}
   navigationSequence=n;destination={name:act==='studentCourses'?'teacherStudentCourses':act==='directory'?'teacherStudentDirectory':act==='feedback'?'studentFeedback':act==='open'?'student':act==='list'?'students':act==='message'?'messages':target,params:{...(['directory','list'].includes(act)?{}:{id})}};
  });
  // Finish this read action before root disposes it and starts the destination reader.
  if(destination&&(destination.name!=='teacherStudentCourses'||teacherStudentCoursesRequested())&&(destination.name!=='teacherStudentDirectory'||teacherStudentDirectoryRequested())&&navigationSequence===sequence&&allowed()&&(destination.name!=='studentFeedback'||studentFeedbackRequested())&&(destination.name!=='teacherCourseWorkspace'||teacherCourseWorkspaceRequested()))await navigate(destination.name,destination.params);
 }
 async function load(){
  if(PREVIEW||!S.user||!routeOK())return;const route=S.route,actor=S.user.id,e=epoch();
  await S.loadMe?.();if(route!==S.route||actor!==S.user?.id||e!==epoch())return;await refresh();
 }
 return {view,load,action,dispose};
}
