// Dedicated localhost entry; no real config or browser persistent storage.
const $=id=>document.getElementById(id),nativeFetch=window.fetch.bind(window);
if(location.hostname!=='127.0.0.1'||window!==window.top)throw Error('local_journey_only');
const data=await nativeFetch('/journey/bootstrap').then(r=>{if(!r.ok)throw Error('local_service_unavailable');return r.json();}).catch(e=>{$('status').textContent='本机服务未连接。请从仓库根目录运行 node project/tests/journey/local-server.mjs --local，再打开 http://127.0.0.1:4186/journey.html。';throw e;});
if(data.capabilities?.courseSupport===true){$('role').append(new Option('授权运营（虚构隔离）','admin'));$('route').append(new Option('课程求助处理队列','supportQueue'),new Option('本人课程服务记录','supportCases'));$('fault').append(new Option('课程求助提交后丢回应','change_course_support'));}
if(data.capabilities?.supportWork===true){$('role').append(new Option('跟进运营（虚构隔离）','operator'));$('route').append(new Option('内部责任与跟进队列','supportWork'));$('fault').append(new Option('内部跟进保存后丢回应','change_support_work'));}
if(data.capabilities?.feedbackQueue===true){$('route').append(new Option('跨版本教师待反馈','feedbackQueue'));$('fault').append(new Option('指定原题反馈保存后丢回应','feedback_pending_homework'));}
if(data.capabilities?.learningNeeds===true)$('route').append(new Option('本人找老师学习需求','learningNeeds'));
if(data.capabilities?.courseVocabulary===true){$('route').append(new Option('\u8bfe\u7a0b\u6765\u6e90\u8bcd\u5361\u4e0e\u590d\u4e60','courseVocabulary'));$('fault').append(new Option('\u8bcd\u5361\u64cd\u4f5c\u540e\u4e22\u56de\u5e94','change_course_vocabulary'));}
if(data.capabilities?.teacherLevels===true){$('route').append(new Option('教师自报适教范围','teacherStudentLevels'),new Option('按学生水平找老师','teachers'));$('fault').append(new Option('适教声明保存后丢回应','save_teacher_student_levels'));}
if(data.capabilities?.lessonFiles===true)$('fault').append(new Option('附件上传后丢回应','publish_lesson_file'));
if(data.capabilities?.boardImages===true)$('fault').append(new Option('图片保存后丢回应','publish_board_image'));
if(data.capabilities?.classroomBoard===true)$('route').append(new Option('课堂内共享画板（模拟RTC）','classroom'));
if(data.capabilities?.whiteboard===true){$('route').append(new Option('本课共享画板','whiteboard'));$('fault').append(new Option('画板提交后丢回应','append_lesson_board'));}
if(data.capabilities?.documentArchive===true)$('route').append(new Option('跨课程已发布教学文档档案','documentArchive'));
if(data.capabilities?.lessonDocuments===true){$('route').append(new Option('教师发布教学文档与学生阅读','lessonDocuments'));$('fault').append(new Option('教学文档发布后丢回应','publish_lesson_document'));}
if(data.capabilities?.noteAutosave===true){$('route').append(new Option('本课共享笔记自动保存','noteAutosave'));$('fault').append(new Option('共享笔记保存后丢回应','save_note_autosave'));}
if(data.capabilities?.opsOrderSearch===true)$('route').append(new Option('运营原订单检索','opsOrders'));
if(data.capabilities?.fileReports===true){$('route').append(new Option('正式工作区：原附件举报处置','fileReportsOps'));$('fault').append(new Option('附件处理提交后丢回应','change_lesson_file_report'));}
if(data.capabilities?.reviewSafety===true){$('route').append(new Option('本人评价与申诉','reviewReports'),new Option('评价运营处理','reviewReportsOps'));$('fault').append(new Option('评价处理保存后丢回应','change_review_report'));}
const memory=new Map();let role='student',busy=false,pending=0,opened=0;
function controls(){for(const e of document.querySelectorAll('button,select'))e.disabled=busy||pending>0;}

const storage=Object.freeze({getItem:k=>memory.get(String(k))??null,setItem:(k,v)=>{memory.set(String(k),String(v));},removeItem:k=>{memory.delete(String(k));},clear:()=>memory.clear(),key:i=>[...memory.keys()][i]??null,get length(){return memory.size;}});
const report=value=>{$('status').textContent=value;};
async function call(path,body,token=data.identities[role].token,drop=''){
 pending++;controls();try{const response=await nativeFetch(path,{method:'POST',headers:{'Content-Type':'application/json','x-til7-journey':data.nonce,Authorization:'Bearer '+token,...(drop?{'x-til7-drop-ack':drop}:{})},body:JSON.stringify(body)});
 const result=await response.json();if(!response.ok)throw Error(typeof result.error==='string'?result.error:result.error?.message||'local_request_failed');return result;}finally{pending--;controls();}
}
window.til7Journey=Object.freeze({
 run:data.run,storage,
 context:()=>({virtualOrigin:data.virtualOrigin,capabilities:data.capabilities,...data.identities[role],role}),
 call,
 consumeFault(name){if($('fault').value!==name)return '';const v=$('fault').value;$('fault').value='';report('已启用一次成功后丢回应；请从实际页面查询原请求。');return v;},
 report
});
function open(){if(busy||pending)return;const name=$('route').value;let path=name;if(name==='whiteboard'||name==='classroom'){const id=$('booking').value;if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(id)){report('请先读取共享数据库证据并选择原课程，再打开本课画板。');return;}path+='/'+id;}role=$('role').value;memory.set('til7_role',JSON.stringify(role==='teacher'?'teacher':'student'));memory.set('til7_lang',JSON.stringify('zh'));$('site').src='journey-app.html?open='+data.run+'-'+(++opened)+'#/'+path;report('正在打开虚构'+(role==='teacher'?'老师':'学生')+'的实际页面；数据仍为同一数据库。');}
function options(id,rows,label){const previous=$(id).value;$(id).replaceChildren(new Option('请选择原记录',''),...rows.map(r=>new Option(label(r),r.id)));if(rows.some(r=>r.id===previous))$(id).value=previous;}
async function evidence(){const value=await call('/journey/evidence',{});$('proof').textContent=JSON.stringify(value,null,2);options('intent',value.intents,r=>r.id.slice(0,8)+' · '+r.status+' · '+(r.amount_minor/100).toFixed(2));options('booking',value.lessons.filter(r=>r.status==='confirmed'),r=>r.id.slice(0,8)+' · '+r.duration_min+'分钟 · '+r.status);return value;}
async function action(fn){if(busy||pending)return;busy=true;controls();try{await fn();await evidence();report('本机操作已完成，证据已刷新。实际页面请显式重新读取或打开。');}catch(e){report('未确认操作：'+e.message+'。请读取原记录核对。');}finally{busy=false;controls();}}
$('open').onclick=open;$('evidence').onclick=()=>action(async()=>{});
$('paid').onclick=()=>action(async()=>{if(!$('intent').value)throw Error('select_intent');await call('/journey/sandbox-paid',{intent:$('intent').value});});
if(data.capabilities?.paymentEvents){$('negative-events').hidden=false;for(const status of ['failed','closed'])$(status).onclick=()=>action(async()=>{if(!$('intent').value)throw Error('select_intent');await call('/journey/sandbox-event',{intent:$('intent').value,status});});}
if(data.capabilities?.classroomNotices){$('room-observation').hidden=false;$('room-started').onclick=()=>action(async()=>{if(!$('booking').value)throw Error('select_booking');await call('/journey/room-started',{booking:$('booking').value});});}
for(const phase of ['lobby','ended'])$(phase).onclick=()=>action(async()=>{if(!$('booking').value)throw Error('select_booking');await call('/journey/time',{booking:$('booking').value,phase});});
open();

if(data.capabilities?.vocabLifecycle===true)$('fault').append(new Option('\u8bcd\u5361\u66f4\u6b63\u5f52\u6863\u540e\u4e22\u56de\u5e94','manage_course_vocabulary'));
