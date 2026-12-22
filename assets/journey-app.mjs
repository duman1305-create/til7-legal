// Test transport around the unchanged actual app. No CDN, real auth or external requests.
const host=window.parent.til7Journey;
if(location.hostname!=='127.0.0.1'||window===window.parent||!host)throw Error('local_journey_parent_required');
const {id,token,role,virtualOrigin,capabilities}=host.context(),session={access_token:token,user:{id,email:role+'@example.invalid'}};
Object.defineProperty(window,'localStorage',{value:host.storage,configurable:false});
const nativeFetch=window.fetch.bind(window);
window.fetch=async(input,init={})=>{
 const url=new URL(typeof input==='string'?input:input.url,location.href);
 if(url.origin===location.origin){if(!url.pathname.startsWith('/assets/'))throw Error('local_app_network_blocked');return nativeFetch(input,init);}
 if(url.origin!==virtualOrigin||url.search||url.hash||init.method!=='POST')throw Error('local_app_network_blocked');
 const headers=new Headers(init.headers);if(headers.get('authorization')!=='Bearer '+token)throw Error('not_authenticated');
 const args=JSON.parse(init.body),rpc=/^\/rest\/v1\/rpc\/([a-z_]+)$/.exec(url.pathname);let data;
 if(rpc)data=await host.call('/journey/rpc',{name:rpc[1],args},token,host.consumeFault(rpc[1]));
 else if(['/payments/prepare','/payments/status','/payments/lookup','/payments/history'].includes(url.pathname)){
  data=await host.call('/journey/payment',{path:url.pathname,input:args},token,host.consumeFault(url.pathname));return new Response(JSON.stringify(data.body),{status:data.status,headers:{'Content-Type':'application/json'}});
 }else if(capabilities?.boardImages===true&&['/board-images/publish','/board-images/content'].includes(url.pathname)){data=await host.call('/journey/board-images',{path:url.pathname,input:args},token,url.pathname==='/board-images/publish'?host.consumeFault('publish_board_image'):undefined);return new Response(JSON.stringify(data.body),{status:data.status,headers:{'Content-Type':'application/json'}});
 }else if(capabilities?.lessonFiles===true&&['/lesson-files/publish','/lesson-files/content'].includes(url.pathname)){data=await host.call('/journey/lesson-files',{path:url.pathname,input:args},token,url.pathname==='/lesson-files/publish'?host.consumeFault('publish_lesson_file'):undefined);return new Response(JSON.stringify(data.body),{status:data.status,headers:{'Content-Type':'application/json'}});
 }else throw Error('local_app_network_blocked');
 return new Response(JSON.stringify(data.data),{status:200,headers:{'Content-Type':'application/json'}});
};
const sdk={
 auth:{getSession:async()=>({data:{session}}),getUser:async()=>({data:{user:session.user}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>{throw Error('local_use_identity_selector');}},
 async rpc(name,args={}){try{return await host.call('/journey/rpc',{name,args},token,host.consumeFault(name));}catch(e){return {data:null,error:{message:e.message}};}},
 from(table){const filters={};let single=false;const query={select(){return query;},eq(k,v){filters[k]=v;return query;},order(){return query;},limit(){return query;},single(){single=true;return query;},maybeSingle(){single=true;return query;},then(ok,no){return host.call('/journey/query',{table,filters},token).then(r=>single?{data:r.data[0]??null,error:null}:r).catch(e=>({data:null,error:{message:e.message}})).then(ok,no);}};return query;},
 channel(){const channel={on(){return channel;},subscribe(fn){queueMicrotask(()=>fn('CLOSED'));return channel;}};return channel;},removeChannel:async()=>{}
};
window.supabase={createClient:(origin)=>{if(origin!==virtualOrigin)throw Error('invalid_fixture_origin');return sdk;}};
window.TIL7_CONFIG={SUPABASE_URL:virtualOrigin,SUPABASE_ANON_KEY:'sb_publishable_local_journey',PAYMENTS:{enabled:true,environment:'isolated',apiOrigin:virtualOrigin},LESSON_CANCELLATION_OUTCOME:{enabled:true,environment:'isolated'},ACCOUNT_HISTORY:{enabled:true,environment:'isolated'},TEACHER_INCOME:{enabled:true,environment:'isolated'},TOPUP_NOTE:{zh:'请使用外层明确标注的沙盒入账演练；不接受任何真实转账。',en:'Local sandbox only. No real transfer.'}};
if(capabilities?.orderCopy===true)window.TIL7_CONFIG.LESSON_ORDER_COPY={enabled:true,environment:'isolated'};
if(capabilities?.planCompletion===true)window.TIL7_CONFIG.REVIEW_PLAN_COMPLETION={enabled:true,environment:'isolated'};
if(capabilities?.studentCourseWorkspace===true)window.TIL7_CONFIG.STUDENT_COURSE_WORKSPACE={enabled:true,environment:'isolated'};
if(capabilities?.lessonCalendar===true)window.TIL7_CONFIG.LESSON_CALENDAR={enabled:true,environment:'isolated'};
if(capabilities?.studentCourses===true)window.TIL7_CONFIG.STUDENT_COURSES={enabled:true,environment:'isolated'};
if(capabilities?.teacherStudentCourses===true)window.TIL7_CONFIG.TEACHER_STUDENT_COURSES={enabled:true,environment:'isolated'};
if(capabilities?.teacherStudentDirectory===true)window.TIL7_CONFIG.TEACHER_STUDENT_DIRECTORY={enabled:true,environment:'isolated'};
if(capabilities?.studentFeedback===true)window.TIL7_CONFIG.STUDENT_FEEDBACK={enabled:true,environment:'isolated'};
if(capabilities?.teacherDay===true)window.TIL7_CONFIG.TEACHER_DAY={enabled:true,environment:'isolated'};
if(capabilities?.teacherCourseWorkspace===true)window.TIL7_CONFIG.TEACHER_COURSE_WORKSPACE={enabled:true,environment:'isolated'};
if(capabilities?.teacherUnsettled===true)window.TIL7_CONFIG.TEACHER_UNSETTLED={enabled:true,environment:'isolated'};
if(capabilities?.statementCase===true)window.TIL7_CONFIG.LESSON_STATEMENT_CASE={enabled:true,environment:'isolated'};
if(capabilities?.lessonStatement===true)window.TIL7_CONFIG.LESSON_STATEMENT={enabled:true,environment:'isolated'};
if(capabilities?.paymentEventHistory===true)window.TIL7_CONFIG.PAYMENT_EVENT_HISTORY={enabled:true,environment:'isolated'};
if(capabilities?.lessonRequestHistory===true)window.TIL7_CONFIG.LESSON_REQUEST_HISTORY={enabled:true,environment:'isolated'};
if(capabilities?.packUsage===true)window.TIL7_CONFIG.PACK_USAGE={enabled:true,environment:'isolated'};
if(capabilities?.lessonSupport===true)window.TIL7_CONFIG.LESSON_SUPPORT={enabled:true,environment:'isolated'};
if(capabilities?.lessonRecords===true)window.TIL7_CONFIG.LESSON_RECORDS={enabled:true,environment:'isolated'};
if(capabilities?.teacherTrust===true)window.TIL7_CONFIG.TEACHER_TRUST={enabled:true,environment:'isolated'};
if(capabilities?.reviewSafety===true)window.TIL7_CONFIG.REVIEW_SAFETY={enabled:true,environment:'isolated'};
if(capabilities?.opsOrderSearch===true)window.TIL7_CONFIG.OPS_ORDER_SEARCH={enabled:true,environment:'isolated'};
if(capabilities?.fileReports===true)window.TIL7_CONFIG.LESSON_FILE_REPORTS={enabled:true,environment:'isolated'};
if(capabilities?.lessonFiles===true)window.TIL7_CONFIG.LESSON_FILES={enabled:true,environment:'isolated',apiOrigin:virtualOrigin};
if(capabilities?.boardImages===true)window.TIL7_CONFIG.WHITEBOARD_IMAGES={enabled:true,environment:'isolated',apiOrigin:virtualOrigin};
if(capabilities?.whiteboard===true)window.TIL7_CONFIG.WHITEBOARD={enabled:true,environment:'isolated'};
if(capabilities?.documentArchive===true)window.TIL7_CONFIG.DOCUMENT_ARCHIVE={enabled:true,environment:'isolated'};
if(capabilities?.lessonDocuments===true)window.TIL7_CONFIG.LESSON_DOCUMENTS={enabled:true,environment:'isolated'};
if(capabilities?.noteAutosave===true)window.TIL7_CONFIG.NOTE_AUTOSAVE={enabled:true,environment:'isolated'};
if(capabilities?.noteHistory===true)window.TIL7_CONFIG.NOTE_HISTORY={enabled:true,environment:'isolated'};
if(capabilities?.feedbackQueue===true)window.TIL7_CONFIG.FEEDBACK_QUEUE={enabled:true,environment:'isolated'};
if(capabilities?.supportWork===true)window.TIL7_CONFIG.SUPPORT_WORK={enabled:true,environment:'isolated'};
if(capabilities?.courseSupport===true)window.TIL7_CONFIG.COURSE_SUPPORT={enabled:true,environment:'isolated'};
if(capabilities?.vocabLifecycle===true)window.TIL7_CONFIG.COURSE_VOCABULARY_LIFECYCLE={enabled:true,environment:'isolated'};
if(capabilities?.courseVocabulary===true)window.TIL7_CONFIG.COURSE_VOCABULARY={enabled:true,environment:'isolated'};
if(capabilities?.teacherLevels===true)window.TIL7_CONFIG.TEACHER_STUDENT_LEVELS={enabled:true,environment:'isolated'};
if(capabilities?.learningNeeds===true)window.TIL7_CONFIG.LEARNING_NEEDS={enabled:true,environment:'isolated'};
if(capabilities?.courseGoals===true)window.TIL7_CONFIG.LEARNING_GOALS={enabled:true,environment:'isolated'};
if(capabilities?.study===true){window.TIL7_CONFIG.REVIEW_PLAN_HISTORY={enabled:true,environment:'isolated'};window.TIL7_CONFIG.REVIEW_QUEUE={enabled:true,environment:'isolated'};}
try{if(capabilities?.checkinSources===true)window.TIL7_CONFIG.GOAL_CHECKINS={enabled:true,environment:'isolated'};
await import('./app.mjs');host.report('实际页面已接入共享隔离数据库 · '+role+'。');}catch(e){document.getElementById('app').textContent='本机页面加载失败：'+e.message;host.report('本机页面加载失败：'+e.message);}
