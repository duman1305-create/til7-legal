import {createWebBookingWorkspace} from './booking-workspace-web.mjs';
import {bookingWorkspaceBusy,bookingWorkspaceRetired,subscribeBookingWorkspace,bookingWorkspaceRefusal} from './bookingWorkspace.mjs';
import {dateScheduleView as originalDateScheduleView} from './date-schedule.mjs';
import {dateBatchView as originalDateBatchView} from './date-batch-view.mjs';
import {createTeacherDateHost} from './teacher-date-host.mjs';
import {createWebNotificationArchivePanel} from './notification-archive-panel.mjs';
import {createWebLessonRatingPanel} from './lesson-rating-panel.mjs';
import {createWebBookingFunding} from './booking-funding-web.mjs';
import {createWebStudentCoursesPanel} from './student-courses-panel.mjs';
import {createWebTeacherStudentCoursesPanel} from './teacher-student-courses-panel.mjs';
import {createWebTeacherStudentDirectoryPanel} from './teacher-student-directory-panel.mjs';
import {createWebStudentFeedbackPanel} from './student-feedback-panel.mjs';
import {createWebTeacherDayPanel} from './teacher-day-panel.mjs';
import {createWebLessonOrderCopyPanel} from './lesson-order-copy-panel.mjs';
import {createWebPlanCompletionPanel} from './review-plan-completion-panel.mjs';
import {createWebStudentCourseWorkspacePanel} from './student-course-workspace-panel.mjs';
import {createWebLessonCalendarPanel} from './lesson-calendar-panel.mjs';
import {calendarID} from './lessonCalendar.mjs';
import {createWebTeacherCourseWorkspacePanel} from './teacher-course-workspace-panel.mjs';
import {createWebStatementCasePanel} from './statement-case-panel.mjs';
import {createProfileProposalSession} from './teacherProfileProposalRuntime.mjs';
import {statementSource} from './lessonStatement.mjs';
import {createWebLessonStatementPanel} from './lesson-statement-panel.mjs';
import {paymentUUID} from './paymentRecovery.mjs';
import {createWebPaymentEventHistoryPanel} from './payment-event-history-panel.mjs';
import {createWebLessonRequestHistoryPanel} from './lesson-request-history-panel.mjs';
import {createWebPackUsagePanel} from './pack-usage-panel.mjs';
import {createWebLessonSupportPanel} from './lesson-support-panel.mjs';
import {createWebLessonRecordsPanel} from './lesson-records-panel.mjs';
import {createWebTeacherTrustPanel} from './teacher-trust-panel.mjs';
import {createWebReviewReportsPanel} from './review-reports-panel.mjs';
import {createWebCourseVocabularyPanel} from './course-vocabulary-panel.mjs';
import {attachStudentLevels} from './teacherStudentLevels.mjs';
import {createWebTeacherStudentLevelsPanel} from './teacher-student-levels-panel.mjs';
import {classroomMediaBusy} from './classroom-livekit.mjs';
import {patchClassroomPage} from './classroom-dom.mjs';
import {createWebLessonWhiteboardPanel} from './lesson-whiteboard-panel.mjs';
import {createWebDocumentArchivePanel} from './document-archive-panel.mjs';
import {createWebLessonDocumentsPanel} from './lesson-documents-panel.mjs';
import {createWebCourseFilesPage} from './course-files-page.mjs';
import {createWebFileReportsPanel} from './lesson-file-reports-panel.mjs';
import {createWebLessonFilesPanel} from './lesson-files-panel.mjs';
import {createWebNoteAutosavePanel} from './note-autosave-panel.mjs';
import {createWebOpsOrderSearchPanel} from './ops-order-search-panel.mjs';
import {createWebNoteHistoryPanel} from './note-history-panel.mjs';
import {createWebFeedbackQueuePanel} from './feedback-queue-panel.mjs';
import {createWebSupportWorkPanel} from './support-work-panel.mjs';
import {goalID} from './learningGoalsProtocol.mjs';
import {createWebCourseSupportPanel} from './course-support-panel.mjs';
import {createWebLearningNeedsPanel} from './learning-needs-panel.mjs';
import {createWebCourseMessagesPanel} from './course-messages-panel.mjs';
import {createWebMessageStore} from './course-message-store.mjs';
import {createWebVocabularyPanel} from './vocabulary-panel.mjs';
import {createWebBookingJournal,recoveredBooking,bookingBackend,bookingAcknowledgement} from './booking-journal.mjs';
import {createWebLessonCancellationOutcomeService} from './lessonCancellationOutcomeWebService.mjs';
import {createWebLessonCancellationOutcomeHost} from './lessonCancellationOutcomeWebHost.mjs';
import {createWebAccountHistoryPanel} from './account-history-panel.mjs';
import {createWebTeacherUnsettledPanel} from './teacher-unsettled-panel.mjs';
import {createRecentTutorHistory} from './recentTutors.mjs';
import {createTeacherOnboardingTasks,onboardingTaskKeys} from './teacherOnboardingTasks.mjs';
import {createWebTeacherIncomePanel} from './teacher-income-panel.mjs';
import {createWebReviewPlanHistoryPanel} from './review-plan-history-panel.mjs';
import {createWebReviewQueuePanel} from './review-queue-panel.mjs';
import {createWebGoalCheckinsPanel} from './goal-checkins-panel.mjs';
import {createWebLearningGoalsPanel} from './learning-goals-panel.mjs';
import {createSubscriptionPriceReviewPage} from './subscriptionPriceReviewPage.mjs';
import {webSubscriptionPriceReviewClient} from './subscription-price-review-runtime-web.mjs';
import {createTeacherProfileOwnerFeedbackPage} from './teacherProfileOwnerFeedbackPage.mjs';
import {webTeacherProfileOwnerFeedbackClient} from './teacher-profile-owner-feedback-runtime-web.mjs';
import {createTeacherProfilePublicationPage} from './teacherProfilePublicationPage.mjs';
import {webTeacherProfilePublicationClient} from './teacher-profile-publication-runtime-web.mjs';
import {createTeacherProfileReviewPage} from './teacherProfileReviewPage.mjs';
import {webTeacherProfileCaseClient} from './teacher-profile-case-runtime-web.mjs';
import {createTeacherProfileProposalPage} from './teacherProfileProposalPage.mjs';
import {webTeacherProfileProposal} from './teacher-profile-proposal-runtime-web.mjs';
import {createTeacherProfileWorkspace} from './teacherProfileWorkspace.mjs';
import {createWebTeacherProfileHistory} from './teacher-profile-history-web.mjs';
import {createWebTeacherProfileEditor} from './teacher-profile-editor-web.mjs';
import {createTeacherProfilePage} from './teacherProfilePage.mjs';
import {createWebTeacherFollowup} from './teacher-followup-web.mjs';
import {createWebMaterialReconciliation} from './teacher-material-reconcile-web.mjs';
import {createWebTeacherMaterials} from './teacher-material-web.mjs';
import {TUTOR_RULES} from './teacher-rules.mjs';
import {createWebTeacherOnboarding} from './teacher-onboarding-web.mjs';
import {createWebTutorReviewActions} from './tutor-review-actions.mjs';
import {createWebMaterialPreview} from './teacher-material-preview-web.mjs';
import {createWebPayment} from './payment-web.mjs';
import {createPaymentCheckout,parseAmountYuan,paymentCheckoutEnabled} from './paymentCheckout.mjs';import {createPaymentTransport} from './paymentTransport.mjs';import {paymentCheckoutView} from './payment-checkout-view.mjs';import {paymentRefundsView} from './payment-refunds-view.mjs';import {teacherPerformanceEnabled,parseTeacherPerformance,teacherPerformanceLines} from './teacherPerformance.mjs';import {publicMaterialsEnabled,parseLessonPublicMaterials,parseCatalog,publicMaterialAttribution,publicMaterialNotice} from './lessonPublicMaterials.mjs';
import {createDateBatch} from './date-batch.mjs';
import {accountStamp,dateKey,dayIndex,displayZone} from './accountTimezone.mjs';
import {readAccountSettings} from './accountSettings.mjs';
import {applyRouteMetadata} from './seo-metadata.mjs';
import {focusFirstMobileMenuLinkOnTab,focusRouteHeading,keepFocusedPageElementVisible,keepFocusedWorkspaceLinkVisible} from './workspace-nav-focus.mjs';

'use strict';
import {createDateEditor} from './date-schedule.mjs?v=20261011-dates';
import {PLATFORM_ROUTES} from './platform-model.mjs?v=20261014-journal80';
import {subscribeMessageChanges} from './message-history.mjs';
import {createPlatform} from './platform.mjs?v=20261014-resources102';
import {createWebClassroom} from './classroom-web.mjs';
import {I} from './messages.mjs?v=20261014-journal80';
import {DEFAULT_FILTERS,parseRoute,routeHash,futureSlots} from './core.mjs?v=20261014-journal80';
import {createSiteClient} from './client.mjs';
import {createCatalogue} from './catalogue.mjs?v=20261011-timezone';
import {teacherPrice,creditBatches,bookingQuote,bookingRequest,isWebContract} from './booking.mjs';
import {createStudentViews} from './student.mjs?v=20261014-journal80';
import {authCallback,clearAuthCallback,authError,authErrorField,createAuthActions,createAuthViews} from './auth.mjs';
import {normalizeAvailability,toggleAvailability,availabilityChanged,availabilitySnapshot,mergeAvailability,teacherProfileInput,createTeacherViews} from './teacher.mjs?v=20261014-journal80';
const callback=authCallback(location.href);
const CFG=window.TIL7_CONFIG||{};
const BOOKING_BACKEND=CFG.SUPABASE_URL;
const PREVIEW=location.pathname.endsWith('/preview.html')&&['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const connection=PREVIEW?{client:(await import('../preview/data.mjs?v=20261014-journal80')).createPreviewClient(location.search),issue:null}:await createSiteClient({...CFG,SUPABASE_URL:BOOKING_BACKEND});
const sb=connection.client;
const READY=!!sb;
/* ---------- i18n (zh / en) ---------- */

/* ---------- state ---------- */
const store={
  get(k,d){try{const v=localStorage.getItem('til7_'+k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem('til7_'+k,JSON.stringify(v))}catch(e){}}
};
let dateEditor=null,dateBatch=null;
function dateScheduleView(state,esc){teacherDates.sync();return teacherDates.decorate(originalDateScheduleView(state,esc),'single');}
function dateBatchView(state,esc){teacherDates.sync();return teacherDates.decorate(originalDateBatchView(state,esc),'batch');}

const S={
  lang:['zh','en'].includes(store.get('lang',''))?store.get('lang','zh'):'zh',
  cur:['CNY','USD','KZT'].includes(store.get('cur',''))?store.get('cur','CNY'):'CNY',role:store.get('role','student'),
  cfg:null,user:null,profile:null,bal:{wallet:0,escrow:0,earnings:0},
  credits:[],packs:[],payments:[],bookingReady:false,profileBusy:false,teachers:[],slots:{},teachersAt:0,reviews:[],bookings:[],ledger:[],
  me:null,myLangs:{},availability:[],savedAvailability:[],teacherBusy:false,teacherNotice:'',teacherTab:'schedule',teacherContract:false,availabilityVersion:'',availabilityTimezone:'',availabilityRemote:null,admin:null,
  route:{name:'home',params:{}},filters:{...DEFAULT_FILTERS},resultPage:1,menuOpen:false,connected:READY,
  dayTab:null,modal:null,after:null,loading:false,error:null,adminTab:'apps'
};
let authEpoch=0,authBooted=false;
let teacherLeaveFrame=0;
const teacherDates=createTeacherDateHost({S,epoch:()=>authEpoch,config:()=>CFG.TEACHER_DATE_WORKSPACE,backend:()=>CFG.SUPABASE_URL,key:()=>CFG.SUPABASE_ANON_KEY,client:()=>sb,fetch:()=>globalThis.fetch,preview:PREVIEW,rpc,render:()=>{if(!S.loading)render();}});
const ACCOUNT_HISTORY_BACKEND=CFG.SUPABASE_URL;
let accountHistoryPanel=null,accountHistoryBinding=null;
function disposeAccountHistory(){accountHistoryPanel?.close();accountHistoryPanel=null;accountHistoryBinding=null;}
function mountAccountHistory(){
 const root=document.getElementById('account-history-root'),config=CFG.ACCOUNT_HISTORY;
 if(!root||PREVIEW||!S.user||S.loading||config?.enabled!==true||CFG.SUPABASE_URL!==ACCOUNT_HISTORY_BACKEND){disposeAccountHistory();return;}
 const actor=S.user.id,route=S.route,epoch=authEpoch;let historyVisible=document.visibilityState==='visible';
 if(!accountHistoryBinding||accountHistoryBinding.actor!==actor||accountHistoryBinding.route!==route||accountHistoryBinding.epoch!==epoch||accountHistoryBinding.config!==config){disposeAccountHistory();accountHistoryBinding={actor,route,epoch,config};accountHistoryPanel=createWebAccountHistoryPanel({orderCopySource:()=>({actor:S.user?.id,route:S.route,name:S.route.name,params:S.route.params,id:S.route.params?.id,role:S.role,key:CFG.SUPABASE_ANON_KEY,client:sb,auth:sb?.auth,epoch:authEpoch,flag:CFG.LESSON_ORDER_COPY,enabled:CFG.LESSON_ORDER_COPY?.enabled,environment:CFG.LESSON_ORDER_COPY?.environment}),orderCopyEnabled:()=>!PREVIEW&&S.user?.id===actor&&S.route===route&&authEpoch===epoch&&S.role==='student'&&CFG.LESSON_ORDER_COPY?.enabled===true&&CFG.LESSON_ORDER_COPY.environment==='isolated',openOrderCopy:id=>{if(S.user?.id===actor&&S.route===route&&authEpoch===epoch&&CFG.ACCOUNT_HISTORY===config&&CFG.SUPABASE_URL===ACCOUNT_HISTORY_BACKEND&&CFG.LESSON_ORDER_COPY?.enabled===true&&CFG.LESSON_ORDER_COPY.environment==='isolated'&&S.role==='student')void navigate('lessonOrderCopy',{id});},paymentEventsEnabled:()=>S.role!=='teacher'&&CFG.PAYMENT_EVENT_HISTORY?.enabled===true&&CFG.PAYMENT_EVENT_HISTORY.environment==='isolated',openPaymentEvents:id=>{if(S.user?.id===actor&&S.route===route&&authEpoch===epoch&&CFG.ACCOUNT_HISTORY===config&&CFG.SUPABASE_URL===ACCOUNT_HISTORY_BACKEND&&CFG.PAYMENT_EVENT_HISTORY?.enabled===true&&CFG.PAYMENT_EVENT_HISTORY.environment==='isolated'&&S.role!=='teacher')void navigate('paymentEvents',{id});},requestHistoryEnabled:()=>route.name==='lessonOrder'&&S.role!=='teacher'&&CFG.LESSON_REQUEST_HISTORY?.enabled===true&&CFG.LESSON_REQUEST_HISTORY.environment==='isolated',openRequestHistory:id=>{if(S.user?.id===actor&&S.route===route&&route.name==='lessonOrder'&&route.params?.id===id&&authEpoch===epoch&&CFG.ACCOUNT_HISTORY===config&&CFG.SUPABASE_URL===ACCOUNT_HISTORY_BACKEND&&CFG.LESSON_REQUEST_HISTORY?.enabled===true&&CFG.LESSON_REQUEST_HISTORY.environment==='isolated'&&S.role!=='teacher')void navigate('lessonRequests',{id});},packUsageEnabled:()=>S.role!=='teacher'&&CFG.PACK_USAGE?.enabled===true&&CFG.PACK_USAGE.environment==='isolated',openPackUsage:id=>{if(S.user?.id===actor&&S.route===route&&authEpoch===epoch&&CFG.ACCOUNT_HISTORY===config&&CFG.SUPABASE_URL===ACCOUNT_HISTORY_BACKEND&&CFG.PACK_USAGE?.enabled===true&&CFG.PACK_USAGE.environment==='isolated'&&S.role!=='teacher')void navigate('packUsage',{id});},document,config,actor,...(route.name==='lessonOrder'?{bookingId:route.params.id}:{}),backendOrigin:ACCOUNT_HISTORY_BACKEND,language:()=>S.lang,active:()=>S.user?.id===actor&&S.route===route&&authEpoch===epoch&&CFG.ACCOUNT_HISTORY===config&&CFG.SUPABASE_URL===ACCOUNT_HISTORY_BACKEND,visible:()=>historyVisible&&document.visibilityState==='visible',resolve:()=>sb,subscribeVisibility:fn=>{const visibility=()=>{historyVisible=document.visibilityState==='visible';fn();},hide=()=>{historyVisible=false;fn();},show=()=>{historyVisible=document.visibilityState==='visible';fn();};document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',hide);window.addEventListener('pageshow',show);return()=>{document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',hide);window.removeEventListener('pageshow',show);};}});}
 accountHistoryPanel.mount(root);
}
const LESSON_ORDER_COPY_BACKEND=CFG.SUPABASE_URL;
let lessonOrderCopyPanel=null,lessonOrderCopyBinding=null;const retiringOrderCopies=new Set();
function orderCopyBusy(){for(const p of retiringOrderCopies)if(!p.state.busy)retiringOrderCopies.delete(p);return !!lessonOrderCopyPanel?.state.busy||retiringOrderCopies.size>0;}
function disposeLessonOrderCopy(){if(lessonOrderCopyPanel?.state.busy)retiringOrderCopies.add(lessonOrderCopyPanel);lessonOrderCopyPanel?.close();lessonOrderCopyPanel=null;lessonOrderCopyBinding=null;}
function mountLessonOrderCopy(){
 const root=document.getElementById('lesson-order-copy-root'),flag=CFG.LESSON_ORDER_COPY,route=S.route,params=route.params,booking=params?.id,actor=S.user?.id,role=S.role,client=sb,auth=sb?.auth,key=CFG.SUPABASE_ANON_KEY,epoch=authEpoch;
 if(!root||PREVIEW||S.loading||S.error||typeof auth?.getSession!=='function'||typeof auth?.onAuthStateChange!=='function'||role!=='student'||!goalID(actor)||!goalID(booking)||route.name!=='lessonOrderCopy'||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==LESSON_ORDER_COPY_BACKEND){disposeLessonOrderCopy();return;}
 const incoming={actor,role,route,params,booking,client,auth,key,epoch,flag,enabled:flag.enabled,environment:flag.environment};
 if(!lessonOrderCopyBinding||Object.keys(incoming).some(k=>incoming[k]!==lessonOrderCopyBinding[k])){disposeLessonOrderCopy();lessonOrderCopyBinding=incoming;let shown=document.visibilityState==='visible';
 const active=()=>lessonOrderCopyBinding===incoming&&!S.loading&&!S.error&&route.name==='lessonOrderCopy'&&S.user?.id===actor&&S.route===route&&S.route.params===params&&params?.id===booking&&S.role===role&&authEpoch===epoch&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===LESSON_ORDER_COPY_BACKEND&&CFG.SUPABASE_ANON_KEY===key&&CFG.LESSON_ORDER_COPY===flag&&flag.enabled===true&&flag.environment==='isolated';
 const visible=()=>shown&&document.visibilityState==='visible';lessonOrderCopyPanel=createWebLessonOrderCopyPanel({document,window,actor,booking,resolve:()=>sb,active,visible,onSettled:()=>{orderCopyBusy();render();}});
 const hide=()=>{shown=false;},show=()=>{shown=document.visibilityState==='visible';};window.addEventListener('blur',hide);window.addEventListener('pagehide',hide);window.addEventListener('focus',show);window.addEventListener('pageshow',show);const close=lessonOrderCopyPanel.close;lessonOrderCopyPanel.close=()=>{window.removeEventListener('blur',hide);window.removeEventListener('pagehide',hide);window.removeEventListener('focus',show);window.removeEventListener('pageshow',show);close();};
 }
 lessonOrderCopyPanel.mount(root);
}
const LESSON_CALENDAR_BACKEND=CFG.SUPABASE_URL;
let lessonCalendarPanel=null,lessonCalendarBinding=null;
function disposeLessonCalendar(){lessonCalendarPanel?.close();lessonCalendarPanel=null;lessonCalendarBinding=null;}
function mountLessonCalendar(){
 const root=document.getElementById('lesson-calendar-root'),flag=CFG.LESSON_CALENDAR,route=S.route,params=route.params,booking=params?.id,actor=S.user?.id,role=S.role,client=sb,auth=sb?.auth,key=CFG.SUPABASE_ANON_KEY,epoch=authEpoch;
 if(!root||PREVIEW||S.loading||S.error||typeof auth?.getSession!=='function'||typeof auth?.onAuthStateChange!=='function'||!['student','teacher'].includes(role)||!calendarID(actor)||!calendarID(booking)||route.name!=='lessonCalendar'||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==LESSON_CALENDAR_BACKEND){disposeLessonCalendar();return;}
 const incoming={actor,role,route,params,booking,client,auth,key,epoch,flag,enabled:flag.enabled,environment:flag.environment};
 if(!lessonCalendarBinding||Object.keys(incoming).some(k=>incoming[k]!==lessonCalendarBinding[k])){disposeLessonCalendar();lessonCalendarBinding=incoming;let shown=document.visibilityState==='visible';
 const active=()=>lessonCalendarBinding===incoming&&!S.loading&&!S.error&&route.name==='lessonCalendar'&&S.user?.id===actor&&S.route===route&&S.route.params===params&&params?.id===booking&&S.role===role&&authEpoch===epoch&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===LESSON_CALENDAR_BACKEND&&CFG.SUPABASE_ANON_KEY===key&&CFG.LESSON_CALENDAR===flag&&flag.enabled===true&&flag.environment==='isolated';
 const visible=()=>shown&&document.visibilityState==='visible';lessonCalendarPanel=createWebLessonCalendarPanel({document,window,actor,booking,role,resolve:()=>sb,active,visible});
 const hide=()=>{shown=false;},show=()=>{shown=document.visibilityState==='visible';};window.addEventListener('blur',hide);window.addEventListener('pagehide',hide);window.addEventListener('focus',show);window.addEventListener('pageshow',show);const close=lessonCalendarPanel.close;lessonCalendarPanel.close=()=>{window.removeEventListener('blur',hide);window.removeEventListener('pagehide',hide);window.removeEventListener('focus',show);window.removeEventListener('pageshow',show);close();};
 }
 lessonCalendarPanel.mount(root);
}
const PLAN_COMPLETION_BACKEND=CFG.SUPABASE_URL;
let planCompletionPanel=null,planCompletionBinding=null;const retiringPlanCompletions=new Set();
function planCompletionBusy(){for(const p of retiringPlanCompletions)if(!p.state.busy)retiringPlanCompletions.delete(p);return !!planCompletionPanel?.state.busy||retiringPlanCompletions.size>0;}
function disposePlanCompletion(){if(planCompletionPanel?.state.busy)retiringPlanCompletions.add(planCompletionPanel);planCompletionPanel?.close();planCompletionPanel=null;planCompletionBinding=null;}
function planCompletionMayLeave(){return !planCompletionBusy()&&(!planCompletionPanel||planCompletionPanel.allowLeave());}
function planCompletionWarnLeave(){return planCompletionBusy()||!!planCompletionPanel?.shouldWarnLeave();}
function mountPlanCompletion(){const root=document.getElementById('review-plan-completion-root'),route=S.route,params=route.params,actor=S.user?.id,booking=params?.id,version=params?.planVersion,flag=CFG.REVIEW_PLAN_COMPLETION,client=sb,auth=sb?.auth,key=CFG.SUPABASE_ANON_KEY,epoch=authEpoch;
 if(!root||PREVIEW||S.loading||S.error||S.role!=='student'||route.name!=='reviewPlanCompletion'||!goalID(actor)||!goalID(booking)||!Number.isInteger(version)||version<1||version>2147483647||typeof auth?.getSession!=='function'||typeof auth?.onAuthStateChange!=='function'||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==PLAN_COMPLETION_BACKEND){disposePlanCompletion();return;}
 const incoming={route,params,actor,booking,version,flag,enabled:flag.enabled,environment:flag.environment,client,auth,key,epoch};if(!planCompletionBinding||Object.keys(incoming).some(k=>incoming[k]!==planCompletionBinding[k])){disposePlanCompletion();planCompletionBinding=incoming;
 const active=()=>planCompletionBinding===incoming&&S.route===route&&route.name==='reviewPlanCompletion'&&S.route.params===params&&params.id===booking&&params.planVersion===version&&S.user?.id===actor&&S.role==='student'&&!S.loading&&!S.error&&CFG.REVIEW_PLAN_COMPLETION===flag&&flag.enabled===true&&flag.environment==='isolated'&&CFG.SUPABASE_URL===PLAN_COMPLETION_BACKEND&&CFG.SUPABASE_ANON_KEY===key&&sb===client&&sb.auth===auth&&authEpoch===epoch;
 planCompletionPanel=createWebPlanCompletionPanel({document,window,actor,booking,version,resolve:()=>sb,active,visible:()=>document.visibilityState==='visible',blocked:()=>lessonStatementBusy()&&!planCompletionPanel?.state.busy,onSettled:()=>{planCompletionBusy();render();}});
 }planCompletionPanel.mount(root);
}
const STUDENT_COURSE_WORKSPACE_BACKEND=CFG.SUPABASE_URL;
let studentCourseWorkspacePanel=null,studentCourseWorkspaceBinding=null;
function disposeStudentCourseWorkspace(){studentCourseWorkspacePanel?.close();studentCourseWorkspacePanel=null;studentCourseWorkspaceBinding=null;}
function mountStudentCourseWorkspace(){
 const root=document.getElementById('student-course-workspace-root'),flag=CFG.STUDENT_COURSE_WORKSPACE,route=S.route,params=route.params,booking=params?.id,actor=S.user?.id,client=sb,auth=sb?.auth,key=CFG.SUPABASE_ANON_KEY,epoch=authEpoch;
 if(!root||PREVIEW||S.loading||S.error||S.role!=='student'||typeof auth?.getSession!=='function'||typeof auth?.onAuthStateChange!=='function'||!goalID(actor)||!goalID(booking)||route.name!=='studentCourseWorkspace'||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==STUDENT_COURSE_WORKSPACE_BACKEND){disposeStudentCourseWorkspace();return;}
 const incoming={actor,route,params,booking,client,auth,key,epoch,flag,enabled:flag.enabled,environment:flag.environment};
 if(!studentCourseWorkspaceBinding||Object.keys(incoming).some(k=>incoming[k]!==studentCourseWorkspaceBinding[k])){disposeStudentCourseWorkspace();studentCourseWorkspaceBinding=incoming;let shown=document.visibilityState==='visible';
 const active=()=>studentCourseWorkspaceBinding===incoming&&!S.loading&&!S.error&&route.name==='studentCourseWorkspace'&&S.user?.id===actor&&S.route===route&&S.route.params===params&&params?.id===booking&&S.role==='student'&&authEpoch===epoch&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===STUDENT_COURSE_WORKSPACE_BACKEND&&CFG.SUPABASE_ANON_KEY===key&&CFG.STUDENT_COURSE_WORKSPACE===flag&&flag.enabled===true&&flag.environment==='isolated';
 const visible=()=>shown&&document.visibilityState==='visible';const feature=name=>CFG[name]?.enabled===true&&CFG[name].environment==='isolated';const onwardEnabled=name=>active()&&(['teacher','review','homework','homeworkHistory','reviewPlan','courseMessages','courseGoals'].includes(name)||name==='reviewPlanCompletion'&&feature('REVIEW_PLAN_COMPLETION')||name==='noteHistory'&&feature('NOTE_HISTORY')||name==='lessonCancel'&&typeof sameCourseCancelEnabled==='function'&&sameCourseCancelEnabled());
 studentCourseWorkspacePanel=createWebStudentCourseWorkspacePanel({document,window,actor,booking,resolve:()=>sb,active,visible,onwardEnabled,navigate:(name,params)=>{if(!active()||!visible()||!onwardEnabled(name))return false;if(name==='lessonCancel')return openSameCourseCancellation(booking);const from=S.route;void navigate(name,params);return S.route!==from;}});
 const hide=()=>{shown=false;},show=()=>{shown=document.visibilityState==='visible';};window.addEventListener('blur',hide);window.addEventListener('pagehide',hide);window.addEventListener('focus',show);window.addEventListener('pageshow',show);const close=studentCourseWorkspacePanel.close;studentCourseWorkspacePanel.close=()=>{window.removeEventListener('blur',hide);window.removeEventListener('pagehide',hide);window.removeEventListener('focus',show);window.removeEventListener('pageshow',show);close();};
 }
 studentCourseWorkspacePanel.mount(root);
}
const TEACHER_DAY_BACKEND=CFG.SUPABASE_URL;
let teacherDayPanel=null,teacherDayBinding=null;
function disposeTeacherDay(){teacherDayPanel?.close();teacherDayPanel=null;teacherDayBinding=null;}
function mountTeacherDay(){
 const root=document.getElementById('teacher-day-root'),flag=CFG.TEACHER_DAY,route=S.route,params=route.params,id=params?.id,actor=S.user?.id,client=sb,auth=sb?.auth,key=CFG.SUPABASE_ANON_KEY,epoch=authEpoch;
 if(typeof auth?.getSession!=='function'||typeof auth?.onAuthStateChange!=='function'||!root||PREVIEW||S.loading||S.error||S.role!=='teacher'||S.me?.status!=='approved'||!goalID(actor)||id!==''&&id!==undefined||route.name!=='teacherDay'||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==TEACHER_DAY_BACKEND){disposeTeacherDay();return;}
 const incoming={actor,route,params,id,client,auth,key,epoch,flag,enabled:flag.enabled,environment:flag.environment};
 if(!teacherDayBinding||Object.keys(incoming).some(k=>incoming[k]!==teacherDayBinding[k])){disposeTeacherDay();teacherDayBinding=incoming;let shown=document.visibilityState==='visible';
 const active=()=>teacherDayBinding===incoming&&!S.loading&&!S.error&&route.name==='teacherDay'&&S.user?.id===actor&&S.route===route&&S.route.params===params&&params?.id===id&&S.role==='teacher'&&S.me?.status==='approved'&&authEpoch===epoch&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===TEACHER_DAY_BACKEND&&CFG.SUPABASE_ANON_KEY===key&&CFG.TEACHER_DAY===flag&&flag.enabled===true&&flag.environment==='isolated';
 const visible=()=>shown&&document.visibilityState==='visible';const feature=name=>CFG[name]?.enabled===true&&CFG[name].environment==='isolated';const onwardEnabled=name=>active()&&(['settings','classroom','courseMessages'].includes(name)||name==='teacherCourseWorkspace'&&feature('TEACHER_COURSE_WORKSPACE')||name==='teacherUnsettled'&&feature('TEACHER_UNSETTLED')||name==='lessonCancel'&&typeof sameCourseCancelEnabled==='function'&&sameCourseCancelEnabled());
 teacherDayPanel=createWebTeacherDayPanel({document,window,actor,resolve:()=>sb,active,visible,onwardEnabled,navigate:(name,params)=>{if(!active()||!visible()||!onwardEnabled(name))return false;if(name==='lessonCancel')return openSameCourseCancellation(params?.id,'teacher');const from=S.route;void navigate(name,params);return S.route!==from;}});
 const hide=()=>{shown=false;},show=()=>{shown=document.visibilityState==='visible';};window.addEventListener('blur',hide);window.addEventListener('pagehide',hide);window.addEventListener('focus',show);window.addEventListener('pageshow',show);const close=teacherDayPanel.close;teacherDayPanel.close=()=>{window.removeEventListener('blur',hide);window.removeEventListener('pagehide',hide);window.removeEventListener('focus',show);window.removeEventListener('pageshow',show);close();};
 }
 teacherDayPanel.mount(root);
}
const LESSON_RATING_BACKEND=CFG.SUPABASE_URL,LESSON_RATING_KEY=CFG.SUPABASE_ANON_KEY;
let lessonRatingPanel=null,lessonRatingBinding=null;const retiringLessonRatings=new Set();
function lessonRatingBusy(){for(const p of retiringLessonRatings)if(!p.state.busy)retiringLessonRatings.delete(p);return retiringLessonRatings.size>0||!!lessonRatingPanel?.state.busy;}
function disposeLessonRating(){const p=lessonRatingPanel;lessonRatingPanel=null;lessonRatingBinding=null;if(p?.state.busy)retiringLessonRatings.add(p);p?.close();}
function lessonRatingMayLeave(){return !lessonRatingBusy()&&(!lessonRatingPanel||lessonRatingPanel.allowLeave());}
function lessonRatingWarnLeave(){return lessonRatingBusy()||!!lessonRatingPanel?.shouldWarnLeave();}
function mountLessonRating(){
 const root=document.getElementById('lesson-rating-root'),route=S.route,params=route.params,booking=params?.id,actor=S.user?.id,flag=CFG.LESSON_RATING,client=sb,auth=client?.auth,get=auth?.getSession,subscribe=auth?.onAuthStateChange,epoch=authEpoch,role=S.role;
 if(!root||PREVIEW||S.loading||S.error||role!=='student'||route.name!=='lessonRating'||!goalID(actor)||!goalID(booking)||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==LESSON_RATING_BACKEND||CFG.SUPABASE_ANON_KEY!==LESSON_RATING_KEY){disposeLessonRating();return;}
 const next={route,params,booking,actor,flag,client,auth,get,subscribe,epoch,role};if(!lessonRatingBinding||Object.keys(next).some(k=>next[k]!==lessonRatingBinding[k])){
 disposeLessonRating();lessonRatingBinding=next;const active=()=>lessonRatingBinding===next&&S.route===route&&route.name==='lessonRating'&&route.params===params&&params.id===booking&&S.user?.id===actor&&S.role===role&&authEpoch===epoch&&!S.loading&&!S.error&&sb===client&&client.auth===auth&&auth.getSession===get&&auth.onAuthStateChange===subscribe&&CFG.LESSON_RATING===flag&&flag.enabled===true&&flag.environment==='isolated'&&CFG.SUPABASE_URL===LESSON_RATING_BACKEND&&CFG.SUPABASE_ANON_KEY===LESSON_RATING_KEY;
 try{lessonRatingPanel=createWebLessonRatingPanel({actor,booking,backend:LESSON_RATING_BACKEND,resolve:()=>client,document,window,active,visible:()=>document.visibilityState==='visible',blocked:()=>retiringLessonRatings.size>0,studyEnabled:()=>CFG.STUDENT_COURSE_WORKSPACE?.enabled===true&&CFG.STUDENT_COURSE_WORKSPACE.environment==='isolated',studySource:()=>CFG.STUDENT_COURSE_WORKSPACE,openStudy:id=>{if(active()&&CFG.STUDENT_COURSE_WORKSPACE?.enabled===true&&CFG.STUDENT_COURSE_WORKSPACE.environment==='isolated')void navigate('studentCourseWorkspace',{id});},reportsEnabled:()=>CFG.REVIEW_SAFETY?.enabled===true&&CFG.REVIEW_SAFETY.environment==='isolated',openReports:id=>{if(active())void navigate('reviewReports',{id});},confirmLeave:()=>window.confirm('离开将清除本页未提交草稿；服务器原评价保留。确认离开？')});}catch{lessonRatingBinding=null;root.textContent='原评价核对服务不可用。';return;}
 }lessonRatingPanel.mount(root);
}
const NOTIFICATION_ARCHIVE_BACKEND=CFG.SUPABASE_URL;
let notificationArchivePanel=null,notificationArchiveBinding=null;
const retiringArchive=new Set();
function notificationArchiveBusy(){for(const p of retiringArchive)if(!p.state.busy)retiringArchive.delete(p);return retiringArchive.size>0||!!notificationArchivePanel?.state.busy;}
function disposeNotificationArchive(){const p=notificationArchivePanel;notificationArchivePanel=null;notificationArchiveBinding=null;if(p?.state.busy)retiringArchive.add(p);p?.close();}
function mountNotificationArchive(){
 const root=document.getElementById('notification-archive-root'),flag=CFG.NOTIFICATION_ARCHIVE,route=S.route,params=route.params,routeID=params?.id,actor=S.user?.id,client=sb,auth=sb?.auth,key=CFG.SUPABASE_ANON_KEY,epoch=authEpoch;
 if(typeof auth?.getSession!=='function'||typeof auth?.onAuthStateChange!=='function'||!root||PREVIEW||S.loading||S.error||!['student','teacher'].includes(S.role)||!goalID(actor)||routeID!==undefined&&routeID!==''||route.name!=='notificationArchive'||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==NOTIFICATION_ARCHIVE_BACKEND){disposeNotificationArchive();return;}
 const incoming={role:S.role,actor,route,params,routeID,client,auth,key,epoch,flag,enabled:flag.enabled,environment:flag.environment};
 if(!notificationArchiveBinding||Object.keys(incoming).some(k=>incoming[k]!==notificationArchiveBinding[k])){disposeNotificationArchive();notificationArchiveBinding=incoming;let shown=document.visibilityState==='visible';
 const active=()=>notificationArchiveBinding===incoming&&!S.loading&&!S.error&&route.name==='notificationArchive'&&S.user?.id===actor&&S.route===route&&S.route.params===params&&params?.id===routeID&&S.role===incoming.role&&authEpoch===epoch&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===NOTIFICATION_ARCHIVE_BACKEND&&CFG.SUPABASE_ANON_KEY===key&&CFG.NOTIFICATION_ARCHIVE===flag&&flag.enabled===true&&flag.environment==='isolated';
 const visible=()=>shown&&document.visibilityState==='visible';
 notificationArchivePanel=createWebNotificationArchivePanel({document,window,actor,resolve:()=>sb,active,visible,blocked:()=>{notificationArchiveBusy();return retiringArchive.size>0;},navigate:(name,params)=>{if(active()&&visible()&&['lessonNotice','paymentNotice','paymentEventNotice','classroomNotice','messages','supportTickets'].includes(name))void navigate(name==='supportTickets'?'support':name,params);}});
 const hide=()=>{shown=false;},show=()=>{shown=document.visibilityState==='visible';const currentRoot=document.getElementById('notification-archive-root');if(notificationArchiveBinding===incoming&&currentRoot&&currentRoot.isConnected!==false)notificationArchivePanel?.mount(currentRoot);};window.addEventListener('blur',hide);window.addEventListener('pagehide',hide);window.addEventListener('focus',show);window.addEventListener('pageshow',show);const close=notificationArchivePanel.close;notificationArchivePanel.close=()=>{window.removeEventListener('blur',hide);window.removeEventListener('pagehide',hide);window.removeEventListener('focus',show);window.removeEventListener('pageshow',show);close();};
 }
 notificationArchivePanel.mount(root);
}
const STUDENT_COURSES_BACKEND=CFG.SUPABASE_URL;
let studentCoursesPanel=null,studentCoursesBinding=null;
function disposeStudentCourses(){studentCoursesPanel?.close();studentCoursesPanel=null;studentCoursesBinding=null;}
function mountStudentCourses(){
 const root=document.getElementById('student-courses-root'),flag=CFG.STUDENT_COURSES,route=S.route,params=route.params,routeID=params?.id,actor=S.user?.id,client=sb,auth=sb?.auth,key=CFG.SUPABASE_ANON_KEY,epoch=authEpoch;
 if(typeof auth?.getSession!=='function'||typeof auth?.onAuthStateChange!=='function'||!root||PREVIEW||S.loading||S.error||S.role!=='student'||!goalID(actor)||routeID!==undefined&&routeID!==''||route.name!=='studentCourses'||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==STUDENT_COURSES_BACKEND){disposeStudentCourses();return;}
 const incoming={actor,route,params,routeID,client,auth,key,epoch,flag,enabled:flag.enabled,environment:flag.environment};
 if(!studentCoursesBinding||Object.keys(incoming).some(k=>incoming[k]!==studentCoursesBinding[k])){disposeStudentCourses();studentCoursesBinding=incoming;let shown=document.visibilityState==='visible';
 const active=()=>studentCoursesBinding===incoming&&!S.loading&&!S.error&&route.name==='studentCourses'&&S.user?.id===actor&&S.route===route&&S.route.params===params&&params?.id===routeID&&S.role==='student'&&authEpoch===epoch&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===STUDENT_COURSES_BACKEND&&CFG.SUPABASE_ANON_KEY===key&&CFG.STUDENT_COURSES===flag&&flag.enabled===true&&flag.environment==='isolated';
 const visible=()=>shown&&document.visibilityState==='visible';const feature=name=>CFG[name]?.enabled===true&&CFG[name].environment==='isolated';const onwardEnabled=name=>active()&&(name==='lessonRating'&&feature('LESSON_RATING')||['classroom','courseMessages','reschedule'].includes(name)||name==='lessonOrder'&&(feature('ACCOUNT_HISTORY')||feature('COURSE_SUPPORT')||feature('LESSON_SUPPORT'))||name==='studentCourseWorkspace'&&feature('STUDENT_COURSE_WORKSPACE')||name==='lessonRequests'&&feature('LESSON_REQUEST_HISTORY')||name==='lessonStatement'&&feature('LESSON_STATEMENT')||name==='lessonCalendar'&&feature('LESSON_CALENDAR')||name==='lessonRecords'&&feature('LESSON_RECORDS')||name==='lessonCancel'&&typeof sameCourseCancelEnabled==='function'&&sameCourseCancelEnabled());
 studentCoursesPanel=createWebStudentCoursesPanel({document,window,actor,resolve:()=>sb,active,visible,onwardEnabled,navigate:(name,params)=>{if(!active()||!visible()||!onwardEnabled(name))return false;if(name==='lessonCancel')return openSameCourseCancellation(params?.id);const from=S.route;void navigate(name,params);return S.route!==from;}});
 const hide=()=>{shown=false;},show=()=>{shown=document.visibilityState==='visible';const currentRoot=document.getElementById('student-courses-root');if(studentCoursesBinding===incoming&&currentRoot&&currentRoot.isConnected!==false)studentCoursesPanel?.mount(currentRoot);};window.addEventListener('blur',hide);window.addEventListener('pagehide',hide);window.addEventListener('focus',show);window.addEventListener('pageshow',show);const close=studentCoursesPanel.close;studentCoursesPanel.close=()=>{window.removeEventListener('blur',hide);window.removeEventListener('pagehide',hide);window.removeEventListener('focus',show);window.removeEventListener('pageshow',show);close();};
 }
 studentCoursesPanel.mount(root);
}
const TEACHER_STUDENT_COURSES_BACKEND=CFG.SUPABASE_URL;
let teacherStudentCoursesPanel=null,teacherStudentCoursesBinding=null;
function disposeTeacherStudentCourses(){teacherStudentCoursesPanel?.close();teacherStudentCoursesPanel=null;teacherStudentCoursesBinding=null;}
function mountTeacherStudentCourses(){
 const root=document.getElementById('teacher-student-courses-root'),flag=CFG.TEACHER_STUDENT_COURSES,route=S.route,params=route.params,routeID=params?.id,actor=S.user?.id,client=sb,auth=sb?.auth,key=CFG.SUPABASE_ANON_KEY,epoch=authEpoch;
 if(typeof auth?.getSession!=='function'||typeof auth?.onAuthStateChange!=='function'||!root||PREVIEW||S.loading||S.error||S.role!=='teacher'||S.me?.status!=='approved'||!goalID(actor)||(!goalID(routeID)||routeID===actor)||route.name!=='teacherStudentCourses'||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==TEACHER_STUDENT_COURSES_BACKEND){disposeTeacherStudentCourses();return;}
 const incoming={actor,route,params,routeID,client,auth,key,epoch,flag,enabled:flag.enabled,environment:flag.environment};
 if(!teacherStudentCoursesBinding||Object.keys(incoming).some(k=>incoming[k]!==teacherStudentCoursesBinding[k])){disposeTeacherStudentCourses();teacherStudentCoursesBinding=incoming;let shown=document.visibilityState==='visible';
 const active=()=>teacherStudentCoursesBinding===incoming&&!S.loading&&!S.error&&route.name==='teacherStudentCourses'&&S.user?.id===actor&&S.route===route&&S.route.params===params&&params?.id===routeID&&S.role==='teacher'&&S.me?.status==='approved'&&authEpoch===epoch&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===TEACHER_STUDENT_COURSES_BACKEND&&CFG.SUPABASE_ANON_KEY===key&&CFG.TEACHER_STUDENT_COURSES===flag&&flag.enabled===true&&flag.environment==='isolated';
 const visible=()=>shown&&document.visibilityState==='visible';const feature=name=>CFG[name]?.enabled===true&&CFG[name].environment==='isolated';const onwardEnabled=name=>active()&&(['classroom','courseMessages','courseGoals'].includes(name)||name==='teacherCourseWorkspace'&&feature('TEACHER_COURSE_WORKSPACE')||name==='noteHistory'&&feature('NOTE_HISTORY')||name==='income'&&feature('TEACHER_INCOME')||name==='studentFeedback'&&feature('STUDENT_FEEDBACK'));
 teacherStudentCoursesPanel=createWebTeacherStudentCoursesPanel({document,window,actor,student:routeID,resolve:()=>sb,active,visible,onwardEnabled,navigate:(name,params)=>{if(!active()||!visible()||!onwardEnabled(name))return false;const from=S.route;void navigate(name,params);return S.route!==from;}});
 const hide=()=>{shown=false;},show=()=>{shown=document.visibilityState==='visible';const currentRoot=document.getElementById('teacher-student-courses-root');if(teacherStudentCoursesBinding===incoming&&currentRoot&&currentRoot.isConnected!==false)teacherStudentCoursesPanel?.mount(currentRoot);};window.addEventListener('blur',hide);window.addEventListener('pagehide',hide);window.addEventListener('focus',show);window.addEventListener('pageshow',show);const close=teacherStudentCoursesPanel.close;teacherStudentCoursesPanel.close=()=>{window.removeEventListener('blur',hide);window.removeEventListener('pagehide',hide);window.removeEventListener('focus',show);window.removeEventListener('pageshow',show);close();};
 }
 teacherStudentCoursesPanel.mount(root);
}
const TEACHER_STUDENT_DIRECTORY_BACKEND=CFG.SUPABASE_URL;
let teacherStudentDirectoryPanel=null,teacherStudentDirectoryBinding=null;
function disposeTeacherStudentDirectory(){teacherStudentDirectoryPanel?.close();teacherStudentDirectoryPanel=null;teacherStudentDirectoryBinding=null;}
function mountTeacherStudentDirectory(){
 const root=document.getElementById('teacher-student-directory-root'),flag=CFG.TEACHER_STUDENT_DIRECTORY,route=S.route,params=route.params,routeID=params?.id,actor=S.user?.id,client=sb,auth=sb?.auth,key=CFG.SUPABASE_ANON_KEY,epoch=authEpoch;
 if(typeof auth?.getSession!=='function'||typeof auth?.onAuthStateChange!=='function'||!root||PREVIEW||S.loading||S.error||S.role!=='teacher'||S.me?.status!=='approved'||!goalID(actor)||routeID!==undefined&&routeID!==''||route.name!=='teacherStudentDirectory'||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==TEACHER_STUDENT_DIRECTORY_BACKEND){disposeTeacherStudentDirectory();return;}
 const incoming={actor,route,params,routeID,client,auth,key,epoch,flag,enabled:flag.enabled,environment:flag.environment};
 if(!teacherStudentDirectoryBinding||Object.keys(incoming).some(k=>incoming[k]!==teacherStudentDirectoryBinding[k])){disposeTeacherStudentDirectory();teacherStudentDirectoryBinding=incoming;let shown=document.visibilityState==='visible';
 const active=()=>teacherStudentDirectoryBinding===incoming&&!S.loading&&!S.error&&route.name==='teacherStudentDirectory'&&S.user?.id===actor&&S.route===route&&S.route.params===params&&params?.id===routeID&&S.role==='teacher'&&S.me?.status==='approved'&&authEpoch===epoch&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===TEACHER_STUDENT_DIRECTORY_BACKEND&&CFG.SUPABASE_ANON_KEY===key&&CFG.TEACHER_STUDENT_DIRECTORY===flag&&flag.enabled===true&&flag.environment==='isolated';
 const visible=()=>shown&&document.visibilityState==='visible';const feature=name=>CFG[name]?.enabled===true&&CFG[name].environment==='isolated';const onwardEnabled=name=>active()&&(name==='student'||name==='teacherStudentCourses'&&feature('TEACHER_STUDENT_COURSES')||name==='studentFeedback'&&CFG.STUDENT_FEEDBACK?.enabled===true&&CFG.STUDENT_FEEDBACK.environment==='isolated');
 teacherStudentDirectoryPanel=createWebTeacherStudentDirectoryPanel({document,window,actor,resolve:()=>sb,active,visible,onwardEnabled,navigate:(name,params)=>{if(!active()||!visible()||!onwardEnabled(name))return false;const from=S.route;void navigate(name,params);return S.route!==from;}});
 const hide=()=>{shown=false;},show=()=>{shown=document.visibilityState==='visible';const currentRoot=document.getElementById('teacher-student-directory-root');if(teacherStudentDirectoryBinding===incoming&&currentRoot&&currentRoot.isConnected!==false)teacherStudentDirectoryPanel?.mount(currentRoot);};window.addEventListener('blur',hide);window.addEventListener('pagehide',hide);window.addEventListener('focus',show);window.addEventListener('pageshow',show);const close=teacherStudentDirectoryPanel.close;teacherStudentDirectoryPanel.close=()=>{window.removeEventListener('blur',hide);window.removeEventListener('pagehide',hide);window.removeEventListener('focus',show);window.removeEventListener('pageshow',show);close();};
 }
 teacherStudentDirectoryPanel.mount(root);
}
const STUDENT_FEEDBACK_BACKEND=CFG.SUPABASE_URL;
let studentFeedbackPanel=null,studentFeedbackBinding=null;
function disposeStudentFeedback(){studentFeedbackPanel?.close();studentFeedbackPanel=null;studentFeedbackBinding=null;}
function mountStudentFeedback(){
 const root=document.getElementById('student-feedback-root'),flag=CFG.STUDENT_FEEDBACK,route=S.route,params=route.params,student=params?.id,actor=S.user?.id,client=sb,auth=sb?.auth,key=CFG.SUPABASE_ANON_KEY,epoch=authEpoch;
 if(typeof auth?.getSession!=='function'||typeof auth?.onAuthStateChange!=='function'||!root||PREVIEW||S.loading||S.error||S.role!=='teacher'||S.me?.status!=='approved'||!goalID(actor)||!goalID(student)||route.name!=='studentFeedback'||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==STUDENT_FEEDBACK_BACKEND){disposeStudentFeedback();return;}
 const incoming={actor,route,params,student,client,auth,key,epoch,flag,enabled:flag.enabled,environment:flag.environment};
 if(!studentFeedbackBinding||Object.keys(incoming).some(k=>incoming[k]!==studentFeedbackBinding[k])){disposeStudentFeedback();studentFeedbackBinding=incoming;let shown=document.visibilityState==='visible';
 const active=()=>studentFeedbackBinding===incoming&&!S.loading&&!S.error&&route.name==='studentFeedback'&&S.user?.id===actor&&S.route===route&&S.route.params===params&&params?.id===student&&S.role==='teacher'&&S.me?.status==='approved'&&authEpoch===epoch&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===STUDENT_FEEDBACK_BACKEND&&CFG.SUPABASE_ANON_KEY===key&&CFG.STUDENT_FEEDBACK===flag&&flag.enabled===true&&flag.environment==='isolated';
 const visible=()=>shown&&document.visibilityState==='visible';const feature=name=>CFG[name]?.enabled===true&&CFG[name].environment==='isolated';const onwardEnabled=name=>active()&&(name==='student'||name==='feedbackTask'&&feature('FEEDBACK_QUEUE')||name==='teacherCourseWorkspace'&&feature('TEACHER_COURSE_WORKSPACE'));
 studentFeedbackPanel=createWebStudentFeedbackPanel({document,window,actor,student,resolve:()=>sb,active,visible,onwardEnabled,navigate:(name,params)=>{if(!active()||!visible()||!onwardEnabled(name))return false;const from=S.route;void navigate(name,params);return S.route!==from;}});
 const hide=()=>{shown=false;},show=()=>{shown=document.visibilityState==='visible';};window.addEventListener('blur',hide);window.addEventListener('pagehide',hide);window.addEventListener('focus',show);window.addEventListener('pageshow',show);const close=studentFeedbackPanel.close;studentFeedbackPanel.close=()=>{window.removeEventListener('blur',hide);window.removeEventListener('pagehide',hide);window.removeEventListener('focus',show);window.removeEventListener('pageshow',show);close();};
 }
 studentFeedbackPanel.mount(root);
}
const TEACHER_COURSE_WORKSPACE_BACKEND=CFG.SUPABASE_URL;
let teacherCourseWorkspacePanel=null,teacherCourseWorkspaceBinding=null;
function disposeTeacherCourseWorkspace(){teacherCourseWorkspacePanel?.close();teacherCourseWorkspacePanel=null;teacherCourseWorkspaceBinding=null;}
function mountTeacherCourseWorkspace(){
 const root=document.getElementById('teacher-course-workspace-root'),flag=CFG.TEACHER_COURSE_WORKSPACE,route=S.route,params=route.params,booking=params?.id,actor=S.user?.id,client=sb,auth=sb?.auth,key=CFG.SUPABASE_ANON_KEY,epoch=authEpoch;
 if(!root||PREVIEW||S.loading||S.error||S.role!=='teacher'||S.me?.status!=='approved'||!goalID(actor)||!goalID(booking)||route.name!=='teacherCourseWorkspace'||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==TEACHER_COURSE_WORKSPACE_BACKEND){disposeTeacherCourseWorkspace();return;}
 const incoming={actor,route,params,booking,client,auth,key,epoch,flag,enabled:flag.enabled,environment:flag.environment};
 if(!teacherCourseWorkspaceBinding||Object.keys(incoming).some(k=>incoming[k]!==teacherCourseWorkspaceBinding[k])){disposeTeacherCourseWorkspace();teacherCourseWorkspaceBinding=incoming;let shown=document.visibilityState==='visible';
 const active=()=>teacherCourseWorkspaceBinding===incoming&&!S.loading&&!S.error&&route.name==='teacherCourseWorkspace'&&S.user?.id===actor&&S.route===route&&S.route.params===params&&params?.id===booking&&S.role==='teacher'&&S.me?.status==='approved'&&authEpoch===epoch&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===TEACHER_COURSE_WORKSPACE_BACKEND&&CFG.SUPABASE_ANON_KEY===key&&CFG.TEACHER_COURSE_WORKSPACE===flag&&flag.enabled===true&&flag.environment==='isolated';
 const visible=()=>shown&&document.visibilityState==='visible';const feature=name=>CFG[name]?.enabled===true&&CFG[name].environment==='isolated';const onwardEnabled=name=>active()&&(['courseGoals','review','courseMessages'].includes(name)||name==='noteHistory'&&feature('NOTE_HISTORY')||name==='teacherUnsettled'&&feature('TEACHER_UNSETTLED')||name==='feedbackTask'&&feature('FEEDBACK_QUEUE')||name==='lessonCancel'&&typeof sameCourseCancelEnabled==='function'&&sameCourseCancelEnabled());
 teacherCourseWorkspacePanel=createWebTeacherCourseWorkspacePanel({document,window,actor,booking,resolve:()=>sb,active,visible,onwardEnabled,navigate:(name,params)=>{if(!active()||!visible()||!onwardEnabled(name))return false;if(name==='lessonCancel')return openSameCourseCancellation(booking,'teacher');const from=S.route;void navigate(name,params);return S.route!==from;}});
 const hide=()=>{shown=false;},show=()=>{shown=document.visibilityState==='visible';};window.addEventListener('blur',hide);window.addEventListener('pagehide',hide);window.addEventListener('focus',show);window.addEventListener('pageshow',show);const close=teacherCourseWorkspacePanel.close;teacherCourseWorkspacePanel.close=()=>{window.removeEventListener('blur',hide);window.removeEventListener('pagehide',hide);window.removeEventListener('focus',show);window.removeEventListener('pageshow',show);close();};
 }
 teacherCourseWorkspacePanel.mount(root);
}
const TEACHER_UNSETTLED_BACKEND=CFG.SUPABASE_URL;
let teacherUnsettledPanel=null,teacherUnsettledBinding=null;const retiringUnsettled=new Set();
function teacherUnsettledBusy(){for(const p of retiringUnsettled)if(!p.state.busy)retiringUnsettled.delete(p);return retiringUnsettled.size>0||!!teacherUnsettledPanel?.state.busy;}
function disposeTeacherUnsettled(){const p=teacherUnsettledPanel;teacherUnsettledPanel=null;teacherUnsettledBinding=null;if(p?.state.busy)retiringUnsettled.add(p);p?.close();}
function mountTeacherUnsettled(){
 const root=document.getElementById('teacher-unsettled-root'),flag=CFG.TEACHER_UNSETTLED,route=S.route,params=route.params,booking=params?.id||undefined,actor=S.user?.id,client=sb,auth=sb?.auth,key=CFG.SUPABASE_ANON_KEY,epoch=authEpoch;
 if(!root||typeof auth?.getSession!=='function'||typeof auth?.onAuthStateChange!=='function'||PREVIEW||S.loading||S.role!=='teacher'||!goalID(actor)||booking!==undefined&&!goalID(booking)||route.name!=='teacherUnsettled'||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==TEACHER_UNSETTLED_BACKEND){disposeTeacherUnsettled();return;}
 const incoming={actor,route,params,booking,client,auth,key,epoch,flag,enabled:flag.enabled,environment:flag.environment,role:S.role};
 if(!teacherUnsettledBinding||Object.keys(incoming).some(k=>incoming[k]!==teacherUnsettledBinding[k])){disposeTeacherUnsettled();teacherUnsettledBinding=incoming;let shown=document.visibilityState==='visible';
 const sourceCurrent=()=>!S.loading&&!S.error&&route.name==='teacherUnsettled'&&S.user?.id===actor&&S.route===route&&S.route.params===params&&(params?.id||undefined)===booking&&S.role==='teacher'&&authEpoch===epoch&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===TEACHER_UNSETTLED_BACKEND&&CFG.SUPABASE_ANON_KEY===key&&CFG.TEACHER_UNSETTLED===flag&&flag.enabled===true&&flag.environment==='isolated';
 const active=()=>teacherUnsettledBinding===incoming&&sourceCurrent();
 const visible=()=>shown&&document.visibilityState==='visible';const incomeEnabled=()=>S.me?.status==='approved'&&CFG.TEACHER_INCOME?.enabled===true&&CFG.TEACHER_INCOME.environment==='isolated';const completionEnabled=()=>S.me?.status==='approved'&&CFG.LESSON_STATEMENT?.enabled===true&&CFG.LESSON_STATEMENT.environment==='isolated'&&!completionFlight;
 const contextSource=kind=>kind==='teaching'?CFG.TEACHER_COURSE_WORKSPACE:null,contextEnabled=kind=>S.me?.status==='approved'&&(['teaching','messages'].includes(kind))&&(kind==='messages'||contextSource(kind)?.enabled===true&&contextSource(kind)?.environment==='isolated');
 teacherUnsettledPanel=createWebTeacherUnsettledPanel({document,window,actor,booking,resolve:()=>sb,active,visible,blocked:()=>{teacherUnsettledBusy();return retiringUnsettled.size>0;},incomeEnabled,completionEnabled,contextSource,contextEnabled,openContext:(kind,id)=>{if(!active()||!visible()||!contextEnabled(kind))return false;const from=S.route;void navigate(kind==='teaching'?'teacherCourseWorkspace':'courseMessages',{id});return S.route!==from;},openIncome:id=>{if(!active()||!visible()||!incomeEnabled())return false;const from=S.route;void navigate('income',{id});return S.route!==from;},openCompletion:id=>{if(active()&&visible()&&completionEnabled()){disposeTeacherUnsettled();beginLessonCompletion(id,sourceCurrent);render();}}});
 const hide=()=>{shown=false;},show=()=>{shown=document.visibilityState==='visible';};window.addEventListener('blur',hide);window.addEventListener('pagehide',hide);window.addEventListener('focus',show);window.addEventListener('pageshow',show);const close=teacherUnsettledPanel.close;teacherUnsettledPanel.close=()=>{window.removeEventListener('blur',hide);window.removeEventListener('pagehide',hide);window.removeEventListener('focus',show);window.removeEventListener('pageshow',show);close();};
 }
 teacherUnsettledPanel.mount(root);
}
const TEACHER_INCOME_BACKEND=CFG.SUPABASE_URL;
let teacherIncomePanel=null,teacherIncomeBinding=null;
function disposeTeacherIncome(){teacherIncomePanel?.close();teacherIncomePanel=null;teacherIncomeBinding=null;}
function mountTeacherIncome(){
 const root=document.getElementById('teacher-income-root'),config=CFG.TEACHER_INCOME;
 if(!root||PREVIEW||!S.user||S.loading||config?.enabled!==true||CFG.SUPABASE_URL!==TEACHER_INCOME_BACKEND){disposeTeacherIncome();return;}
 const actor=S.user.id,route=S.route,epoch=authEpoch,lessonId=route.params?.id===''?undefined:route.params?.id;
 if(lessonId!==undefined&&(S.role!=='teacher'||S.me?.status!=='approved')){disposeTeacherIncome();return;}let historyVisible=document.visibilityState==='visible';
 if(!teacherIncomeBinding||teacherIncomeBinding.actor!==actor||teacherIncomeBinding.route!==route||teacherIncomeBinding.epoch!==epoch||teacherIncomeBinding.config!==config||teacherIncomeBinding.lessonId!==lessonId){disposeTeacherIncome();teacherIncomeBinding={actor,route,epoch,config,lessonId};teacherIncomePanel=createWebTeacherIncomePanel({document,config,actor,lessonId,backendOrigin:TEACHER_INCOME_BACKEND,language:()=>S.lang,active:()=>S.user?.id===actor&&S.route===route&&S.route.name==='income'&&(S.route.params?.id===''?undefined:S.route.params?.id)===lessonId&&(lessonId===undefined||S.role==='teacher'&&S.me?.status==='approved')&&authEpoch===epoch&&CFG.TEACHER_INCOME===config&&CFG.SUPABASE_URL===TEACHER_INCOME_BACKEND,visible:()=>historyVisible&&document.visibilityState==='visible',resolve:()=>sb,subscribeVisibility:fn=>{const visibility=()=>{historyVisible=document.visibilityState==='visible';fn();},hide=()=>{historyVisible=false;fn();},show=()=>{historyVisible=document.visibilityState==='visible';fn();};document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',hide);window.addEventListener('pageshow',show);return()=>{document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',hide);window.removeEventListener('pageshow',show);};}});}
 teacherIncomePanel.mount(root);
}
const REVIEW_REPORTS_BACKEND=CFG.SUPABASE_URL,REVIEW_REPORTS_KEY=CFG.SUPABASE_ANON_KEY;
const LESSON_STATEMENT_BACKEND=CFG.SUPABASE_URL,LESSON_STATEMENT_KEY=CFG.SUPABASE_ANON_KEY;
let lessonStatementPanel=null,lessonStatementBinding=null;const retiringLessonStatements=new Set();
let completionFlight=null,completionGeneration=0,completionFrame=0;
const completionForeground=()=>document.visibilityState==='visible';
function revokeCompletion(){completionGeneration++;if(S.modal?.type==='complete'){S.modal.statement=null;S.modal.err='页面已离开前台，请关闭后从原课号重新核对。';S.modal.frame=++completionFrame;renderModal();}}
document.addEventListener('visibilitychange',()=>{if(!completionForeground())revokeCompletion();});window.addEventListener('blur',revokeCompletion);window.addEventListener('pagehide',revokeCompletion);
function lessonStatementBusy(){if(typeof orderCopyBusy==='function'&&orderCopyBusy())return true;for(const p of retiringLessonStatements)if(!p.state.busy)retiringLessonStatements.delete(p);return !!completionFlight||!!lessonStatementPanel?.state.busy||retiringLessonStatements.size>0||(typeof statementCaseBusy==='function'&&statementCaseBusy())||(typeof planCompletionBusy==='function'&&planCompletionBusy());}
function disposeLessonStatement(){const p=lessonStatementPanel;lessonStatementPanel=null;lessonStatementBinding=null;if(p?.state.busy)retiringLessonStatements.add(p);p?.close();}
function lessonStatementMayLeave(){return !(typeof planCompletionMayLeave==='function'&&!planCompletionMayLeave())&&!(typeof statementCaseMayLeave==='function'&&!statementCaseMayLeave())&&!lessonStatementBusy()&&(!lessonStatementPanel||lessonStatementPanel.allowLeave());}
function lessonStatementWarnLeave(){return (typeof planCompletionWarnLeave==='function'&&planCompletionWarnLeave())||(typeof statementCaseWarnLeave==='function'&&statementCaseWarnLeave())||lessonStatementBusy()||!!lessonStatementPanel?.shouldWarnLeave();}
function mountLessonStatement(){
 const root=document.getElementById('lesson-statement-root'),route=S.route,params=route.params,booking=params?.id,flag=CFG.LESSON_STATEMENT,enabled=flag?.enabled,environment=flag?.environment,actor=S.user?.id,epoch=authEpoch,client=sb,auth=sb?.auth,lang=S.lang,role=S.role;
 if(!root||PREVIEW||S.loading||S.error||route.name!=='lessonStatement'||!goalID(actor)||!goalID(booking)||role==='teacher'||enabled!==true||environment!=='isolated'||CFG.SUPABASE_URL!==LESSON_STATEMENT_BACKEND||CFG.SUPABASE_ANON_KEY!==LESSON_STATEMENT_KEY){disposeLessonStatement();if(root)root.textContent='当前身份、原课号或隔离环境不可核验。';return;}
 const next={route,params,booking,flag,enabled,environment,actor,epoch,client,auth,lang,role};if(!lessonStatementBinding||Object.keys(next).some(k=>lessonStatementBinding[k]!==next[k])){
 disposeLessonStatement();lessonStatementBinding=next;
 const active=()=>lessonStatementBinding===next&&S.route===route&&route.name==='lessonStatement'&&route.params===params&&params.id===booking&&S.user?.id===actor&&authEpoch===epoch&&sb===client&&sb?.auth===auth&&S.lang===lang&&S.role===role&&!S.loading&&!S.error&&CFG.LESSON_STATEMENT===flag&&flag.enabled===true&&flag.environment==='isolated'&&CFG.SUPABASE_URL===LESSON_STATEMENT_BACKEND&&CFG.SUPABASE_ANON_KEY===LESSON_STATEMENT_KEY;next.active=active;
 const storage={getItem:async k=>localStorage.getItem(k),setItem:async(k,v)=>localStorage.setItem(k,v),removeItem:async k=>localStorage.removeItem(k)},lease=(key,run)=>{if(typeof navigator.locks?.request!=='function')throw Error('statement_storage_unavailable');return navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},lock=>{if(!lock)throw Error('statement_busy_elsewhere');return run();});},digest=async body=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body))),v=>v.toString(16).padStart(2,'0')).join('');
 const blocked=()=>retiringLessonStatements.size>0||S.portalBusy||classroomMediaBusy()||noteHistoryBusy()||courseSupportBusy()||reviewReportsBusy();
 lessonStatementPanel=createWebLessonStatementPanel({actor,booking,backend:LESSON_STATEMENT_BACKEND,resolve:()=>client,storage,lease,uuid:()=>crypto.randomUUID(),digest,active,visible:()=>document.visibilityState==='visible',blocked,onSettled:()=>{lessonStatementBusy();render();},document,window,supportEnabled:()=>CFG.LESSON_SUPPORT?.enabled===true&&CFG.LESSON_SUPPORT.environment==='isolated',openSupport:id=>{if(active())void navigate('lessonSupport',{id});}});
 }lessonStatementPanel.mount(root);
}

const STATEMENT_CASE_BACKEND=CFG.SUPABASE_URL,STATEMENT_CASE_KEY=CFG.SUPABASE_ANON_KEY;
let statementCasePanel=null,statementCaseBinding=null;const retiringStatementCases=new Set();
function statementCaseBusy(){for(const p of retiringStatementCases)if(!p.state.busy)retiringStatementCases.delete(p);return !!statementCasePanel?.state.busy||retiringStatementCases.size>0;}
function disposeStatementCase(){const p=statementCasePanel;statementCasePanel=null;statementCaseBinding=null;if(p?.state.busy)retiringStatementCases.add(p);p?.close();}
function statementCaseMayLeave(){return !statementCaseBusy()&&(!statementCasePanel||statementCasePanel.allowLeave());}
function statementCaseWarnLeave(){return statementCaseBusy()||!!statementCasePanel?.shouldWarnLeave();}
function mountStatementCase(){
 const root=document.getElementById('statement-case-root'),route=S.route,params=route.params,caseId=params?.id,name=route.name,operator=name==='opsStatementCase',flag=CFG.LESSON_STATEMENT_CASE,enabled=flag?.enabled,environment=flag?.environment,actor=S.user?.id,epoch=authEpoch,client=sb,auth=sb?.auth,lang=S.lang,role=S.role;
 if(!root||PREVIEW||S.loading||S.error||!['statementCase','opsStatementCase'].includes(name)||!goalID(actor)||!goalID(caseId)||typeof auth?.getSession!=='function'||typeof auth?.onAuthStateChange!=='function'||(operator?S.profile?.is_admin!==true:role==='teacher')||enabled!==true||environment!=='isolated'||CFG.SUPABASE_URL!==STATEMENT_CASE_BACKEND||CFG.SUPABASE_ANON_KEY!==STATEMENT_CASE_KEY){disposeStatementCase();if(root){root.replaceChildren();root.textContent='当前身份、原案件或隔离环境不可核验。';}return;}
 const next={route,params,caseId,name,operator,flag,enabled,environment,actor,epoch,client,auth,lang,role};if(!statementCaseBinding||Object.keys(next).some(k=>statementCaseBinding[k]!==next[k])){
 disposeStatementCase();statementCaseBinding=next;
 const active=()=>statementCaseBinding===next&&S.route===route&&route.name===name&&route.params===params&&params.id===caseId&&(operator?S.profile?.is_admin===true:S.role!=='teacher')&&S.user?.id===actor&&authEpoch===epoch&&sb===client&&sb?.auth===auth&&S.lang===lang&&S.role===role&&!S.loading&&!S.error&&CFG.LESSON_STATEMENT_CASE===flag&&flag.enabled===true&&flag.environment==='isolated'&&CFG.SUPABASE_URL===STATEMENT_CASE_BACKEND&&CFG.SUPABASE_ANON_KEY===STATEMENT_CASE_KEY;next.active=active;
 const storage={getItem:async k=>localStorage.getItem(k),setItem:async(k,v)=>localStorage.setItem(k,v),removeItem:async k=>localStorage.removeItem(k)},lease=(key,run)=>{if(typeof navigator.locks?.request!=='function')throw Error('statement_case_storage_unavailable');return navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},lock=>{if(!lock)throw Error('statement_case_busy_elsewhere');return run();});};
 const blocked=()=>retiringStatementCases.size>0||S.portalBusy||courseSupportBusy()||supportWorkBusy()||reviewReportsBusy()||noteHistoryBusy();
 statementCasePanel=createWebStatementCasePanel({actor,caseId,operator,backend:STATEMENT_CASE_BACKEND,resolve:()=>client,storage,lease,uuid:()=>crypto.randomUUID(),active,visible:()=>document.visibilityState==='visible',blocked,onSettled:()=>{statementCaseBusy();render();},document,window,supportEnabled:()=>CFG.COURSE_SUPPORT?.enabled===true&&CFG.COURSE_SUPPORT.environment==='isolated',workEnabled:()=>CFG.SUPPORT_WORK?.enabled===true&&CFG.SUPPORT_WORK.environment==='isolated',openCase:id=>{if(active()&&CFG.COURSE_SUPPORT?.enabled===true&&CFG.COURSE_SUPPORT.environment==='isolated')void navigate('supportQueue',{id});},openWork:id=>{if(active()&&CFG.SUPPORT_WORK?.enabled===true&&CFG.SUPPORT_WORK.environment==='isolated')void navigate('supportWork',{id});}});
 }statementCasePanel.mount(root);
}

const PAYMENT_EVENT_HISTORY_BACKEND=CFG.SUPABASE_URL,PAYMENT_EVENT_HISTORY_KEY=CFG.SUPABASE_ANON_KEY;
let paymentEventHistoryPanel=null,paymentEventHistoryBinding=null;
function disposePaymentEventHistory(){paymentEventHistoryPanel?.close();paymentEventHistoryPanel=null;paymentEventHistoryBinding=null;}
function mountPaymentEventHistory(){
 const root=document.getElementById('payment-event-history-root'),route=S.route,params=route.params,intent=params?.id,name=route.name,flag=CFG.PAYMENT_EVENT_HISTORY,epoch=authEpoch,client=sb,auth=sb?.auth,lang=S.lang,role=S.role,actor=S.user?.id??null,creditFlag=CFG.ACCOUNT_HISTORY,creditEnabled=creditFlag?.enabled,creditEnvironment=creditFlag?.environment;
 if(!root||PREVIEW||S.loading||S.error||name!=='paymentEvents'||role==='teacher'||!paymentUUID(intent)||!goalID(actor)||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==PAYMENT_EVENT_HISTORY_BACKEND||CFG.SUPABASE_ANON_KEY!==PAYMENT_EVENT_HISTORY_KEY){disposePaymentEventHistory();if(root)root.textContent=lang==='zh'?'当前身份或隔离环境未开放原付款事件。':'Request history is unavailable in this environment.';return;}
 const expected=params.request?{request:params.request,amount:params.amount}:undefined;const request=params.request,amount=params.amount;const next={creditFlag,creditEnabled,creditEnvironment,route,params,intent,request,amount,name,flag,epoch,client,auth,lang,role,actor};if(!paymentEventHistoryBinding||Object.keys(next).some(k=>paymentEventHistoryBinding[k]!==next[k])){
  disposePaymentEventHistory();const binding=next;paymentEventHistoryBinding=binding;
  const active=()=>CFG.ACCOUNT_HISTORY===creditFlag&&creditFlag?.enabled===creditEnabled&&creditFlag?.environment===creditEnvironment&&paymentEventHistoryBinding===binding&&S.route===route&&route.name===name&&route.params===params&&params.id===intent&&params.request===request&&params.amount===amount&&authEpoch===epoch&&(S.user?.id??null)===actor&&S.lang===lang&&S.role===role&&role!=='teacher'&&!S.loading&&!S.error&&CFG.PAYMENT_EVENT_HISTORY===flag&&flag.enabled===true&&flag.environment==='isolated'&&CFG.SUPABASE_URL===PAYMENT_EVENT_HISTORY_BACKEND&&CFG.SUPABASE_ANON_KEY===PAYMENT_EVENT_HISTORY_KEY&&sb===client&&client.auth===auth;
  binding.active=active;paymentEventHistoryPanel=createWebPaymentEventHistoryPanel({creditEnabled:()=>CFG.ACCOUNT_HISTORY?.enabled===true&&CFG.ACCOUNT_HISTORY.environment==='isolated',expected,actor,intent,resolve:()=>client,active,visible:()=>document.visibilityState==='visible',document,window,zh:lang==='zh'});
 }paymentEventHistoryPanel.mount(root);
}
const LESSON_REQUEST_HISTORY_BACKEND=CFG.SUPABASE_URL,LESSON_REQUEST_HISTORY_KEY=CFG.SUPABASE_ANON_KEY;
let lessonRequestHistoryPanel=null,lessonRequestHistoryBinding=null;
function disposeLessonRequestHistory(){lessonRequestHistoryPanel?.close();lessonRequestHistoryPanel=null;lessonRequestHistoryBinding=null;}
function mountLessonRequestHistory(){
 const root=document.getElementById('lesson-request-history-root'),route=S.route,params=route.params,booking=params?.id,name=route.name,flag=CFG.LESSON_REQUEST_HISTORY,epoch=authEpoch,client=sb,auth=sb?.auth,lang=S.lang,role=S.role,actor=S.user?.id??null;
 if(!root||PREVIEW||S.loading||S.error||name!=='lessonRequests'||role==='teacher'||!goalID(booking)||!goalID(actor)||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==LESSON_REQUEST_HISTORY_BACKEND||CFG.SUPABASE_ANON_KEY!==LESSON_REQUEST_HISTORY_KEY){disposeLessonRequestHistory();if(root)root.textContent=lang==='zh'?'当前身份或隔离环境未开放本人请求履历。':'Request history is unavailable in this environment.';return;}
 const next={route,params,booking,name,flag,epoch,client,auth,lang,role,actor};if(!lessonRequestHistoryBinding||Object.keys(next).some(k=>lessonRequestHistoryBinding[k]!==next[k])){
  disposeLessonRequestHistory();const binding=next;lessonRequestHistoryBinding=binding;
  const active=()=>lessonRequestHistoryBinding===binding&&S.route===route&&route.name===name&&route.params===params&&params.id===booking&&authEpoch===epoch&&(S.user?.id??null)===actor&&S.lang===lang&&S.role===role&&role!=='teacher'&&!S.loading&&!S.error&&CFG.LESSON_REQUEST_HISTORY===flag&&flag.enabled===true&&flag.environment==='isolated'&&CFG.SUPABASE_URL===LESSON_REQUEST_HISTORY_BACKEND&&CFG.SUPABASE_ANON_KEY===LESSON_REQUEST_HISTORY_KEY&&sb===client&&client.auth===auth;
  binding.active=active;lessonRequestHistoryPanel=createWebLessonRequestHistoryPanel({orderEnabled:()=>CFG.ACCOUNT_HISTORY?.enabled===true&&CFG.ACCOUNT_HISTORY.environment==='isolated',actor,booking,resolve:()=>client,active,visible:()=>document.visibilityState==='visible',document,window,zh:lang==='zh',open:id=>{if(active())void navigate('lessonOrder',{id});}});
 }lessonRequestHistoryPanel.mount(root);
}
const PACK_USAGE_BACKEND=CFG.SUPABASE_URL,PACK_USAGE_KEY=CFG.SUPABASE_ANON_KEY;
let packUsagePanel=null,packUsageBinding=null;
function disposePackUsage(){packUsagePanel?.close();packUsagePanel=null;packUsageBinding=null;}
function mountPackUsage(){
 const root=document.getElementById('pack-usage-root'),route=S.route,params=route.params,order=params?.id,name=route.name,flag=CFG.PACK_USAGE,epoch=authEpoch,client=sb,auth=sb?.auth,lang=S.lang,role=S.role,actor=S.user?.id??null;
 if(!root||PREVIEW||S.loading||S.error||name!=='packUsage'||role==='teacher'||!goalID(order)||!goalID(actor)||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==PACK_USAGE_BACKEND||CFG.SUPABASE_ANON_KEY!==PACK_USAGE_KEY){disposePackUsage();if(root)root.textContent=lang==='zh'?'当前身份或隔离环境未开放课包去向。':'Pack allocations are unavailable in this environment.';return;}
 const next={route,params,order,name,flag,epoch,client,auth,lang,role,actor};if(!packUsageBinding||Object.keys(next).some(k=>packUsageBinding[k]!==next[k])){
  disposePackUsage();const binding=next;packUsageBinding=binding;
  const active=()=>packUsageBinding===binding&&S.route===route&&route.name===name&&route.params===params&&params.id===order&&authEpoch===epoch&&(S.user?.id??null)===actor&&S.lang===lang&&S.role===role&&role!=='teacher'&&!S.loading&&!S.error&&CFG.PACK_USAGE===flag&&flag.enabled===true&&flag.environment==='isolated'&&CFG.SUPABASE_URL===PACK_USAGE_BACKEND&&CFG.SUPABASE_ANON_KEY===PACK_USAGE_KEY&&sb===client&&client.auth===auth;
  binding.active=active;packUsagePanel=createWebPackUsagePanel({orderEnabled:()=>CFG.ACCOUNT_HISTORY?.enabled===true&&CFG.ACCOUNT_HISTORY.environment==='isolated',actor,order,resolve:()=>client,active,visible:()=>document.visibilityState==='visible',document,window,zh:lang==='zh',open:id=>{if(active())void navigate(id?'lessonOrder':'wallet',id?{id}:{});}});
 }packUsagePanel.mount(root);
}
const LESSON_SUPPORT_BACKEND=CFG.SUPABASE_URL,LESSON_SUPPORT_KEY=CFG.SUPABASE_ANON_KEY;
let lessonSupportPanel=null,lessonSupportBinding=null;
function disposeLessonSupport(){lessonSupportPanel?.close();lessonSupportPanel=null;lessonSupportBinding=null;}
function mountLessonSupport(){
 const root=document.getElementById('lesson-support-root'),route=S.route,params=route.params,booking=params?.id,routeName=route.name,kind=route.name==='lessonSupport'?'course':'case',operator=route.name==='opsSupportLessonRecords',flag=CFG.LESSON_SUPPORT,epoch=authEpoch,client=sb,auth=sb?.auth,lang=S.lang,role=S.role,actor=S.user?.id??null;
 if(!root||PREVIEW||S.loading||S.error||!['lessonSupport','supportLessonRecords','opsSupportLessonRecords'].includes(route.name)||!goalID(booking)||!goalID(actor)||operator&&S.profile?.is_admin!==true||!operator&&S.role==='teacher'||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==LESSON_SUPPORT_BACKEND||CFG.SUPABASE_ANON_KEY!==LESSON_SUPPORT_KEY){disposeLessonSupport();if(root)root.textContent=lang==='zh'?'当前隔离环境未开放授课记录。':'Lesson records are unavailable in this environment.';return;}
 const next={route,routeName,params,booking,kind,operator,flag,epoch,client,auth,lang,role,actor};
 if(!lessonSupportBinding||Object.keys(next).some(k=>lessonSupportBinding[k]!==next[k])){
  disposeLessonSupport();const binding=next;lessonSupportBinding=binding;
  const active=()=>lessonSupportBinding===binding&&S.route===route&&route.name===routeName&&(operator?S.profile?.is_admin===true:S.role!=='teacher')&&route.params===params&&params.id===booking&&authEpoch===epoch&&(S.user?.id??null)===actor&&S.lang===lang&&S.role===role&&!S.loading&&!S.error&&CFG.LESSON_SUPPORT===flag&&flag.enabled===true&&flag.environment==='isolated'&&CFG.SUPABASE_URL===LESSON_SUPPORT_BACKEND&&CFG.SUPABASE_ANON_KEY===LESSON_SUPPORT_KEY&&sb===client&&client.auth===auth;
  lessonSupportBinding.active=active;lessonSupportPanel=createWebLessonSupportPanel({actor,id:booking,kind,operator,resolve:()=>client,active,visible:()=>document.visibilityState==='visible',document,window,zh:lang==='zh',supportEnabled:()=>CFG.COURSE_SUPPORT?.enabled===true&&CFG.COURSE_SUPPORT.environment==='isolated',recordsEnabled:()=>CFG.LESSON_RECORDS?.enabled===true&&CFG.LESSON_RECORDS.environment==='isolated',open:(type,id,ops)=>{if(!active())return;if(type==='case')void navigate(ops?'supportQueue':'supportCases',{id});else if(type==='new')void navigate('courseSupport',{id});else if(type==='records')void navigate(ops?'opsSupportLessonRecords':'supportLessonRecords',{id});else if(type==='lesson')void navigate('lessonRecords',{id});}});
 }lessonSupportPanel.mount(root);
}
const RECORDS_BACKEND=CFG.SUPABASE_URL,RECORDS_KEY=CFG.SUPABASE_ANON_KEY;
let lessonRecordsPanel=null,lessonRecordsBinding=null;
function disposeLessonRecords(){lessonRecordsPanel?.close();lessonRecordsPanel=null;lessonRecordsBinding=null;}
function mountLessonRecords(){
 const root=document.getElementById('lesson-records-root'),route=S.route,params=route.params,booking=params?.id,flag=CFG.LESSON_RECORDS,epoch=authEpoch,client=sb,auth=sb?.auth,lang=S.lang,role=S.role,actor=S.user?.id??null;
 if(!root||PREVIEW||S.loading||S.error||route.name!=='lessonRecords'||!goalID(booking)||!goalID(actor)||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==RECORDS_BACKEND||CFG.SUPABASE_ANON_KEY!==RECORDS_KEY){disposeLessonRecords();if(root)root.textContent=lang==='zh'?'当前隔离环境未开放授课记录。':'Lesson records are unavailable in this environment.';return;}
 const next={route,params,booking,flag,epoch,client,auth,lang,role,actor};
 if(!lessonRecordsBinding||Object.keys(next).some(k=>lessonRecordsBinding[k]!==next[k])){
  disposeLessonRecords();const binding=next;lessonRecordsBinding=binding;
  const active=()=>lessonRecordsBinding===binding&&S.route===route&&route.name==='lessonRecords'&&route.params===params&&params.id===booking&&authEpoch===epoch&&(S.user?.id??null)===actor&&S.lang===lang&&S.role===role&&!S.loading&&!S.error&&CFG.LESSON_RECORDS===flag&&flag.enabled===true&&flag.environment==='isolated'&&CFG.SUPABASE_URL===RECORDS_BACKEND&&CFG.SUPABASE_ANON_KEY===RECORDS_KEY&&sb===client&&client.auth===auth;
  lessonRecordsBinding.active=active;lessonRecordsPanel=createWebLessonRecordsPanel({actor,booking,resolve:()=>client,active,visible:()=>document.visibilityState==='visible',document,window,zh:lang==='zh',supportWorkspaceEnabled:()=>role!=='teacher'&&CFG.LESSON_SUPPORT?.enabled===true&&CFG.LESSON_SUPPORT.environment==='isolated',openSupport:id=>{if(active())void navigate('lessonSupport',{id});},orderAllowed:role!=='teacher',openOrder:id=>{if(active())navigate('lessonOrder',{id});}});
 }lessonRecordsPanel.mount(root);
}
const TRUST_BACKEND=CFG.SUPABASE_URL,TRUST_KEY=CFG.SUPABASE_ANON_KEY;
let teacherTrustPanel=null,teacherTrustBinding=null;
function disposeTeacherTrust(){teacherTrustPanel?.close();teacherTrustPanel=null;teacherTrustBinding=null;}
function mountTeacherTrust(){
 const root=document.getElementById('teacher-trust-root'),route=S.route,params=route.params,teacher=params?.id,flag=CFG.TEACHER_TRUST,epoch=authEpoch,client=sb,auth=sb?.auth,lang=S.lang,actor=S.user?.id??null;
 if(!root||PREVIEW||S.loading||S.error||route.name!=='teacherTrust'||!goalID(teacher)||flag?.enabled!==true||flag.environment!=='isolated'||CFG.SUPABASE_URL!==TRUST_BACKEND||CFG.SUPABASE_ANON_KEY!==TRUST_KEY){disposeTeacherTrust();if(root)root.textContent=lang==='zh'?'当前隔离环境未开放公开依据读取。':'Public basis is unavailable in this environment.';return;}
 const next={route,params,teacher,flag,epoch,client,auth,lang,actor};
 if(!teacherTrustBinding||Object.keys(next).some(k=>teacherTrustBinding[k]!==next[k])){
  disposeTeacherTrust();const binding=next;teacherTrustBinding=binding;
  const active=()=>teacherTrustBinding===binding&&S.route===route&&route.name==='teacherTrust'&&route.params===params&&params.id===teacher&&authEpoch===epoch&&(S.user?.id??null)===actor&&S.lang===lang&&!S.loading&&!S.error&&CFG.TEACHER_TRUST===flag&&flag.enabled===true&&flag.environment==='isolated'&&CFG.SUPABASE_URL===TRUST_BACKEND&&CFG.SUPABASE_ANON_KEY===TRUST_KEY&&sb===client&&client.auth===auth;
  teacherTrustBinding.active=active;teacherTrustPanel=createWebTeacherTrustPanel({teacher,resolve:()=>client,active,visible:()=>document.visibilityState==='visible',document,window,zh:lang==='zh',openTeacher:id=>{if(active())navigate('teacher',{id});}});
 }teacherTrustPanel.mount(root);
}
let reviewReportsPanel=null,reviewReportsBinding=null;const retiringReviewReports=new Set();
function reviewReportsBusy(){for(const p of retiringReviewReports)if(!p.state.busy)retiringReviewReports.delete(p);return !!reviewReportsPanel?.state.busy||retiringReviewReports.size>0;}
function disposeReviewReports(){const p=reviewReportsPanel;reviewReportsPanel=null;reviewReportsBinding=null;if(p?.state.busy)retiringReviewReports.add(p);p?.close();}
function reviewReportsMayLeave(){return !reviewReportsBusy()&&(!reviewReportsPanel||reviewReportsPanel.allowLeave());}
function reviewReportsWarnLeave(){return reviewReportsBusy()||!!reviewReportsPanel?.shouldWarnLeave();}
function mountReviewReports(){
 const root=document.getElementById('review-reports-root'),config=CFG.REVIEW_SAFETY,route=S.route,params=route.params,seed=params?.id||'',actor=S.user?.id,role=S.role,admin=S.profile?.is_admin===true,name=route.name,operator=name==='reviewReportsOps',epoch=authEpoch,client=sb,auth=sb?.auth;
 if(!root||PREVIEW||!goalID(actor)||S.loading||S.error||!['reviewReports','reviewReportsOps'].includes(route.name)||seed!==''&&!goalID(seed)||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==REVIEW_REPORTS_BACKEND||CFG.SUPABASE_ANON_KEY!==REVIEW_REPORTS_KEY){disposeReviewReports();if(root)root.textContent='当前身份、原案件编号或隔离环境不可核验。';return;}
 const next={actor,route,params,seed,role,admin,name,operator,epoch,config,client,auth};
 if(!reviewReportsBinding||Object.keys(next).some(k=>reviewReportsBinding[k]!==next[k])){
  disposeReviewReports();reviewReportsBinding=next;
  const active=()=>S.user?.id===actor&&S.route===route&&S.route.name===name&&S.route.params===params&&(params.id||'')===seed&&S.role===role&&(S.profile?.is_admin===true)===admin&&authEpoch===epoch&&!S.loading&&!S.error&&CFG.REVIEW_SAFETY===config&&config.enabled===true&&config.environment==='isolated'&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===REVIEW_REPORTS_BACKEND&&CFG.SUPABASE_ANON_KEY===REVIEW_REPORTS_KEY;
  next.active=active;
  const storage={getItem:async k=>localStorage.getItem(k),setItem:async(k,v)=>localStorage.setItem(k,v),removeItem:async k=>localStorage.removeItem(k)},lease=(key,run)=>{if(typeof navigator.locks?.request!=='function')throw Error('file_report_storage_unavailable');return navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},lock=>{if(!lock)throw Error('file_report_busy_elsewhere');return run();});};
  const blocked=()=>retiringReviewReports.size>0||S.portalBusy||(typeof fileReportsOpsBusy==='function'&&fileReportsOpsBusy())||(typeof lessonFilesBusy==='function'&&lessonFilesBusy())||(typeof classroomMediaBusy==='function'&&classroomMediaBusy())||(typeof lessonWhiteboardBusy==='function'&&lessonWhiteboardBusy())||(typeof documentArchiveBusy==='function'&&documentArchiveBusy())||(typeof lessonDocumentsBusy==='function'&&lessonDocumentsBusy())||(typeof noteAutosaveBusy==='function'&&noteAutosaveBusy())||(typeof opsOrderSearchBusy==='function'&&opsOrderSearchBusy())||(typeof noteHistoryBusy==='function'&&noteHistoryBusy())||(typeof feedbackQueueBusy==='function'&&feedbackQueueBusy())||(typeof supportWorkBusy==='function'&&supportWorkBusy())||(typeof courseSupportBusy==='function'&&courseSupportBusy());
  const digestBytes=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
  reviewReportsPanel=createWebReviewReportsPanel({document,window,config,actor,operator,recoveryOnly:operator&&!admin,booking:seed||null,seed:!operator?seed||undefined:undefined,backend:REVIEW_REPORTS_BACKEND,resolve:()=>client,active,visible:()=>document.visibilityState==='visible',storage,lease,uuid:()=>crypto.randomUUID(),digestBytes,digest:body=>digestBytes(new TextEncoder().encode(body)),blocked,onSettled:()=>{teacherLoadFrame++;publicReviewFrame++;S.teachersAt=0;S.reviews=[];reviewReportsBusy();render();},onCompositionEnd:()=>{if(active())render();},confirmLeave:()=>window.confirm('离开将清除本页未提交评价处理说明；已经登记的记录与本机原请求编号保留。确认离开？'),confirmClose:()=>window.confirm('只封口原处理编号，阻止该编号迟到提交；不会重新处理评价。确认？')});
 }reviewReportsPanel.mount(root);
}

const FILE_REPORTS_OPS_BACKEND=CFG.SUPABASE_URL,FILE_REPORTS_OPS_KEY=CFG.SUPABASE_ANON_KEY;
let fileReportsOpsPanel=null,fileReportsOpsBinding=null;const retiringFileReportsOps=new Set();
function fileReportsOpsBusy(){for(const p of retiringFileReportsOps)if(!p.state.busy)retiringFileReportsOps.delete(p);return !!fileReportsOpsPanel?.state.busy||retiringFileReportsOps.size>0;}
function disposeFileReportsOps(){const p=fileReportsOpsPanel;fileReportsOpsPanel=null;fileReportsOpsBinding=null;if(p?.state.busy)retiringFileReportsOps.add(p);p?.close();}
function fileReportsOpsMayLeave(){return !fileReportsOpsBusy()&&(!fileReportsOpsPanel||fileReportsOpsPanel.allowLeave());}
function fileReportsOpsWarnLeave(){return fileReportsOpsBusy()||!!fileReportsOpsPanel?.shouldWarnLeave();}
function mountFileReportsOps(){
 const root=document.getElementById('file-reports-ops-root'),config=CFG.LESSON_FILE_REPORTS,route=S.route,params=route.params,seed=params?.id||'',actor=S.user?.id,role=S.role,admin=S.profile?.is_admin===true,epoch=authEpoch,client=sb,auth=sb?.auth;
 if(!root||PREVIEW||!goalID(actor)||S.loading||S.error||route.name!=='fileReportsOps'||seed!==''&&!goalID(seed)||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==FILE_REPORTS_OPS_BACKEND||CFG.SUPABASE_ANON_KEY!==FILE_REPORTS_OPS_KEY){disposeFileReportsOps();if(root)root.textContent='当前身份、原案件编号或隔离环境不可核验。';return;}
 const next={actor,route,params,seed,role,admin,epoch,config,client,auth};
 if(!fileReportsOpsBinding||Object.keys(next).some(k=>fileReportsOpsBinding[k]!==next[k])){
  disposeFileReportsOps();fileReportsOpsBinding=next;
  const active=()=>S.user?.id===actor&&S.route===route&&S.route.name==='fileReportsOps'&&S.route.params===params&&(params.id||'')===seed&&S.role===role&&(S.profile?.is_admin===true)===admin&&authEpoch===epoch&&!S.loading&&!S.error&&CFG.LESSON_FILE_REPORTS===config&&config.enabled===true&&config.environment==='isolated'&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===FILE_REPORTS_OPS_BACKEND&&CFG.SUPABASE_ANON_KEY===FILE_REPORTS_OPS_KEY;
  next.active=active;
  const storage={getItem:async k=>localStorage.getItem(k),setItem:async(k,v)=>localStorage.setItem(k,v),removeItem:async k=>localStorage.removeItem(k)},lease=(key,run)=>{if(typeof navigator.locks?.request!=='function')throw Error('file_report_storage_unavailable');return navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},lock=>{if(!lock)throw Error('file_report_busy_elsewhere');return run();});};
  const blocked=()=>retiringFileReportsOps.size>0||S.portalBusy||(typeof lessonFilesBusy==='function'&&lessonFilesBusy())||(typeof classroomMediaBusy==='function'&&classroomMediaBusy())||(typeof lessonWhiteboardBusy==='function'&&lessonWhiteboardBusy())||(typeof documentArchiveBusy==='function'&&documentArchiveBusy())||(typeof lessonDocumentsBusy==='function'&&lessonDocumentsBusy())||(typeof noteAutosaveBusy==='function'&&noteAutosaveBusy())||(typeof opsOrderSearchBusy==='function'&&opsOrderSearchBusy())||(typeof noteHistoryBusy==='function'&&noteHistoryBusy())||(typeof feedbackQueueBusy==='function'&&feedbackQueueBusy())||(typeof supportWorkBusy==='function'&&supportWorkBusy())||(typeof courseSupportBusy==='function'&&courseSupportBusy());
  const digestBytes=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
  fileReportsOpsPanel=createWebFileReportsPanel({document,window,config,actor,operator:true,recoveryOnly:!admin,seed:seed||undefined,backend:FILE_REPORTS_OPS_BACKEND,resolve:()=>client,active,visible:()=>document.visibilityState==='visible',storage,lease,uuid:()=>crypto.randomUUID(),digestBytes,digest:body=>digestBytes(new TextEncoder().encode(body)),blocked,onSettled:()=>{fileReportsOpsBusy();render();},onCompositionEnd:()=>{if(active())render();},confirmLeave:()=>window.confirm('离开将清除本页未提交附件处理说明；已经登记的记录与本机原请求编号保留。确认离开？'),confirmClose:()=>window.confirm('只封口原处理编号，阻止该编号迟到提交；不会重新处理文件。确认？')});
 }fileReportsOpsPanel.mount(root);
}

const COURSE_MESSAGES_BACKEND=CFG.SUPABASE_URL;
let courseMessagesPanel=null,courseMessagesBinding=null;const retiringCourseMessages=new Set();
function courseMessagesBusy(){for(const p of retiringCourseMessages)if(!p.state.busy)retiringCourseMessages.delete(p);return !!courseMessagesPanel?.state.busy||retiringCourseMessages.size>0;}
function disposeCourseMessages(){const p=courseMessagesPanel;courseMessagesPanel=null;courseMessagesBinding=null;if(p?.state.busy)retiringCourseMessages.add(p);p?.close();}
function courseMessagesMayLeave(){return !courseMessagesBusy()&&(S.route.name==='classroom'||!courseMessagesPanel||courseMessagesPanel.mayLeave());}
function courseMessagesWarnLeave(){return courseMessagesBusy()||!!courseMessagesPanel?.warnLeave();}
function courseMessagesRoleChange(){if(!courseMessagesMayLeave())return false;disposeCourseMessages();return true;}
function mountCourseMessages(){
 const root=document.getElementById('course-messages-root'),proof=S.courseMessageRoleBinding,embedded=S.route.name==='classroom',source=embedded?classroomSource():null;
 if(embedded&&!S.classroomMessagesOpen){disposeCourseMessages();root?.replaceChildren();return;}
 const owned=embedded?source&&source.context.peer_id&&source.actor===S.user?.id&&source.role===S.role:proof&&proof.route===S.route&&proof.id===S.route.params?.id&&proof.actor===S.user?.id&&proof.e===authEpoch&&proof.mode===S.role&&proof.client===sb;
 if(!owned||!root||PREVIEW||!S.user||S.loading||!embedded&&S.route.name!=='courseMessages'||!['student','teacher'].includes(S.role)||S.role==='teacher'&&S.me?.status!=='approved'||CFG.SUPABASE_URL!==COURSE_MESSAGES_BACKEND){disposeCourseMessages();if(root){root.replaceChildren();root.textContent=S.lang==='zh'?'请从本人课程进入；身份核对未完成时，可先重新核对本人课程身份。':'Open your own lesson; verify its role again if the initial check did not complete.';}return;}
 const actor=S.user.id,route=S.route,params=route.params,bookingId=params?.id,mode=S.role,epoch=authEpoch,client=sb,auth=sb?.auth,teacherStatus=S.me?.status;
 if(!courseMessagesBinding||courseMessagesBinding.actor!==actor||courseMessagesBinding.route!==route||courseMessagesBinding.params!==params||courseMessagesBinding.bookingId!==bookingId||courseMessagesBinding.mode!==mode||courseMessagesBinding.epoch!==epoch||courseMessagesBinding.proof!==(embedded?null:proof)||courseMessagesBinding.context!==source?.context||courseMessagesBinding.client!==client||courseMessagesBinding.auth!==auth||courseMessagesBinding.teacherStatus!==teacherStatus){
  disposeCourseMessages();const active=()=>S.user?.id===actor&&S.route===route&&S.route.params===params&&S.route.params?.id===bookingId&&(embedded?S.classroomMessagesOpen&&sameClassroom(source,classroomSource()):S.route.name==='courseMessages'&&S.courseMessageRoleBinding===proof)&&S.role===mode&&S.me?.status===teacherStatus&&(mode!=='teacher'||teacherStatus==='approved')&&authEpoch===epoch&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===COURSE_MESSAGES_BACKEND;
  courseMessagesBinding={actor,route,params,bookingId,mode,epoch,proof:embedded?null:proof,context:source?.context,client,auth,teacherStatus,embedded,active};
  const blocked=()=>{if(typeof classroomMediaBusy==='function'&&classroomMediaBusy())return true;if(retiringCourseMessages.size)return true;if(!embedded)return false;return S.portalBusy||noteHistoryCompositionActive()||!!lessonWhiteboardPanel?.state.busy||!!lessonWhiteboardPanel?.state.drawing||retiringLessonWhiteboard.size>0||documentArchiveBusy()||classroomDocumentsWorkBusy()||noteAutosaveBusy()||opsOrderSearchBusy()||noteHistoryBusy()||feedbackQueueBusy()||supportWorkBusy()||courseSupportBusy();};
  courseMessagesPanel=createWebCourseMessagesPanel({document,window,actor,bookingId,mode,embedded,expectedPeer:source?.context.peer_id,backend:COURSE_MESSAGES_BACKEND,resolve:()=>client,active,blocked,visible:()=>document.visibilityState!=='hidden',store:createWebMessageStore({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)},navigator.locks,COURSE_MESSAGES_BACKEND),randomUUID:()=>crypto.randomUUID(),subscribe:(uid,event,status)=>subscribeMessageChanges(client,uid,event,status),language:()=>S.lang,stamp:fStamp,redrawRoot:()=>render(),onSettled:()=>{courseMessagesBusy();if(typeof render==='function')render();},filesEnabled:()=>CFG.LESSON_FILES?.enabled===true&&CFG.LESSON_FILES.environment==='isolated',openFiles:id=>navigate('lessonFiles',{id}),openCourse:id=>navigate('classroom',{id})});
 }courseMessagesPanel.mount(root);
}
const REVIEW_PLAN_HISTORY_BACKEND=CFG.SUPABASE_URL;
let planHistoryPanel=null,planHistoryBinding=null;
function disposeReviewPlanHistory(){planHistoryPanel?.close();planHistoryPanel=null;planHistoryBinding=null;}
function mountReviewPlanHistory(){
 const root=document.getElementById('review-plan-history-root'),config=CFG.REVIEW_PLAN_HISTORY;
 if(!root||PREVIEW||!S.user||S.loading||config?.enabled!==true||CFG.SUPABASE_URL!==REVIEW_PLAN_HISTORY_BACKEND){disposeReviewPlanHistory();return;}
 const actor=S.user.id,route=S.route,booking=route.params?.id,epoch=authEpoch;let historyVisible=document.visibilityState==='visible';
 if(!planHistoryBinding||planHistoryBinding.actor!==actor||planHistoryBinding.route!==route||planHistoryBinding.booking!==booking||planHistoryBinding.epoch!==epoch||planHistoryBinding.config!==config){disposeReviewPlanHistory();planHistoryBinding={actor,route,booking,epoch,config};planHistoryPanel=createWebReviewPlanHistoryPanel({document,config,actor,booking,backendOrigin:REVIEW_PLAN_HISTORY_BACKEND,language:()=>S.lang,active:()=>S.user?.id===actor&&S.route===route&&S.route.params?.id===booking&&authEpoch===epoch&&CFG.REVIEW_PLAN_HISTORY===config&&CFG.SUPABASE_URL===REVIEW_PLAN_HISTORY_BACKEND,visible:()=>historyVisible&&document.visibilityState==='visible',resolve:()=>sb,openHomework:reviewVersion=>navigate('homeworkHistory',{id:booking,reviewVersion}),subscribeVisibility:fn=>{const visibility=()=>{historyVisible=document.visibilityState==='visible';fn();},hide=()=>{historyVisible=false;fn();},show=()=>{historyVisible=document.visibilityState==='visible';fn();};document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',hide);window.addEventListener('pageshow',show);return()=>{document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',hide);window.removeEventListener('pageshow',show);};}});}
 planHistoryPanel.mount(root);
}
const REVIEW_QUEUE_BACKEND=CFG.SUPABASE_URL;
let reviewQueuePanel=null,reviewQueueBinding=null;
function disposeReviewQueue(){reviewQueuePanel?.close();reviewQueuePanel=null;reviewQueueBinding=null;}
function mountReviewQueue(){
 const root=document.getElementById('review-queue-root'),config=CFG.REVIEW_QUEUE,actor=S.user?.id,route=S.route,params=route.params,role=S.role==='teacher'?'teacher':'student',epoch=authEpoch,key=CFG.SUPABASE_ANON_KEY,client=sb,auth=client?.auth,completion=CFG.REVIEW_PLAN_COMPLETION;
 if(!root||PREVIEW||!actor||S.loading||S.error||route.name!=='progress'||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==REVIEW_QUEUE_BACKEND){disposeReviewQueue();return;}
 let queueVisible=document.visibilityState==='visible';const incoming={actor,route,params,role,epoch,config,key,client,auth,completion};
 if(!reviewQueueBinding||Object.keys(incoming).some(k=>reviewQueueBinding[k]!==incoming[k])){
  disposeReviewQueue();reviewQueueBinding={...incoming,currentRoot:root};const binding=reviewQueueBinding,active=()=>reviewQueueBinding===binding&&document.getElementById('review-queue-root')===binding.currentRoot&&S.user?.id===actor&&S.route===route&&route.name==='progress'&&route.params===params&&(S.role==='teacher'?'teacher':'student')===role&&!S.loading&&!S.error&&authEpoch===epoch&&CFG.REVIEW_QUEUE===config&&config.enabled===true&&config.environment==='isolated'&&CFG.SUPABASE_URL===REVIEW_QUEUE_BACKEND&&CFG.SUPABASE_ANON_KEY===key&&sb===client&&client.auth===auth;
  const completionEnabled=()=>active()&&role==='student'&&CFG.REVIEW_PLAN_COMPLETION===completion&&completion?.enabled===true&&completion.environment==='isolated';
  reviewQueuePanel=createWebReviewQueuePanel({document,config,actor,role,originalSource:role==='student',backendOrigin:REVIEW_QUEUE_BACKEND,language:()=>S.lang,active,visible:()=>queueVisible&&document.visibilityState==='visible',resolve:()=>client,completionEnabled,openCompletion:target=>{if(completionEnabled())navigate('reviewPlanCompletion',{id:target.bookingId,planVersion:target.planVersion});},openPlan:id=>{if(active())navigate('reviewPlan',{id});},subscribeVisibility:fn=>{const visibility=()=>{queueVisible=document.visibilityState==='visible';fn();},hide=()=>{queueVisible=false;fn();},show=()=>{queueVisible=document.visibilityState==='visible';fn();};document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',hide);window.addEventListener('pageshow',show);window.addEventListener('blur',hide);window.addEventListener('focus',show);return()=>{document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',hide);window.removeEventListener('pageshow',show);window.removeEventListener('blur',hide);window.removeEventListener('focus',show);};}});
 }
 reviewQueueBinding.currentRoot=root;reviewQueuePanel.mount(root);
}
const OPS_ORDER_SEARCH_BACKEND=CFG.SUPABASE_URL,OPS_ORDER_SEARCH_KEY=CFG.SUPABASE_ANON_KEY;
let opsOrderSearchPanel=null,opsOrderSearchBinding=null;
const retiringOpsOrderSearch=new Set();
function opsOrderSearchBusy(){for(const p of retiringOpsOrderSearch)if(!p.state.busy)retiringOpsOrderSearch.delete(p);return !!opsOrderSearchPanel?.state.busy||retiringOpsOrderSearch.size>0;}
function disposeOpsOrderSearch(){if(opsOrderSearchPanel?.state.busy)retiringOpsOrderSearch.add(opsOrderSearchPanel);opsOrderSearchPanel?.close();opsOrderSearchPanel=null;opsOrderSearchBinding=null;}
function opsOrderSearchMayLeave(){return !opsOrderSearchBusy()&&(!opsOrderSearchPanel||opsOrderSearchPanel.allowLeave());}
function opsOrderSearchWarnLeave(){return opsOrderSearchBusy()||!!opsOrderSearchPanel?.shouldWarnLeave();}
function mountOpsOrderSearch(){const root=document.getElementById('ops-order-search-root'),config=CFG.OPS_ORDER_SEARCH,route=S.route,params=route.params,actor=S.user?.id,mode=S.role,epoch=authEpoch,client=sb,auth=sb?.auth,rawSeed=params?.id,seed=rawSeed===''?undefined:typeof rawSeed==='string'?rawSeed.toLowerCase():rawSeed;
 if(!root||PREVIEW||!actor||S.loading||S.profile?.is_admin!==true||route.name!=='opsOrders'||seed!==undefined&&!goalID(seed)||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==OPS_ORDER_SEARCH_BACKEND||CFG.SUPABASE_ANON_KEY!==OPS_ORDER_SEARCH_KEY){disposeOpsOrderSearch();if(root)root.textContent='当前账号或隔离环境未开放运营检索，请核对运营权限。';return;}
 if(!opsOrderSearchBinding||opsOrderSearchBinding.actor!==actor||opsOrderSearchBinding.route!==route||opsOrderSearchBinding.params!==params||opsOrderSearchBinding.seed!==seed||opsOrderSearchBinding.rawSeed!==rawSeed||opsOrderSearchBinding.mode!==mode||opsOrderSearchBinding.epoch!==epoch||opsOrderSearchBinding.config!==config||opsOrderSearchBinding.client!==client||opsOrderSearchBinding.auth!==auth){disposeOpsOrderSearch();opsOrderSearchBinding={actor,route,params,seed,rawSeed,mode,epoch,config,client,auth};const active=()=>S.user?.id===actor&&S.profile?.is_admin===true&&S.route===route&&S.route.params===params&&params.id===rawSeed&&route.name==='opsOrders'&&S.role===mode&&authEpoch===epoch&&CFG.OPS_ORDER_SEARCH===config&&config.enabled===true&&config.environment==='isolated'&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===OPS_ORDER_SEARCH_BACKEND&&CFG.SUPABASE_ANON_KEY===OPS_ORDER_SEARCH_KEY;
 opsOrderSearchPanel=createWebOpsOrderSearchPanel({document,window,config,actor,seed,backend:OPS_ORDER_SEARCH_BACKEND,resolve:()=>client,active,onCompositionEnd:()=>{if(active())render();},visible:()=>document.visibilityState==='visible',blocked:()=>{opsOrderSearchBusy();return ((typeof reviewReportsBusy==='function'&&reviewReportsBusy())||(typeof fileReportsOpsBusy==='function'&&fileReportsOpsBusy()))||(typeof lessonFilesBusy==='function'&&lessonFilesBusy())||(typeof lessonWhiteboardBusy==='function'&&lessonWhiteboardBusy())||retiringOpsOrderSearch.size>0||(typeof documentArchiveBusy==='function'&&documentArchiveBusy())||(typeof lessonDocumentsBusy==='function'&&lessonDocumentsBusy())||(typeof noteAutosaveBusy==='function'&&noteAutosaveBusy())||(typeof noteHistoryBusy==='function'&&noteHistoryBusy())||(typeof feedbackQueueBusy==='function'&&feedbackQueueBusy())||(typeof supportWorkBusy==='function'&&supportWorkBusy())||(typeof courseSupportBusy==='function'&&courseSupportBusy());},onSettled:()=>{if(typeof mountLessonWhiteboard==='function')mountLessonWhiteboard();if(typeof mountDocumentArchive==='function')mountDocumentArchive();if(typeof mountLessonDocuments==='function')mountLessonDocuments();if(typeof mountNoteAutosave==='function')mountNoteAutosave();opsOrderSearchBusy();mountOpsOrderSearch();if(typeof mountNoteHistory==='function')mountNoteHistory();if(typeof noteHistoryPanel!=='undefined')noteHistoryPanel?.refresh();if(typeof mountFeedbackQueue==='function')mountFeedbackQueue();if(typeof feedbackQueuePanel!=='undefined')feedbackQueuePanel?.refresh();if(typeof mountSupportWork==='function')mountSupportWork();if(typeof supportWorkPanel!=='undefined')supportWorkPanel?.refresh();if(typeof mountCourseSupport==='function')mountCourseSupport();if(typeof courseSupportPanel!=='undefined')courseSupportPanel?.refresh();}});
 }opsOrderSearchPanel.mount(root);
}
const NOTE_AUTOSAVE_BACKEND=CFG.SUPABASE_URL,NOTE_AUTOSAVE_KEY=CFG.SUPABASE_ANON_KEY;
let noteAutosavePanel=null,noteAutosaveBinding=null;
const retiringNoteAutosave=new Set();
function noteAutosaveBusy(){for(const p of retiringNoteAutosave)if(!p.state.busy)retiringNoteAutosave.delete(p);return !!noteAutosavePanel?.state.busy||retiringNoteAutosave.size>0;}
function disposeNoteAutosave(){if(noteAutosavePanel?.state.busy)retiringNoteAutosave.add(noteAutosavePanel);noteAutosavePanel?.close();noteAutosavePanel=null;noteAutosaveBinding=null;}
function noteAutosaveMayLeave(){return !noteAutosaveBusy()&&(!noteAutosavePanel||noteAutosavePanel.allowLeave());}
function noteAutosaveWarnLeave(){return noteAutosaveBusy()||!!noteAutosavePanel?.shouldWarnLeave();}
function mountNoteAutosave(){const root=document.getElementById('note-autosave-root'),config=CFG.NOTE_AUTOSAVE,route=S.route,params=route.params,booking=params?.id,actor=S.user?.id,mode=S.role,epoch=authEpoch,client=sb,auth=sb?.auth;
 if(!root||PREVIEW||!actor||S.loading||route.name!=='noteAutosave'||!goalID(booking)||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==NOTE_AUTOSAVE_BACKEND||CFG.SUPABASE_ANON_KEY!==NOTE_AUTOSAVE_KEY){disposeNoteAutosave();if(root)root.textContent='当前账号、原课程或隔离环境不可核验。';return;}
 if(!noteAutosaveBinding||noteAutosaveBinding.actor!==actor||noteAutosaveBinding.route!==route||noteAutosaveBinding.params!==params||noteAutosaveBinding.booking!==booking||noteAutosaveBinding.mode!==mode||noteAutosaveBinding.epoch!==epoch||noteAutosaveBinding.config!==config||noteAutosaveBinding.client!==client||noteAutosaveBinding.auth!==auth){disposeNoteAutosave();noteAutosaveBinding={actor,route,params,booking,mode,epoch,config,client,auth};const active=()=>S.user?.id===actor&&S.route===route&&S.route.params===params&&params.id===booking&&route.name==='noteAutosave'&&S.role===mode&&authEpoch===epoch&&CFG.NOTE_AUTOSAVE===config&&config.enabled===true&&config.environment==='isolated'&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===NOTE_AUTOSAVE_BACKEND&&CFG.SUPABASE_ANON_KEY===NOTE_AUTOSAVE_KEY;
 const storage={getItem:async k=>localStorage.getItem(k),setItem:async(k,v)=>localStorage.setItem(k,v),removeItem:async k=>localStorage.removeItem(k)},lease=(key,run)=>{if(typeof navigator.locks?.request!=='function')throw Error('note_storage_invalid');return navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},lock=>{if(!lock)throw Error('note_busy_elsewhere');return run();});};
 noteAutosavePanel=createWebNoteAutosavePanel({document,window,config,actor,booking,backend:NOTE_AUTOSAVE_BACKEND,resolve:()=>client,active,visible:()=>document.visibilityState==='visible',storage,lease,uuid:()=>crypto.randomUUID(),digest:async body=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body)))).map(v=>v.toString(16).padStart(2,'0')).join(''),blocked:()=>{noteAutosaveBusy();return ((typeof reviewReportsBusy==='function'&&reviewReportsBusy())||(typeof fileReportsOpsBusy==='function'&&fileReportsOpsBusy()))||(typeof lessonFilesBusy==='function'&&lessonFilesBusy())||(typeof lessonWhiteboardBusy==='function'&&lessonWhiteboardBusy())||retiringNoteAutosave.size>0||(typeof lessonWhiteboardBusy==='function'&&lessonWhiteboardBusy())||documentArchiveBusy()||lessonDocumentsBusy()||opsOrderSearchBusy()||noteHistoryBusy()||feedbackQueueBusy()||supportWorkBusy()||courseSupportBusy();},onSettled:()=>{noteAutosaveBusy();mountNoteAutosave();mountDocumentArchive();if(typeof mountLessonWhiteboard==='function')mountLessonWhiteboard();mountLessonDocuments();lessonDocumentsPanel?.refresh();mountOpsOrderSearch();opsOrderSearchPanel?.refresh();mountNoteHistory();noteHistoryPanel?.refresh();mountFeedbackQueue();feedbackQueuePanel?.refresh();mountSupportWork();supportWorkPanel?.refresh();mountCourseSupport();courseSupportPanel?.refresh();},onCompositionEnd:()=>{if(active())render();},confirmLeave:()=>window.confirm('离开会丢失本页未保存草稿；本机原请求编号保留。确定离开？'),confirmDiscard:()=>window.confirm('采用最新正文并放弃本页草稿？'),confirmEmpty:()=>window.confirm('确认把共享笔记清空，并保存一个空白版本？'),confirmClose:()=>window.confirm('封口后迟到的原请求不能保存。确认只封口原编号？'),openHistory:()=>{if(active())void navigate('noteHistory',{id:booking});}});
 }noteAutosavePanel.mount(root);
}
const LESSON_DOCUMENTS_BACKEND=CFG.SUPABASE_URL,LESSON_DOCUMENTS_KEY=CFG.SUPABASE_ANON_KEY;
let lessonDocumentsPanel=null,lessonDocumentsBinding=null;
const retiringLessonDocuments=new Set();
function lessonDocumentsBusy(){for(const p of retiringLessonDocuments)if(!p.state.busy)retiringLessonDocuments.delete(p);return !!lessonDocumentsPanel?.state.busy||retiringLessonDocuments.size>0;}
function disposeLessonDocuments(){const p=lessonDocumentsPanel;lessonDocumentsPanel=null;lessonDocumentsBinding=null;if(p?.state.busy)retiringLessonDocuments.add(p);p?.close();}
function lessonDocumentsMayLeave(){return !(((typeof reviewReportsBusy==='function'&&reviewReportsBusy())||(typeof fileReportsOpsBusy==='function'&&fileReportsOpsBusy()))||(typeof lessonFilesBusy==='function'&&lessonFilesBusy()))&&!lessonDocumentsBusy()&&(S.route.name==='classroom'||!lessonDocumentsPanel||lessonDocumentsPanel.allowLeave());}
function lessonDocumentsWarnLeave(){return (typeof lessonFilesWarnLeave==='function'&&lessonFilesWarnLeave())||lessonDocumentsBusy()||!!lessonDocumentsPanel?.shouldWarnLeave();}
function mountLessonDocuments(){
 const root=document.getElementById('lesson-documents-root'),config=CFG.LESSON_DOCUMENTS,route=S.route,params=route.params,booking=params?.id,actor=S.user?.id,mode=S.role,teacherStatus=S.me?.status,epoch=authEpoch,client=sb,auth=sb?.auth,embedded=route.name==='classroom',source=embedded?classroomSource():null;
 if(embedded&&!S.classroomDocumentsOpen){disposeLessonDocuments();root?.replaceChildren();return;}
 if(!root||PREVIEW||!actor||S.loading||(!embedded&&route.name!=='lessonDocuments')||(embedded&&(!source||!source.peer||mode==='teacher'&&teacherStatus!=='approved'))||!goalID(booking)||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==LESSON_DOCUMENTS_BACKEND||CFG.SUPABASE_ANON_KEY!==LESSON_DOCUMENTS_KEY){disposeLessonDocuments();if(root){root.replaceChildren();root.textContent='当前账号、原课程或隔离环境不可核验。';}return;}
 if(!lessonDocumentsBinding||lessonDocumentsBinding.actor!==actor||lessonDocumentsBinding.route!==route||lessonDocumentsBinding.params!==params||lessonDocumentsBinding.booking!==booking||lessonDocumentsBinding.mode!==mode||lessonDocumentsBinding.teacherStatus!==teacherStatus||lessonDocumentsBinding.epoch!==epoch||lessonDocumentsBinding.config!==config||lessonDocumentsBinding.client!==client||lessonDocumentsBinding.auth!==auth||lessonDocumentsBinding.embedded!==embedded||!sameClassroomOptional(lessonDocumentsBinding.source,source)){
  disposeLessonDocuments();const active=()=>S.user?.id===actor&&S.route===route&&S.route.params===params&&params.id===booking&&(embedded?S.classroomDocumentsOpen&&sameClassroom(source,classroomSource()):route.name==='lessonDocuments')&&S.role===mode&&S.me?.status===teacherStatus&&authEpoch===epoch&&CFG.LESSON_DOCUMENTS===config&&config.enabled===true&&config.environment==='isolated'&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===LESSON_DOCUMENTS_BACKEND&&CFG.SUPABASE_ANON_KEY===LESSON_DOCUMENTS_KEY;
  lessonDocumentsBinding={actor,route,params,booking,mode,teacherStatus,epoch,config,client,auth,embedded,source,active};
  const storage={getItem:async k=>localStorage.getItem(k),setItem:async(k,v)=>localStorage.setItem(k,v),removeItem:async k=>localStorage.removeItem(k)},lease=(key,run)=>{if(typeof navigator.locks?.request!=='function')throw Error('note_storage_invalid');return navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},lock=>{if(!lock)throw Error('note_busy_elsewhere');return run();});};
  const blocked=()=>{lessonDocumentsBusy();return ((typeof reviewReportsBusy==='function'&&reviewReportsBusy())||(typeof fileReportsOpsBusy==='function'&&fileReportsOpsBusy()))||(typeof lessonFilesBusy==='function'&&lessonFilesBusy())||(typeof classroomMediaBusy==='function'&&classroomMediaBusy())||(typeof lessonWhiteboardBusy==='function'&&lessonWhiteboardBusy())||retiringLessonDocuments.size>0||documentArchiveBusy()||noteAutosaveBusy()||opsOrderSearchBusy()||noteHistoryBusy()||feedbackQueueBusy()||supportWorkBusy()||courseSupportBusy()||(embedded&&(S.portalBusy||noteHistoryCompositionActive()||!!lessonWhiteboardPanel?.state.drawing||courseMessagesBusy()||!!courseMessagesPanel?.retainComposition()));};
  lessonDocumentsPanel=createWebLessonDocumentsPanel({document,window,config,actor,booking,expectedPeer:source?.peer,expectedRole:embedded?mode:undefined,backend:LESSON_DOCUMENTS_BACKEND,resolve:()=>client,active,visible:()=>document.visibilityState==='visible',storage,lease,uuid:()=>crypto.randomUUID(),digest:async body=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body)))).map(v=>v.toString(16).padStart(2,'0')).join(''),blocked,redrawRoot:embedded?()=>render():undefined,onSettled:()=>{lessonDocumentsBusy();if(embedded){render();return;}mountDocumentArchive();if(typeof mountLessonWhiteboard==='function')mountLessonWhiteboard();mountLessonDocuments();mountNoteAutosave();noteAutosavePanel?.refresh();mountOpsOrderSearch();opsOrderSearchPanel?.refresh();mountNoteHistory();noteHistoryPanel?.refresh();mountFeedbackQueue();feedbackQueuePanel?.refresh();mountSupportWork();supportWorkPanel?.refresh();mountCourseSupport();courseSupportPanel?.refresh();},onCompositionEnd:()=>{if(active())render();},confirmLeave:()=>window.confirm('离开会丢失本页未发布教学文档私稿；原请求编号保留。确定离开？'),confirmDiscard:()=>window.confirm('采用已发布文档并放弃本页私稿？'),confirmClose:()=>window.confirm('确认只封口原发布编号，使迟到的发布不能生效？')});
 }lessonDocumentsPanel.mount(root);
}
// Independent PNG attachments keep private pixels in this same-source DOM island.
const LESSON_FILES_BACKEND=CFG.SUPABASE_URL,LESSON_FILES_KEY=CFG.SUPABASE_ANON_KEY;
let lessonFilesPanel=null,lessonFilesBinding=null;const retiringLessonFiles=new Set();
function lessonFilesBusy(){for(const p of retiringLessonFiles)if(!p.state.busy)retiringLessonFiles.delete(p);return !!lessonFilesPanel?.state.busy||retiringLessonFiles.size>0;}
function disposeLessonFiles(){const p=lessonFilesPanel;lessonFilesPanel=null;lessonFilesBinding=null;if(p?.state.busy)retiringLessonFiles.add(p);p?.close();}
function lessonFilesMayLeave(){return !lessonFilesBusy()&&(S.route.name==='classroom'||!lessonFilesPanel||lessonFilesPanel.allowLeave());}
function lessonFilesWarnLeave(){return lessonFilesBusy()||!!lessonFilesPanel?.shouldWarnLeave();}
function mountLessonFiles(){
 const root=document.getElementById('lesson-files-root'),config=CFG.LESSON_FILES,origin=config?.apiOrigin,standalone=S.route.name==='lessonFiles',source=standalone?{actor:S.user?.id,booking:S.route.params?.id,role:S.role,route:S.route,params:S.route.params,epoch:authEpoch,client:sb,auth:sb?.auth,teacherStatus:S.me?.status}:classroomSource();
 if(!root||PREVIEW||S.loading||!S.user||!['student','teacher'].includes(S.role)||!source||!goalID(source.booking)||!standalone&&(!S.classroomFilesOpen||!goalID(source.peer))||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==LESSON_FILES_BACKEND||CFG.SUPABASE_ANON_KEY!==LESSON_FILES_KEY){disposeLessonFiles();root?.replaceChildren();return;}
 if(!lessonFilesBinding||!lessonFilesBinding.active()){
  disposeLessonFiles();const active=()=>!PREVIEW&&!S.loading&&(standalone?S.route===source.route&&S.route.params===source.params&&S.route.params?.id===source.booking&&S.user?.id===source.actor&&S.role===source.role&&S.me?.status===source.teacherStatus&&authEpoch===source.epoch&&sb===source.client&&sb?.auth===source.auth:S.classroomFilesOpen&&sameClassroom(source,classroomSource()))&&CFG.LESSON_FILES===config&&config.enabled===true&&config.environment==='isolated'&&config.apiOrigin===origin&&CFG.SUPABASE_URL===LESSON_FILES_BACKEND&&CFG.SUPABASE_ANON_KEY===LESSON_FILES_KEY;
  lessonFilesBinding={route:source.route,active};
  const storage={getItem:async k=>localStorage.getItem(k),setItem:async(k,v)=>localStorage.setItem(k,v),removeItem:async k=>localStorage.removeItem(k)},lease=(key,run)=>{if(typeof navigator.locks?.request!=='function')throw Error('files_storage_invalid');return navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},lock=>{if(!lock)throw Error('files_busy_elsewhere');return run();});};
  const digestBytes=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(v=>v.toString(16).padStart(2,'0')).join('');
  lessonFilesPanel=(standalone?createWebCourseFilesPage:createWebLessonFilesPanel)({document,window,actor:source.actor,booking:source.booking,role:source.role,expectedPeer:source.peer,backend:LESSON_FILES_BACKEND,config,apiOrigin:origin,fetch:window.fetch.bind(window),digestBytes,reports:CFG.LESSON_FILE_REPORTS,reportsActive:(()=>{const f=CFG.LESSON_FILE_REPORTS;return()=>CFG.LESSON_FILE_REPORTS===f&&f?.enabled===true&&f.environment==='isolated';})(),resolve:()=>source.client,active,visible:()=>document.visibilityState==='visible',storage,lease,uuid:()=>crypto.randomUUID(),digest:body=>digestBytes(new TextEncoder().encode(body)),blocked:()=>{lessonFilesBusy();return retiringLessonFiles.size>0||classroomMediaBusy()||S.portalBusy||lessonWhiteboardBusy()||!!lessonWhiteboardPanel?.state.drawing||courseMessagesBusy()||!!courseMessagesPanel?.retainComposition()||lessonDocumentsBusy()||!!lessonDocumentsPanel?.retainComposition()||noteHistoryCompositionActive()||documentArchiveBusy()||noteAutosaveBusy()||opsOrderSearchBusy()||noteHistoryBusy()||feedbackQueueBusy()||supportWorkBusy()||courseSupportBusy();},redrawRoot:()=>render(),onSettled:()=>{lessonFilesBusy();render();},confirmLeave:()=>window.confirm('离开将放弃本页附件预览；原请求编号保留。确认离开？'),confirmDiscard:()=>window.confirm('放弃本页尚未上传的附件预览？'),confirmHide:()=>window.confirm('撤回本人附件？对方已保存的副本无法收回。'),confirmClose:()=>window.confirm('只封口原附件编号，阻止迟到上传；不会重发。确认？')});
 }lessonFilesPanel.mount(root);
}
function sameClassroomOptional(a,b){return a===b||!!a&&!!b&&sameClassroom(a,b);}
const WHITEBOARD_BACKEND=CFG.SUPABASE_URL,WHITEBOARD_KEY=CFG.SUPABASE_ANON_KEY;
let lessonWhiteboardPanel=null,lessonWhiteboardBinding=null;const retiringLessonWhiteboard=new Set();
function lessonWhiteboardBusy(){for(const p of retiringLessonWhiteboard)if(!p.state.busy)retiringLessonWhiteboard.delete(p);return (typeof classroomMediaBusy==='function'&&classroomMediaBusy())||!!lessonWhiteboardPanel?.state.busy||retiringLessonWhiteboard.size>0||(typeof courseMessagesBusy==='function'&&courseMessagesBusy())||(typeof portal!=='undefined'&&portal.classroomWorkBusy?.()===true);}
function disposeLessonWhiteboard(){if(lessonWhiteboardPanel?.state.busy)retiringLessonWhiteboard.add(lessonWhiteboardPanel);lessonWhiteboardPanel?.close();lessonWhiteboardPanel=null;lessonWhiteboardBinding=null;}
function lessonWhiteboardMayLeave(guard){if(S.route.name==='classroom')return classroomMayLeave(guard);return !lessonWhiteboardBusy()&&(!lessonWhiteboardPanel||lessonWhiteboardPanel.allowLeave());}
function lessonWhiteboardWarnLeave(){return lessonWhiteboardBusy()||!!lessonWhiteboardPanel?.shouldWarnLeave();}
function mountLessonWhiteboard(){
 const root=document.getElementById('lesson-whiteboard-root'),config=CFG.WHITEBOARD,imageConfig=CFG.WHITEBOARD_IMAGES,imageOrigin=imageConfig?.apiOrigin,imageEnabled=imageConfig?.enabled,imageEnvironment=imageConfig?.environment,route=S.route,params=route.params,booking=params?.id,actor=S.user?.id,mode=S.role,teacherStatus=S.me?.status,epoch=authEpoch,client=sb,auth=sb?.auth,context=route.name==='classroom'?S.classroomState?.context:null,embedded=route.name==='classroom';
 if(!root||PREVIEW||!actor||S.loading||(!embedded&&route.name!=='whiteboard')||(embedded&&(!S.classroomBoardOpen||!context||context.booking_id!==booking||context.actor!==actor||context.role!==mode))||!goalID(booking)||!['student','teacher'].includes(mode)||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==WHITEBOARD_BACKEND||CFG.SUPABASE_ANON_KEY!==WHITEBOARD_KEY){disposeLessonWhiteboard();if(root)root.textContent='当前身份、原课程或隔离环境不可核验。';return;}
 if(!lessonWhiteboardBinding||lessonWhiteboardBinding.actor!==actor||lessonWhiteboardBinding.route!==route||lessonWhiteboardBinding.params!==params||lessonWhiteboardBinding.booking!==booking||lessonWhiteboardBinding.mode!==mode||lessonWhiteboardBinding.teacherStatus!==teacherStatus||lessonWhiteboardBinding.epoch!==epoch||lessonWhiteboardBinding.config!==config||lessonWhiteboardBinding.imageConfig!==imageConfig||lessonWhiteboardBinding.imageOrigin!==imageOrigin||lessonWhiteboardBinding.imageEnabled!==imageEnabled||lessonWhiteboardBinding.imageEnvironment!==imageEnvironment||lessonWhiteboardBinding.context!==context||lessonWhiteboardBinding.embedded!==embedded||lessonWhiteboardBinding.client!==client||lessonWhiteboardBinding.auth!==auth){
  disposeLessonWhiteboard();lessonWhiteboardBinding={actor,route,params,booking,mode,teacherStatus,epoch,config,imageConfig,imageOrigin,imageEnabled,imageEnvironment,client,auth,context,embedded};
  const active=()=>S.user?.id===actor&&S.route===route&&S.route.params===params&&params.id===booking&&(embedded?route.name==='classroom'&&S.classroomBoardOpen&&S.classroomState?.context===context&&context.booking_id===booking&&context.actor===actor&&context.role===mode:route.name==='whiteboard')&&S.role===mode&&S.me?.status===teacherStatus&&authEpoch===epoch&&CFG.WHITEBOARD===config&&config.enabled===true&&config.environment==='isolated'&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===WHITEBOARD_BACKEND&&CFG.SUPABASE_ANON_KEY===WHITEBOARD_KEY;
  const storage={getItem:async k=>localStorage.getItem(k),setItem:async(k,v)=>localStorage.setItem(k,v),removeItem:async k=>localStorage.removeItem(k)},lease=(key,run)=>{if(typeof navigator.locks?.request!=='function')throw Error('board_storage_invalid');return navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},lock=>{if(!lock)throw Error('board_busy_elsewhere');return run();});};
  lessonWhiteboardBinding.active=()=>active()&&CFG.WHITEBOARD_IMAGES===imageConfig&&imageConfig?.enabled===imageEnabled&&imageConfig?.environment===imageEnvironment&&imageConfig?.apiOrigin===imageOrigin;
 lessonWhiteboardPanel=createWebLessonWhiteboardPanel({document,window,config,embedded,images:imageConfig?.enabled===true&&imageConfig.environment==='isolated'?{config:imageConfig,apiOrigin:imageOrigin,fetch:window.fetch.bind(window),digestBytes:async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b))).map(v=>v.toString(16).padStart(2,'0')).join(''),active:()=>active()&&CFG.WHITEBOARD_IMAGES===imageConfig&&imageConfig.enabled===true&&imageConfig.environment==='isolated'&&imageConfig.apiOrigin===imageOrigin,confirmHide:()=>window.confirm('撤回本人最近图片并保留笔画？')}:undefined,actor,booking,role:mode,backend:WHITEBOARD_BACKEND,resolve:()=>client,storage,lease,uuid:()=>crypto.randomUUID(),digest:async body=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body)))).map(v=>v.toString(16).padStart(2,'0')).join(''),active,visible:()=>document.visibilityState==='visible',blocked:()=>{lessonWhiteboardBusy();return (typeof classroomMediaBusy==='function'&&classroomMediaBusy())||(embedded&&(S.portalBusy||courseMessagesBusy()||courseMessagesPanel?.retainComposition()||noteHistoryCompositionActive()))||retiringLessonWhiteboard.size>0||documentArchiveBusy()||(typeof classroomDocumentsWorkBusy==='function'?classroomDocumentsWorkBusy():lessonDocumentsBusy())||noteAutosaveBusy()||opsOrderSearchBusy()||noteHistoryBusy()||feedbackQueueBusy()||supportWorkBusy()||courseSupportBusy();},onSettled:()=>{lessonWhiteboardBusy();mountLessonWhiteboard();for(const [mount,panel] of [[mountDocumentArchive,documentArchivePanel],[mountLessonDocuments,lessonDocumentsPanel],[mountNoteAutosave,noteAutosavePanel],[mountOpsOrderSearch,opsOrderSearchPanel],[mountNoteHistory,noteHistoryPanel],[mountFeedbackQueue,feedbackQueuePanel],[mountSupportWork,supportWorkPanel],[mountCourseSupport,courseSupportPanel]]){mount();panel?.refresh();}},confirmLeave:()=>window.confirm('离开将丢失本页未确认笔画或图片预览；原请求编号仍保留。确定离开？'),confirmDiscard:()=>window.confirm('放弃本页未保存笔画或图片预览？'),confirmClose:()=>window.confirm('只封口原请求，阻止迟到保存；不重发笔画或图片。确认？')});
 }lessonWhiteboardPanel.mount(root);
}

// A bounded classroom island keeps its ancestor chain, Canvas, note field and
// media elements connected across ordinary RTC/state/menu/language updates.
let classroomDOMBinding=null;
function classroomSource(){
 const route=S.route,params=route?.params,context=S.classroomState?.context;
 if(PREVIEW||route?.name!=='classroom'||!S.user||S.loading||S.error||!context||context.booking_id!==params?.id||context.actor!==S.user.id||context.role!==S.role)return null;
 return{route,params,context,booking:params.id,actor:S.user.id,role:S.role,teacherStatus:S.me?.status,epoch:authEpoch,client:sb,auth:sb?.auth,backend:CFG.SUPABASE_URL,key:CFG.SUPABASE_ANON_KEY,peer:context.peer_id,status:context.status};
}
function sameClassroom(a,b){return !!a&&!!b&&Object.keys(b).every(k=>a[k]===b[k]);}
function classroomDocumentsWorkBusy(){return ((typeof reviewReportsBusy==='function'&&reviewReportsBusy())||(typeof fileReportsOpsBusy==='function'&&fileReportsOpsBusy()))||(typeof lessonFilesBusy==='function'&&lessonFilesBusy())||(typeof lessonDocumentsBusy==='function'&&lessonDocumentsBusy())||(typeof lessonDocumentsPanel!=='undefined'&&!!lessonDocumentsPanel?.retainComposition());}
function classroomLeaveCheck({notes=true,board=true,messages=true,documents=true,files=true,guard=()=>true}={}){
 const source=classroomSource(),panel=lessonWhiteboardPanel,state=panel?.leaveState,chat=courseMessagesPanel,chatState=chat?.leaveState,docs=typeof lessonDocumentsPanel==='undefined'?null:lessonDocumentsPanel,docsState=docs?.leaveState,attachments=typeof lessonFilesPanel==='undefined'?null:lessonFilesPanel,filesState=attachments?.leaveState,field=document.getElementById('portal-note'),value=field?.value,saved=(S.workspace?.notes||[]).find(n=>n.booking_id===source?.booking)?.body||'';
 if(!guard()||S.portalBusy||lessonWhiteboardBusy()||courseMessagesBusy()||classroomDocumentsWorkBusy()||chatState?.composing||state?.drawing||noteHistoryCompositionActive())return false;
 if(!source)return !panel&&!chat&&!docs&&!attachments;
 const dirty=(board&&!!state?.draft)||(messages&&!!chatState?.dirty)||(documents&&!!docsState?.dirty)||(files&&!!filesState?.dirty)||(notes&&typeof value==='string'&&value!==saved);
 if(dirty&&!window.confirm(notes?'\u672a\u4e0a\u4f20\u9644\u4ef6\u9884\u89c8\u4e5f\u4f1a\u653e\u5f03\u3002离开将放弃本页未发布教学文档、未发送聊天、未保存笔画、图片预览或共同笔记草稿；原请求编号保留。确认离开？':files?'\u6536\u8d77\u5c06\u653e\u5f03\u672c\u9875\u9644\u4ef6\u9884\u89c8\uff0c\u539f\u8bf7\u6c42\u7f16\u53f7\u4fdd\u7559\uff1b\u5176\u4ed6\u8bfe\u5802\u5185\u5bb9\u4fdd\u7559\u3002\u786e\u8ba4\u6536\u8d77\uff1f':documents?'收起将放弃本页未发布教学文档，原发布编号保留；音视频连接、笔记、画板和消息保留。确认收起？':messages?'收起将放弃未发送聊天，原发送记录保留；音视频连接、笔记和画板保留。确认收起？':'收起将放弃本页未保存的笔画或图片预览，原请求编号保留；音视频连接和共同笔记保留。确认收起？'))return false;
 return guard()&&attachments===(typeof lessonFilesPanel==='undefined'?null:lessonFilesPanel)&&JSON.stringify(filesState)===JSON.stringify(attachments?.leaveState)&&sameClassroom(source,classroomSource())&&docs===(typeof lessonDocumentsPanel==='undefined'?null:lessonDocumentsPanel)&&JSON.stringify(docsState)===JSON.stringify(docs?.leaveState)&&!classroomDocumentsWorkBusy()&&panel===lessonWhiteboardPanel&&chat===courseMessagesPanel&&JSON.stringify(chatState)===JSON.stringify(chat?.leaveState)&&!courseMessagesBusy()&&JSON.stringify(state)===JSON.stringify(panel?.leaveState)&&field===document.getElementById('portal-note')&&field?.value===value&&!S.portalBusy&&!lessonWhiteboardBusy()&&!noteHistoryCompositionActive();
}
function classroomWarnLeave(){const source=classroomSource();if(!source)return false;const value=document.getElementById('portal-note')?.value,saved=(S.workspace?.notes||[]).find(n=>n.booking_id===source.booking)?.body||'';return (typeof lessonDocumentsWarnLeave==='function'&&lessonDocumentsWarnLeave())||courseMessagesWarnLeave()||lessonWhiteboardWarnLeave()||noteHistoryCompositionActive()||typeof value==='string'&&value!==saved;}
function classroomMayLeave(guard){return S.route.name!=='classroom'||classroomLeaveCheck({guard});}
function classroomMayChange(){if(!classroomMayLeave())return false;if(typeof disposeLessonFiles==='function')disposeLessonFiles();S.classroomFilesOpen=false;classroomDOMBinding=null;S.clearPortalDraft=true;disposeLessonWhiteboard();disposeCourseMessages();if(typeof disposeLessonDocuments==='function')disposeLessonDocuments();S.classroomBoardOpen=false;S.classroomMessagesOpen=false;S.classroomDocumentsOpen=false;return true;}
function classroomBoardToggle(guard){
 if(!classroomSource()||!guard()||S.portalBusy||lessonWhiteboardBusy()||courseMessagesBusy()||classroomDocumentsWorkBusy()||courseMessagesPanel?.retainComposition()||noteHistoryCompositionActive())return;
 if(S.classroomBoardOpen){if(!classroomLeaveCheck({files:false,notes:false,messages:false,documents:false,guard}))return;disposeLessonWhiteboard();S.classroomBoardOpen=false;}
 else S.classroomBoardOpen=true;
 render();
}

function classroomMessagesToggle(guard){
 if(!classroomSource()||!guard()||S.portalBusy||lessonWhiteboardBusy()||courseMessagesBusy()||classroomDocumentsWorkBusy()||lessonWhiteboardPanel?.state.drawing||courseMessagesPanel?.retainComposition()||noteHistoryCompositionActive())return;
 if(S.classroomMessagesOpen){if(!classroomLeaveCheck({files:false,notes:false,board:false,documents:false,guard}))return;disposeCourseMessages();S.classroomMessagesOpen=false;}else S.classroomMessagesOpen=true;
 render();
}

function classroomDocumentsToggle(guard){
 if(!classroomSource()||!guard()||S.portalBusy||lessonWhiteboardBusy()||courseMessagesBusy()||classroomDocumentsWorkBusy()||lessonWhiteboardPanel?.state.drawing||courseMessagesPanel?.retainComposition()||noteHistoryCompositionActive())return;
 if(S.classroomDocumentsOpen){if(!classroomLeaveCheck({files:false,notes:false,board:false,messages:false,guard}))return;disposeLessonDocuments();S.classroomDocumentsOpen=false;}else S.classroomDocumentsOpen=true;
 render();
}

function classroomFilesToggle(guard){
 if(!classroomSource()||!guard()||S.portalBusy||lessonWhiteboardBusy()||courseMessagesBusy()||classroomDocumentsWorkBusy()||lessonWhiteboardPanel?.state.drawing||courseMessagesPanel?.retainComposition()||noteHistoryCompositionActive())return;
 if(S.classroomFilesOpen){if(!classroomLeaveCheck({notes:false,board:false,messages:false,documents:false,guard}))return;disposeLessonFiles();S.classroomFilesOpen=false;}else S.classroomFilesOpen=true;
 render();
}

const DOCUMENT_ARCHIVE_BACKEND=CFG.SUPABASE_URL,DOCUMENT_ARCHIVE_KEY=CFG.SUPABASE_ANON_KEY;
let documentArchivePanel=null,documentArchiveBinding=null;const retiringDocumentArchive=new Set();
function documentArchiveBusy(){for(const p of retiringDocumentArchive)if(!p.state.busy)retiringDocumentArchive.delete(p);return !!documentArchivePanel?.state.busy||retiringDocumentArchive.size>0;}
function disposeDocumentArchive(){if(documentArchivePanel?.state.busy)retiringDocumentArchive.add(documentArchivePanel);documentArchivePanel?.close();documentArchivePanel=null;documentArchiveBinding=null;}
function documentArchiveMayLeave(){return !documentArchiveBusy()&&(!documentArchivePanel||documentArchivePanel.allowLeave());}
function documentArchiveWarnLeave(){return (typeof lessonWhiteboardBusy==='function'&&lessonWhiteboardBusy())||documentArchiveBusy()||!!documentArchivePanel?.shouldWarnLeave();}
function mountDocumentArchive(){const root=document.getElementById('document-archive-root'),config=CFG.DOCUMENT_ARCHIVE,route=S.route,params=route.params,rawSeed=params?.id,peer=rawSeed||undefined,actor=S.user?.id,mode=S.role,teacherStatus=S.me?.status,epoch=authEpoch,client=sb,auth=sb?.auth;
if(!root||PREVIEW||!actor||S.loading||route.name!=='documentArchive'||peer!==undefined&&!goalID(peer)||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==DOCUMENT_ARCHIVE_BACKEND||CFG.SUPABASE_ANON_KEY!==DOCUMENT_ARCHIVE_KEY){disposeDocumentArchive();if(root)root.textContent='当前身份、预填编号或隔离环境不可核验。';return;}
if(!documentArchiveBinding||documentArchiveBinding.actor!==actor||documentArchiveBinding.route!==route||documentArchiveBinding.params!==params||documentArchiveBinding.rawSeed!==rawSeed||documentArchiveBinding.mode!==mode||documentArchiveBinding.teacherStatus!==teacherStatus||documentArchiveBinding.epoch!==epoch||documentArchiveBinding.config!==config||documentArchiveBinding.client!==client||documentArchiveBinding.auth!==auth){disposeDocumentArchive();documentArchiveBinding={actor,route,params,rawSeed,mode,teacherStatus,epoch,config,client,auth};const active=()=>S.user?.id===actor&&S.route===route&&S.route.params===params&&params.id===rawSeed&&route.name==='documentArchive'&&S.role===mode&&S.me?.status===teacherStatus&&authEpoch===epoch&&CFG.DOCUMENT_ARCHIVE===config&&config.enabled===true&&config.environment==='isolated'&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===DOCUMENT_ARCHIVE_BACKEND&&CFG.SUPABASE_ANON_KEY===DOCUMENT_ARCHIVE_KEY;
documentArchivePanel=createWebDocumentArchivePanel({document,window,config,actor,role:mode==='teacher'?'teacher':'student',seed:peer?{kind:'peer',target:peer}:{kind:'all',target:null},backend:DOCUMENT_ARCHIVE_BACKEND,resolve:()=>client,active,visible:()=>document.visibilityState==='visible',blocked:()=>{documentArchiveBusy();return ((typeof reviewReportsBusy==='function'&&reviewReportsBusy())||(typeof fileReportsOpsBusy==='function'&&fileReportsOpsBusy()))||(typeof lessonFilesBusy==='function'&&lessonFilesBusy())||(typeof lessonWhiteboardBusy==='function'&&lessonWhiteboardBusy())||retiringDocumentArchive.size>0||lessonDocumentsBusy()||noteAutosaveBusy()||opsOrderSearchBusy()||noteHistoryBusy()||feedbackQueueBusy()||supportWorkBusy()||courseSupportBusy();},onSettled:()=>{if(typeof mountLessonWhiteboard==='function')mountLessonWhiteboard();documentArchiveBusy();mountDocumentArchive();if(typeof mountLessonWhiteboard==='function')mountLessonWhiteboard();mountLessonDocuments();lessonDocumentsPanel?.refresh();mountNoteAutosave();noteAutosavePanel?.refresh();mountOpsOrderSearch();opsOrderSearchPanel?.refresh();mountNoteHistory();noteHistoryPanel?.refresh();mountFeedbackQueue();feedbackQueuePanel?.refresh();mountSupportWork();supportWorkPanel?.refresh();mountCourseSupport();courseSupportPanel?.refresh();},onCompositionEnd:()=>{if(active())render();}});
}documentArchivePanel.mount(root);}
const NOTE_HISTORY_BACKEND=CFG.SUPABASE_URL,NOTE_HISTORY_KEY=CFG.SUPABASE_ANON_KEY;
let noteHistoryPanel=null,noteHistoryBinding=null,noteHistoryComposing=null;
function noteHistoryCompositionActive(){const c=noteHistoryComposing;if(!c)return false;if(document.visibilityState==='visible'&&c.field.isConnected&&document.getElementById('portal-note')===c.field&&c.actor===S.user?.id&&c.route===S.route&&c.params===S.route.params&&c.booking===S.route.params?.id&&S.route.name==='classroom'&&c.mode===S.role&&c.epoch===authEpoch&&c.client===sb&&c.auth===sb?.auth&&c.backend===CFG.SUPABASE_URL&&c.key===CFG.SUPABASE_ANON_KEY)return true;noteHistoryComposing=null;return false;}
document.addEventListener('compositionstart',e=>{if(e.target.id==='portal-note'&&S.route.name==='classroom')noteHistoryComposing={field:e.target,actor:S.user?.id,route:S.route,params:S.route.params,booking:S.route.params?.id,mode:S.role,epoch:authEpoch,client:sb,auth:sb?.auth,backend:CFG.SUPABASE_URL,key:CFG.SUPABASE_ANON_KEY};});
document.addEventListener('compositionend',e=>{if(noteHistoryComposing?.field!==e.target)return;const current=noteHistoryCompositionActive();noteHistoryComposing=null;if(current)render();});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')noteHistoryComposing=null;});
window.addEventListener('pagehide',()=>{noteHistoryComposing=null;});
const retiringNoteHistory=new Set();
function noteHistoryBusy(){for(const p of retiringNoteHistory)if(!p.state.busy)retiringNoteHistory.delete(p);return !!noteHistoryPanel?.state.busy||retiringNoteHistory.size>0||(typeof lessonStatementBusy==='function'&&lessonStatementBusy());}
function disposeNoteHistory(){if(noteHistoryPanel?.state.busy)retiringNoteHistory.add(noteHistoryPanel);noteHistoryPanel?.close();noteHistoryPanel=null;noteHistoryBinding=null;}
function noteHistoryMayLeave(){return !noteHistoryBusy()&&(!noteHistoryPanel||noteHistoryPanel.allowLeave());}
function noteHistoryWarnLeave(){return noteHistoryBusy()||!!noteHistoryPanel?.shouldWarnLeave();}
function mountNoteHistory(){const root=document.getElementById('note-history-root'),config=CFG.NOTE_HISTORY,route=S.route,params=route.params,booking=params?.id,actor=S.user?.id,mode=S.role,epoch=authEpoch,client=sb,auth=sb?.auth;
 if(!root||PREVIEW||!actor||S.loading||route.name!=='noteHistory'||!goalID(booking)||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==NOTE_HISTORY_BACKEND||CFG.SUPABASE_ANON_KEY!==NOTE_HISTORY_KEY){disposeNoteHistory();if(root)root.textContent='当前账号、原课程或隔离环境不可核验，请从本人课程重新选择。';return;}
 if(!noteHistoryBinding||noteHistoryBinding.actor!==actor||noteHistoryBinding.route!==route||noteHistoryBinding.params!==params||noteHistoryBinding.booking!==booking||noteHistoryBinding.mode!==mode||noteHistoryBinding.epoch!==epoch||noteHistoryBinding.config!==config||noteHistoryBinding.client!==client||noteHistoryBinding.auth!==auth){disposeNoteHistory();noteHistoryBinding={actor,route,params,booking,mode,epoch,config,client,auth};const active=()=>S.user?.id===actor&&S.route===route&&S.route.params===params&&params.id===booking&&route.name==='noteHistory'&&S.role===mode&&authEpoch===epoch&&CFG.NOTE_HISTORY===config&&config.enabled===true&&config.environment==='isolated'&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===NOTE_HISTORY_BACKEND&&CFG.SUPABASE_ANON_KEY===NOTE_HISTORY_KEY;
 noteHistoryPanel=createWebNoteHistoryPanel({document,window,config,actor,booking,backend:NOTE_HISTORY_BACKEND,resolve:()=>client,active,visible:()=>document.visibilityState==='visible',blocked:()=>{noteHistoryBusy();return ((typeof reviewReportsBusy==='function'&&reviewReportsBusy())||(typeof fileReportsOpsBusy==='function'&&fileReportsOpsBusy()))||(typeof lessonFilesBusy==='function'&&lessonFilesBusy())||(typeof lessonWhiteboardBusy==='function'&&lessonWhiteboardBusy())||retiringNoteHistory.size>0||(typeof documentArchiveBusy==='function'&&documentArchiveBusy())||(typeof lessonDocumentsBusy==='function'&&lessonDocumentsBusy())||(typeof noteAutosaveBusy==='function'&&noteAutosaveBusy())||(typeof opsOrderSearchBusy==='function'&&opsOrderSearchBusy())||(typeof feedbackQueueBusy==='function'&&feedbackQueueBusy())||(typeof supportWorkBusy==='function'&&supportWorkBusy())||(typeof courseSupportBusy==='function'&&courseSupportBusy());},onSettled:()=>{if(typeof mountLessonWhiteboard==='function')mountLessonWhiteboard();if(typeof mountDocumentArchive==='function')mountDocumentArchive();if(typeof mountLessonDocuments==='function')mountLessonDocuments();if(typeof mountNoteAutosave==='function')mountNoteAutosave();noteHistoryBusy();if(typeof mountOpsOrderSearch==='function')mountOpsOrderSearch();if(typeof opsOrderSearchPanel!=='undefined')opsOrderSearchPanel?.refresh();mountNoteHistory();if(typeof mountFeedbackQueue==='function')mountFeedbackQueue();if(typeof mountSupportWork==='function')mountSupportWork();if(typeof mountCourseSupport==='function')mountCourseSupport();if(typeof feedbackQueuePanel!=='undefined')feedbackQueuePanel?.refresh();if(typeof supportWorkPanel!=='undefined')supportWorkPanel?.refresh();if(typeof courseSupportPanel!=='undefined')courseSupportPanel?.refresh();}});
 }noteHistoryPanel.mount(root);
}
const FEEDBACK_QUEUE_BACKEND=CFG.SUPABASE_URL,FEEDBACK_QUEUE_KEY=CFG.SUPABASE_ANON_KEY;
let feedbackQueuePanel=null,feedbackQueueBinding=null;
const retiringFeedbackQueue=new Set();
function feedbackQueueBusy(){for(const p of retiringFeedbackQueue)if(!p.state.busy)retiringFeedbackQueue.delete(p);return !!feedbackQueuePanel?.state.busy||retiringFeedbackQueue.size>0;}
function disposeFeedbackQueue(){if(feedbackQueuePanel?.state.busy)retiringFeedbackQueue.add(feedbackQueuePanel);feedbackQueuePanel?.close();feedbackQueuePanel=null;feedbackQueueBinding=null;}
function feedbackQueueMayLeave(){return !feedbackQueueBusy()&&(!feedbackQueuePanel||feedbackQueuePanel.allowLeave());}
function feedbackQueueWarnLeave(){return feedbackQueueBusy()||!!feedbackQueuePanel?.shouldWarnLeave();}
function mountFeedbackQueue(){
 const root=document.getElementById('feedback-queue-root'),config=CFG.FEEDBACK_QUEUE,route=S.route,params=route.params,actor=S.user?.id,epoch=authEpoch,client=sb,auth=sb?.auth;
 const target=route.name==='feedbackTask'?{booking:params.id,version:params.reviewVersion,attempt:params.attempt}:undefined;
 const valid=route.name==='feedbackQueue'?!params.id:route.name==='feedbackTask'&&goalID(target.booking)&&[target.version,target.attempt].every(n=>Number.isInteger(n)&&n>0&&n<=2147483647);
 if(!root||PREVIEW||!actor||S.loading||S.role!=='teacher'||S.me?.status!=='approved'||!valid||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==FEEDBACK_QUEUE_BACKEND||CFG.SUPABASE_ANON_KEY!==FEEDBACK_QUEUE_KEY){disposeFeedbackQueue();if(root)root.textContent='请以当前已审核教师身份，从跨版本待反馈选择确切原答案；此隔离入口未开放或来源无效。';return;}
 if(!feedbackQueueBinding||feedbackQueueBinding.actor!==actor||feedbackQueueBinding.route!==route||feedbackQueueBinding.params!==params||feedbackQueueBinding.epoch!==epoch||feedbackQueueBinding.config!==config||feedbackQueueBinding.client!==client||feedbackQueueBinding.auth!==auth||JSON.stringify(feedbackQueueBinding.target)!==JSON.stringify(target)){
  disposeFeedbackQueue();feedbackQueueBinding={actor,route,params,epoch,config,client,auth,target};
  const active=()=>S.user?.id===actor&&S.route===route&&S.route.params===params&&S.role==='teacher'&&S.me?.status==='approved'&&authEpoch===epoch&&CFG.FEEDBACK_QUEUE===config&&config.enabled===true&&config.environment==='isolated'&&sb===client&&sb?.auth===auth&&CFG.SUPABASE_URL===FEEDBACK_QUEUE_BACKEND&&CFG.SUPABASE_ANON_KEY===FEEDBACK_QUEUE_KEY&&(target?route.name==='feedbackTask'&&params.id===target.booking&&params.reviewVersion===target.version&&params.attempt===target.attempt:route.name==='feedbackQueue'&&!params.id);
  feedbackQueuePanel=createWebFeedbackQueuePanel({document,window,actor,backend:FEEDBACK_QUEUE_BACKEND,target,resolve:()=>client,active,visible:()=>document.visibilityState==='visible',blocked:()=>{feedbackQueueBusy();return ((typeof reviewReportsBusy==='function'&&reviewReportsBusy())||(typeof fileReportsOpsBusy==='function'&&fileReportsOpsBusy()))||(typeof lessonFilesBusy==='function'&&lessonFilesBusy())||(typeof lessonWhiteboardBusy==='function'&&lessonWhiteboardBusy())||retiringFeedbackQueue.size>0||(typeof documentArchiveBusy==='function'&&documentArchiveBusy())||(typeof lessonDocumentsBusy==='function'&&lessonDocumentsBusy())||(typeof noteAutosaveBusy==='function'&&noteAutosaveBusy())||(typeof opsOrderSearchBusy==='function'&&opsOrderSearchBusy())||(typeof noteHistoryBusy==='function'&&noteHistoryBusy())||(typeof supportWorkBusy==='function'&&supportWorkBusy())||(typeof courseSupportBusy==='function'&&courseSupportBusy());},onSettled:()=>{if(typeof mountLessonWhiteboard==='function')mountLessonWhiteboard();if(typeof mountDocumentArchive==='function')mountDocumentArchive();if(typeof mountLessonDocuments==='function')mountLessonDocuments();if(typeof mountNoteAutosave==='function')mountNoteAutosave();feedbackQueueBusy();if(typeof mountOpsOrderSearch==='function')mountOpsOrderSearch();if(typeof opsOrderSearchPanel!=='undefined')opsOrderSearchPanel?.refresh();if(typeof mountOpsOrderSearch==='function')mountOpsOrderSearch();if(typeof mountNoteHistory==='function')mountNoteHistory();if(typeof noteHistoryPanel!=='undefined')noteHistoryPanel?.refresh();mountFeedbackQueue();if(typeof mountSupportWork==='function')mountSupportWork();if(typeof mountCourseSupport==='function')mountCourseSupport();if(typeof supportWorkPanel!=='undefined')supportWorkPanel?.refresh();if(typeof courseSupportPanel!=='undefined')courseSupportPanel?.refresh();},confirmLeave:()=>window.confirm('离开将丢失此页反馈草稿。提交结果未知时，请先核对原题当前记录；确定离开？'),openTask:t=>{if(active())void navigate('feedbackTask',{id:t.booking,reviewVersion:t.version,attempt:t.attempt});},openHistory:t=>{if(active())void navigate('homeworkHistory',{id:t.booking,reviewVersion:t.version});}});
 }
 feedbackQueuePanel.mount(root);
}
const SUPPORT_WORK_BACKEND=CFG.SUPABASE_URL,SUPPORT_WORK_KEY=CFG.SUPABASE_ANON_KEY;
let supportWorkPanel=null,supportWorkBinding=null;
const retiringSupportWork=new Set();
function supportWorkBusy(){for(const p of retiringSupportWork)if(!p.state.busy)retiringSupportWork.delete(p);return !!supportWorkPanel?.state.busy||retiringSupportWork.size>0;}
function disposeSupportWork(){if(supportWorkPanel?.state.busy)retiringSupportWork.add(supportWorkPanel);supportWorkPanel?.close();supportWorkPanel=null;supportWorkBinding=null;}
function supportWorkMayLeave(){return !supportWorkBusy()&&(!supportWorkPanel||supportWorkPanel.allowLeave());}
function supportWorkWarnLeave(){return supportWorkBusy()||!!supportWorkPanel?.shouldWarnLeave();}
function mountSupportWork(){
 const root=document.getElementById('support-work-root'),config=CFG.SUPPORT_WORK;
 if(root&&S.route.params.id&&!goalID(S.route.params.id)){disposeSupportWork();root.textContent='原课程或案件编号无效，请从本人原记录重新选择。';return;}
 if(!root||PREVIEW||!S.user||S.loading||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==SUPPORT_WORK_BACKEND||CFG.SUPABASE_ANON_KEY!==SUPPORT_WORK_KEY){disposeSupportWork();return;}
 const actor=S.user.id,route=S.route,epoch=authEpoch,role=S.role,admin=S.profile?.is_admin===true,client=sb,auth=sb?.auth;
 if(!supportWorkBinding||supportWorkBinding.actor!==actor||supportWorkBinding.route!==route||supportWorkBinding.epoch!==epoch||supportWorkBinding.config!==config||supportWorkBinding.client!==client||supportWorkBinding.auth!==auth||supportWorkBinding.role!==role||supportWorkBinding.admin!==admin){
  disposeSupportWork();supportWorkBinding={actor,route,epoch,config,client,auth,role,admin};
  const active=()=>S.user?.id===actor&&S.route===route&&S.route.name==='supportWork'&&S.role===role&&authEpoch===epoch&&CFG.SUPPORT_WORK===config&&config.enabled===true&&config.environment==='isolated'&&sb===client&&sb?.auth===auth&&(S.profile?.is_admin===true)===admin&&CFG.SUPABASE_URL===SUPPORT_WORK_BACKEND&&CFG.SUPABASE_ANON_KEY===SUPPORT_WORK_KEY;
  const storage={getItem:async k=>localStorage.getItem(k),setItem:async(k,v)=>localStorage.setItem(k,v),removeItem:async k=>localStorage.removeItem(k)};
  const lease=(key,run)=>{if(typeof navigator.locks?.request!=='function')throw Error('work_storage_invalid');return navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},lock=>{if(!lock)throw Error('work_busy_elsewhere');return run();});};
  supportWorkPanel=createWebSupportWorkPanel({document,window,actor,backend:SUPPORT_WORK_BACKEND,caseId:route.params.id||undefined,recoveryOnly:!admin,blocked:()=>{supportWorkBusy();return ((typeof reviewReportsBusy==='function'&&reviewReportsBusy())||(typeof fileReportsOpsBusy==='function'&&fileReportsOpsBusy()))||(typeof lessonFilesBusy==='function'&&lessonFilesBusy())||(typeof lessonWhiteboardBusy==='function'&&lessonWhiteboardBusy())||retiringSupportWork.size>0||(typeof documentArchiveBusy==='function'&&documentArchiveBusy())||(typeof lessonDocumentsBusy==='function'&&lessonDocumentsBusy())||(typeof noteAutosaveBusy==='function'&&noteAutosaveBusy())||(typeof opsOrderSearchBusy==='function'&&opsOrderSearchBusy())||(typeof noteHistoryBusy==='function'&&noteHistoryBusy())||(typeof feedbackQueueBusy==='function'&&feedbackQueueBusy())||(typeof courseSupportBusy==='function'&&courseSupportBusy());},onSettled:()=>{if(typeof mountLessonWhiteboard==='function')mountLessonWhiteboard();if(typeof mountDocumentArchive==='function')mountDocumentArchive();if(typeof mountLessonDocuments==='function')mountLessonDocuments();if(typeof mountNoteAutosave==='function')mountNoteAutosave();supportWorkBusy();if(typeof mountOpsOrderSearch==='function')mountOpsOrderSearch();if(typeof opsOrderSearchPanel!=='undefined')opsOrderSearchPanel?.refresh();if(typeof mountOpsOrderSearch==='function')mountOpsOrderSearch();if(typeof mountNoteHistory==='function')mountNoteHistory();if(typeof noteHistoryPanel!=='undefined')noteHistoryPanel?.refresh();if(typeof mountFeedbackQueue==='function')mountFeedbackQueue();if(typeof feedbackQueuePanel!=='undefined')feedbackQueuePanel?.refresh();mountSupportWork();if(typeof mountCourseSupport==='function')mountCourseSupport();if(typeof courseSupportPanel!=='undefined')courseSupportPanel?.refresh();},active,visible:()=>document.visibilityState==='visible',confirmLeave:()=>window.confirm('离开将丢失内部跟进草稿；本机原请求保留。确定离开？'),openReply:id=>{if(active())void navigate('supportQueue',{id});},resolve:()=>({client:sb,storage,uuid:()=>crypto.randomUUID(),lease})});
 }
 supportWorkPanel.mount(root);
}
const COURSE_SUPPORT_BACKEND=CFG.SUPABASE_URL,COURSE_SUPPORT_KEY=CFG.SUPABASE_ANON_KEY;
let courseSupportPanel=null,courseSupportBinding=null;
const retiringCourseSupport=new Set();
function courseSupportBusy(){for(const p of retiringCourseSupport)if(!p.state.busy)retiringCourseSupport.delete(p);return !!courseSupportPanel?.state.busy||retiringCourseSupport.size>0;}
function disposeCourseSupport(){if(courseSupportPanel?.state.busy)retiringCourseSupport.add(courseSupportPanel);courseSupportPanel?.close();courseSupportPanel=null;courseSupportBinding=null;}
function courseSupportMayLeave(){return !courseSupportBusy()&&(!courseSupportPanel||courseSupportPanel.allowLeave());}
function courseSupportWarnLeave(){return courseSupportBusy()||!!courseSupportPanel?.shouldWarnLeave();}
function mountCourseSupport(){
 const root=document.getElementById('course-support-root'),config=CFG.COURSE_SUPPORT;
 if(root&&((S.route.name==='courseSupport'&&!goalID(S.route.params.id))||(S.route.params.id&&!goalID(S.route.params.id)))){disposeCourseSupport();root.textContent='原课程或案件编号无效，请从本人原记录重新选择。';return;}
 if(!root||PREVIEW||!S.user||S.loading||S.role==='teacher'&&S.route.name!=='supportQueue'||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==COURSE_SUPPORT_BACKEND||CFG.SUPABASE_ANON_KEY!==COURSE_SUPPORT_KEY){disposeCourseSupport();return;}
 const actor=S.user.id,route=S.route,epoch=authEpoch,operator=route.name==='supportQueue',role=S.role,client=sb,auth=sb?.auth;
 if(!courseSupportBinding||courseSupportBinding.actor!==actor||courseSupportBinding.route!==route||courseSupportBinding.epoch!==epoch||courseSupportBinding.config!==config||courseSupportBinding.client!==client||courseSupportBinding.auth!==auth||courseSupportBinding.role!==role){
  disposeCourseSupport();courseSupportBinding={actor,route,epoch,config,client,auth,role};
  const active=()=>S.user?.id===actor&&S.route===route&&['courseSupport','supportCases','supportQueue'].includes(S.route.name)&&S.role===role&&(operator||role!=='teacher')&&authEpoch===epoch&&CFG.COURSE_SUPPORT===config&&config.enabled===true&&config.environment==='isolated'&&sb===client&&sb?.auth===auth&&(!operator||S.profile?.is_admin===true)&&CFG.SUPABASE_URL===COURSE_SUPPORT_BACKEND&&CFG.SUPABASE_ANON_KEY===COURSE_SUPPORT_KEY;
  const storage={getItem:async k=>localStorage.getItem(k),setItem:async(k,v)=>localStorage.setItem(k,v),removeItem:async k=>localStorage.removeItem(k)};
  const lease=(key,run)=>{if(typeof navigator.locks?.request!=='function')throw Error('support_storage_invalid');return navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},lock=>{if(!lock)throw Error('support_busy_elsewhere');return run();});};
  courseSupportPanel=createWebCourseSupportPanel({statementCaseEnabled:()=>CFG.LESSON_STATEMENT_CASE?.enabled===true&&CFG.LESSON_STATEMENT_CASE.environment==='isolated',openStatementCase:id=>{if(active())void navigate(operator?'opsStatementCase':'statementCase',{id});},lessonSupportEnabled:()=>CFG.LESSON_SUPPORT?.enabled===true&&CFG.LESSON_SUPPORT.environment==='isolated',openLessonWorkspace:id=>{if(active())void navigate('lessonSupport',{id});},openLessonRecords:id=>{if(active())void navigate(operator?'opsSupportLessonRecords':'supportLessonRecords',{id});},document,window,actor,backend:COURSE_SUPPORT_BACKEND,operator,workEnabled:()=>CFG.SUPPORT_WORK?.enabled===true&&CFG.SUPPORT_WORK?.environment==='isolated',openWork:id=>{if(active()&&CFG.SUPPORT_WORK?.enabled===true&&CFG.SUPPORT_WORK?.environment==='isolated')void navigate('supportWork',{id});},blocked:()=>{courseSupportBusy();return ((typeof reviewReportsBusy==='function'&&reviewReportsBusy())||(typeof fileReportsOpsBusy==='function'&&fileReportsOpsBusy()))||(typeof lessonFilesBusy==='function'&&lessonFilesBusy())||(typeof lessonWhiteboardBusy==='function'&&lessonWhiteboardBusy())||retiringCourseSupport.size>0||(typeof documentArchiveBusy==='function'&&documentArchiveBusy())||(typeof lessonDocumentsBusy==='function'&&lessonDocumentsBusy())||(typeof noteAutosaveBusy==='function'&&noteAutosaveBusy())||(typeof opsOrderSearchBusy==='function'&&opsOrderSearchBusy())||(typeof noteHistoryBusy==='function'&&noteHistoryBusy())||(typeof feedbackQueueBusy==='function'&&feedbackQueueBusy())||(typeof supportWorkBusy==='function'&&supportWorkBusy());},onSettled:()=>{if(typeof mountLessonWhiteboard==='function')mountLessonWhiteboard();if(typeof mountDocumentArchive==='function')mountDocumentArchive();if(typeof mountLessonDocuments==='function')mountLessonDocuments();if(typeof mountNoteAutosave==='function')mountNoteAutosave();courseSupportBusy();if(typeof mountOpsOrderSearch==='function')mountOpsOrderSearch();if(typeof opsOrderSearchPanel!=='undefined')opsOrderSearchPanel?.refresh();if(typeof mountOpsOrderSearch==='function')mountOpsOrderSearch();if(typeof mountNoteHistory==='function')mountNoteHistory();if(typeof noteHistoryPanel!=='undefined')noteHistoryPanel?.refresh();if(typeof mountFeedbackQueue==='function')mountFeedbackQueue();if(typeof feedbackQueuePanel!=='undefined')feedbackQueuePanel?.refresh();mountCourseSupport();if(typeof mountSupportWork==='function')mountSupportWork();if(typeof supportWorkPanel!=='undefined')supportWorkPanel?.refresh();},...(route.name==='courseSupport'?{booking:route.params.id}:route.params.id?{caseId:route.params.id}:{}),active,visible:()=>document.visibilityState==='visible',confirmLeave:()=>window.confirm('离开将丢失页面求助草稿；本机原请求保留。确定离开？'),openOrder:id=>{if(active())void navigate('lessonOrder',{id});},resolve:()=>({client:sb,storage,uuid:()=>crypto.randomUUID(),lease})});
 }
 courseSupportPanel.mount(root);
}
const COURSE_VOCABULARY_BACKEND=CFG.SUPABASE_URL,COURSE_VOCABULARY_KEY=CFG.SUPABASE_ANON_KEY;
let courseVocabularyPanel=null,courseVocabularyBinding=null;
const retiringCourseVocabulary=new Set();
function courseVocabularyBusy(){for(const p of retiringCourseVocabulary)if(!p.state.busy)retiringCourseVocabulary.delete(p);return !!courseVocabularyPanel?.state.busy||retiringCourseVocabulary.size>0;}
function disposeCourseVocabulary(){if(courseVocabularyPanel?.state.busy)retiringCourseVocabulary.add(courseVocabularyPanel);courseVocabularyPanel?.close();courseVocabularyPanel=null;courseVocabularyBinding=null;}
function courseVocabularyMayLeave(){return !courseVocabularyBusy()&&(!courseVocabularyPanel||courseVocabularyPanel.allowLeave());}
function courseVocabularyWarnLeave(){return courseVocabularyBusy()||!!courseVocabularyPanel?.shouldWarnLeave();}
function mountCourseVocabulary(){
 const root=document.getElementById('course-vocabulary-root'),config=CFG.COURSE_VOCABULARY,lifeConfig=CFG.COURSE_VOCABULARY_LIFECYCLE,lifecycle=lifeConfig?.enabled===true&&lifeConfig.environment==='isolated';
 if(!root||PREVIEW||!S.user||S.loading||S.role!=='student'||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==COURSE_VOCABULARY_BACKEND||CFG.SUPABASE_ANON_KEY!==COURSE_VOCABULARY_KEY){disposeCourseVocabulary();return;}
 const actor=S.user.id,route=S.route,epoch=authEpoch,role=S.role;
 if(!courseVocabularyBinding||courseVocabularyBinding.actor!==actor||courseVocabularyBinding.role!==role||courseVocabularyBinding.route!==route||courseVocabularyBinding.epoch!==epoch||courseVocabularyBinding.config!==config||courseVocabularyBinding.lifeConfig!==lifeConfig||courseVocabularyBinding.lifecycle!==lifecycle){
  disposeCourseVocabulary();courseVocabularyBinding={actor,route,epoch,config,role,lifeConfig,lifecycle};
  const active=()=>CFG.COURSE_VOCABULARY_LIFECYCLE===lifeConfig&&((lifeConfig?.enabled===true&&lifeConfig.environment==='isolated')===lifecycle)&&S.user?.id===actor&&S.route===route&&S.route.name==='courseVocabulary'&&S.role===role&&role==='student'&&authEpoch===epoch&&CFG.COURSE_VOCABULARY===config&&config.enabled===true&&config.environment==='isolated'&&CFG.SUPABASE_URL===COURSE_VOCABULARY_BACKEND&&CFG.SUPABASE_ANON_KEY===COURSE_VOCABULARY_KEY;
  courseVocabularyBinding.active=active;
  const storage={getItem:async k=>localStorage.getItem(k),setItem:async(k,v)=>localStorage.setItem(k,v),removeItem:async k=>localStorage.removeItem(k)};
  courseVocabularyPanel=createWebCourseVocabularyPanel({lifecycle,onSettled:()=>{courseVocabularyBusy();if(S.route.name==='courseVocabulary')render();},document,window,actor,backend:COURSE_VOCABULARY_BACKEND,active,visible:()=>document.visibilityState==='visible',confirmLeave:()=>window.confirm('离开将丢失页面词卡草稿；本机原请求保留。确定离开？'),openTeacher:id=>{if(active())void navigate('teacher',{id});},browse:()=>{if(active())void navigate('teachers');},resolve:()=>({client:sb,storage,uuid:()=>crypto.randomUUID(),lease:(key,run)=>{if(typeof navigator.locks?.request!=='function')throw Error('vocab_storage_invalid');return navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},lock=>{if(!lock)throw Error('vocab_busy_elsewhere');return run();});}})});
 }
 courseVocabularyPanel.mount(root);
}
const TEACHER_STUDENT_LEVELS_BACKEND=CFG.SUPABASE_URL,TEACHER_STUDENT_LEVELS_KEY=CFG.SUPABASE_ANON_KEY;
let teacherStudentLevelsPanel=null,teacherStudentLevelsBinding=null;
const retiringTeacherStudentLevels=new Set();
function teacherStudentLevelsBusy(){for(const p of retiringTeacherStudentLevels)if(!p.state.busy)retiringTeacherStudentLevels.delete(p);return !!teacherStudentLevelsPanel?.state.busy||retiringTeacherStudentLevels.size>0;}
function disposeTeacherStudentLevels(){if(teacherStudentLevelsPanel?.state.busy)retiringTeacherStudentLevels.add(teacherStudentLevelsPanel);teacherStudentLevelsPanel?.close();teacherStudentLevelsPanel=null;teacherStudentLevelsBinding=null;}
function teacherStudentLevelsMayLeave(){return !teacherStudentLevelsBusy()&&(!teacherStudentLevelsPanel||teacherStudentLevelsPanel.allowLeave());}
function teacherStudentLevelsWarnLeave(){return teacherStudentLevelsBusy()||!!teacherStudentLevelsPanel?.shouldWarnLeave();}
function mountTeacherStudentLevels(){
 const root=document.getElementById('teacher-student-levels-root'),config=CFG.TEACHER_STUDENT_LEVELS;
 if(!root||PREVIEW||!S.user||S.loading||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==TEACHER_STUDENT_LEVELS_BACKEND||CFG.SUPABASE_ANON_KEY!==TEACHER_STUDENT_LEVELS_KEY){disposeTeacherStudentLevels();return;}
 const actor=S.user.id,route=S.route,epoch=authEpoch,role=S.role;
 if(!teacherStudentLevelsBinding||teacherStudentLevelsBinding.actor!==actor||teacherStudentLevelsBinding.role!==role||teacherStudentLevelsBinding.route!==route||teacherStudentLevelsBinding.epoch!==epoch||teacherStudentLevelsBinding.config!==config){
  disposeTeacherStudentLevels();teacherStudentLevelsBinding={actor,route,epoch,config,role};
  const active=()=>S.user?.id===actor&&S.route===route&&S.route.name==='teacherStudentLevels'&&S.role===role&&authEpoch===epoch&&CFG.TEACHER_STUDENT_LEVELS===config&&config.enabled===true&&config.environment==='isolated'&&CFG.SUPABASE_URL===TEACHER_STUDENT_LEVELS_BACKEND&&CFG.SUPABASE_ANON_KEY===TEACHER_STUDENT_LEVELS_KEY;
  const storage={getItem:async k=>localStorage.getItem(k),setItem:async(k,v)=>localStorage.setItem(k,v),removeItem:async k=>localStorage.removeItem(k)};
  teacherStudentLevelsPanel=createWebTeacherStudentLevelsPanel({document,window,actor,backend:TEACHER_STUDENT_LEVELS_BACKEND,active,visible:()=>document.visibilityState==='visible',languageLabel:lname,confirmLeave:()=>window.confirm('离开将丢失页面适教草稿；本机原请求保留。确定离开？'),openTeacher:id=>{if(active())void navigate('teacher',{id});},browse:()=>{if(active())void navigate('teachers');},resolve:()=>({client:sb,storage,uuid:()=>crypto.randomUUID(),lease:(key,run)=>{if(typeof navigator.locks?.request!=='function')throw Error('teacher_levels_storage_invalid');return navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},lock=>{if(!lock)throw Error('teacher_levels_busy_elsewhere');return run();});}})});
 }
 teacherStudentLevelsPanel.mount(root);
}
const LEARNING_NEEDS_BACKEND=CFG.SUPABASE_URL,LEARNING_NEEDS_KEY=CFG.SUPABASE_ANON_KEY;
let learningNeedsPanel=null,learningNeedsBinding=null;
const retiringLearningNeeds=new Set();
function learningNeedsBusy(){for(const p of retiringLearningNeeds)if(!p.state.busy)retiringLearningNeeds.delete(p);return !!learningNeedsPanel?.state.busy||retiringLearningNeeds.size>0;}
function disposeLearningNeeds(){if(learningNeedsPanel?.state.busy)retiringLearningNeeds.add(learningNeedsPanel);learningNeedsPanel?.close();learningNeedsPanel=null;learningNeedsBinding=null;}
function learningNeedsMayLeave(){return !learningNeedsBusy()&&(!learningNeedsPanel||learningNeedsPanel.allowLeave());}
function learningNeedsWarnLeave(){return learningNeedsBusy()||!!learningNeedsPanel?.shouldWarnLeave();}
function mountLearningNeeds(){
 const root=document.getElementById('learning-needs-root'),config=CFG.LEARNING_NEEDS,levelsConfig=CFG.TEACHER_STUDENT_LEVELS,levelMatching=levelsConfig?.enabled===true&&levelsConfig.environment==='isolated';
 if(!root||PREVIEW||!S.user||S.loading||S.role==='teacher'||config?.enabled!==true||config.environment!=='isolated'||CFG.SUPABASE_URL!==LEARNING_NEEDS_BACKEND||CFG.SUPABASE_ANON_KEY!==LEARNING_NEEDS_KEY){disposeLearningNeeds();return;}
 const actor=S.user.id,route=S.route,epoch=authEpoch;
 if(!learningNeedsBinding||learningNeedsBinding.actor!==actor||learningNeedsBinding.route!==route||learningNeedsBinding.epoch!==epoch||learningNeedsBinding.config!==config||learningNeedsBinding.levelsConfig!==levelsConfig||learningNeedsBinding.levelMatching!==levelMatching){
  disposeLearningNeeds();learningNeedsBinding={actor,route,epoch,config,levelsConfig,levelMatching};
  const active=()=>S.user?.id===actor&&S.route===route&&S.route.name==='learningNeeds'&&S.role!=='teacher'&&authEpoch===epoch&&CFG.LEARNING_NEEDS===config&&config.enabled===true&&config.environment==='isolated'&&CFG.TEACHER_STUDENT_LEVELS===levelsConfig&&((levelsConfig?.enabled===true&&levelsConfig.environment==='isolated')===levelMatching)&&CFG.SUPABASE_URL===LEARNING_NEEDS_BACKEND&&CFG.SUPABASE_ANON_KEY===LEARNING_NEEDS_KEY;
  const storage={getItem:async k=>localStorage.getItem(k),setItem:async(k,v)=>localStorage.setItem(k,v),removeItem:async k=>localStorage.removeItem(k)};
  learningNeedsPanel=createWebLearningNeedsPanel({studentLevels:levelMatching,document,window,actor,backend:LEARNING_NEEDS_BACKEND,active,visible:()=>document.visibilityState==='visible',languageLabel:lname,confirmLeave:()=>window.confirm('离开将丢失页面需求草稿；本机原请求保留。确定离开？'),openTeacher:id=>{if(active()){S.teachersAt=0;void navigate('teacher',{id});}},browse:()=>{if(active())void navigate('teachers');},resolve:()=>({client:sb,storage,uuid:()=>crypto.randomUUID(),lease:(key,run)=>{if(typeof navigator.locks?.request!=='function')throw Error('needs_storage_invalid');return navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},lock=>{if(!lock)throw Error('needs_busy_elsewhere');return run();});}})});
 }
 learningNeedsPanel.mount(root);
}
const LEARNING_GOALS_BACKEND=CFG.SUPABASE_URL,LEARNING_GOALS_KEY=CFG.SUPABASE_ANON_KEY;
let learningGoalsPanel=null,learningGoalsBinding=null;
const retiringLearningGoals=new Set();
function learningGoalsBusy(){for(const p of retiringLearningGoals)if(!p.state.busy)retiringLearningGoals.delete(p);return !!learningGoalsPanel?.state.busy||retiringLearningGoals.size>0;}
function disposeLearningGoals(){if(learningGoalsPanel?.state.busy)retiringLearningGoals.add(learningGoalsPanel);learningGoalsPanel?.close();learningGoalsPanel=null;learningGoalsBinding=null;}
function learningGoalsMayLeave(){return !learningGoalsBusy()&&(!learningGoalsPanel||learningGoalsPanel.allowLeave());}
function learningGoalsWarnLeave(){return learningGoalsBusy()||!!learningGoalsPanel?.shouldWarnLeave();}
function mountLearningGoals(){
 const root=document.getElementById('learning-goals-root'),config=CFG.LEARNING_GOALS;
 if(!root||PREVIEW||!S.user||S.loading||S.role==='teacher'||config?.enabled!==true||CFG.SUPABASE_URL!==LEARNING_GOALS_BACKEND||CFG.SUPABASE_ANON_KEY!==LEARNING_GOALS_KEY){disposeLearningGoals();return;}
 const actor=S.user.id,route=S.route,epoch=authEpoch;let shown=document.visibilityState==='visible';
 if(!learningGoalsBinding||learningGoalsBinding.actor!==actor||learningGoalsBinding.route!==route||learningGoalsBinding.epoch!==epoch||learningGoalsBinding.config!==config){disposeLearningGoals();learningGoalsBinding={actor,route,epoch,config};learningGoalsPanel=createWebLearningGoalsPanel({document,config,actor,backendOrigin:LEARNING_GOALS_BACKEND,apiKey:LEARNING_GOALS_KEY,language:()=>S.lang,languageLabel:code=>lname(code),openCheckins:CFG.GOAL_CHECKINS?.enabled===true?id=>{if(S.user?.id===actor&&S.route===route&&authEpoch===epoch&&CFG.GOAL_CHECKINS?.enabled===true)void navigate('goalCheckins',{id});}:undefined,confirmLeave:()=>window.confirm('离开将丢失当前页面草稿；本机原请求保留。确定离开？'),active:()=>S.user?.id===actor&&S.route===route&&S.route.name==='learning'&&S.role!=='teacher'&&authEpoch===epoch,sourceCurrent:()=>CFG.LEARNING_GOALS===config&&CFG.SUPABASE_URL===LEARNING_GOALS_BACKEND&&CFG.SUPABASE_ANON_KEY===LEARNING_GOALS_KEY,visible:()=>shown&&document.visibilityState==='visible',resolve:()=>({auth:sb.auth,storage:{getItem:async k=>localStorage.getItem(k),setItem:async(k,v)=>localStorage.setItem(k,v),removeItem:async k=>localStorage.removeItem(k)},lease:(key,run)=>{if(typeof navigator.locks?.request!=='function')throw Error('goal_storage_invalid');return navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},lock=>{if(!lock)throw Error('goal_busy_elsewhere');return run();});},uuid:()=>crypto.randomUUID(),fetch:(...a)=>fetch(...a)}),subscribeVisibility:fn=>{const change=()=>{shown=document.visibilityState==='visible';fn();},hide=()=>{shown=false;fn();},show=()=>{shown=document.visibilityState==='visible';fn();};document.addEventListener('visibilitychange',change);window.addEventListener('pagehide',hide);window.addEventListener('pageshow',show);return()=>{document.removeEventListener('visibilitychange',change);window.removeEventListener('pagehide',hide);window.removeEventListener('pageshow',show);};}});}
 learningGoalsPanel.mount(root);
}
const GOAL_CHECKINS_BACKEND=CFG.SUPABASE_URL,GOAL_CHECKINS_KEY=CFG.SUPABASE_ANON_KEY;
let goalCheckinsPanel=null,goalCheckinsBinding=null;
const retiringGoalCheckins=new Set();
function goalCheckinsBusy(){for(const p of retiringGoalCheckins)if(!p.state.busy)retiringGoalCheckins.delete(p);return !!goalCheckinsPanel?.state.busy||retiringGoalCheckins.size>0;}
function disposeGoalCheckins(){if(goalCheckinsPanel?.state.busy)retiringGoalCheckins.add(goalCheckinsPanel);goalCheckinsPanel?.close();goalCheckinsPanel=null;goalCheckinsBinding=null;}
function goalCheckinsMayLeave(){return !goalCheckinsBusy()&&(!goalCheckinsPanel||goalCheckinsPanel.allowLeave());}
function goalCheckinsWarnLeave(){return goalCheckinsBusy()||!!goalCheckinsPanel?.shouldWarnLeave();}
function mountGoalCheckins(){
 const root=document.getElementById('goal-checkins-root'),config=CFG.GOAL_CHECKINS;
 if(!root||PREVIEW||!S.user||S.loading||S.role==='teacher'||config?.enabled!==true||CFG.SUPABASE_URL!==GOAL_CHECKINS_BACKEND||CFG.SUPABASE_ANON_KEY!==GOAL_CHECKINS_KEY){disposeGoalCheckins();return;}
 const actor=S.user.id,route=S.route,goal=route.params?.id,epoch=authEpoch;let shown=document.visibilityState==='visible';
 if(!goalCheckinsBinding||goalCheckinsBinding.actor!==actor||goalCheckinsBinding.goal!==goal||goalCheckinsBinding.route!==route||goalCheckinsBinding.epoch!==epoch||goalCheckinsBinding.config!==config){disposeGoalCheckins();goalCheckinsBinding={actor,goal,route,epoch,config};goalCheckinsPanel=createWebGoalCheckinsPanel({document,config,actor,goal,openSource:checkin=>{if(S.user?.id===actor&&S.route===route&&authEpoch===epoch&&CFG.GOAL_CHECKINS===config)void navigate('checkinSource',{id:goal,checkin});},backendOrigin:GOAL_CHECKINS_BACKEND,apiKey:GOAL_CHECKINS_KEY,language:()=>S.lang,languageLabel:code=>lname(code),confirmLeave:()=>window.confirm('离开将丢失页面回顾草稿；本机原请求保留。确定离开？'),active:()=>S.user?.id===actor&&S.route===route&&S.route.params?.id===goal&&S.route.name==='goalCheckins'&&S.role!=='teacher'&&authEpoch===epoch,sourceCurrent:()=>CFG.GOAL_CHECKINS===config&&CFG.SUPABASE_URL===GOAL_CHECKINS_BACKEND&&CFG.SUPABASE_ANON_KEY===GOAL_CHECKINS_KEY,visible:()=>shown&&document.visibilityState==='visible',resolve:()=>({auth:sb.auth,storage:{getItem:async k=>localStorage.getItem(k),setItem:async(k,v)=>localStorage.setItem(k,v),removeItem:async k=>localStorage.removeItem(k)},lease:(key,run)=>{if(typeof navigator.locks?.request!=='function')throw Error('goal_storage_invalid');return navigator.locks.request(key,{mode:'exclusive',ifAvailable:true},lock=>{if(!lock)throw Error('goal_busy_elsewhere');return run();});},uuid:()=>crypto.randomUUID(),fetch:(...a)=>fetch(...a)}),subscribeVisibility:fn=>{const change=()=>{shown=document.visibilityState==='visible';fn();},hide=()=>{shown=false;fn();},show=()=>{shown=document.visibilityState==='visible';fn();};document.addEventListener('visibilitychange',change);window.addEventListener('pagehide',hide);window.addEventListener('pageshow',show);return()=>{document.removeEventListener('visibilitychange',change);window.removeEventListener('pagehide',hide);window.removeEventListener('pageshow',show);};}});}
 goalCheckinsPanel.mount(root);
}
const VOCABULARY_BACKEND=CFG.SUPABASE_URL;
let vocabularyPanel=null,vocabularyBinding=null;
function disposeVocabulary(){vocabularyPanel?.close();vocabularyPanel=null;vocabularyBinding=null;}
function vocabularyMayLeave(){return !vocabularyPanel||vocabularyPanel.mayLeave();}
function vocabularyWarnLeave(){return !!vocabularyPanel?.warnLeave();}
function vocabularyRoleChange(){if(!vocabularyMayLeave())return false;disposeVocabulary();return true;}
function mountVocabulary(){
 const root=document.getElementById('vocabulary-root');
 if(!root||PREVIEW||!S.user||S.loading||S.role==='teacher'||S.route.name!=='vocabulary'||CFG.SUPABASE_URL!==VOCABULARY_BACKEND){disposeVocabulary();return;}
 const actor=S.user.id,route=S.route,routeID=route.params?.id,epoch=authEpoch;
 if(!vocabularyBinding||vocabularyBinding.actor!==actor||vocabularyBinding.route!==route||vocabularyBinding.routeID!==routeID||vocabularyBinding.epoch!==epoch){disposeVocabulary();vocabularyBinding={actor,route,routeID,epoch};vocabularyPanel=createWebVocabularyPanel({document,window,actor,backendOrigin:VOCABULARY_BACKEND,storage:localStorage,resolve:()=>sb,uuid:()=>crypto.randomUUID(),language:()=>S.lang,visible:()=>document.visibilityState!=='hidden',active:()=>S.user?.id===actor&&S.role!=='teacher'&&S.route===route&&S.route.name==='vocabulary'&&S.route.params?.id===routeID&&authEpoch===epoch&&CFG.SUPABASE_URL===VOCABULARY_BACKEND});}
 vocabularyPanel.mount(root);
}
const cancellationOutcomeRequested=()=>!PREVIEW&&CFG.LESSON_CANCELLATION_OUTCOME?.enabled===true;
const cancellationOutcomeHost=createWebLessonCancellationOutcomeHost({S,epoch:()=>authEpoch,formatTime:ts=>relDay(ts)+' '+fTime(ts),requested:cancellationOutcomeRequested,source:()=>({config:CFG.LESSON_CANCELLATION_OUTCOME,backendOrigin:CFG.SUPABASE_URL,apiKey:CFG.SUPABASE_ANON_KEY,client:sb,auth:sb?.auth,getSession:sb?.auth?.getSession,subscribe:sb?.auth?.onAuthStateChange,orderConfig:CFG.ACCOUNT_HISTORY}),sourceCurrent:s=>!PREVIEW&&s.config===CFG.LESSON_CANCELLATION_OUTCOME&&s.backendOrigin===CFG.SUPABASE_URL&&s.apiKey===CFG.SUPABASE_ANON_KEY&&s.client===sb&&s.auth===sb?.auth&&s.getSession===sb?.auth?.getSession&&s.subscribe===sb?.auth?.onAuthStateChange,orderEnabled:s=>CFG.ACCOUNT_HISTORY===s.orderConfig&&s.orderConfig?.enabled===true&&s.orderConfig.environment==='isolated',openOrder:id=>{void navigate('lessonOrder',{id});},
 factory:(options,source)=>createWebLessonCancellationOutcomeService({...options,...source,preview:PREVIEW,resolve:()=>({client:sb,storage:globalThis.localStorage,locks:globalThis.navigator?.locks,doc:document,win:window,fetch:globalThis.fetch,uuid:()=>globalThis.crypto.randomUUID()})}),onChange:()=>renderModal(),onDone:async(m,success)=>{if(!success)return;await refreshMoney();if(S.user?.id===m.actor&&authEpoch===m.epoch&&S.route===m.route&&!S.modal)render();},onRefreshError:()=>toast(t('booking_saved_refresh_failed'))});
function cancellationRecoveryEntry(){return S.user&&!S.loading&&cancellationOutcomeRequested()?'<p><button class="btn ghost" data-act="cancel-outcome-recovery">'+(S.lang==='zh'?'核对已保存的取消请求':'Check saved cancellation request')+'</button></p>':'';}
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function t(k,v){let s=(I[S.lang]&&I[S.lang][k]);if(s==null)s=I.en[k];if(s==null)s=k;if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s}
const loc=()=>S.lang==='zh'?'zh-CN':'en-US';
const LANGS={kk:{zh:'哈萨克语',en:'Kazakh'},zh:{zh:'中文',en:'Chinese'},ru:{zh:'俄语',en:'Russian'},en:{zh:'英语',en:'English'}};
const lname=k=>(LANGS[k]||{zh:k,en:k})[S.lang];
const TAGS=['beginner','daily','business','kids','hsk','exam','trade'];
const RATE={CNY:1,USD:0.14,KZT:70};
function money(cny){
  const c=S.cur;let v=Math.round(Number(cny)*RATE[c]*100)/100;
  const neg=v<0?'-':'';v=Math.abs(v);
  if(c==='KZT')return neg+(Math.round(v/10)*10).toLocaleString('en-US')+' ₸';
  if(c==='USD')return neg+'$'+v.toFixed(2);
  return neg+'¥'+(Number.isInteger(v)?v:(Math.round(v*10)===v*10?v.toFixed(1):v.toFixed(2)));
}
const tzName=()=>displayZone(S);
const COUNTRIES=[['KZ','Asia/Almaty','Kazakhstan'],['CN','Asia/Shanghai','China'],['UZ','Asia/Tashkent','Uzbekistan'],['KG','Asia/Bishkek','Kyrgyzstan'],['RU','Europe/Moscow','Russia (Moscow)'],['TR','Europe/Istanbul','Türkiye']];


/* ---------- language & country catalog (admin-configurable; falls back to built-ins) ---------- */
const EN_L={kk:'Kazakh',zh:'Chinese',ru:'Russian',en:'English',de:'German',fr:'French',es:'Spanish',ja:'Japanese',ko:'Korean',tr:'Turkish',uz:'Uzbek',ar:'Arabic'};
const EN_C={KZ:'Kazakhstan',CN:'China',UZ:'Uzbekistan',KG:'Kyrgyzstan',RU:'Russia (Moscow)',TR:'Türkiye',DE:'Germany',PH:'Philippines',GB:'United Kingdom',US:'United States'};
async function loadCatalog(){
  try{
    const [ls,cs]=await Promise.all([q(sb.from('languages').select('code,name_zh,name_native,sort').eq('active',true).order('sort')).catch(()=>null),q(sb.from('countries').select('code,name_zh,tz,sort').eq('active',true).order('sort')).catch(()=>null)]);
    if(ls&&ls.length){Object.keys(LANGS).forEach(k=>delete LANGS[k]);ls.forEach(r=>{LANGS[r.code]={zh:r.name_zh,en:EN_L[r.code]||r.name_native||r.name_zh}})}
    if(cs&&cs.length){COUNTRIES.length=0;cs.forEach(r=>COUNTRIES.push([r.code,r.tz,EN_C[r.code]||r.name_zh]))}
  }catch(e){/* keep built-in lists */}
}
/* ---------- backend helpers ---------- */
const ERR_CODES=['availability_conflict','invalid_bio','invalid_slots','not_a_teacher','payment_method_changed','request_conflict','unsupported_pricing','onboarding_required','adult_required','invalid_code','trial_already_used','trial_order_pending','too_many_attempts','blocked','invalid_credits','invalid_goal','not_authenticated','insufficient_balance','slot_unavailable','price_changed','trial_not_eligible','teacher_unavailable','cannot_book_self','forbidden','not_cancellable','already_started','invalid_rate','no_languages','already_teacher','user_not_found','invalid_amount','not_finished','invalid_url'];
function errCode(e){
  const m=String((e&&e.message)||e||'');
  if(m==='student_schedule_conflict')return 'clash';
  if(m.includes('no_teacher_overlap'))return 'slot_unavailable';
  if(m.includes('no_student_overlap'))return 'clash';
  return ERR_CODES.find(c=>m.includes(c))||'';
}
function errText(e){const c=errCode(e);return c?t('err_'+c):t('public_action_failed')}
function checkBackend(r){if(r.error){if(r.error.code==='PGRST301'||r.error.code==='PGRST303'||authError(r.error)==='auth_session_expired')expireSession();throw r.error;}return r.data;}
async function rpc(name,args){if(PREVIEW&&!['classroom_contract','my_classroom_context','account_settings_contract','my_account_settings','series_contract','list_lesson_series','my_lesson_series','my_series_action','quote_lesson_series','quote_series_cancellation','web_contract','teacher_contract','my_availability','my_date_schedule','my_reschedules','reschedule_slots','workspace_message_page','workspace_message_get','open_slots','my_balances','my_credits','my_lessons','my_bookings','my_wallet_history','my_payments','workspace_contract','workspace_state','my_teacher_summary','my_teacher_earnings','teacher_review_queue_contract','teacher_review_queue','teacher_review_context','teacher_review_case','teacher_review_receipt','admin_workspace_overview','admin_teacher_applications','admin_teacher_balances','admin_stats'].includes(name))throw new Error('preview_read_only');return checkBackend(await sb.rpc(name,args||{}));}
async function q(p){return checkBackend(await p);}

/* ---------- time & slots ---------- */
const fTime=ts=>new Date(ts).toLocaleTimeString(loc(),{timeZone:tzName(),hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'});
const fWd=ts=>new Date(ts).toLocaleDateString(loc(),{timeZone:tzName(),weekday:'short'});
const fDate=ts=>new Date(ts).toLocaleDateString(loc(),{timeZone:tzName(),year:'numeric',month:'short',day:'numeric'});
const fStamp=ts=>accountStamp(ts,tzName(),S.lang);
function dayIdx(ts){return dayIndex(ts,tzName());}
function relDay(ts){const i=dayIdx(ts);return i===0?t('today'):i===1?t('tomorrow'):fDate(ts)+' '+fWd(ts)}
const slotsFor=x=>futureSlots(S.slots[x.id]);
function groupDays(x){const g=[[],[],[],[],[],[],[]];slotsFor(x).forEach(s=>{const i=dayIdx(s);if(i>=0&&i<7)g[i].push(s)});return g}
function ribbon(x){
  const days=groupDays(x),total=days.reduce((n,a)=>n+a.length,0);
  return '<div class="ribbon" role="img" aria-label="'+esc(t('ribbon_aria',{n:total}))+'">'+days.map((arr,i)=>{
    const b=[0,0,0];arr.forEach(s=>{const h=new Date(s).getHours();b[h<12?0:h<18?1:2]++});
    return '<div class="rcol'+(i===0?' today':'')+'"><span class="rd">'+esc(fWd(Date.now()+i*864e5))+'</span>'+b.map(n=>'<i class="'+(n?'on':'')+'"></i>').join('')+'</div>';
  }).join('')+'</div>';
}
function avatar(x,size){
  let h=0;for(const c of String(x.id||'x'))h=(h*31+c.charCodeAt(0))%360;
  const ini=[...String(x.name||'?')][0]||'?';
  return '<span class="av" style="--h:'+h+';width:'+size+'px;height:'+size+'px;font-size:'+Math.round(size*.42)+'px">'+esc(ini.toUpperCase())+'</span>';
}
const lvl=v=>v==='N'?t('native'):v;
const teachLine=x=>Object.keys(x.teach).map(lname).join(' · ');
const teachFull=x=>Object.keys(x.teach).map(k=>'<span>'+esc(lname(k))+' <em>'+esc(lvl(x.teach[k]))+'</em></span>').join('');

/* ---------- prices from the v6/v8 server contract ---------- */
function priceFor(x,k){const units=k==='50'?2:1;return {k,dur:units===2?50:25,paid:Math.round(teacherPrice(x)*units*100)/100};}
const listPrice=x=>teacherPrice(x);
function quoteFor(x,ts,units){return bookingQuote({teacher:x,startsAt:ts,units,batches:S.credits,wallet:S.bal.wallet,slots:slotsFor(x)});}
function normTeacher(r){
  return{id:r.id,name:r.name||'',country:r.country||'',tz:r.tz,rate:Number(r.rate_cny),price25:teacherPrice(r),trialOk:!!r.trial_ok,bio:r.bio||'',video:r.video_url||'',tags:r.tags||[],
    rating:r.rating_avg==null?null:Number(r.rating_avg),rcount:r.rating_count||0,lessons:r.lessons_count||0,teach:r.languages||{},verified:!!r.verified,isNew:!r.lessons_count};
}
const teacherById=id=>S.teachers.find(x=>x.id===id);

/* ---------- data loaders ---------- */
async function loadCfg(){const [cfg,contract]=await Promise.all([q(sb.from('platform_settings').select('*').eq('id',1).single()),rpc('web_contract').catch(()=>null)]);S.cfg=cfg;S.bookingReady=isWebContract(contract)&&contract.student_booking==='book_lesson_for_student'&&contract.recovery==='my_booking_request';}
let teacherLoadFrame=0,publicReviewFrame=0;
async function loadTeachers(force){
  if(!force&&S.teachers.length&&Date.now()-S.teachersAt<15000)return;
  const frame=++teacherLoadFrame,epoch=authEpoch,client=sb,rows=await q(client.from('public_teachers').select('*'));
  let teachers=rows.map(normTeacher);const levelFlag=CFG.TEACHER_STUDENT_LEVELS;
  if(!PREVIEW&&levelFlag?.enabled===true&&levelFlag.environment==='isolated'){const raw=await rpc('public_teacher_student_levels',{p_teachers:teachers.map(t=>t.id)});if(CFG.TEACHER_STUDENT_LEVELS!==levelFlag||levelFlag.enabled!==true||levelFlag.environment!=='isolated')throw Error('teacher_levels_source_changed');teachers=attachStudentLevels(teachers,raw);}
  const slots={},ids=teachers.map(x=>x.id);ids.forEach(id=>{slots[id]=[];});
  if(ids.length){const from=new Date(),to=new Date(from.getTime()+8*864e5),data=await rpc('open_slots',{p_teachers:ids,p_from:from.toISOString(),p_to:to.toISOString()});(data||[]).forEach(r=>{if(slots[r.teacher_id])slots[r.teacher_id].push(Date.parse(r.slot));});Object.keys(slots).forEach(k=>slots[k].sort((a,b)=>a-b));}
  if(frame!==teacherLoadFrame||epoch!==authEpoch||sb!==client)return;
  S.teachers=teachers;S.slots=slots;S.teachersAt=Date.now();
}

function resetPersonal(){if(typeof disposePaymentCheckout==='function')disposePaymentCheckout();paymentRefundsState=null;paymentRefundsKey=null;teacherPerformanceState=null;teacherPerformanceKey=null;publicMaterialsState=null;publicMaterialsKey=null;lessonPm=null;if(typeof disposeBookingWorkspace==='function')disposeBookingWorkspace();if(typeof disposeLessonRating==='function')disposeLessonRating();if(typeof bookingFunding!=='undefined')bookingFunding?.close();if(typeof disposeNotificationArchive==='function')disposeNotificationArchive();if(typeof disposeStudentCourses==='function')disposeStudentCourses();if(typeof disposeTeacherStudentCourses==='function')disposeTeacherStudentCourses();if(typeof disposeLessonOrderCopy==='function')disposeLessonOrderCopy();if(typeof disposePlanCompletion==='function')disposePlanCompletion();if(typeof disposeStudentCourseWorkspace==='function')disposeStudentCourseWorkspace();if(typeof disposeLessonCalendar==='function')disposeLessonCalendar();if(typeof disposeTeacherStudentDirectory==='function')disposeTeacherStudentDirectory();if(typeof disposeStudentFeedback==='function')disposeStudentFeedback();if(typeof disposeTeacherDay==='function')disposeTeacherDay();if(typeof disposeTeacherCourseWorkspace==='function')disposeTeacherCourseWorkspace();if(typeof disposeTeacherUnsettled==='function')disposeTeacherUnsettled();if(typeof disposeStatementCase==='function')disposeStatementCase();if(typeof disposeLessonStatement==='function')disposeLessonStatement();if(typeof disposeReviewReports==='function')disposeReviewReports();if(typeof disposeCourseVocabulary==='function')disposeCourseVocabulary();if(typeof disposeFileReportsOps==='function')disposeFileReportsOps();if(typeof disposeLessonWhiteboard==='function')disposeLessonWhiteboard();if(typeof disposeDocumentArchive==='function')disposeDocumentArchive();if(typeof disposeLessonDocuments==='function')disposeLessonDocuments();if(typeof disposeNoteAutosave==='function')disposeNoteAutosave();if(typeof disposeOpsOrderSearch==='function')disposeOpsOrderSearch();if(typeof noteHistoryComposing!=='undefined')noteHistoryComposing=null;if(typeof disposeNoteHistory==='function')disposeNoteHistory();if(typeof disposeFeedbackQueue==='function')disposeFeedbackQueue();if(typeof disposeSupportWork==='function')disposeSupportWork();if(typeof disposeCourseSupport==='function')disposeCourseSupport();if(typeof disposeTeacherStudentLevels==='function')disposeTeacherStudentLevels();if(typeof disposeLearningNeeds==='function')disposeLearningNeeds();if(typeof disposeCourseMessages==='function')disposeCourseMessages();if(typeof disposeGoalCheckins==='function')disposeGoalCheckins();if(typeof disposeVocabulary==='function')disposeVocabulary();if(typeof disposeLearningGoals==='function')disposeLearningGoals();if(typeof disposeReviewQueue==='function')disposeReviewQueue();if(typeof disposeReviewPlanHistory==='function')disposeReviewPlanHistory();if(typeof disposeTeacherIncome==='function')disposeTeacherIncome();if(typeof disposeAccountHistory==='function')disposeAccountHistory();if(typeof teacherDates!=='undefined')teacherDates.dispose();dateEditor?.close();dateEditor=null;S.dateEditorState=null;dateBatch?.close();dateBatch=null;S.dateBatchState=null;portal.disposeStudentDossier?.();portal.disposeSubscriptionPrice?.();portal.disposeTeacherProfileOwnerFeedback?.();portal.disposeTeacherProfilePublication?.();portal.disposeTeacherProfileReview?.();portal.disposeTeacherProfileProposal?.();portal.disposeTeacherProfile?.();portal.disposeMaterials?.();portal.disposeTutorReviews?.();portal.disposeOnboarding?.();portal.disposePayment?.();portal.disposeReviewPlan?.();portal.disposeHomeworkHistory?.();portal.disposeProgress?.();portal.disposeHomework();portal.disposeReview();portal.disposeClassroom();portal.disposeMessages();portal.disposeRescheduler();portal.disposeWeekly();portal.disposeSettings();S.accountSettings=null;S.accountSettingsError=false;S.settingsRead=(S.settingsRead||0)+1;S.messageReady=false;S.workspace=null;S.workspaceReady=false;S.portalBusy=false;S.portalRequests={};S.teacherSummary=null;S.teacherEarnings=[];S.ops=null;S.profile=null;S.me=null;S.credits=[];S.packs=[];S.payments=[];S.ledger=[];S.bookings=[];S.admin=null;S.myLangs={};S.availability=[];S.savedAvailability=[];S.availabilityVersion='';S.availabilityTimezone='';S.availabilityRemote=null;S.teacherDraft=null;S.teacherNotice='';S.teacherBusy=false;S.bal={wallet:0,escrow:0,earnings:0};}
function identity(session){const user=session?.user||null;if(S.user?.id===user?.id)return false;if(typeof cancellationOutcomeHost!=='undefined')cancellationOutcomeHost.invalidate();authEpoch++;navId++;resetPersonal();if(S.user)S.after=null;S.user=user;S.modal=null;return true;}
function expireSession(){if(!S.user)return;if(!PREVIEW)sb.auth.signOut({scope:'local'}).catch(()=>{});identity(null);S.after=null;S.loading=false;render();renderModal();toast(t('auth_session_expired'));navigate('home',{},{history:'replace',discard:true});}
async function loadBalances(){const epoch=authEpoch;if(!S.user)return;const [balance,credits]=await Promise.all([rpc('my_balances'),rpc('my_credits')]);if(epoch!==authEpoch)return;S.bal=balance;S.credits=creditBatches(credits);}
async function loadBookings(){const epoch=authEpoch;if(!S.user){S.bookings=[];return;}const [lessons,amounts]=await Promise.all([rpc('my_lessons'),rpc('my_bookings')]);if(epoch!==authEpoch)return;S.bookings=(lessons||[]).map(b=>({...b,amount:(amounts||[]).find(a=>a.booking_id===b.booking_id)?.amount}));}
async function loadMe(){
 const uid=S.user?.id,epoch=authEpoch;if(!uid){resetPersonal();return;}
 const [profile,me]=await Promise.all([q(sb.from('profiles').select('*').eq('id',uid).single()),q(sb.from('teacher_profiles').select('*').eq('user_id',uid).maybeSingle())]);
 if(epoch!==authEpoch)return;S.profile=profile;S.me=me;if(S.role==='teacher'&&me?.status!=='approved'&&!['teach','onboarding','admin','operations'].includes(S.route.name))S.role='student';await loadBalances();
 if(epoch!==authEpoch||S.user?.id!==uid)return;
 const read=(S.settingsRead||0)+1;S.settingsRead=read;const active=()=>epoch===authEpoch&&S.user?.id===uid&&S.settingsRead===read;try{const value=await readAccountSettings(rpc,uid,active);if(active()){S.accountSettings=value;S.accountSettingsError=false;}}catch{if(active())S.accountSettingsError=true;}
 try{const c=await rpc('workspace_contract');if(epoch===authEpoch)S.workspaceReady=c?.version===1;}catch{if(epoch===authEpoch)S.workspaceReady=false;}
}
async function loadTeachSide({keepDraft=false}={}){
 const uid=S.user?.id,epoch=authEpoch;await loadMe();if(epoch!==authEpoch||!S.me)return;
 const [ls,raw,contract]=await Promise.all([q(sb.from('teacher_languages').select('lang,level').eq('user_id',uid)),rpc('my_availability',{p_teacher:uid}).catch(()=>null),rpc('teacher_contract').catch(()=>null)]);
 if(epoch!==authEpoch)return;S.myLangs={};(ls||[]).forEach(r=>{S.myLangs[r.lang]=r.level});S.teacherContract=contract?.version===1;
 if(raw&&contract?.availability_write==='save_availability_versioned'&&contract?.availability_read==='my_availability'){
  const av=availabilitySnapshot(raw);
  if(!keepDraft||!availabilityChanged(S.availability,S.savedAvailability)){S.savedAvailability=av.slots;S.availability=normalizeAvailability(av.slots);S.availabilityVersion=av.version;S.availabilityTimezone=av.tz;S.availabilityRemote=null;}
  else if(av.version!==S.availabilityVersion)S.availabilityRemote=av;
 }else{S.availabilityVersion='';S.teacherNotice=t('service_unavailable');}
 dateEditor=await teacherDates.ensure('single');dateBatch=await teacherDates.ensure('batch');
 await loadBookings();
}
async function loadAdmin(){
  const epoch=authEpoch;const admin={
    apps:await rpc('admin_teacher_applications',{p_status:'pending'}),
    owed:await rpc('admin_teacher_balances'),
    stats:await rpc('admin_stats')
  };if(epoch===authEpoch)S.admin=admin;
}
// F04 recent tutor views (device-local, per backend+account, newest 30; never synced or sent to the server).
let recentTutorBinding=null,recentTutorsNote='';
function recentTutors(){
 const actor=S.user?.id;if(!actor||PREVIEW||S.role!=='student')return null;
 if(recentTutorBinding&&recentTutorBinding.actor===actor&&recentTutorBinding.epoch===authEpoch&&recentTutorBinding.scope===CFG.SUPABASE_URL)return recentTutorBinding.history;
 recentTutorBinding?.history.close();recentTutorsNote='';const epoch=authEpoch,scope=CFG.SUPABASE_URL;let history;
 try{history=createRecentTutorHistory({scope,actor,storage:{getItem:async k=>globalThis.localStorage.getItem(k),setItem:async(k,v)=>globalThis.localStorage.setItem(k,v)},active:()=>S.user?.id===actor&&authEpoch===epoch,onChange:()=>{if(S.route?.name==='favorites')render();}});}catch{recentTutorBinding=null;return null;}
 recentTutorBinding={actor,epoch,scope,history,loaded:false};return history;
}
function recentTutorsHtml(){
 const h=recentTutors();if(!h)return '';const b=recentTutorBinding;
 if(!b.loaded){b.loaded=true;void h.load().catch(()=>{recentTutorsNote=S.lang==='zh'?'本机近期查看记录无法读取，可清空后重新记录。':'Recent views on this device could not be read. Clear them to start again.';render();});}
 const zh=S.lang==='zh',rows=h.rows;
 return '<section class="panel portal-card" aria-labelledby="recent-tutors-title"><h2 id="recent-tutors-title">'+(zh?'近期查看的老师':'Recently viewed tutors')+'</h2><p class="muted">'+esc(zh?'仅保存在本设备、当前账号下，最多30位，不会同步到其他设备；老师当前是否可预约以老师页面为准。':'Saved only on this device for this account, up to 30 tutors, never synced to other devices. Open the tutor page for current availability.')+'</p>'+(recentTutorsNote?'<p class="err" role="status">'+esc(recentTutorsNote)+'</p>':'')+
  (rows.length?'<ul class="recent-tutors">'+rows.map(r=>'<li>'+portal.link('teacher',r.name,r.teacher_id)+' <small class="muted">'+esc(new Date(r.viewed_at).toISOString().slice(0,16).replace('T',' '))+' UTC</small></li>').join('')+'</ul><button class="btn ghost sm" data-act="recent-tutors-clear">'+(zh?'清空本机近期查看':'Clear recent views on this device')+'</button>':'<p class="muted">'+(zh?'还没有近期查看的老师。':'No recently viewed tutors yet.')+'</p>')+'</section>';
}
// F70 teacher onboarding progress (server-persisted self-report). Default off, isolated only.
let onboardingBinding=null;
function onboardingProgressEnabled(){return !PREVIEW&&CFG.TEACHER_ONBOARDING_TASKS?.enabled===true&&CFG.TEACHER_ONBOARDING_TASKS.environment==='isolated';}
function onboardingProgress(){
 const actor=S.user?.id;if(!onboardingProgressEnabled()||!actor||S.role!=='teacher'){onboardingBinding?.c.close();onboardingBinding=null;return null;}
 const b=onboardingBinding;if(b&&b.actor===actor&&b.epoch===authEpoch&&b.client===sb&&b.flag===CFG.TEACHER_ONBOARDING_TASKS)return b.c;
 b?.c.close();const epoch=authEpoch,client=sb,flag=CFG.TEACHER_ONBOARDING_TASKS;
 const c=createTeacherOnboardingTasks({rpc:(n,a)=>rpc(n,a),actor,active:()=>S.user?.id===actor&&authEpoch===epoch&&sb===client&&CFG.TEACHER_ONBOARDING_TASKS===flag&&onboardingProgressEnabled()&&S.role==='teacher',onChange:()=>{if(S.route?.name==='resources')render();}});
 onboardingBinding={actor,epoch,client,flag,c,requested:false};return c;
}
function onboardingProgressState(){const c=onboardingProgress();if(!c)return null;if(!onboardingBinding.requested){onboardingBinding.requested=true;void c.read();}return c.state;}
const LOADERS={
  home:()=>loadTeachers(),
  teachers:()=>loadTeachers(),
  teacher:async p=>{
    const read=++publicReviewFrame,route=S.route,epoch=authEpoch,flag=CFG.REVIEW_SAFETY,teacher=p.id,paired=flag?.enabled===true&&flag.environment==='isolated';
    const valid=()=>read===publicReviewFrame&&epoch===authEpoch&&S.route===route&&route.name==='teacher'&&route.params?.id===teacher&&CFG.REVIEW_SAFETY===flag&&((flag?.enabled===true&&flag.environment==='isolated')===paired);
    S.reviews=[];await loadTeachers(true);if(!valid())return;
    if(paired){const snapshot=await rpc('public_review_snapshot',{p_teacher:teacher});if(!valid())return;if(!snapshot||snapshot.teacher?.id!==teacher||!Array.isArray(snapshot.reviews)||snapshot.reviews.length>5||!Number.isInteger(snapshot.teacher.rating_count)||snapshot.teacher.rating_count<0)throw Error('invalid_public_review');teacherLoadFrame++;const fresh=normTeacher(snapshot.teacher),old=S.teachers.find(x=>x.id===teacher);S.teachers=S.teachers.map(x=>x.id===teacher?{...x,...fresh,studentLevels:old?.studentLevels}:x);S.reviews=snapshot.reviews;}
    else{const reviews=await q(sb.from('public_reviews').select('*').eq('teacher_id',teacher).order('created_at',{ascending:false}).limit(5));if(!valid())return;S.reviews=reviews;}
    if(S.user&&valid())await loadBookings();
    if(valid()&&S.user&&S.role==='student'&&!PREVIEW){const seen=S.teachers.find(x=>x.id===teacher);if(seen&&typeof seen.name==='string'&&seen.name.trim())void recentTutors()?.remember(seen.id,seen.name).catch(()=>{});}
  },
  lessons:async()=>{if(S.user){await loadBookings();await loadBalances()}},
  wallet:async()=>{
    if(!S.user)return;const epoch=authEpoch;
    await loadBalances();if(epoch!==authEpoch)return;
    const [ledger,payments,packs]=await Promise.all([rpc('my_wallet_history',{p_limit:60}),rpc('my_payments',{p_limit:60}),q(sb.from('lesson_packs').select('*').eq('active',true).order('sort'))]);if(epoch===authEpoch){S.ledger=ledger;S.payments=payments;S.packs=packs;}
  },
  account:()=>loadMe(),
  teach:async()=>{if(S.user){await loadTeachSide();if(S.me?.status!=='approved')await portal.ensureOnboarding();}},
  admin:async()=>{if(S.user&&S.profile&&S.profile.is_admin)await loadAdmin()}
};

/* ---------- layout ---------- */
function header(){
 const r=S.route.name,live=S.me&&S.me.status==='approved';
 const item=(name,label)=>'<a href="#/'+name+'" data-act="go" data-to="'+name+'"'+(r===name?' aria-current="page"':'')+'>'+label+'</a>';
 return '<a class="skip-link" href="#main">'+t('skip_main')+'</a>'+(PREVIEW?'<div class="preview-notice" role="note">'+t('preview_banner')+' <a href="preview.html?scenario=account#/wallet">'+t('preview_account')+'</a> · <a href="preview.html?scenario=teacher#/teach">'+t('preview_teacher')+'</a> · <a href="cancellation-workbench.html">'+(S.lang==='zh'?'取消恢复演练':'Cancellation recovery exercise')+'</a> · <a href="preview.html#/">'+t('preview_home')+'</a>'+(S.user?' · <button class="back" data-act="preview-expire">'+t('preview_expire')+'</button>':'')+'</div>':'')+
 '<header class="hdr'+(S.menuOpen?' menu-open':'')+'"><div class="wrap hdr-in"><a class="logo" href="#/" data-act="go" data-to="home" aria-label="til7">til<b>7</b></a>'+
 '<nav class="nav" id="primary-nav" aria-label="'+t('menu_open')+'">'+item('teachers',t('nav_find'))+item(S.user?'dashboard':'lessons',S.user?(S.lang==='zh'?'学习中心':'Learning home'):t('nav_lessons'))+item('messages',S.lang==='zh'?'消息':'Messages')+item('help',t('help_nav'))+item('teach',t(live?'nav_dash':'nav_teach'))+(S.profile&&S.profile.is_admin?item('admin',t('nav_admin')):'')+'</nav><div class="tools">'+
 '<select id="currency-select" class="sel" data-f="cur" aria-label="'+t('cur')+'">'+['CNY','USD','KZT'].map(v=>'<option value="'+v+'"'+(S.cur===v?' selected':'')+'>'+v+'</option>').join('')+'</select><div class="seg" role="group" aria-label="Language"><button data-act="lang" data-v="zh" aria-pressed="'+(S.lang==='zh')+'">中</button><button data-act="lang" data-v="en" aria-pressed="'+(S.lang==='en')+'">EN</button></div>'+
 (S.user?'<a class="chip wallet" href="#/wallet" data-act="go" data-to="wallet">'+money(S.bal.wallet)+'</a><a class="account-link" href="#/account" data-act="go" data-to="account">'+t('account_short')+'</a><button class="btn ghost sm" data-act="logout">'+t('logout')+'</button>':'<button class="btn sm" data-act="login">'+t('login')+'</button>')+
 '<button class="menu-toggle" data-act="menu" aria-controls="primary-nav" aria-expanded="'+S.menuOpen+'" aria-label="'+t(S.menuOpen?'menu_close':'menu_open')+'">'+(S.menuOpen?'×':'☰')+'</button></div></div></header>';
}
function footer(){return '<footer class="ftr"><div class="wrap"><div class="footer-top"><div class="footer-brand"><a class="logo" href="#/" data-act="go" data-to="home">til<b>7</b></a><small>'+t('footer_tagline')+'</small></div><nav class="footer-links" aria-label="Footer">'+portal.link('business')+portal.link('partners')+portal.link('platform')+'<a href="#/help" data-act="go" data-to="help">'+t('help_nav')+'</a><a href="#/teach" data-act="go" data-to="teach">'+t('nav_teach')+'</a><a href="terms.html">'+t('terms_link')+'</a><a href="privacy.html">'+t('privacy_link')+'</a><a href="support.html">'+t('foot_support')+'</a></nav></div><div class="footer-bottom"><span>© '+new Date().getFullYear()+' til7 · '+t('foot_company')+'</span><span>'+t('foot_contact')+'：<a href="mailto:support@til7.com">support@til7.com</a></span><span>'+t('foot_note')+'</span><span><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">浙ICP备2026096685号-2</a></span></div></div></footer>';}
const views=createCatalogue({S,t,esc,lname,LANGS,TAGS,money,listPrice,avatar,teachFull,teachLine,fTime,fDate,relDay,tzName,priceFor,groupDays,trustEnabled:()=>CFG.TEACHER_TRUST?.enabled===true&&CFG.TEACHER_TRUST.environment==='isolated'});
const authViews=createAuthViews({t,esc});
const authActions=READY?createAuthActions(sb.auth,{href:location.href,preview:PREVIEW}):null;
const teacherViews=createTeacherViews({dateScheduleView,dateBatchView,completionResultsRequested:()=>CFG.LESSON_STATEMENT?.enabled===true&&CFG.LESSON_STATEMENT.environment==='isolated',teacherDayRequested:()=>!PREVIEW&&CFG.TEACHER_DAY?.enabled===true&&CFG.TEACHER_DAY.environment==='isolated',lessonCalendarRequested:()=>!PREVIEW&&CFG.LESSON_CALENDAR?.enabled===true&&CFG.LESSON_CALENDAR.environment==='isolated',teacherCourseWorkspaceRequested:()=>!PREVIEW&&CFG.TEACHER_COURSE_WORKSPACE?.enabled===true&&CFG.TEACHER_COURSE_WORKSPACE.environment==='isolated',lessonRecordsRequested:()=>!PREVIEW&&CFG.LESSON_RECORDS?.enabled===true&&CFG.LESSON_RECORDS.environment==='isolated',feedbackQueueRequested:()=>!PREVIEW&&CFG.FEEDBACK_QUEUE?.enabled===true&&CFG.FEEDBACK_QUEUE.environment==='isolated',S,t,esc,money,fStamp,lname,LANGS,TAGS,COUNTRIES,needLogin});
const profileSession=async()=>{const v=await sb?.auth.getSession();if(v?.error)throw Error('not_authenticated');const s=v?.data?.session;return s?{actor:s.user.id,token:s.access_token}:null;};
const profileSubscribe=fn=>{const v=sb?.auth.onAuthStateChange(fn);return ()=>v?.data?.subscription?.unsubscribe();};
// Platform public materials catalog for teachers (PUBLIC_MATERIALS, default off, isolated). Read-only with attribution.
let publicMaterialsState=null,publicMaterialsKey=null;
const PM_LEVEL={all:['不限','All levels'],beginner:['入门','Beginner'],elementary:['初级','Elementary'],intermediate:['中级','Intermediate'],upper_intermediate:['中高级','Upper intermediate'],advanced:['高级','Advanced']};
function publicMaterialsOn(){const f=CFG.PUBLIC_MATERIALS;return f?.enabled===true&&f.environment==='isolated'&&!PREVIEW&&!!S.user&&S.role==='teacher';}
function loadPublicMaterials(){const actor=S.user.id,key=actor+':'+authEpoch;publicMaterialsKey=key;publicMaterialsState={loading:true,items:[]};
 rpc('public_material_catalog',{p_language:null,p_level:null}).then(v=>{if(publicMaterialsKey!==key)return;publicMaterialsState=Array.isArray(v)?{items:v}:{error:true,items:[]};render();},()=>{if(publicMaterialsKey!==key)return;publicMaterialsState={error:true,items:[]};render();});}
function publicMaterialsHtml(){if(!publicMaterialsOn())return '';const zh=S.lang==='zh',tx=(a,b)=>zh?a:b;if(publicMaterialsKey!==S.user.id+':'+authEpoch)queueMicrotask(()=>{if(publicMaterialsOn()&&publicMaterialsKey!==S.user.id+':'+authEpoch){loadPublicMaterials();render();}});
 const st=publicMaterialsState;let body;
 if(!st||st.loading)body='<p role="status">'+tx('正在读取…','Loading…')+'</p>';else if(st.error)body='<p class="err" role="alert">'+tx('教材库暂时无法读取，请稍后刷新。','The library is unavailable right now.')+'</p>';
 else if(!st.items.length)body='<p>'+tx('暂无可用的公共教材。','No public materials available yet.')+'</p>';
 else body='<ul class="public-materials">'+st.items.map(m=>'<li><b>'+esc(m.title)+'</b> · '+esc(m.language)+' · '+esc(tx(...(PM_LEVEL[m.level]||[m.level,m.level])))+' · '+esc(m.kind.toUpperCase())+'<br><small class="muted">'+tx('来源：','Source: ')+esc(m.source)+' · '+tx('版权：','Rights: ')+esc(m.rights_holder)+'</small> <button class="btn ghost sm" data-act="public-material-open" data-id="'+esc(m.id)+'">'+tx('下载','Download')+'</button></li>').join('')+'</ul>';
 return '<section class="panel portal-card" aria-label="'+tx('平台公共教材','Platform materials')+'"><h2>'+tx('平台公共教材','Platform materials')+'</h2><p class="muted">'+tx('已获授权的教材，可用于你的课程；请保留来源与版权说明，不得转售或公开转载。','Licensed materials for your lessons. Keep the source and rights notice; do not resell or republish.')+'</p>'+body+(st&&st.note?'<p class="err" role="alert">'+esc(st.note)+'</p>':'')+'</section>';}
function downloadPublicMaterial(id,stillCurrent,onFail){rpc('public_material_content',{p_id:id}).then(v=>{if(!stillCurrent()||!v||v.id!==id||typeof v.content_base64!=='string')throw Error('x');const bin=atob(v.content_base64),bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 const url=URL.createObjectURL(new Blob([bytes],{type:v.kind==='pdf'?'application/pdf':'image/png'})),a=document.createElement('a');a.href=url;a.download=String(v.title).replace(/[\\/:*?"<>|]/g,'_').slice(0,80)+'.'+v.kind;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);})
 .catch(()=>{if(stillCurrent())onFail();});}
const pmUnavailable=()=>S.lang==='zh'?'这份教材当前不可用（可能已下架或授权到期）。':'This material is not available (withdrawn or licence ended).';
function openPublicMaterial(id){const key=publicMaterialsKey;downloadPublicMaterial(id,()=>publicMaterialsKey===key,()=>{if(publicMaterialsState){publicMaterialsState={...publicMaterialsState,note:pmUnavailable()};render();}});}
// Public materials attached to the lesson in the student/teacher course workspace (PUBLIC_MATERIALS, default off).
let lessonPm=null;
function lessonPmRoute(){const n=S.route?.name,id=S.route?.params?.id;return (n==='studentCourseWorkspace'||n==='teacherCourseWorkspace')&&typeof id==='string'&&paymentUUID(id)?{teacher:n==='teacherCourseWorkspace',booking:id.toLowerCase()}:null;}
function lessonPmOn(){return publicMaterialsEnabled(CFG)&&!PREVIEW&&!!S.user&&!!lessonPmRoute();}
function lessonPmKey(){const r=lessonPmRoute();return S.user.id+':'+authEpoch+':'+r.booking+':'+r.teacher;}
function loadLessonPm(){const r=lessonPmRoute(),actor=S.user.id,key=lessonPmKey();lessonPm={key,loading:true,items:[],catalog:[],busy:false};
 Promise.all([rpc('my_lesson_public_materials',{p_user:actor,p_booking:r.booking}),r.teacher?rpc('public_material_catalog',{p_language:null,p_level:null}):Promise.resolve([])]).then(([v,c])=>{if(lessonPm?.key!==key)return;
  try{lessonPm={key,items:parseLessonPublicMaterials(v,actor,r.booking),catalog:r.teacher?parseCatalog(c):[],busy:false};}catch{lessonPm={key,error:true,items:[],catalog:[]};}render();},()=>{if(lessonPm?.key!==key)return;lessonPm={key,error:true,items:[],catalog:[]};render();});}
function lessonPmHtml(){if(!lessonPmOn())return '';const zh=S.lang==='zh',tx=(a,b)=>zh?a:b,r=lessonPmRoute();if(lessonPm?.key!==lessonPmKey())queueMicrotask(()=>{if(lessonPmOn()&&lessonPm?.key!==lessonPmKey()){loadLessonPm();render();}});
 const st=lessonPm?.key===lessonPmKey()?lessonPm:null;let body;
 if(!st||st.loading)body='<p role="status">'+tx('正在读取…','Loading…')+'</p>';else if(st.error)body='<p class="err" role="alert">'+tx('本课公共教材暂时无法读取。','Lesson materials are unavailable right now.')+'</p>';
 else{body=st.items.length?'<ul class="lesson-public-materials">'+st.items.map(m=>'<li><b>'+esc(m.title)+'</b> · '+esc(m.kind.toUpperCase())+'<br><small class="muted">'+esc(publicMaterialAttribution(m,zh))+'</small> <button class="btn ghost sm" data-act="lesson-pm-open" data-id="'+esc(m.id)+'">'+tx('下载','Download')+'</button>'+(r.teacher?' <button class="btn ghost sm" data-act="lesson-pm-detach" data-id="'+esc(m.id)+'"'+(st.busy?' disabled':'')+'>'+tx('取消挂载','Detach')+'</button>':'')+'</li>').join('')+'</ul>':'<p>'+tx('本课还没有挂载平台公共教材。','No platform materials attached to this lesson.')+'</p>';
  if(r.teacher){const free=st.catalog.filter(c=>!st.items.some(i=>i.id===c.id));body+=free.length?'<label for="lesson-pm-select">'+tx('挂载平台教材','Attach a platform material')+'</label> <select id="lesson-pm-select">'+free.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.title)+' · '+esc(c.language)+'</option>').join('')+'</select> <button class="btn sm" data-act="lesson-pm-attach"'+(st.busy?' disabled':'')+'>'+tx('挂到本课','Attach')+'</button>':'<p class="muted">'+tx('没有其他可挂载的平台教材。','No other platform materials to attach.')+'</p>';}}
 return '<section class="panel portal-card" aria-label="'+tx('本课平台公共教材','Platform materials for this lesson')+'"><h2>'+tx('本课平台公共教材','Platform materials for this lesson')+'</h2><p class="muted">'+esc(publicMaterialNotice(zh))+'</p>'+body+(st?.note?'<p class="err" role="alert">'+esc(st.note)+'</p>':'')+'</section>';}
function setLessonPm(material,attach){const r=lessonPmRoute(),st=lessonPm;if(!r||!r.teacher||!st||st.busy||st.loading||st.error)return;const key=st.key,actor=S.user.id;lessonPm={...st,busy:true,note:''};render();
 rpc('set_lesson_public_material',{p_user:actor,p_booking:r.booking,p_material:material,p_attach:attach}).then(v=>{if(lessonPm?.key!==key)return;lessonPm={...lessonPm,items:parseLessonPublicMaterials(v,actor,r.booking),busy:false};render();},()=>{if(lessonPm?.key!==key)return;lessonPm={...lessonPm,busy:false,note:S.lang==='zh'?'操作未完成：教材可能已下架、授权到期，或课程不可用。':'Not done: the material may be withdrawn or expired, or the lesson is unavailable.'};render();});}
// Teacher's own performance facts (TEACHER_PERFORMANCE, default off, isolated). Self only; loaded once per visit.
let teacherPerformanceState=null,teacherPerformanceKey=null;
function teacherPerformanceOn(){return teacherPerformanceEnabled(CFG)&&!PREVIEW&&!!S.user&&S.role==='teacher';}
function loadTeacherPerformance(){const actor=S.user.id,key=actor+':'+authEpoch;teacherPerformanceKey=key;teacherPerformanceState={loading:true};
 rpc('my_teacher_performance',{p_user:actor}).then(v=>{if(teacherPerformanceKey!==key)return;try{teacherPerformanceState={data:parseTeacherPerformance(v,actor)};}catch{teacherPerformanceState={error:true};}render();},()=>{if(teacherPerformanceKey!==key)return;teacherPerformanceState={error:true};render();});}
function teacherPerformanceHtml(){if(!teacherPerformanceOn())return '';const zh=S.lang==='zh';if(teacherPerformanceKey!==S.user.id+':'+authEpoch)queueMicrotask(()=>{if(teacherPerformanceOn()&&teacherPerformanceKey!==S.user.id+':'+authEpoch){loadTeacherPerformance();render();}});
 const st=teacherPerformanceState,body=!st||st.loading?'<p role="status">'+(zh?'正在读取…':'Loading…')+'</p>':st.error?'<p class="err" role="alert">'+(zh?'暂时无法读取，请稍后刷新。':'Unavailable right now; refresh later.')+'</p>':'<ul class="teacher-performance">'+teacherPerformanceLines(st.data,zh).map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>';
 return '<section class="panel portal-card" aria-label="'+(zh?'我的教学表现':'My teaching facts')+'"><h2>'+(zh?'我的教学表现':'My teaching facts')+'</h2>'+body+'<button class="btn ghost sm" data-act="teacher-performance-reload"'+(st?.loading?' disabled':'')+'>'+(zh?'刷新':'Refresh')+'</button></section>';}
// Student's own refunds (PAYMENT_REFUNDS, default off, isolated). Read-only; loaded once per visit, refresh on demand.
let paymentRefundsState=null,paymentRefundsKey=null;
function paymentRefundsEnabled(){const f=CFG.PAYMENT_REFUNDS;return f?.enabled===true&&f.environment==='isolated'&&!PREVIEW&&!!S.user&&S.role!=='teacher';}
function loadPaymentRefunds(){const actor=S.user?.id,key=actor+':'+authEpoch;paymentRefundsKey=key;paymentRefundsState={loading:true,items:[],error:false};
 rpc('my_payment_refunds',{p_user:actor}).then(v=>{if(paymentRefundsKey!==key)return;const ok=v&&v.actor===actor&&Array.isArray(v.items);paymentRefundsState={loading:false,items:ok?v.items:[],error:!ok};render();},()=>{if(paymentRefundsKey!==key)return;paymentRefundsState={loading:false,items:[],error:true};render();});}
function paymentRefundsHtml(){if(!paymentRefundsEnabled())return '';if(paymentRefundsKey!==S.user.id+':'+authEpoch)queueMicrotask(()=>{if(paymentRefundsEnabled()&&paymentRefundsKey!==S.user.id+':'+authEpoch){loadPaymentRefunds();render();}});return paymentRefundsView({state:paymentRefundsState,esc,zh:S.lang==='zh'});}
// Alipay / WeChat Pay QR checkout (PAYMENT_CHECKOUT, default off, isolated only, needs PAYMENTS api origin).
let paymentCheckout=null,paymentCheckoutActor=null,paymentCheckoutAmount='100',paymentCheckoutNote='';
function paymentCheckoutConfig(){return paymentCheckoutEnabled(CFG)?CFG.PAYMENT_CHECKOUT:null;}
function paymentCheckoutController(){const c=paymentCheckoutConfig();if(!c||PREVIEW||!S.user||S.role==='teacher')return null;const actor=S.user.id;
 if(paymentCheckout&&paymentCheckoutActor===actor)return paymentCheckout;disposePaymentCheckout();
 try{paymentCheckout=createPaymentCheckout({enabled:true,providers:c.providers,actor,uuid:()=>globalThis.crypto.randomUUID(),onChange:()=>{if(S.user?.id===actor&&S.route.name==='payment')render();},
  api:createPaymentTransport({origin:CFG.PAYMENTS.apiOrigin,actor,session:async()=>{const result=await sb?.auth.getSession(),s=result?.data?.session;return s?{actor:s.user.id,token:s.access_token}:null;}})});paymentCheckoutActor=actor;}catch{paymentCheckout=null;}
 return paymentCheckout;}
function disposePaymentCheckout(){paymentCheckout?.dispose();paymentCheckout=null;paymentCheckoutActor=null;paymentCheckoutNote='';}
function paymentCheckoutBusy(){return paymentCheckout?.state().busy===true;}
function paymentCheckoutHtml(){if(!paymentCheckoutConfig()||PREVIEW||!S.user||S.role==='teacher')return '';const c=paymentCheckoutController();return paymentCheckoutView({state:c?c.state():null,providers:c?.providers||[],esc,zh:S.lang==='zh',amount:paymentCheckoutAmount,note:paymentCheckoutNote});}
const portal=createPlatform({lessonPublicMaterialsView:()=>typeof lessonPmHtml==='function'?lessonPmHtml():'',publicMaterialsView:()=>typeof publicMaterialsHtml==='function'?publicMaterialsHtml():'',teacherPerformanceView:()=>typeof teacherPerformanceHtml==='function'?teacherPerformanceHtml():'',paymentRefundsView:()=>typeof paymentRefundsHtml==='function'?paymentRefundsHtml():'',paymentCheckoutView:()=>typeof paymentCheckoutHtml==='function'?paymentCheckoutHtml():'',onboardingProgress:()=>typeof onboardingProgressState==='function'?onboardingProgressState():null,recentTutorsView:()=>typeof recentTutorsHtml==='function'?recentTutorsHtml():'',rescheduleOrderTarget:()=>CFG.ACCOUNT_HISTORY,rescheduleContinuationBusy:()=>classroomDocumentsWorkBusy()||courseMessagesBusy()||lessonWhiteboardBusy()||noteHistoryCompositionActive(),rescheduleWorkspaceConfig:()=>CFG.RESCHEDULE_WORKSPACE,rescheduleWorkspaceBackend:()=>CFG.SUPABASE_URL,rescheduleWorkspaceKey:()=>CFG.SUPABASE_ANON_KEY,weeklyWorkspaceConfig:()=>CFG.WEEKLY_WORKSPACE,weeklyOrderConfig:()=>CFG.WEEKLY_ORDER_CONTEXT,weeklyOrderTarget:()=>CFG.ACCOUNT_HISTORY,weeklyOrderBackend:()=>CFG.SUPABASE_URL,weeklyOrderKey:()=>CFG.SUPABASE_ANON_KEY,notificationArchiveRequested:()=>CFG.NOTIFICATION_ARCHIVE?.enabled===true&&CFG.NOTIFICATION_ARCHIVE.environment==='isolated',lessonRatingRequested:()=>!PREVIEW&&S.role==='student'&&CFG.LESSON_RATING?.enabled===true&&CFG.LESSON_RATING.environment==='isolated',studentCoursesRequested:()=>!PREVIEW&&S.role==='student'&&CFG.STUDENT_COURSES?.enabled===true&&CFG.STUDENT_COURSES.environment==='isolated',teacherStudentCoursesRequested:()=>!PREVIEW&&CFG.TEACHER_STUDENT_COURSES?.enabled===true&&CFG.TEACHER_STUDENT_COURSES.environment==='isolated',teacherStudentDirectoryRequested:()=>!PREVIEW&&CFG.TEACHER_STUDENT_DIRECTORY?.enabled===true&&CFG.TEACHER_STUDENT_DIRECTORY.environment==='isolated',studentFeedbackRequested:()=>!PREVIEW&&CFG.STUDENT_FEEDBACK?.enabled===true&&CFG.STUDENT_FEEDBACK.environment==='isolated',teacherDayRequested:()=>!PREVIEW&&CFG.TEACHER_DAY?.enabled===true&&CFG.TEACHER_DAY.environment==='isolated',orderCopyRequested:()=>!PREVIEW&&S.role==='student'&&CFG.LESSON_ORDER_COPY?.enabled===true&&CFG.LESSON_ORDER_COPY.environment==='isolated',planCompletionRequested:()=>!PREVIEW&&S.role==='student'&&CFG.REVIEW_PLAN_COMPLETION?.enabled===true&&CFG.REVIEW_PLAN_COMPLETION.environment==='isolated',studentCourseWorkspaceRequested:()=>!PREVIEW&&S.role==='student'&&CFG.STUDENT_COURSE_WORKSPACE?.enabled===true&&CFG.STUDENT_COURSE_WORKSPACE.environment==='isolated',lessonCalendarRequested:()=>!PREVIEW&&CFG.LESSON_CALENDAR?.enabled===true&&CFG.LESSON_CALENDAR.environment==='isolated',teacherCourseWorkspaceRequested:()=>!PREVIEW&&CFG.TEACHER_COURSE_WORKSPACE?.enabled===true&&CFG.TEACHER_COURSE_WORKSPACE.environment==='isolated',lessonStatementRequested:()=>CFG.LESSON_STATEMENT?.enabled===true&&CFG.LESSON_STATEMENT.environment==='isolated',paymentEventSource:()=>({flag:CFG.PAYMENT_EVENT_HISTORY,enabled:CFG.PAYMENT_EVENT_HISTORY?.enabled,environment:CFG.PAYMENT_EVENT_HISTORY?.environment,backend:CFG.SUPABASE_URL,key:CFG.SUPABASE_ANON_KEY,client:sb,auth:sb?.auth,payment:CFG.PAYMENTS,api:CFG.PAYMENTS?.apiOrigin}),lessonSupportRequested:()=>!PREVIEW&&CFG.LESSON_SUPPORT?.enabled===true&&CFG.LESSON_SUPPORT.environment==='isolated',accountHistoryRequested:()=>!PREVIEW&&CFG.ACCOUNT_HISTORY?.enabled===true&&CFG.ACCOUNT_HISTORY.environment==='isolated',lessonRecordsRequested:()=>!PREVIEW&&CFG.LESSON_RECORDS?.enabled===true&&CFG.LESSON_RECORDS.environment==='isolated',reviewReportsRequested:()=>!PREVIEW&&CFG.REVIEW_SAFETY?.enabled===true&&CFG.REVIEW_SAFETY.environment==='isolated',onClassroomReset:()=>{classroomDOMBinding=null;disposeLessonFiles();S.classroomFilesOpen=false;if(lessonWhiteboardBinding?.embedded)disposeLessonWhiteboard();if(courseMessagesBinding?.embedded)disposeCourseMessages();if(lessonDocumentsBinding?.embedded)disposeLessonDocuments();S.classroomMessagesOpen=false;S.classroomDocumentsOpen=false;},classroomRoleChange:next=>navigate(next==='teacher'?'teach':'dashboard',{}, {classroomRole:next}),classroomBoardToggle,classroomMessagesToggle,classroomDocumentsToggle,classroomFilesToggle,lessonFilesRequested:()=>!PREVIEW&&CFG.LESSON_FILES?.enabled===true&&CFG.LESSON_FILES.environment==='isolated',classroomMessagesRequested:()=>!PREVIEW,classroomNavigate:(name,params,guard)=>navigate(name,params,{classroomGuard:guard}),classroomContinuationSource:()=>({backend:CFG.SUPABASE_URL,key:CFG.SUPABASE_ANON_KEY}),classroomContinuationTarget:name=>name==='studentCourseWorkspace'?CFG.STUDENT_COURSE_WORKSPACE:name==='teacherCourseWorkspace'?CFG.TEACHER_COURSE_WORKSPACE:name==='lessonOrder'?CFG.ACCOUNT_HISTORY:null,classroomMayChange,classroomBoardBusy:()=>lessonWhiteboardBusy()||!!lessonWhiteboardPanel?.state.drawing||courseMessagesBusy()||!!courseMessagesPanel?.retainComposition()||classroomDocumentsWorkBusy(),whiteboardRequested:()=>!PREVIEW&&CFG.WHITEBOARD?.enabled===true&&CFG.WHITEBOARD.environment==='isolated',documentArchiveRequested:()=>!PREVIEW&&CFG.DOCUMENT_ARCHIVE?.enabled===true&&CFG.DOCUMENT_ARCHIVE.environment==='isolated',lessonDocumentsRequested:()=>!PREVIEW&&CFG.LESSON_DOCUMENTS?.enabled===true&&CFG.LESSON_DOCUMENTS.environment==='isolated',noteAutosaveRequested:()=>!PREVIEW&&CFG.NOTE_AUTOSAVE?.enabled===true&&CFG.NOTE_AUTOSAVE.environment==='isolated',fileReportsOpsRequested:()=>!PREVIEW&&CFG.LESSON_FILE_REPORTS?.enabled===true&&CFG.LESSON_FILE_REPORTS.environment==='isolated',opsOrderSearchRequested:()=>!PREVIEW&&CFG.OPS_ORDER_SEARCH?.enabled===true&&CFG.OPS_ORDER_SEARCH.environment==='isolated',noteHistoryComposing:noteHistoryCompositionActive,noteHistoryRequested:()=>!PREVIEW&&CFG.NOTE_HISTORY?.enabled===true&&CFG.NOTE_HISTORY.environment==='isolated',feedbackQueueRequested:()=>!PREVIEW&&CFG.FEEDBACK_QUEUE?.enabled===true&&CFG.FEEDBACK_QUEUE.environment==='isolated',courseMessagesRoleChange,vocabularyRoleChange,studyResolve:()=>{if(CFG.SUPABASE_URL!==REVIEW_PLAN_HISTORY_BACKEND)throw Error('study_unavailable');return sb;},goalCheckinsRequested:()=>!PREVIEW&&CFG.GOAL_CHECKINS?.enabled===true,supportWorkRequested:()=>CFG.SUPPORT_WORK?.enabled===true&&CFG.SUPPORT_WORK?.environment==='isolated',courseSupportRequested:()=>CFG.COURSE_SUPPORT?.enabled===true&&CFG.COURSE_SUPPORT?.environment==='isolated',courseVocabularyRequested:()=>CFG.COURSE_VOCABULARY?.enabled===true&&CFG.COURSE_VOCABULARY.environment==='isolated',learningNeedsRequested:()=>CFG.LEARNING_NEEDS?.enabled===true&&CFG.LEARNING_NEEDS.environment==='isolated',learningGoalsRequested:()=>!PREVIEW&&CFG.LEARNING_GOALS?.enabled===true,reviewQueueRequested:()=>!PREVIEW&&CFG.REVIEW_QUEUE?.enabled===true,planHistoryRequested:()=>!PREVIEW&&CFG.REVIEW_PLAN_HISTORY?.enabled===true,teacherUnsettledRequested:()=>CFG.TEACHER_UNSETTLED?.enabled===true&&CFG.TEACHER_UNSETTLED.environment==='isolated',teacherIncomeRequested:()=>!PREVIEW&&CFG.TEACHER_INCOME?.enabled===true,pricePageFactory:options=>createSubscriptionPriceReviewPage((change,wipe)=>webSubscriptionPriceReviewClient({...options,onChange:change,onInvalidation:wipe,config:CFG.SUBSCRIPTION_PRICE_REVIEW,backendOrigin:CFG.SUPABASE_URL,apiKey:CFG.SUPABASE_ANON_KEY,preview:PREVIEW,client:()=>sb}),options.onChange,options.active,options.teachers,options.teacherID),ownerFeedbackPageFactory:options=>createTeacherProfileOwnerFeedbackPage((change,wipe)=>webTeacherProfileOwnerFeedbackClient({...options,onChange:change,onInvalidation:wipe,config:CFG.TEACHER_PROFILE_OWNER_FEEDBACK,backendOrigin:CFG.SUPABASE_URL,apiKey:CFG.SUPABASE_ANON_KEY,preview:PREVIEW,client:()=>sb}),options.onChange,options.active,options.candidateID),publicationPageFactory:options=>createTeacherProfilePublicationPage((change,wipe)=>webTeacherProfilePublicationClient({...options,onChange:change,onInvalidation:wipe,config:CFG.TEACHER_PROFILE_PUBLICATION,backendOrigin:CFG.SUPABASE_URL,apiKey:CFG.SUPABASE_ANON_KEY,preview:PREVIEW,client:()=>sb}),options.onChange,options.active,options.caseID),reviewPageFactory:options=>createTeacherProfileReviewPage((change,wipe)=>webTeacherProfileCaseClient({...options,onChange:change,onInvalidation:wipe,config:CFG.TEACHER_PROFILE_CASE,backendOrigin:CFG.SUPABASE_URL,apiKey:CFG.SUPABASE_ANON_KEY,preview:PREVIEW,client:()=>sb}),options.onChange,options.active),proposalPageFactory:options=>createTeacherProfileProposalPage((change,wipe)=>webTeacherProfileProposal({...options,onChange:change,onInvalidation:wipe,config:CFG.TEACHER_PROFILE_PROPOSAL,backendOrigin:CFG.SUPABASE_URL,apiKey:CFG.SUPABASE_ANON_KEY,preview:PREVIEW,client:()=>sb}),options.onChange,options.active),profilePageFactory:options=>createTeacherProfileWorkspace({active:options.active,onChange:options.onChange,editorFactory:(change,invalidate)=>createTeacherProfilePage((change,wipe)=>createWebTeacherProfileEditor({...options,onChange:change,onInvalidation:()=>{wipe();invalidate();},config:CFG.TEACHER_PROFILE,backendOrigin:CFG.SUPABASE_URL,preview:PREVIEW,rpc,session:profileSession,subscribeSession:profileSubscribe}),change,options.active),historyFactory:(change,invalidate)=>createWebTeacherProfileHistory({...options,onChange:change,onInvalidation:invalidate,config:CFG.TEACHER_PROFILE_HISTORY,backendOrigin:CFG.SUPABASE_URL,preview:PREVIEW,rpc,session:profileSession,subscribeSession:profileSubscribe})}),followupFactory:options=>createWebTeacherFollowup({...options,config:CFG.TEACHER_FOLLOWUP,backendOrigin:CFG.SUPABASE_URL,preview:PREVIEW,rpc,session:async()=>{const v=await sb?.auth.getSession(),s=v?.data?.session;return s?{actor:s.user.id,token:s.access_token}:null;},subscribeSession:fn=>{const v=sb?.auth.onAuthStateChange(fn);return ()=>v?.data?.subscription?.unsubscribe();}}),materialReconcileFactory:options=>createWebMaterialReconciliation({...options,config:CFG.MATERIAL_VIEW_RECONCILE,backendOrigin:CFG.SUPABASE_URL,preview:PREVIEW,rpc,session:async()=>{const v=await sb?.auth.getSession(),s=v?.data?.session;return s?{actor:s.user.id,token:s.access_token}:null;},subscribeSession:fn=>{const v=sb?.auth.onAuthStateChange(fn);return ()=>v?.data?.subscription?.unsubscribe();}}),materialViewFactory:options=>createWebMaterialPreview({...options,config:CFG.MATERIAL_VIEW,preview:PREVIEW,session:async()=>{const v=await sb?.auth.getSession(),s=v?.data?.session;return s?{actor:s.user.id,token:s.access_token}:null;},subscribeSession:fn=>{const v=sb?.auth.onAuthStateChange(fn);return ()=>v?.data?.subscription?.unsubscribe();}}),materialFactory:options=>createWebTeacherMaterials({...options,config:CFG.MATERIALS,backendOrigin:CFG.SUPABASE_URL,preview:PREVIEW,rpc,session:async()=>{const v=await sb?.auth.getSession(),s=v?.data?.session;return s?{actor:s.user.id,token:s.access_token}:null;}}),tutorReviewFactory:options=>createWebTutorReviewActions({...options,rpc,preview:PREVIEW,scope:CFG.SUPABASE_URL}),onboardingFactory:options=>createWebTeacherOnboarding({...options,rpc,preview:PREVIEW,scope:CFG.SUPABASE_URL}),COUNTRIES,teacherRules:CFG.TEACHER_RULES||TUTOR_RULES,paymentFactory:options=>createWebPayment({...options,config:CFG.PAYMENTS,preview:PREVIEW,session:async()=>{const result=await sb?.auth.getSession(),s=result?.data?.session;return s?{actor:s.user.id,token:s.access_token}:null;}}),classroomFactory:options=>{const config=CFG.CLASSROOM;return createWebClassroom({...options,active:()=>options.active()&&CFG.CLASSROOM===config,config,session:async()=>{const result=await sb?.auth.getSession();const session=result?.data?.session;return session?{actor:session.user.id,token:session.access_token}:null;}});},S,esc,money,fStamp,lname,LANGS,needLogin,rpc,navigate,render,toast,PREVIEW,rescheduleNamespace:CFG.SUPABASE_URL||'local-preview',epoch:()=>authEpoch,subscribeMessages:(uid,event,status)=>subscribeMessageChanges(sb,uid,event,status)});
function weeklyOrderReadBusy(){return (typeof bookingIOBusy==='function'&&bookingIOBusy())||(typeof portal!=='undefined'&&portal.rescheduleMainBusy?.())||portal.weeklyOrderBusy?.()===true||portal.weeklyBusy?.()===true||teacherDates.busy();}
Object.assign(S,{loadMe,loadBookings,loadTeachers});
window.addEventListener('online',()=>{void portal.refreshMessages();});
window.addEventListener('focus',()=>{void portal.refreshMessages();});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')void portal.refreshMessages();});
for(const name of Object.keys(PLATFORM_ROUTES))LOADERS[name]=p=>portal.load(p);
LOADERS.reviewPlanCompletion=()=>{};
LOADERS.studentCourseWorkspace=()=>{};
LOADERS.lessonCalendar=()=>{};
LOADERS.notificationArchive=()=>{};LOADERS.studentCourses=()=>{};LOADERS.teacherStudentCourses=()=>{};LOADERS.teacherStudentDirectory=()=>{};LOADERS.studentFeedback=()=>{};
LOADERS.teacherDay=()=>{};
LOADERS.teacherCourseWorkspace=()=>{};
LOADERS.teacherUnsettled=()=>{};
LOADERS.paymentEvents=()=>{};
LOADERS.lessonRequests=()=>{};
LOADERS.packUsage=()=>{};
LOADERS.statementCase=()=>{};LOADERS.opsStatementCase=()=>{};LOADERS.lessonStatement=()=>{};LOADERS.lessonSupport=()=>{};LOADERS.supportLessonRecords=()=>{};LOADERS.opsSupportLessonRecords=()=>{};
LOADERS.lessonRecords=()=>{};
LOADERS.teacherTrust=()=>{};
// bookingModalQuote is a const declared later in this module; pass a lazy call so module evaluation does not hit its TDZ.
const studentViews=createStudentViews({bookingResultState,bookingRecoveryEntry,bookingModalQuote:(m,units)=>bookingModalQuote(m,units),S,t,esc,money,fStamp,relDay,fTime,avatar,teacherById,quoteFor,needLogin,CFG});
/* ---------- pages ---------- */
function setupPage(){return '<div class="wrap page">'+views.unavailable()+'</div>';}
const home=()=>views.home();
const teachers=()=>views.teachers();
const detail=()=>views.detail();
const results=()=>views.results();
function lessonRow(b,upcoming){
  const st=t('st_'+b.status),stu=b.my_role==='student';
  const canCancel=upcoming&&b.status==='confirmed';
  return '<div class="lesson"><span></span><div><div class="when">'+esc(relDay(Date.parse(b.starts_at)))+' '+fTime(Date.parse(b.starts_at))+' · '+b.duration_min+' min</div>'+
   '<div>'+esc(b.other_name)+(b.is_trial?' <span class="tag">'+t('trial')+'</span>':'')+' <small>'+(b.pay_mode==='credits'?t('lesson_credit_cost',{n:b.credits_used}):money(b.amount))+' · '+esc(st)+'</small></div></div>'+
   '<div style="display:flex;gap:8px;flex-wrap:wrap">'+(stu&&!PREVIEW&&CFG.STUDENT_COURSE_WORKSPACE?.enabled===true&&CFG.STUDENT_COURSE_WORKSPACE.environment==='isolated'?portal.link('studentCourseWorkspace','本课学习工作区',b.booking_id):'')+(stu&&!upcoming&&CFG.LESSON_STATEMENT?.enabled===true&&CFG.LESSON_STATEMENT.environment==='isolated'?portal.link('lessonStatement','本课课后确认与异常',b.booking_id):'')+(stu&&!PREVIEW&&((CFG.ACCOUNT_HISTORY?.enabled===true&&CFG.ACCOUNT_HISTORY.environment==='isolated')||(CFG.COURSE_SUPPORT?.enabled===true&&CFG.COURSE_SUPPORT.environment==='isolated')||(CFG.LESSON_SUPPORT?.enabled===true&&CFG.LESSON_SUPPORT.environment==='isolated'))?portal.link('lessonOrder',S.lang==='zh'?'这节课的订单与流水':'Original lesson order & records',b.booking_id):'')+(CFG.LESSON_RECORDS?.enabled===true&&CFG.LESSON_RECORDS.environment==='isolated'?portal.link('lessonRecords',S.lang==='zh'?'本课授课记录':'Lesson records',b.booking_id):'')+portal.link('review',S.lang==='zh'?'课程总结与练习':'Lesson summary & practice',b.booking_id)+portal.link('classroom',S.lang==='zh'?'课堂与笔记':'Classroom & notes',b.booking_id)+portal.link('courseMessages',S.lang==='zh'?'就这节课联系对方':'Message about this lesson',b.booking_id)+
   (upcoming&&b.status==='confirmed'?(/^https:\/\//.test(b.class_url)?'<a class="btn sm" href="'+esc(b.class_url)+'" target="_blank" rel="noopener noreferrer">'+t('l_enter')+'</a>':'<small>'+t('l_wait')+'</small>'):'')+
   (canCancel?portal.link('reschedule',S.lang==='zh'?'申请 / 查看改约':'Reschedule',b.booking_id):'')+
   (canCancel?'<button class="btn ghost sm" data-act="cancel-ask" data-id="'+esc(b.booking_id)+'" data-cancel-actor="'+esc(S.user?.id||'')+'" data-cancel-role="'+esc(b.my_role)+'" data-ts="'+Date.parse(b.starts_at)+'">'+t('l_cancel')+'</button>':'')+
   (!PREVIEW&&CFG.REVIEW_SAFETY?.enabled===true&&CFG.REVIEW_SAFETY.environment==='isolated'&&b.reviewed?portal.link('reviewReports','评价举报与申诉',b.booking_id):'')+
   (stu&&b.status==='completed'&&!b.reviewed?'<button class="btn sm" data-act="review-ask" data-id="'+esc(b.booking_id)+'">'+t('l_review')+'</button>':'')+
   '</div></div>';
}
function sameCourseCancelNoticeHtml(){const n=S.sameCourseCancelNotice;return n&&n.route===S.route&&n.actor===S.user?.id?'<p class="err" role="status">'+esc(S.lang==='zh'?'刚才选择的那节课当前不在本人可取消的已确认课程里（可能已开始、已结束、已取消或已变化），没有发送取消。如本机保存过取消请求，请使用“核对已保存的取消请求”。':'The lesson you chose is no longer an own confirmed lesson that can be cancelled (it may have started, ended, been cancelled or changed). Nothing was sent. Use the saved-request check if a cancellation request was saved on this device.')+'</p>':'';}
function lessonsPage(){
  if(!S.user)return needLogin(t('l_title'));
  const mine=S.bookings.filter(b=>b.my_role==='student');
  const up=mine.filter(b=>b.status==='confirmed'&&Date.parse(b.ends_at)>Date.now());
  const past=mine.filter(b=>!up.includes(b)).sort((a,b)=>Date.parse(b.starts_at)-Date.parse(a.starts_at)).slice(0,20);
  const sameCourseNotice=sameCourseCancelNoticeHtml();
  return '<div class="wrap page narrow"><h1 style="font-size:1.8rem">'+t('l_title')+'</h1>'+sameCourseNotice+(!PREVIEW&&S.role==='student'&&CFG.STUDENT_COURSES?.enabled===true&&CFG.STUDENT_COURSES.environment==='isolated'?portal.link('studentCourses',S.lang==='zh'?'全部课程与原课入口':'All original courses')+'<p class="muted">'+esc(S.lang==='zh'?'主课表历史仅列最近20节；完整记录与状态请使用全部课程入口。':'This schedule shows the latest 20 past lessons. Use all original courses for complete records and status filters.')+'</p>':'')+'<h2 class="sec-t">'+t('l_up')+'</h2>'+
   (up.length?up.map(b=>lessonRow(b,true)).join(''):'<p class="empty">'+t('l_none')+'<br><br><button class="btn" data-act="go" data-to="teachers">'+t('l_none_cta')+'</button></p>')+
   (past.length?'<h2 class="sec-t">'+t('l_past')+'</h2>'+past.map(b=>lessonRow(b,false)).join(''):'')+'</div>';
}
function needLogin(title=t('auth_need')){return '<div class="wrap page narrow"><h1 style="font-size:1.8rem">'+title+'</h1><p class="muted" style="margin:12px 0 18px">'+t('auth_need')+'</p><button class="btn" data-act="login">'+t('login')+'</button></div>'}
const walletPage=()=>studentViews.wallet();
const teachPage=()=>S.me?.status==='approved'?teacherViews.page():portal.onboardingPage();
function teacherReviewClosed(){return S.lang==='en'?'Legacy approval and identity actions are disabled. Versioned review cases are required; approval is awaiting trusted identity checks and a trial lesson.':'旧审批与身份操作已停用。新版审核须绑定申请和材料版本；批准仍等待可信身份核验与试讲接入。';}
function adminPage(){
  if(!S.user)return needLogin(t('admin_title'));
  if(!S.profile||!S.profile.is_admin||!S.admin)return '<div class="wrap page"><p class="empty">'+t('err_forbidden')+'</p></div>';
  const a=S.admin,st=a.stats;
  const tabs='<div class="tabrow">'+[['apps','ad_apps'],['topup','ad_topup'],['pay','ad_pay'],['stats','ad_stats']].map(o=>'<button data-act="admtab" data-v="'+o[0]+'" aria-pressed="'+(S.adminTab===o[0])+'">'+t(o[1])+'</button>').join('')+'</div>';
  let body='';
  if(S.adminTab==='apps'){
    body=a.apps.length?'<div class="apprs">'+a.apps.map(p=>'<div class="panel appr"><b>'+esc(p.name)+'</b> <small>'+esc(p.email)+' · '+esc(p.country)+' · '+esc(p.tz)+' · '+money(p.rate_cny)+'</small><p style="margin-top:6px">'+Object.keys(p.languages).map(k=>esc(lname(k))+' '+esc(lvl(p.languages[k]))).join(' · ')+'</p><p class="muted" style="margin-top:6px">'+esc(p.bio)+'</p>'+(p.video_url?'<p><a class="back" href="'+esc(p.video_url)+'" target="_blank" rel="noopener noreferrer">'+esc(p.video_url)+'</a></p>':'')+'<div class="acts"><button class="btn sm" disabled title="'+esc(teacherReviewClosed())+'" data-act="tstatus" data-id="'+esc(p.user_id)+'" data-v="approved">'+t('approve')+'</button><button class="btn ghost sm" disabled title="'+esc(teacherReviewClosed())+'" data-act="tstatus" data-id="'+esc(p.user_id)+'" data-v="rejected">'+t('reject')+'</button></div></div>').join('')+'</div>':'<p class="muted">'+t('ad_none')+'</p>';
    body='<p class="muted" role="status">'+esc(teacherReviewClosed())+'</p><p><a class="btn ghost sm" href="#/tutorReviews" data-act="go" data-to="tutorReviews">'+(S.lang==='en'?'Open review workspace':'打开审核工作台')+'</a></p>'+body;
  }else if(S.adminTab==='topup'){
    body='<div class="narrow"><div class="field"><label for="tp_email">'+t('ad_email')+'</label><input id="tp_email" type="email"></div><div class="field"><label for="tp_amt">'+t('ad_amount')+'</label><input id="tp_amt" type="number" step="0.01"></div><div class="field"><label for="tp_note">'+t('ad_note')+'</label><input id="tp_note"></div><p style="margin-top:18px"><button class="btn" data-act="topup">'+t('ad_do_topup')+'</button></p></div>';
  }else if(S.adminTab==='pay'){
    body=a.owed.length?a.owed.map(o=>'<div class="kv"><span><b>'+esc(o.name)+'</b> <small>'+esc(o.email)+'</small></span><span style="display:flex;gap:10px;align-items:center"><span class="ledger-amt">'+money(o.earnings)+'</span><button class="btn ghost sm" data-act="payout" data-id="'+esc(o.user_id)+'" data-amt="'+o.earnings+'">'+t('ad_pay_btn')+'</button></span></div>').join(''):'<p class="muted">—</p>';
  }else{
    body=[['st_rev',st.platform_revenue],['st_wallet',st.student_wallets],['st_escrow',st.escrow],['st_owed',st.teacher_owed]].map(r=>'<div class="kv"><span>'+t(r[0])+'</span><span class="ledger-amt">'+money(r[1])+'</span></div>').join('')+'<div class="kv"><span>'+t('st_pending')+'</span><span class="ledger-amt">'+st.pending_teachers+'</span></div>';
  }
  return '<div class="wrap page"><h1 style="font-size:1.8rem">'+t('admin_title')+'</h1>'+tabs+body+'</div>';
}
function page(){
  if(S.route.name==='help')return views.help();
  if(S.loading)return '<div class="loading-view" role="status"><span class="loading-orb" aria-hidden="true"></span><p>'+t('public_loading')+'</p></div>';
  if(S.route.name==='home')return home();
  if(!READY||S.error)return setupPage();
  if(S.route.name==='paymentEvents')return '<div class="wrap page"><h1>'+(S.lang==='zh'?'原付款全部事件':'All original payment events')+'</h1><section class="panel" id="payment-event-history-root"></section></div>';
  if(S.route.name==='lessonRequests')return '<div class="wrap page"><h1>'+(S.lang==='zh'?'本课本人请求履历':'My original requests for this course')+'</h1><section class="panel" id="lesson-request-history-root"></section></div>';
  if(S.route.name==='packUsage')return '<div class="wrap page"><h1>'+(S.lang==='zh'?'原课包使用与返还去向':'Original pack allocations and restoration')+'</h1><section class="panel" id="pack-usage-root"></section></div>';
  if(['statementCase','opsStatementCase'].includes(S.route.name))return '<div class="wrap page"><h1>原案课后陈述</h1><section class="panel" id="statement-case-root"></section></div>';
  if(S.route.name==='lessonStatement')return '<div class="wrap page"><h1>本课课后确认与异常</h1><section class="panel" id="lesson-statement-root"></section></div>';
  if(['lessonSupport','supportLessonRecords','opsSupportLessonRecords'].includes(S.route.name))return '<div class="wrap page"><h1>'+(S.lang==='zh'?'本课异常与原案课堂记录':'Lesson issues and case classroom records')+'</h1><section class="panel" id="lesson-support-root"></section></div>';
  if(S.route.name==='lessonRecords')return '<div class="wrap page"><h1>'+(S.lang==='zh'?'本课授课记录':'Lesson delivery records')+'</h1><section class="panel" id="lesson-records-root"></section></div>';
  if(S.route.name==='teacherTrust')return '<div class="wrap page"><h1>'+(S.lang==='zh'?'教师平台标识与公开依据':'Tutor markers and public basis')+'</h1><section class="panel" id="teacher-trust-root"></section></div>';
  if(PLATFORM_ROUTES[S.route.name])return portal.view();
  switch(S.route.name){
    case 'teachers':return teachers();case 'teacher':return detail();case 'lessons':return lessonsPage();
    case 'wallet':return walletPage();case 'account':return studentViews.account();case 'teach':return teachPage();case 'admin':return adminPage();default:return home();
  }
}

/* ---------- modals ---------- */
function modalHtml(){
  const m=S.modal;if(!m)return '';
  if(['leave-teach','leave-reschedule'].includes(m.type))m.frame=++teacherLeaveFrame;
  if(m.type==='cancel-outcome')return typeof cancellationOutcomeHost!=='undefined'&&cancellationOutcomeHost.bound(m)?'<div class="ov" data-act="close-bg"><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="mt"><h2 id="mt">'+(S.lang==='zh'?'核对取消课程':'Check cancellation')+'</h2><div id="cancellation-outcome-root"></div></div></div>':'';
  const wrap=inner=>'<div class="ov" data-act="close-bg"'+(m.type==='ok'?' data-booking-success="'+esc(m.frame??'')+'"':m.type==='book'?' data-booking-frame="'+esc(m.frame??'')+'"':m.type==='cancel'?' data-cancel-frame="'+esc(m.frame??'')+'"':m.type==='leave-teach'?' data-teacher-leave-frame="'+m.frame+'"':m.type==='leave-reschedule'?' data-reschedule-leave="'+m.frame+'"':'')+'><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="mt"><button class="dialog-close" data-act="close"'+(m.type==='ok'?' data-booking-success="'+esc(m.frame??'')+'"':m.type==='book'?' data-booking-frame="'+esc(m.frame??'')+'"':m.type==='cancel'?' data-cancel-frame="'+esc(m.frame??'')+'"':m.type==='leave-teach'?' data-teacher-leave-frame="'+m.frame+'"':m.type==='leave-reschedule'?' data-reschedule-leave="'+m.frame+'"':'')+' aria-label="'+t('close_dialog')+'">×</button>'+inner+'</div></div>';
  if(m.type==='onboarding')return wrap(studentViews.onboarding(m));
  if(m.type==='redeem')return wrap(studentViews.redeem(m));
  if(m.type==='auth')return wrap(authViews(m));
  if(m.type==='leave-review-plan')return wrap('<h2 id="mt">'+(S.lang==='zh'?'复习草稿尚未保存':'Unsaved review plan')+'</h2><p>'+(S.lang==='zh'?'离开将放弃本机草稿，已发请求不能撤回。':'Leaving discards the local draft. Sent requests cannot be recalled.')+'</p><button class="btn ghost" data-act="close">'+(S.lang==='zh'?'继续编辑':'Keep editing')+'</button><button class="btn" data-act="review-plan-discard">'+(S.lang==='zh'?'放弃草稿并离开':'Discard and leave')+'</button>');
  if(m.type==='leave-homework')return wrap('<h2 id="mt">'+(S.lang==='zh'?'作业草稿尚未提交':'Unsaved homework draft')+'</h2><p>'+(S.lang==='zh'?'离开将放弃本机草稿，已发送请求不能撤回。':'Leaving discards the local draft. Sent requests cannot be recalled.')+'</p><div class="acts"><button class="btn ghost" data-act="close">'+(S.lang==='zh'?'继续编辑':'Keep editing')+'</button><button class="btn" data-act="homework-discard">'+(S.lang==='zh'?'放弃草稿并离开':'Discard and leave')+'</button></div>');
  if(m.type==='leave-review')return wrap('<h2 id="mt">'+(S.lang==='zh'?'课程总结草稿尚未发布':'Unpublished lesson summary')+'</h2><p>'+(S.lang==='zh'?'离开会放弃本机草稿。已发送的发布请求不会因此撤回。':'Leaving discards the local draft. A sent publication request cannot be recalled.')+'</p><div class="acts"><button class="btn ghost" data-act="close">'+(S.lang==='zh'?'继续编辑':'Keep editing')+'</button><button class="btn" data-act="review-discard">'+(S.lang==='zh'?'放弃草稿并离开':'Discard and leave')+'</button></div>');
  if(m.type==='leave-publication')return wrap('<h2 id="mt">'+(S.lang==='zh'?'离开发布页':'Leave publication')+'</h2><p>'+(S.lang==='zh'?'未确认的核对将清除，原发布编号保留。':'Unconfirmed reviews are cleared; original publication IDs remain.')+'</p><div class="acts"><button class="btn ghost" data-act="close">'+(S.lang==='zh'?'留在本页':'Stay')+'</button><button class="btn" data-act="profile-publication-discard" data-publication-leave="'+esc(m.binding?.nonce||'')+'">'+(S.lang==='zh'?'确认离开':'Leave')+'</button></div>');
  if(m.type==='leave-profile-case')return wrap('<h2 id="mt">'+(S.lang==='zh'?'离开候选审核页':'Leave candidate review')+'</h2><p>'+(S.lang==='zh'?'未确认的核对将清除，原操作记录保留。':'Unconfirmed reviews are cleared; original operation records remain.')+'</p><div class="acts"><button class="btn ghost" data-act="close">'+(S.lang==='zh'?'留在本页':'Stay')+'</button><button class="btn" data-act="profile-case-discard" data-case-leave="'+esc(m.binding?.nonce||'')+'">'+(S.lang==='zh'?'确认离开':'Leave')+'</button></div>');
  if(m.type==='leave-proposal')return wrap('<h2 id="mt">'+(S.lang==='zh'?'离开候选资料页':'Leave candidate profile')+'</h2><p>'+(S.lang==='zh'?'未提交草稿将清除，原编号记录保留。':'Unsubmitted drafts are cleared; original IDs remain.')+'</p><div class="acts"><button class="btn ghost" data-act="close">'+(S.lang==='zh'?'留在本页':'Stay')+'</button><button class="btn" data-act="profile-proposal-discard" data-proposal-leave="'+esc(m.binding?.nonce||'')+'">'+(S.lang==='zh'?'确认离开':'Leave')+'</button></div>');
  if(m.type==='leave-profile')return wrap('<h2 id="mt">'+(S.lang==='zh'?'离开公开资料页':'Leave public profile')+'</h2><p>'+(S.lang==='zh'?'未保存的草稿将清除。已保存原编号保留，重新打开只查询原编号。':'Unsaved drafts are cleared. Saved original IDs remain; reopening only queries the original ID.')+'</p><div class="acts"><button class="btn ghost" data-act="close">'+(S.lang==='zh'?'留在本页':'Stay')+'</button><button class="btn" data-act="profile-revision-discard">'+(S.lang==='zh'?'确认离开':'Leave')+'</button></div>');
  if(m.type==='leave-material')return wrap('<h2 id="mt">'+(S.lang==='zh'?'离开材料页':'Leave materials')+'</h2><p>'+(S.lang==='zh'?'本页原文件将释放。已保存的原材料编号会保留，重开后仅查询原编号，不能换文件续传。':'The original file is released. Saved material IDs remain; reopening only queries the ID and cannot resume with a different file.')+'</p><div class="acts"><button class="btn ghost" data-act="close">'+(S.lang==='zh'?'留在本页':'Stay')+'</button><button class="btn" data-act="material-discard">'+(S.lang==='zh'?'确认离开':'Leave')+'</button></div>');
  if(m.type==='leave-onboarding')return wrap('<h2 id="mt">'+(S.lang==='zh'?'离开老师申请':'Leave tutor application')+'</h2><p>'+(S.lang==='zh'?'已保存公开草稿和原请求编号会保留；未保存内容、姓名与同意勾选会丢失。':'Saved public drafts and original IDs remain. Unsaved content, legal name and agreement are lost.')+'</p><div class="acts"><button class="btn ghost" data-act="close">'+(S.lang==='zh'?'继续编辑':'Keep editing')+'</button><button class="btn" data-act="onboarding-discard">'+(S.lang==='zh'?'确认离开':'Leave')+'</button></div>');
  if(m.type==='leave-settings')return wrap('<h2 id="mt">'+(S.lang==='zh'?'账户设置尚未保存':'Unsaved account settings')+'</h2><p>'+(S.lang==='zh'?'离开将放弃本机草稿。再次进入会读取服务器最新设置。':'Leaving discards the local draft. Reopen to read the latest server settings.')+'</p><div class="acts"><button class="btn ghost" data-act="close">'+(S.lang==='zh'?'继续编辑':'Keep editing')+'</button><button class="btn" data-act="settings-discard">'+(S.lang==='zh'?'放弃草稿并离开':'Discard and leave')+'</button></div>');
  if(m.type==='leave-reschedule')return wrap('<h2 id="mt">尚有未提交的改约选择</h2><p>离开会放弃选择；原提交恢复记录保留。</p><button class="btn ghost" data-act="close" data-reschedule-leave="'+m.frame+'">继续核对</button><button class="btn" data-act="reschedule-discard" data-reschedule-leave="'+m.frame+'">放弃选择并离开</button>');
  if(m.type==='leave-teach')return wrap('<h2 id="mt">'+t('teacher_leave_title')+'</h2><p>'+t('teacher_leave_intro')+'</p><div class="acts"><button class="btn ghost" data-act="close" data-teacher-leave-frame="'+m.frame+'">'+t('teacher_keep_editing')+'</button><button class="btn" data-act="teacher-discard" data-teacher-leave-frame="'+m.frame+'">'+t('teacher_discard')+'</button></div>');
  if(m.type==='complete'){m.frame=++completionFrame;const frame=' data-completion-frame="'+m.frame+'"',ready=m.statementCompleted&&m.completionSource?.booking===m.id&&m.completionSource?.status==='completed',feature=name=>CFG[name]?.enabled===true&&CFG[name].environment==='isolated',action=(name,label,disabled=false)=>'<button class="btn ghost" data-act="'+name+'"'+frame+(disabled?' disabled':'')+'>'+label+'</button>';return wrap('<h2 id="mt">'+t('teacher_complete_title')+'</h2><p>'+t('teacher_complete_intro')+'</p><p>原课程编号：'+esc(m.id)+'</p>'+(m.err?'<p class="err" role="alert">'+esc(m.err)+'</p>':'')+(ready?'<p>仅表示原课当前已记录完课；原收入为内部账本，不代表银行到账。继续前会重新核对同一原课。</p>':'')+'<div class="acts">'+action('close',t('m_cancel'))+(ready&&feature('TEACHER_INCOME')?action('done-income','查看这节课的收入记录',m.busy||!!completionFlight):'')+(ready&&feature('TEACHER_COURSE_WORKSPACE')?action('done-workspace','查看这节课的教学工作区',m.busy||!!completionFlight):'')+((m.completionAttempted||m.completionNeedsQuery)&&feature('LESSON_STATEMENT')&&!ready?action('done-inspect','只查询原课程当前状态',m.busy||!!completionFlight):'')+'<button class="btn" data-act="done-confirm"'+frame+(m.busy||m.statementCompleted||(m.completionAttempted||m.completionNeedsQuery)&&feature('LESSON_STATEMENT')?' disabled':'')+'>'+t('d_done')+'</button></div>');}
  if(m.type==='cancel')return cancelBound(m)?wrap(studentViews.cancellation(m)):'';
  if(m.type==='review'){
    return wrap('<h2 id="mt">'+t('rv_title')+'</h2><div class="stars" role="group">'+[1,2,3,4,5].map(n=>'<button class="star" data-act="star" data-v="'+n+'" aria-pressed="'+(n<=m.rating)+'" aria-label="'+n+'">★</button>').join('')+'</div>'+
      '<div class="field"><textarea id="rv_text" placeholder="'+esc(t('rv_ph'))+'"></textarea></div>'+
      '<div class="acts"><button class="btn ghost" data-act="close">'+t('m_cancel')+'</button><button class="btn" data-primary data-act="review-do"'+(m.busy?' disabled':'')+'>'+t('rv_submit')+'</button></div>');
  }
  const x=teacherById(m.tid)||((m.type==='book'||m.type==='ok')?m.teacherSnapshot:null);if(!x)return '';
  if(m.type==='ok')return bookingOwnerBound(m)?wrap(studentViews.bookingResult(m)):'';
  return m.type==='book'&&bookingBound(m)?wrap(studentViews.booking(m)):'';
}
let restoreFocus=null,renderedModal=null;
function renderModal(){
  if(typeof syncBookingWorkspace==='function')syncBookingWorkspace();
  if(typeof bookingRetiredView==='function'&&bookingRetiredView())return;
  if(typeof cancellationOutcomeHost!=='undefined')cancellationOutcomeHost.reconcile();
  if(['book','ok'].includes(S.modal?.type)&&!teacherById(S.modal.tid)&&!((S.modal.type==='book'||S.modal.type==='ok')&&S.modal.teacherSnapshot))S.modal=null;
  if(S.modal&&!$('#modal').firstChild)restoreFocus=document.activeElement;
  if(S.modal&&S.modal===renderedModal){S.modal.fields={};document.querySelectorAll('#modal input[id],#modal textarea[id],#modal select[id]').forEach(el=>{S.modal.fields[el.id]={value:el.value,checked:el.checked};});}
  const sourceModal=S.modal,sourceFrame=sourceModal?.frame,content=modalHtml();
  // Visibility observation can revoke and redraw synchronously inside the view.
  if(S.modal!==sourceModal||S.modal?.frame!==sourceFrame)return;
  if(typeof bookingRetiredView==='function'&&bookingRetiredView())return;
  $('#modal').innerHTML=content;renderedModal=S.modal;
  if(S.modal?.fields)for(const [id,value] of Object.entries(S.modal.fields)){const el=document.getElementById(id);if(el){el.value=value.value;if(el.type==='checkbox')el.checked=value.checked;}}
  $('#app').inert=!!S.modal;
  if(S.modal?.type==='cancel-outcome')cancellationOutcomeHost.mount(document.getElementById('cancellation-outcome-root'),document,S.lang);
  if(!S.modal&&restoreFocus){if(restoreFocus.isConnected)restoreFocus.focus();else $('#main')?.focus();restoreFocus=null;}
  const f=$('#modal input,#modal textarea,#modal .btn');if(S.modal&&f&&!S.modal.noFocus)f.focus();
}

/* ---------- render / navigation ---------- */
let tt,navId=0;
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('show'),3200)}
let portalDraftRoute=null,portalDraftFields={};
function render(){
 if(typeof syncBookingWorkspace==='function')syncBookingWorkspace();
 if(typeof bookingRetiredView==='function'&&bookingRetiredView())return;
 if(typeof planCompletionPanel!=='undefined'&&planCompletionPanel?.retainComposition())return;
 if(typeof paymentEventHistoryBinding!=='undefined'&&paymentEventHistoryBinding&&!paymentEventHistoryBinding.active())disposePaymentEventHistory();
 if(typeof lessonRequestHistoryBinding!=='undefined'&&lessonRequestHistoryBinding&&!lessonRequestHistoryBinding.active())disposeLessonRequestHistory();
 if(typeof packUsageBinding!=='undefined'&&packUsageBinding&&!packUsageBinding.active())disposePackUsage();
 if(typeof lessonSupportBinding!=='undefined'&&lessonSupportBinding&&!lessonSupportBinding.active())disposeLessonSupport();
 if(typeof lessonRecordsBinding!=='undefined'&&lessonRecordsBinding&&!lessonRecordsBinding.active())disposeLessonRecords();
 if(typeof teacherTrustBinding!=='undefined'&&teacherTrustBinding&&!teacherTrustBinding.active())disposeTeacherTrust();
 if(typeof statementCaseBinding!=='undefined'&&statementCaseBinding&&!statementCaseBinding.active())disposeStatementCase();
 if(typeof lessonStatementBinding!=='undefined'&&lessonStatementBinding&&!lessonStatementBinding.active())disposeLessonStatement();
 if(typeof reviewReportsBinding!=='undefined'&&reviewReportsBinding&&!reviewReportsBinding.active())disposeReviewReports();
 if(typeof reviewReportsPanel!=='undefined'&&reviewReportsPanel?.retainComposition())return;
 if(typeof courseVocabularyBinding!=='undefined'&&courseVocabularyBinding&&!courseVocabularyBinding.active())disposeCourseVocabulary();
 if(typeof courseVocabularyPanel!=='undefined'&&courseVocabularyPanel?.retainComposition())return;
 if(typeof fileReportsOpsBinding!=='undefined'&&fileReportsOpsBinding&&!fileReportsOpsBinding.active())disposeFileReportsOps();
 if(typeof fileReportsOpsPanel!=='undefined'&&fileReportsOpsPanel?.retainComposition())return;
 if(typeof lessonFilesBinding!=='undefined'&&lessonFilesBinding&&!lessonFilesBinding.active())disposeLessonFiles();
 if(typeof courseMessagesBinding!=='undefined'&&courseMessagesBinding?.active&&!courseMessagesBinding.active())disposeCourseMessages();
 if(typeof lessonWhiteboardBinding!=='undefined'&&lessonWhiteboardBinding?.active&&!lessonWhiteboardBinding.active())disposeLessonWhiteboard();
 if(typeof lessonDocumentsBinding!=='undefined'&&lessonDocumentsBinding?.active&&!lessonDocumentsBinding.active())disposeLessonDocuments();
 if(typeof classroomDOMBinding!=='undefined'&&classroomDOMBinding&&!sameClassroom(classroomDOMBinding,classroomSource())){const prior=classroomDOMBinding;classroomDOMBinding=null;noteHistoryComposing=null;portalDraftFields={};S.clearPortalDraft=true;if(lessonWhiteboardBinding?.embedded)disposeLessonWhiteboard();if(prior.route===S.route)portal.disposeClassroom();}
 if(typeof documentArchivePanel!=='undefined'&&documentArchivePanel?.retainComposition())return;
 if(typeof lessonDocumentsPanel!=='undefined'&&lessonDocumentsPanel?.retainComposition()&&!lessonDocumentsBinding?.embedded)return;
 if(typeof noteAutosavePanel!=='undefined'&&noteAutosavePanel?.retainComposition())return;
 if(typeof opsOrderSearchPanel!=='undefined'&&opsOrderSearchPanel?.retainComposition())return;
 if(typeof noteHistoryCompositionActive==='function'&&noteHistoryCompositionActive()){portal.afterRender();return;}
 if(typeof courseMessagesPanel!=='undefined'&&courseMessagesPanel?.retainComposition())return;
 const savedLessonRatingRoot=typeof lessonRatingBinding!=='undefined'&&lessonRatingBinding?.route===S.route?document.getElementById('lesson-rating-root'):null;
 const savedReviewReportsRoot=typeof reviewReportsBinding!=='undefined'&&reviewReportsBinding?.route===S.route?document.getElementById('review-reports-root'):null;
 const savedFileReportsOpsRoot=typeof fileReportsOpsBinding!=='undefined'&&fileReportsOpsBinding?.route===S.route?document.getElementById('file-reports-ops-root'):null;
 const savedLessonFilesRoot=typeof lessonFilesBinding!=='undefined'&&lessonFilesBinding?.route===S.route?document.getElementById('lesson-files-root'):null;
 const savedWhiteboardRoot=typeof lessonWhiteboardBinding!=='undefined'&&lessonWhiteboardBinding?.route===S.route?document.getElementById('lesson-whiteboard-root'):null;
 const savedDocumentArchiveRoot=typeof documentArchiveBinding!=='undefined'&&documentArchiveBinding?.route===S.route?document.getElementById('document-archive-root'):null;
 const savedLessonDocumentsRoot=typeof lessonDocumentsBinding!=='undefined'&&lessonDocumentsBinding?.route===S.route?document.getElementById('lesson-documents-root'):null;
 const savedNoteAutosaveRoot=typeof noteAutosaveBinding!=='undefined'&&noteAutosaveBinding?.route===S.route?document.getElementById('note-autosave-root'):null;
 const savedCourseRoot=typeof courseMessagesBinding!=='undefined'&&courseMessagesBinding?.route===S.route?document.getElementById('course-messages-root'):null;
 const sameRoute=portalDraftRoute===S.route,active=document.activeElement;
 const focus=sameRoute&&(active?.hasAttribute('data-document-archive-field')||active?.hasAttribute('data-lesson-document-field')||active?.hasAttribute('data-note-autosave-field')||active?.hasAttribute('data-ops-field')||active?.hasAttribute('data-course-message-field')||active?.hasAttribute('data-portal-field')||active?.hasAttribute('data-onboard-field')||active?.hasAttribute('data-tutor-review-field')||active?.hasAttribute('data-material-reconcile-field')||active?.hasAttribute('data-owner-feedback-field')||active?.hasAttribute('data-profile-proposal-field')||active?.hasAttribute('data-profile-revision-field')||active?.hasAttribute('data-profile-history-field'))?{id:active.id,start:active.selectionStart,end:active.selectionEnd}:null;
 const oldChat=sameRoute?document.querySelector('.portal-chat-log'):null;
 const chat=oldChat?{top:oldChat.scrollTop,height:oldChat.scrollHeight,bottom:oldChat.scrollHeight-oldChat.scrollTop-oldChat.clientHeight<24,oldest:oldChat.dataset.oldest}:null;
 if(S.clearPortalDraft){portalDraftFields={};S.clearPortalDraft=false;}else if(portalDraftRoute===S.route)document.querySelectorAll('[data-portal-field]').forEach(el=>portalDraftFields[el.id]=el.value);else portalDraftFields={};portalDraftRoute=S.route;
  document.documentElement.lang=S.lang==='zh'?'zh-CN':'en';applyRouteMetadata(document,{route:S.route,lang:S.lang,filters:S.filters,teachers:S.teachers,platformRoutes:PLATFORM_ROUTES,preview:PREVIEW,ready:READY});
  const entry=(S.route.name==='teach'&&typeof sameCourseCancelNoticeHtml==='function'?sameCourseCancelNoticeHtml():'')+(['lessons','teach'].includes(S.route.name)&&typeof cancellationRecoveryEntry==='function'?cancellationRecoveryEntry():''),content=entry+page()+(typeof bookingFundingEntry==='function'?bookingFundingEntry():''),body=S.user&&!S.loading&&!S.error&&['lessons','wallet','account','teach','admin'].includes(S.route.name)?portal.shell(content):content;
  const html=header()+'<main id="main" tabindex="-1">'+body+'</main>'+footer(),classroom=typeof classroomSource==='function'?classroomSource():null,app=$('#app');
  let stable=false;const priorClassroom=typeof classroomDOMBinding!=='undefined'&&classroomDOMBinding;
  try{stable=priorClassroom&&sameClassroom(priorClassroom,classroom)&&priorClassroom.root===document.getElementById('classroom-live-root')&&patchClassroomPage({document,root:app,html});}catch{}
  if(priorClassroom&&!stable){classroomDOMBinding=null;noteHistoryComposing=null;portalDraftFields={};S.clearPortalDraft=true;disposeLessonWhiteboard();portal.disposeClassroom();app.innerHTML='';render();return;}
  if(!stable)app.innerHTML=html;
  const classroomRoot=document.getElementById('classroom-live-root');if(typeof classroomDOMBinding!=='undefined')classroomDOMBinding=classroom&&classroomRoot?{...classroom,root:classroomRoot}:null;
  if(savedLessonRatingRoot&&document.getElementById('lesson-rating-root')!==savedLessonRatingRoot)document.getElementById('lesson-rating-root')?.replaceWith(savedLessonRatingRoot);
  if(savedReviewReportsRoot&&document.getElementById('review-reports-root')!==savedReviewReportsRoot)document.getElementById('review-reports-root')?.replaceWith(savedReviewReportsRoot);
  if(savedFileReportsOpsRoot&&document.getElementById('file-reports-ops-root')!==savedFileReportsOpsRoot)document.getElementById('file-reports-ops-root')?.replaceWith(savedFileReportsOpsRoot);
  if(savedLessonFilesRoot&&document.getElementById('lesson-files-root')!==savedLessonFilesRoot)document.getElementById('lesson-files-root')?.replaceWith(savedLessonFilesRoot);
  if(savedWhiteboardRoot&&document.getElementById('lesson-whiteboard-root')!==savedWhiteboardRoot)document.getElementById('lesson-whiteboard-root')?.replaceWith(savedWhiteboardRoot);
  if(savedDocumentArchiveRoot)document.getElementById('document-archive-root')?.replaceWith(savedDocumentArchiveRoot);
  if(savedLessonDocumentsRoot&&document.getElementById('lesson-documents-root')!==savedLessonDocumentsRoot)document.getElementById('lesson-documents-root')?.replaceWith(savedLessonDocumentsRoot);
  if(savedNoteAutosaveRoot)document.getElementById('note-autosave-root')?.replaceWith(savedNoteAutosaveRoot);
  if(savedCourseRoot&&document.getElementById('course-messages-root')!==savedCourseRoot)document.getElementById('course-messages-root')?.replaceWith(savedCourseRoot);
  if(PREVIEW)document.querySelectorAll('[data-act="topup"],[data-act="payout"],[data-act="tstatus"]').forEach(el=>el.disabled=true);
  if(portalDraftRoute===S.route)for(const [id,value] of Object.entries(portalDraftFields)){const el=document.getElementById(id);if(el)el.value=value;}
  renderModal();portal.afterRender();if(typeof mountLessonRating==='function')mountLessonRating();if(typeof mountNotificationArchive==='function')mountNotificationArchive();if(typeof mountStudentCourses==='function')mountStudentCourses();if(typeof mountTeacherStudentCourses==='function')mountTeacherStudentCourses();if(typeof mountLessonOrderCopy==='function')mountLessonOrderCopy();if(typeof mountPlanCompletion==='function')mountPlanCompletion();if(typeof mountStudentCourseWorkspace==='function')mountStudentCourseWorkspace();if(typeof mountLessonCalendar==='function')mountLessonCalendar();if(typeof mountTeacherStudentDirectory==='function')mountTeacherStudentDirectory();if(typeof mountStudentFeedback==='function')mountStudentFeedback();if(typeof mountTeacherDay==='function')mountTeacherDay();if(typeof mountTeacherCourseWorkspace==='function')mountTeacherCourseWorkspace();if(typeof mountTeacherUnsettled==='function')mountTeacherUnsettled();if(typeof mountStatementCase==='function')mountStatementCase();if(typeof mountLessonStatement==='function')mountLessonStatement();if(typeof mountPaymentEventHistory==='function')mountPaymentEventHistory();if(typeof mountLessonRequestHistory==='function')mountLessonRequestHistory();if(typeof mountPackUsage==='function')mountPackUsage();if(typeof mountLessonSupport==='function')mountLessonSupport();if(typeof mountLessonRecords==='function')mountLessonRecords();if(typeof mountTeacherTrust==='function')mountTeacherTrust();if(typeof mountReviewReports==='function')mountReviewReports();if(typeof mountFileReportsOps==='function')mountFileReportsOps();if(typeof mountLessonFiles==='function')mountLessonFiles();if(typeof mountLessonWhiteboard==='function')mountLessonWhiteboard();if(typeof mountDocumentArchive==='function')mountDocumentArchive();if(typeof mountLessonDocuments==='function')mountLessonDocuments();if(typeof mountNoteAutosave==='function')mountNoteAutosave();if(typeof mountCourseMessages==='function')mountCourseMessages();if(typeof mountAccountHistory==='function')mountAccountHistory();if(typeof mountTeacherIncome==='function')mountTeacherIncome();if(typeof mountReviewPlanHistory==='function')mountReviewPlanHistory();if(typeof mountReviewQueue==='function')mountReviewQueue();if(typeof mountCourseVocabulary==='function')mountCourseVocabulary();if(typeof mountTeacherStudentLevels==='function')mountTeacherStudentLevels();if(typeof mountLearningNeeds==='function')mountLearningNeeds();if(typeof mountOpsOrderSearch==='function')mountOpsOrderSearch();if(typeof mountNoteHistory==='function')mountNoteHistory();if(typeof mountFeedbackQueue==='function')mountFeedbackQueue();if(typeof mountSupportWork==='function')mountSupportWork();if(typeof mountCourseSupport==='function')mountCourseSupport();if(typeof mountLearningGoals==='function')mountLearningGoals();if(typeof mountGoalCheckins==='function')mountGoalCheckins();if(typeof mountVocabulary==='function')mountVocabulary();
  const log=document.querySelector('.portal-chat-log');if(log){log.scrollTop=!chat||chat.bottom?log.scrollHeight:chat.oldest!==log.dataset.oldest?chat.top+log.scrollHeight-chat.height:chat.top;}
  if(focus&&!S.modal){const field=document.getElementById(focus.id);field?.focus({preventScroll:true});if(typeof focus.start==='number'&&field?.setSelectionRange)field.setSelectionRange(focus.start,focus.end);}
}
let lastHash='';
function syncFilterUrl(){const h=routeHash(S.route,S.filters);history.replaceState(null,'',h);lastHash=h;}
function updateResults(){S.resultPage=1;syncFilterUrl();const el=$('#results');if(el)el.innerHTML=results();}
async function navigate(name,params,options={}){
 if(typeof weeklyOrderReadBusy==='function'&&weeklyOrderReadBusy()||typeof notificationArchiveBusy==='function'&&notificationArchiveBusy()||typeof teacherUnsettledBusy==='function'&&teacherUnsettledBusy()){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
 if(typeof lessonRatingMayLeave==='function'&&!lessonRatingMayLeave()){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
 if(typeof lessonStatementMayLeave==='function'&&!lessonStatementMayLeave()||typeof reviewReportsMayLeave==='function'&&!reviewReportsMayLeave()){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
 if(typeof fileReportsOpsMayLeave==='function'&&!fileReportsOpsMayLeave()){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
 if(typeof portal!=='undefined'&&portal.rescheduleNoticeBusy?.()){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
 if(typeof courseMessagesMayLeave==='function'&&!courseMessagesMayLeave()){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
 if((typeof lessonFilesMayLeave==='function'&&!lessonFilesMayLeave())||(typeof lessonWhiteboardMayLeave==='function'&&!lessonWhiteboardMayLeave(options.classroomGuard))||(typeof documentArchiveMayLeave==='function'&&!documentArchiveMayLeave())||(typeof lessonDocumentsMayLeave==='function'&&!lessonDocumentsMayLeave())||(typeof noteAutosaveMayLeave==='function'&&!noteAutosaveMayLeave())||(typeof opsOrderSearchMayLeave==='function'&&!opsOrderSearchMayLeave())||(typeof noteHistoryMayLeave==='function'&&!noteHistoryMayLeave())||(typeof feedbackQueueMayLeave==='function'&&!feedbackQueueMayLeave())||(typeof vocabularyMayLeave==='function'&&!vocabularyMayLeave())||(typeof learningGoalsMayLeave==='function'&&!learningGoalsMayLeave())||(typeof courseVocabularyMayLeave==='function'&&!courseVocabularyMayLeave())||(typeof teacherStudentLevelsMayLeave==='function'&&!teacherStudentLevelsMayLeave())||(typeof learningNeedsMayLeave==='function'&&!learningNeedsMayLeave())||(typeof courseSupportMayLeave==='function'&&!courseSupportMayLeave())||(typeof supportWorkMayLeave==='function'&&!supportWorkMayLeave())||(typeof goalCheckinsMayLeave==='function'&&!goalCheckinsMayLeave())){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
  if(typeof bookingBlocked==='function'&&bookingBlocked()){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
  if(typeof cancellationOutcomeHost!=='undefined'&&!cancellationOutcomeHost.beforeNavigate()){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
  if(typeof portal!=='undefined'&&portal.subscriptionPriceBusy?.()||S.subscriptionPriceState?.busy){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
 if(typeof portal!=='undefined'&&portal.teacherProfileOwnerFeedbackBusy?.()||S.teacherProfileOwnerFeedbackState?.busy){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
  if(typeof portal!=='undefined'&&portal.teacherProfilePublicationBusy?.()||S.teacherProfilePublicationState?.busy){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
  if(S.teacherProfilePublicationState?.review&&!options.discard){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;S.modal={type:'leave-publication',binding:portal.teacherProfilePublicationLeave(),target:{name,params,options}};renderModal();return;}
  if(typeof portal!=='undefined'&&portal.teacherProfileReviewBusy?.()||S.teacherProfileReviewState?.busy){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
  if(S.teacherProfileReviewState?.review&&!options.discard){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;S.modal={type:'leave-profile-case',binding:portal.teacherProfileReviewLeave(),target:{name,params,options}};renderModal();return;}
 if(typeof portal!=='undefined'&&portal.teacherProfileProposalBusy?.()||S.teacherProfileProposalState?.busy){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
  if((S.teacherProfileProposalState?.dirty||S.teacherProfileProposalState?.review)&&!options.discard){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;S.modal={type:'leave-proposal',binding:portal.teacherProfileProposalLeave(),target:{name,params,options}};renderModal();return;}
  if(typeof portal!=='undefined'&&portal.teacherProfileBusy?.()||S.teacherProfileState?.busy){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
  if((S.teacherProfileState?.dirty||S.teacherProfileState?.review)&&!options.discard){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;S.modal={type:'leave-profile',binding:portal.teacherProfileLeave(),target:{name,params,options}};renderModal();return;}
  if((S.materialState?.busy||S.tutorReviewActionState?.busy||S.teacherBusy||S.portalBusy||S.reschedulerState?.busy||S.weeklyState?.busy||S.dateEditorState?.busy||S.dateBatchState?.busy||S.settingsState?.busy||S.lessonReviewState?.busy||S.homeworkState?.busy||S.onboardingState?.busy||S.paymentState?.busy||S.reviewPlanState?.busy)&&!options.discard){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
  if(S.route.name==='reschedule'&&S.route.params?.requestId===undefined&&(S.reschedulerState?.selected||S.reschedulerState?.review)&&!options.discard){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;S.modal={type:'leave-reschedule',binding:portal.rescheduleMainIntent(),target:{name,params,options}};renderModal();return;}
  if((S.materialState?.selected||S.materialState?.review)&&!options.discard){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;S.modal={type:'leave-material',target:{name,params,options}};renderModal();return;}
  if((S.onboardingState?.publicDirty||S.onboardingState?.name||S.onboardingState?.agreed||S.onboardingState?.application?.review)&&!options.discard){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;S.modal={type:'leave-onboarding',target:{name,params,options}};renderModal();return;}
  if(S.reviewPlanState?.dirty&&!options.discard){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;S.modal={type:'leave-review-plan',target:{name,params,options}};renderModal();return;}
  if(S.homeworkState?.dirty&&!options.discard){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;S.modal={type:'leave-homework',target:{name,params,options}};renderModal();return;}
  if(S.lessonReviewState?.dirty&&!options.discard){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;S.modal={type:'leave-review',target:{name,params,options}};renderModal();return;}
  if(S.settingsState?.dirty&&!options.discard){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;S.modal={type:'leave-settings',target:{name,params,options}};renderModal();return;}
  if(S.route.name==='teach'&&(availabilityChanged(S.availability,S.savedAvailability)||S.dateEditorState?.dirty||S.dateBatchState?.dirty)&&!options.discard){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;S.modal={type:'leave-teach',target:{name,params,options,teacherDateIntent:typeof teacherDates==='undefined'?null:teacherDates.intent()}};renderModal();return;}
  if(options.classroomGuard&&!options.classroomGuard()){history.replaceState(null,'',routeHash(S.route,S.filters));lastHash=location.hash;return;}
  if(S.route.name==='classroom'){disposeLessonWhiteboard();if(['student','teacher'].includes(options.classroomRole))S.role=options.classroomRole;}
  if(typeof disposeCourseMessages==='function')disposeCourseMessages();portal.disposeStudentDossier?.();portal.disposeSubscriptionPrice?.();portal.disposeTeacherProfileOwnerFeedback?.();portal.disposeTeacherProfilePublication?.();portal.disposeTeacherProfileReview?.();portal.disposeTeacherProfileProposal?.();portal.disposeTeacherProfile?.();portal.disposeMaterials?.();portal.disposeTutorReviews?.();portal.disposeOnboarding?.();portal.disposePayment?.();portal.disposeReviewPlan?.();portal.disposeHomeworkHistory?.();portal.disposeProgress?.();portal.disposeHomework();portal.disposeReview();portal.disposeClassroom();portal.disposeMessages();portal.disposeRescheduler();portal.disposeWeekly();portal.disposeSettings();if(typeof teacherDates!=='undefined')teacherDates.dispose();dateEditor?.close();dateEditor=null;S.dateEditorState=null;dateBatch?.close();dateBatch=null;S.dateBatchState=null;const my=++navId;S.route={name,params:params||{}};S.dayTab=null;S.error=null;S.menuOpen=false;
  if(name==='teach'||PLATFORM_ROUTES[name]?.area==='teacher')S.role='teacher';else if(PLATFORM_ROUTES[name]?.area==='student'&&!['dashboard','calendar'].includes(name))S.role='student';
  store.set('role',S.role);
  const hash=routeHash(S.route,S.filters);
  if(options.history!=='none')history[options.history==='replace'?'replaceState':'pushState'](null,'',hash);
  lastHash=location.hash;window.scrollTo(0,0);
  if(!READY||name==='help'){S.loading=false;render();if(options.focusHeading)focusRouteHeading($('#main'));return;}
  S.loading=true;render();
  try{if(!S.cfg)await Promise.all([loadCfg(),loadCatalog()]);if(LOADERS[name])await LOADERS[name](S.route.params);}catch(e){if(my===navId)S.error='load_failed';}
  if(my!==navId)return;S.loading=false;render();if(options.focusHeading)focusRouteHeading($('#main'));
}
function restoreRoute(){if(authCallback(location.href).present){location.reload();return;}if(location.hash===lastHash)return;const route=parseRoute(location.hash);if(route.name==='teachers')S.filters=route.filters;S.resultPage=1;navigate(route.name,route.params,{history:'none'});}
window.addEventListener('popstate',restoreRoute);
window.addEventListener('hashchange',restoreRoute);
function openAuth(mode,after){if(!READY){toast(t('service_unavailable'));return;}S.after=after||null;S.modal={type:'auth',mode:mode||'login',err:'',info:''};renderModal();}
function requireLogin(after){if(S.user)return true;openAuth('login',after);return false}
let bookingFunding=null;
function bookingFundingHost(){return bookingFunding??=createWebBookingFunding({S,CFG,document,window,preview:PREVIEW,client:()=>sb,epoch:()=>authEpoch,blocked:()=>bookingBlocked()||!!S.paymentState?.busy,navigate,render});}
function bookingFundingEntry(){return bookingFundingHost().html();}
let bookingFlight=null,bookingFrame=0;
let bookingEntry=null,bookingWorkspaceOwner=null;
const bookingResults=new WeakMap();
const bookingIOBusy=()=>!!bookingFlight||bookingWorkspaceBusy();
const bookingBlocked=()=>bookingIOBusy()||S.modal?.type==='book'&&S.modal.unknown===true&&!S.modal.suspended||cancelBlocked();
const bookingOwnerBound=m=>m.actor===S.user?.id&&m.epoch===authEpoch&&m.route===S.route&&m.backend===BOOKING_BACKEND&&CFG.SUPABASE_URL===BOOKING_BACKEND;
const bookingBound=m=>S.modal===m&&m?.type==='book'&&bookingOwnerBound(m);
const bookingEditable=frame=>bookingBound(S.modal)&&!bookingIOBusy()&&!S.modal.busy&&String(S.modal.frame)===String(frame);
const bookingSuccessEditable=frame=>S.modal?.type==='ok'&&bookingOwnerBound(S.modal)&&!bookingIOBusy()&&String(S.modal.frame)===String(frame)&&bookingWorkspaceOwner?.active()===true&&bookingWorkspaceOwner.workspace.available();
const bookingRemoteEditable=frame=>bookingEditable(frame)&&S.modal.workspace?.available()===true;
const bookingReframe=m=>{m.frame=++bookingFrame;};
const bookingSix=a=>({p_request:a.p_request,p_teacher:a.p_teacher,p_starts:a.p_starts,p_units:a.p_units,p_expected:a.p_expected,p_pay_mode:a.p_pay_mode});
function disposeBookingWorkspace(retire=true){const old=bookingWorkspaceOwner;bookingWorkspaceOwner=null;if(retire&&bookingFlight)bookingFlight.retired=true;old?.workspace?.close();}
function syncBookingWorkspace(){const owner=bookingWorkspaceOwner;if(owner&&!owner.active()){if(S.modal===owner.modal)S.modal=null;disposeBookingWorkspace();return true;}return false;}
function bookingRetiredView(){if(!bookingWorkspaceRetired()&&!bookingFlight?.retired)return false;const app=$('#app'),modal=$('#modal');if(app){app.innerHTML='<main id="main" tabindex="-1"><p role="status">'+t('loading')+'</p></main>';app.inert=false;}if(modal)modal.innerHTML='';renderedModal=null;return true;}
function attachBookingWorkspace(m){
 disposeBookingWorkspace(false);const route=m.route,params=route.params,paramsText=JSON.stringify(params),name=route.name,role=S.role,actor=m.actor,epoch=m.epoch,backend=m.backend,key=CFG.SUPABASE_ANON_KEY,flag=CFG.BOOKING_WORKSPACE,enabled=flag?.enabled,environment=flag?.environment,client=sb,auth=client?.auth,fetcher=globalThis.fetch,storage=localStorage,locks=navigator.locks,request=locks?.request,get=storage?.getItem,set=storage?.setItem,remove=storage?.removeItem,tid=m.tid,ts=m.ts;
 const owner={modal:m,workspace:null};bookingWorkspaceOwner=owner;
 const active=()=>bookingWorkspaceOwner===owner&&S.modal===owner.modal&&bookingOwnerBound(owner.modal)&&S.route===route&&route.name===name&&route.params===params&&JSON.stringify(params)===paramsText&&S.role===role&&CFG.SUPABASE_URL===backend&&CFG.SUPABASE_ANON_KEY===key&&CFG.BOOKING_WORKSPACE===flag&&flag?.enabled===enabled&&flag?.environment===environment&&sb===client&&client?.auth===auth&&globalThis.fetch===fetcher&&localStorage===storage&&navigator.locks===locks&&locks?.request===request&&storage?.getItem===get&&storage?.setItem===set&&storage?.removeItem===remove&&(owner.modal.type==='ok'||owner.modal.tid===tid&&owner.modal.ts===ts);
 owner.active=active;const ports={client,fetch:fetcher,storage};
 owner.workspace=createWebBookingWorkspace({actor,config:flag,backendOrigin:backend,apiKey:key,preview:PREVIEW,document,window,active,resolve:()=>ports,onInvalidation:()=>{const now=owner.modal;if(!active())return;const result=bookingResults.get(now);if(result){result.generation++;result.ready=false;now.currentResult=null;now.resultError='booking_result_unknown';}else if(now.type==='ok'){S.modal=null;disposeBookingWorkspace();renderModal();return;}now.suspended=true;now.checked=false;now.quoteState=null;now.quote=null;now.lookupMissing=false;now.goLessons=false;now.currentResult=null;now.resultPermit=null;now.localVerified=false;now.err=t('booking_result_unknown');bookingReframe(now);renderModal();},onVisible:()=>{if(active())renderModal();},onSettled:()=>{render();}});
 m.workspace=owner.workspace;return m.workspace;
}
const bookingModalQuote=(m,units)=>{const v=m.quoteState;if(!v||!m.checked)throw Error('booking_unavailable');return bookingQuote({teacher:v.teacher,startsAt:m.ts,units,batches:v.credits.batches,wallet:v.balance,slots:v.slots});};
function bookingJournal(actor,epoch,route=S.route){
 if(CFG.SUPABASE_URL!==BOOKING_BACKEND)throw Error('booking_identity_changed');const scope=BOOKING_BACKEND;
 return createWebBookingJournal({scope,storage:localStorage,locks:navigator.locks,active:()=>S.user?.id===actor&&authEpoch===epoch&&S.route===route&&CFG.SUPABASE_URL===scope});
}
function bookingRecoveryEntry(){
 if(!S.user||S.role!=='student'||CFG.SUPABASE_URL!==BOOKING_BACKEND)return '';bookingEntry={actor:S.user.id,epoch:authEpoch,route:S.route,backend:CFG.SUPABASE_URL,frame:++bookingFrame};
 return '<button class="btn ghost" data-act="booking-restore" data-booking-owner="'+esc(bookingEntry.actor)+'" data-booking-epoch="'+bookingEntry.epoch+'" data-booking-entry="'+bookingEntry.frame+'">'+t('booking_restore')+'</button>';
}
async function adoptBookingRecord(record,actor,epoch,route,backend){
 if(backend!==CFG.SUPABASE_URL||record.backend!==bookingBackend(backend))throw Error('booking_identity_changed');
 const a=record.args,teacher=teacherById(a.p_teacher),m={type:'book',actor,epoch,route,backend,tid:a.p_teacher,ts:Date.parse(a.p_starts),units:a.p_units,quote:null,checked:false,request:a.p_request,args:a,unknown:true,recovered:true,lookupMissing:false,teacherSnapshot:{id:a.p_teacher,name:teacher?.name||t('booking_original_teacher'),price25:a.p_expected/a.p_units,trialOk:false},err:t('booking_result_unknown'),errCode:''};
 bookingReframe(m);S.modal=m;m.localVerified=false;attachBookingWorkspace(m);m.suspended=!m.workspace.available();renderModal();
 if(!m.suspended){let permit;try{await m.workspace.run(async bound=>{permit=bound;await bound.checkpoint();},()=>bookingBound(m));if(bookingBound(m)&&permit.current())m.localVerified=true;}catch{if(bookingBound(m))m.suspended=true;}}
 if(bookingBound(m)){bookingReframe(m);renderModal();}return m;
}
async function openBookingRecovery(owner,epoch,frame){
 const e=bookingEntry;if(S.role!=='student'||bookingBlocked()||S.modal||!e||e.actor!==owner||String(e.epoch)!==String(epoch)||String(e.frame)!==String(frame)||e.actor!==S.user?.id||e.epoch!==authEpoch||e.route!==S.route||e.backend!==CFG.SUPABASE_URL)return;
 if(PREVIEW){toast(t('preview_blocked'));return;}
 const flight={};bookingFlight=flight;bookingEntry=null;
 try{const record=await bookingJournal(e.actor,e.epoch).load(e.actor);if(S.user?.id!==e.actor||authEpoch!==e.epoch||S.route!==e.route||CFG.SUPABASE_URL!==e.backend)return;
  if(record)await adoptBookingRecord(record,e.actor,e.epoch,e.route,e.backend);else toast(t('booking_no_pending'));
 }catch{if(S.user?.id===e.actor&&authEpoch===e.epoch&&S.route===e.route)toast(t('booking_storage_unavailable'));}
 finally{if(bookingFlight===flight)bookingFlight=null;render();}
}
async function openBooking(tid,ts){
 if(bookingBlocked())return;if(S.role!=='student'){toast(S.lang==='zh'?'请切换到学生模式再预约。':'Switch to student mode to book.');return;}if(CFG.SUPABASE_URL!==BOOKING_BACKEND){toast(t('booking_unavailable'));return;}
 if(!requireLogin({type:'book',tid,ts}))return;const x=teacherById(tid);if(!x)return;
 const actor=S.user.id,epoch=authEpoch,route=S.route,backend=CFG.SUPABASE_URL,flight={};bookingFlight=flight;
 try{if(!PREVIEW){const record=await bookingJournal(actor,epoch).load(actor);if(S.user?.id!==actor||authEpoch!==epoch||S.route!==route||CFG.SUPABASE_URL!==backend)return;if(record){await adoptBookingRecord(record,actor,epoch,route,backend);return;}}
  if(!S.profile?.adult_confirmed_at){S.after={type:'book',tid,ts};S.modal={type:'onboarding',err:''};renderModal();return;}
  const m={type:'book',actor,epoch,route,backend,tid,ts,units:1,quote:null,quoteState:null,checked:false,request:null,args:null,unknown:false,busy:false,teacherSnapshot:{id:x.id,name:x.name,price25:x.price25,trialOk:x.trialOk},err:'',errCode:''};bookingReframe(m);S.modal=m;
  if(PREVIEW){m.preview=true;m.quote=quoteFor(x,ts,1);m.checked=true;m.request=crypto.randomUUID();renderModal();return;}
  attachBookingWorkspace(m);m.suspended=!m.workspace.available();
 }catch(e){if(S.user?.id===actor&&authEpoch===epoch&&S.route===route&&CFG.SUPABASE_URL===backend)toast(errText(e));}finally{if(bookingFlight===flight)bookingFlight=null;}
 if(bookingBound(S.modal)&&!S.modal.args)await refreshBookingQuote(S.modal.frame);else renderModal();
}
subscribeBookingWorkspace(()=>{render();});
let cancelFlight=null,cancelFrame=0;
const cancelBlocked=()=>!!cancelFlight||S.modal?.type==='cancel'&&S.modal.unknown===true||typeof cancellationOutcomeHost!=='undefined'&&cancellationOutcomeHost.blocked();
const cancelBound=m=>S.modal===m&&m?.type==='cancel'&&m.actor===S.user?.id&&m.epoch===authEpoch&&m.route===S.route;
const cancelEditable=frame=>cancelBound(S.modal)&&!cancelFlight&&!S.modal.busy&&String(S.modal.frame)===String(frame);
const cancelReframe=m=>{m.frame=++cancelFrame;};
async function openCancel(id,actor,role,starts){
 if(bookingBlocked()||S.modal?.type==='cancel'||actor!==S.user?.id)return;
 const rows=S.bookings.filter(b=>b.booking_id===id&&b.my_role===role&&b.status==='confirmed'&&String(Date.parse(b.starts_at))===String(starts));
 if(rows.length!==1||!['student','teacher'].includes(role))return;
 if(typeof cancellationOutcomeRequested==='function'&&cancellationOutcomeRequested()){cancellationOutcomeHost.open(rows[0]);return;}
 const m={type:'cancel',id,actor,epoch:authEpoch,route:S.route,lessonSnapshot:{...rows[0]},quote:null,unknown:false,err:''};
 cancelReframe(m);S.modal=m;renderModal();if(role==='student')await refreshCancellation(m.frame);
}
// Same-course cancellation (student): leave through the central navigator to the schedule, whose loader rereads
// bookings; only then open the existing cancellation for the one fresh confirmed own student row. No new writer or rule.
let sameCourseCancel=null;
function sameCourseCancelEnabled(){return !PREVIEW&&CFG.SAME_COURSE_CANCELLATION?.enabled===true&&CFG.SAME_COURSE_CANCELLATION.environment==='isolated';}
function openSameCourseCancellation(booking,role='student'){
 if(!sameCourseCancelEnabled()||!goalID(booking)||!goalID(S.user?.id)||!['student','teacher'].includes(role)||S.role!==role||role==='teacher'&&S.me?.status!=='approved')return false;
 const target=role==='student'?'lessons':'teach',intent={booking,role,target,actor:S.user.id,epoch:authEpoch},from=S.route;sameCourseCancel=intent;S.sameCourseCancelNotice=null;
 const done=navigate(target,{});
 if(S.route===from){if(sameCourseCancel===intent)sameCourseCancel=null;return false;}
 const route=S.route;Promise.resolve(done).then(()=>consumeSameCourseCancel(intent,route),()=>{if(sameCourseCancel===intent)sameCourseCancel=null;});return true;
}
function consumeSameCourseCancel(intent,route){
 if(sameCourseCancel!==intent)return;sameCourseCancel=null;
 if(S.route!==route||route.name!==intent.target||S.user?.id!==intent.actor||authEpoch!==intent.epoch||S.loading||S.error||S.modal||S.role!==intent.role||intent.role==='teacher'&&S.me?.status!=='approved'||!sameCourseCancelEnabled())return;
 const rows=S.bookings.filter(b=>b.booking_id===intent.booking&&b.my_role===intent.role&&b.status==='confirmed'&&Date.parse(b.ends_at)>Date.now());
 if(rows.length===1){void openCancel(rows[0].booking_id,intent.actor,intent.role,String(Date.parse(rows[0].starts_at)));return;}
 S.sameCourseCancelNotice={route,booking:intent.booking,actor:intent.actor};render();
}
async function refreshCancellation(frame){
 const m=S.modal;if(!cancelEditable(frame)||m.unknown||m.lessonSnapshot.my_role!=='student')return;
 if(PREVIEW){m.err=t('preview_blocked');cancelReframe(m);renderModal();return;}
 const flight={};cancelFlight=flight;m.busy=true;m.quote=null;m.err='';cancelReframe(m);renderModal();
 try{
  const q=await rpc('cancellation_quote',{p_booking:m.id});
  if(q?.booking_id!==m.id||!Number.isInteger(q.minutes)||q.minutes<0||typeof q.late!=='boolean'||!['wallet','credits'].includes(q.pay_mode)||q.pay_mode!==m.lessonSnapshot.pay_mode||typeof q.quoted_at!=='string'||!Number.isFinite(Date.parse(q.quoted_at)))throw Error('invalid_policy');
  if(cancelBound(m))m.quote={...q};
 }catch(e){if(cancelBound(m))m.err=errText(e);}
 finally{if(cancelFlight===flight)cancelFlight=null;if(cancelBound(m)){m.busy=false;cancelReframe(m);renderModal();}else if(!S.user&&S.route===m.route){void navigate('home',{},{history:'replace',discard:true});}}
}
async function refreshMoney(){await Promise.all([loadBalances(),loadBookings()])}

/* ---------- auth ---------- */
async function doAuth(){
 const m=S.modal;if(!m||m.type!=='auth'||m.busy)return;
 const input={email:m.mode==='login'||m.mode==='signup'?($('#au_phone')?.value||''):($('#au_email')?.value||''),password:m.mode==='code'?($('#au_code')?.value||''):($('#au_pass')?.value||''),confirm:$('#au_confirm')?.value||'',name:$('#au_name')?.value||'',phone:m.phone};
 m.busy=true;m.err='';m.errField='';m.info='';renderModal();
 try{
  if(m.mode==='password'&&!S.user)throw {ui:'auth_session_expired'};
  const data=await authActions(m.mode,input);if(S.modal!==m)return;
  if(m.mode==='login'||m.mode==='signup'){m.busy=false;m.mode='code';m.phone=data.phone;m.info=t('auth_code_sent');renderModal();document.getElementById('au_code')?.focus();return;}
  if(m.mode==='signup'&&!data?.session){m.busy=false;m.info=t('auth_check');renderModal();return;}
  if(['reset','resend'].includes(m.mode)){m.busy=false;m.info=t('auth_mail_sent');renderModal();return;}
  if(m.mode==='password'){S.modal=null;renderModal();toast(t('auth_password_saved'));return;}
  S.modal=null;renderModal();await onAuthChange('SIGNED_IN',data?.session,true);
 }catch(e){if(S.modal!==m)return;const code=e.ui||authError(e);m.busy=false;m.err=t(code);m.errField=authErrorField(code);m.noFocus=true;renderModal();
  // Keep keyboard focus inside the dialog: the invalid field when known, otherwise the announced error.
  if(S.modal===m)(document.getElementById(m.errField)||document.getElementById('au_err'))?.focus();}
}
async function onAuthChange(ev,session,force=false){
 if(!authBooted)return;
 if(ev==='INITIAL_SESSION')return;
 const changed=identity(session);
 // Retiring writers keep their actual lease after Auth invalidation.
 // Their navigation guards must not strand the new owner in loading.
 if(changed){S.loading=!((typeof weeklyOrderReadBusy==='function'&&weeklyOrderReadBusy())||(typeof lessonStatementBusy==='function'&&lessonStatementBusy())||((typeof reviewReportsBusy==='function'&&reviewReportsBusy())||(typeof fileReportsOpsBusy==='function'&&fileReportsOpsBusy()))||(typeof courseMessagesBusy==='function'&&courseMessagesBusy())||(typeof lessonWhiteboardBusy==='function'&&lessonWhiteboardBusy()||typeof documentArchiveBusy==='function'&&documentArchiveBusy())||(typeof lessonDocumentsBusy==='function'&&lessonDocumentsBusy())||(typeof noteAutosaveBusy==='function'&&noteAutosaveBusy())||(typeof cancellationOutcomeHost!=='undefined'&&cancellationOutcomeHost.busy())||(typeof learningGoalsBusy==='function'&&learningGoalsBusy())||(typeof courseVocabularyBusy==='function'&&courseVocabularyBusy())||(typeof teacherStudentLevelsBusy==='function'&&teacherStudentLevelsBusy())||(typeof learningNeedsBusy==='function'&&learningNeedsBusy())||(typeof courseSupportBusy==='function'&&courseSupportBusy())||(typeof opsOrderSearchBusy==='function'&&opsOrderSearchBusy())||(typeof noteHistoryBusy==='function'&&noteHistoryBusy())||(typeof feedbackQueueBusy==='function'&&feedbackQueueBusy())||(typeof supportWorkBusy==='function'&&supportWorkBusy())||(typeof goalCheckinsBusy==='function'&&goalCheckinsBusy()));render();}
 if(!S.user){if(changed){S.after=null;S.role='student';store.set('role','student');await navigate('home',{},{discard:true});}return;}
 if(ev==='PASSWORD_RECOVERY'){
  const epoch=authEpoch;
  try{if(!PREVIEW){const r=await sb.auth.getUser();if(r.error||!r.data?.user)throw r.error||{};}if(epoch!==authEpoch)return;S.modal={type:'auth',mode:'password',err:'',info:''};renderModal();if(changed){await loadMe();if(epoch!==authEpoch)return;await navigate(S.route.name,S.route.params,{discard:true});}}catch(e){if(epoch===authEpoch){if(authError(e)==='auth_session_expired')expireSession();else{S.loading=false;S.error='load_failed';render();toast(t('auth_failed'));}}}return;
 }
 if(!changed&&!force)return;
 const epoch=authEpoch;
 try{await loadMe();}catch{if(epoch===authEpoch){S.error='load_failed';S.loading=false;S.after=null;render();}return;}
 if(epoch!==authEpoch)return;
 const after=S.after;S.after=null;
 if(after?.type==='book'){await navigate(S.route.name,S.route.params);await openBooking(after.tid,after.ts);}
 else if(after?.type==='role')await navigate('teach');
 else await navigate(S.route.name,S.route.params);
}
async function logout(){
 if(typeof weeklyOrderReadBusy==='function'&&weeklyOrderReadBusy()||typeof notificationArchiveBusy==='function'&&notificationArchiveBusy()||typeof teacherUnsettledBusy==='function'&&teacherUnsettledBusy())return;
 if(typeof lessonRatingMayLeave==='function'&&!lessonRatingMayLeave())return;
 if(typeof lessonStatementMayLeave==='function'&&!lessonStatementMayLeave()||typeof reviewReportsMayLeave==='function'&&!reviewReportsMayLeave())return;
 if(typeof fileReportsOpsMayLeave==='function'&&!fileReportsOpsMayLeave())return;
 if(typeof portal!=='undefined'&&portal.rescheduleNoticeBusy?.()||S.reschedulerState?.busy)return;
 if(typeof courseMessagesMayLeave==='function'&&!courseMessagesMayLeave())return;
 if((typeof lessonWhiteboardMayLeave==='function'&&!lessonWhiteboardMayLeave())||(typeof documentArchiveMayLeave==='function'&&!documentArchiveMayLeave())||(typeof lessonDocumentsMayLeave==='function'&&!lessonDocumentsMayLeave())||(typeof noteAutosaveMayLeave==='function'&&!noteAutosaveMayLeave())||(typeof opsOrderSearchMayLeave==='function'&&!opsOrderSearchMayLeave())||(typeof noteHistoryMayLeave==='function'&&!noteHistoryMayLeave())||(typeof feedbackQueueMayLeave==='function'&&!feedbackQueueMayLeave())||(typeof vocabularyMayLeave==='function'&&!vocabularyMayLeave())||(typeof learningGoalsMayLeave==='function'&&!learningGoalsMayLeave())||(typeof courseVocabularyMayLeave==='function'&&!courseVocabularyMayLeave())||(typeof teacherStudentLevelsMayLeave==='function'&&!teacherStudentLevelsMayLeave())||(typeof learningNeedsMayLeave==='function'&&!learningNeedsMayLeave())||(typeof courseSupportMayLeave==='function'&&!courseSupportMayLeave())||(typeof supportWorkMayLeave==='function'&&!supportWorkMayLeave())||(typeof goalCheckinsMayLeave==='function'&&!goalCheckinsMayLeave()))return;
 if(typeof bookingBlocked==='function'&&bookingBlocked())return;
 if(typeof portal!=='undefined'&&portal.subscriptionPriceBusy?.()||S.subscriptionPriceState?.busy)return;
 if(typeof portal!=='undefined'&&portal.teacherProfileOwnerFeedbackBusy?.()||S.teacherProfileOwnerFeedbackState?.busy)return;
 if(typeof portal!=='undefined'&&portal.teacherProfilePublicationBusy?.()||S.teacherProfilePublicationState?.busy)return;
 if(S.teacherProfilePublicationState?.review){S.modal={type:'leave-publication',binding:portal.teacherProfilePublicationLeave(),target:{logout:true}};renderModal();return;}
 if(typeof portal!=='undefined'&&portal.teacherProfileReviewBusy?.()||S.teacherProfileReviewState?.busy)return;
 if(S.teacherProfileReviewState?.review){S.modal={type:'leave-profile-case',binding:portal.teacherProfileReviewLeave(),target:{logout:true}};renderModal();return;}

 if(typeof portal!=='undefined'&&portal.teacherProfileProposalBusy?.()||S.teacherProfileProposalState?.busy)return;
 if(S.teacherProfileProposalState?.dirty||S.teacherProfileProposalState?.review){S.modal={type:'leave-proposal',binding:portal.teacherProfileProposalLeave(),target:{logout:true}};renderModal();return;}
 if(typeof portal!=='undefined'&&portal.teacherProfileBusy?.()||S.teacherProfileState?.busy)return;
 if(S.route.name==='reschedule'&&S.route.params?.requestId===undefined&&(S.reschedulerState?.selected||S.reschedulerState?.review)){S.modal={type:'leave-reschedule',binding:portal.rescheduleMainIntent(),target:{logout:true}};renderModal();return;}
 if(S.teacherProfileState?.dirty||S.teacherProfileState?.review){S.modal={type:'leave-profile',binding:portal.teacherProfileLeave(),target:{logout:true}};renderModal();return;}
 if(S.materialState?.busy||S.tutorReviewActionState?.busy||S.teacherBusy||S.dateEditorState?.busy||S.dateBatchState?.busy||S.settingsState?.busy||S.lessonReviewState?.busy||S.homeworkState?.busy||S.onboardingState?.busy||S.paymentState?.busy||S.reviewPlanState?.busy)return;
 if(S.route.name==='teach'&&(availabilityChanged(S.availability,S.savedAvailability)||S.dateEditorState?.dirty||S.dateBatchState?.dirty)){S.modal={type:'leave-teach',target:{logout:true,teacherDateIntent:typeof teacherDates==='undefined'?null:teacherDates.intent()}};renderModal();return;}
 if(S.materialState?.selected||S.materialState?.review){S.modal={type:'leave-material',target:{logout:true}};renderModal();return;}
 if(S.onboardingState?.publicDirty||S.onboardingState?.name||S.onboardingState?.agreed||S.onboardingState?.application?.review){S.modal={type:'leave-onboarding',target:{logout:true}};renderModal();return;}
 if(S.reviewPlanState?.dirty){S.modal={type:'leave-review-plan',target:{logout:true}};renderModal();return;}
 if(S.homeworkState?.dirty){S.modal={type:'leave-homework',target:{logout:true}};renderModal();return;}
 if(S.lessonReviewState?.dirty){S.modal={type:'leave-review',target:{logout:true}};renderModal();return;}
 if(S.settingsState?.dirty){S.modal={type:'leave-settings',target:{logout:true}};renderModal();return;}
 if(PREVIEW){toast(t('preview_blocked'));return;}
 portal.clearSubscriptionPrice?.();portal.clearTeacherProfileOwnerFeedback?.();portal.clearTeacherProfilePublication?.();portal.clearTeacherProfileReview?.();portal.clearTeacherProfileProposal?.();portal.clearTeacherProfile?.();portal.clearTeacherFollowup?.();portal.clearMaterialPreview?.();portal.clearMaterialReconciliation?.();const r=await sb.auth.signOut({scope:'local'});if(r.error){toast(t(authError(r.error)));return;}await onAuthChange('SIGNED_OUT',null);
}

/* ---------- actions ---------- */
async function guard(fn){try{await fn()}catch(e){toast(errText(e))}}
document.addEventListener('click',function(e){
  if(e.target.closest('.skip-link')){e.preventDefault();$('#main')?.focus();return;}
  const el=e.target.closest('[data-act]');if(!el)return;
  const a=el.dataset.act;
  if(typeof syncBookingWorkspace==='function'&&syncBookingWorkspace())renderModal();
  if(typeof bookingRetiredView==='function'&&bookingRetiredView())return;
  if(typeof weeklyOrderReadBusy==='function'&&weeklyOrderReadBusy()||typeof notificationArchiveBusy==='function'&&notificationArchiveBusy()||typeof teacherUnsettledBusy==='function'&&teacherUnsettledBusy())return;
  if(typeof lessonRatingMayLeave==='function'&&!lessonRatingMayLeave())return;
 if(typeof lessonStatementMayLeave==='function'&&!lessonStatementMayLeave())return;
  if(typeof bookingBlocked==='function'&&bookingBlocked()&&!['booking-retry','booking-lookup','cancel-lookup','cancel-finish','lang','menu'].includes(a))return;
  if(S.modal?.type==='cancel-outcome'&&['close','close-bg'].includes(a))return;
  if(S.teacherBusy&&!['close'].includes(a))return;
  if((el.hasAttribute?.('data-reschedule-leave')||S.modal?.type==='leave-reschedule')&&['close','close-bg','reschedule-discard'].includes(a)&&(S.modal?.type!=='leave-reschedule'||el.dataset.rescheduleLeave!==String(S.modal.frame)))return;
  if((el.hasAttribute?.('data-teacher-leave-frame')||S.modal?.type==='leave-teach')&&['close','close-bg','teacher-discard'].includes(a)&&(S.modal?.type!=='leave-teach'||el.dataset.teacherLeaveFrame!==String(S.modal.frame)))return;
  if((el.hasAttribute?.('data-booking-success')||S.modal?.type==='ok')&&['close','close-bg','go-lessons'].includes(a)&&!bookingSuccessEditable(el.dataset.bookingSuccess))return;
  if(a==='close-bg'){if((el.hasAttribute?.('data-cancel-frame')||S.modal?.type==='cancel')&&!(typeof cancelEditable==='function'&&cancelEditable(el.dataset.cancelFrame)))return;if((el.hasAttribute?.('data-booking-frame')||S.modal?.type==='book')&&!(typeof bookingEditable==='function'&&bookingEditable(el.dataset.bookingFrame)))return;if(e.target!==el||S.modal?.busy)return;S.modal=null;renderModal();return}
  if(el.tagName==='A'&&!el.target)e.preventDefault();
  if(a==='portal-role'&&['reviewReports','reviewReportsOps'].includes(S.route.name)){const next=el.dataset.id;if(!['student','teacher'].includes(next)||next===S.role||!reviewReportsMayLeave())return;disposeReviewReports();S.role=next;store.set('role',next);guard(()=>navigate(next==='teacher'?'teach':'dashboard'));return;}
  if(a==='portal-role'&&S.route.name==='fileReportsOps'){const next=el.dataset.id;if(!['student','teacher'].includes(next)||next===S.role||!fileReportsOpsMayLeave())return;disposeFileReportsOps();S.role=next;store.set('role',next);guard(()=>navigate(next==='teacher'?'teach':'dashboard'));return;}
  if(a==='portal-role'&&S.route.name==='learningNeeds'){const next=el.dataset.id;if(!['student','teacher'].includes(next)||next===S.role||!learningNeedsMayLeave())return;disposeLearningNeeds();S.role=next;store.set('role',next);guard(()=>navigate(next==='teacher'?'teach':'dashboard'));return;}
  if(a==='portal-role'&&S.route.name==='courseVocabulary'){const next=el.dataset.id;if(!['student','teacher'].includes(next)||next===S.role||!courseVocabularyMayLeave())return;disposeCourseVocabulary();S.role=next;store.set('role',next);guard(()=>navigate(next==='teacher'?'teach':'dashboard'));return;}
  if(a==='portal-role'&&S.route.name==='teacherStudentLevels'){const next=el.dataset.id;if(!['student','teacher'].includes(next)||next===S.role||!teacherStudentLevelsMayLeave())return;disposeTeacherStudentLevels();S.role=next;store.set('role',next);guard(()=>navigate(next==='teacher'?'teach':'dashboard'));return;}
  if(a==='portal-role'&&S.route.name==='classroom'){const next=el.dataset.id;if(['student','teacher'].includes(next)&&next!==S.role)guard(()=>navigate(next==='teacher'?'teach':'dashboard',{}, {classroomRole:next}));return;}
  if(a==='portal-role'&&['whiteboard','documentArchive','lessonDocuments','noteAutosave','opsOrders','noteHistory','feedbackQueue','feedbackTask','supportWork','courseSupport','supportCases','supportQueue','lessonOrder'].includes(S.route.name)){const next=el.dataset.id;if(!['student','teacher'].includes(next)||next===S.role||typeof lessonWhiteboardMayLeave==='function'&&!lessonWhiteboardMayLeave()||typeof documentArchiveMayLeave==='function'&&!documentArchiveMayLeave()||typeof lessonDocumentsMayLeave==='function'&&!lessonDocumentsMayLeave()||typeof noteAutosaveMayLeave==='function'&&!noteAutosaveMayLeave()||typeof opsOrderSearchMayLeave==='function'&&!opsOrderSearchMayLeave()||typeof noteHistoryMayLeave==='function'&&!noteHistoryMayLeave()||!feedbackQueueMayLeave()||!supportWorkMayLeave()||!courseSupportMayLeave())return;if(typeof disposeDocumentArchive==='function')disposeDocumentArchive();if(typeof disposeLessonDocuments==='function')disposeLessonDocuments();if(typeof disposeNoteAutosave==='function')disposeNoteAutosave();if(typeof disposeOpsOrderSearch==='function')disposeOpsOrderSearch();if(typeof disposeNoteHistory==='function')disposeNoteHistory();disposeFeedbackQueue();disposeSupportWork();disposeCourseSupport();S.role=next;store.set('role',next);guard(()=>navigate(next==='teacher'?'teach':'dashboard'));return;}
  if(a.startsWith('portal-')){guard(()=>portal.action(a.slice(7),el,e));return;}
  if(S.route.name==='tutorReviews'&&a==='role'){if(!S.tutorReviewActionState?.busy&&!S.tutorReviewState?.busy){S.role=el.dataset.v==='teacher'?'teacher':'student';store.set('role',S.role);navigate(S.role==='teacher'?'teach':'dashboard',{}, {focusHeading:e.detail===0});}return;}
  if(['subscriptionPriceReview','teacherProfileOwnerFeedback'].includes(S.route.name)&&!['go','go-lessons','go-wallet','retry','menu','lang','login','preview-expire','auth-mode','auth-go','logout','learn','close'].includes(a))return;
  if(['tutorReviews','teacherMaterials','teacherProfile','teacherProfileProposal','teacherProfileCases','teacherProfilePublication','teacherProfileOwnerFeedback'].includes(S.route.name)&&!['go','go-lessons','go-wallet','retry','menu','lang','login','preview-expire','auth-mode','auth-go','logout','learn','close','material-discard','profile-revision-discard','profile-proposal-discard','profile-case-discard','profile-publication-discard'].includes(a))return;
  if(['booking-result-order','booking-result-classroom','booking-result-refresh'].includes(a)&&!bookingResultEditable(el.dataset.bookingResultFrame))return;
  if((['confirm','booking-units','booking-refresh','booking-retry','booking-lookup','booking-conflict-schedule','booking-result-lessons'].includes(a)||(el.hasAttribute?.('data-booking-frame')||S.modal?.type==='book')&&['close','close-bg'].includes(a))&&!bookingEditable(el.dataset.bookingFrame))return;
  if((['cancel-do','cancel-refresh','cancel-lookup','cancel-finish'].includes(a)||(el.hasAttribute?.('data-cancel-frame')||S.modal?.type==='cancel')&&['close','close-bg'].includes(a))&&!cancelEditable(el.dataset.cancelFrame))return;
  switch(a){
    case 'onboarding-task':if(onboardingTaskKeys.includes(el.dataset.id)&&['0','1'].includes(el.dataset.done))void onboardingProgress()?.set(el.dataset.id,el.dataset.done==='1');break;
    case 'onboarding-task-reload':void onboardingProgress()?.read();break;
    case 'payment-checkout-start':{const c=paymentCheckoutController();if(!c||S.route.name!=='payment')break;const input=document.getElementById('payment-checkout-amount');paymentCheckoutAmount=input?String(input.value).slice(0,10):paymentCheckoutAmount;const amount=parseAmountYuan(paymentCheckoutAmount);paymentCheckoutNote='';void c.start(amount??0,String(el?.dataset?.provider||''));break;}
    case 'lesson-pm-open':if(lessonPmOn()&&el?.dataset?.id){const key=lessonPm?.key;downloadPublicMaterial(el.dataset.id,()=>lessonPm?.key===key,()=>{lessonPm={...lessonPm,note:pmUnavailable()};render();});}break;
    case 'lesson-pm-attach':if(lessonPmOn()){const v=document.getElementById('lesson-pm-select')?.value;if(v&&paymentUUID(v))setLessonPm(v.toLowerCase(),true);}break;
    case 'lesson-pm-detach':if(lessonPmOn()&&el?.dataset?.id&&paymentUUID(el.dataset.id))setLessonPm(el.dataset.id.toLowerCase(),false);break;
    case 'public-material-open':if(publicMaterialsOn()&&el?.dataset?.id)openPublicMaterial(el.dataset.id);break;
    case 'teacher-performance-reload':if(teacherPerformanceOn()&&!teacherPerformanceState?.loading){loadTeacherPerformance();render();}break;
    case 'payment-refunds-reload':if(paymentRefundsEnabled()&&!paymentRefundsState?.loading){loadPaymentRefunds();render();}break;
    case 'payment-checkout-retry':void paymentCheckoutController()?.retry();break;
    case 'payment-checkout-refresh':void paymentCheckoutController()?.refresh();break;
    case 'payment-checkout-reset':if(paymentCheckoutController()?.reset())render();break;
    case 'recent-tutors-clear':if(S.user&&S.role==='student'&&!PREVIEW)void recentTutors()?.clear().then(()=>{recentTutorsNote='';render();},()=>{recentTutorsNote=S.lang==='zh'?'本机近期查看暂时无法清空，请稍后重试。':'Recent views on this device could not be cleared. Try again later.';render();});break;
    case 'cancel-outcome-recovery':if(!S.loading&&typeof cancellationOutcomeRequested==='function'&&cancellationOutcomeRequested())cancellationOutcomeHost.open();break;
    case 'profile-publication-discard':{const m=S.modal;if(m?.type!=='leave-publication'||el.dataset.publicationLeave!==m.binding?.nonce||!portal.discardTeacherProfilePublication(m.binding))break;const target=m.target;S.modal=null;if(target?.logout)guard(logout);else if(target)navigate(target.name,target.params,{...target.options,discard:true});break;}
    case 'profile-case-discard':{const m=S.modal;if(m?.type!=='leave-profile-case'||el.dataset.caseLeave!==m.binding?.nonce||!portal.discardTeacherProfileReview(m.binding))break;const target=m.target;S.modal=null;if(target?.logout)guard(logout);else if(target)navigate(target.name,target.params,{...target.options,discard:true});break;}
    case 'profile-proposal-discard':{const m=S.modal;if(m?.type!=='leave-proposal'||el.dataset.proposalLeave!==m.binding?.nonce||!portal.discardTeacherProfileProposal(m.binding))break;const target=m.target;S.modal=null;if(target?.logout)guard(logout);else if(target)navigate(target.name,target.params,{...target.options,discard:true});break;}
    case 'go':S.modal=null;navigate(el.dataset.to,el.dataset.id?{id:el.dataset.id}:{},{focusHeading:e.detail===0});break;
    case 'go-lessons':if(S.modal?.type==='ok')openBookingSuccess(el.dataset.bookingSuccess,e.detail===0);else{S.modal=null;navigate('lessons',{},{focusHeading:e.detail===0});}break;
    case 'go-wallet':openBookingWallet(el.dataset.bookingFrame,e.detail===0);break;
    case 'funding-return':if(typeof bookingFundingHost==='function')void bookingFundingHost().open(el.dataset.fundingFrame);break;
    case 'retry':if(!READY)location.reload();else navigate(S.route.name,S.route.params,{history:'replace',focusHeading:e.detail===0});break;
    case 'menu':S.menuOpen=!S.menuOpen;render();$('.menu-toggle')?.focus();break;
    case 'clear-filters':S.filters={...DEFAULT_FILTERS};S.resultPage=1;syncFilterUrl();render();$('#teacher-search')?.focus();break;
    case 'result-page':S.resultPage=Number(el.dataset.page);$('#results').innerHTML=results();$('#results').scrollIntoView({block:'start'});$('#results').setAttribute('tabindex','-1');$('#results').focus({preventScroll:true});break;
    case 'lang':S.lang=el.dataset.v;store.set('lang',S.lang);render();break;
    case 'role':{
      if(['reviewReports','reviewReportsOps'].includes(S.route.name)){const v=el.dataset.v;if(!['student','teacher'].includes(v)||v===S.role||!reviewReportsMayLeave())break;disposeReviewReports();S.role=v;store.set('role',v);navigate(v==='teacher'?'teach':'dashboard');break;}
      if(S.route.name==='fileReportsOps'){const v=el.dataset.v;if(!['student','teacher'].includes(v)||v===S.role||!fileReportsOpsMayLeave())break;disposeFileReportsOps();S.role=v;store.set('role',v);navigate(v==='teacher'?'teach':'dashboard');break;}
      const v=el.dataset.v;
      if(S.route.name==='opsOrders'){if(!['student','teacher'].includes(v)||v===S.role||!opsOrderSearchMayLeave())break;disposeOpsOrderSearch();S.role=v;store.set('role',v);navigate(v==='teacher'?'teach':'dashboard');break;}
      if(S.route.name==='classroom'){if(['student','teacher'].includes(v)&&v!==S.role)navigate(v==='teacher'?'teach':'dashboard',{}, {classroomRole:v});break;}
      if(S.route.name==='whiteboard'){if(!['student','teacher'].includes(v)||v===S.role||!lessonWhiteboardMayLeave())break;disposeLessonWhiteboard();S.role=v;store.set('role',v);navigate(v==='teacher'?'teach':'dashboard');break;}
      if(S.route.name==='documentArchive'){if(!['student','teacher'].includes(v)||v===S.role||!documentArchiveMayLeave())break;disposeDocumentArchive();S.role=v;store.set('role',v);navigate(v==='teacher'?'teach':'dashboard');break;}
      if(S.route.name==='lessonDocuments'){if(!['student','teacher'].includes(v)||v===S.role||!lessonDocumentsMayLeave())break;disposeLessonDocuments();S.role=v;store.set('role',v);navigate(v==='teacher'?'teach':'dashboard');break;}
      if(S.route.name==='noteAutosave'){if(!['student','teacher'].includes(v)||v===S.role||!noteAutosaveMayLeave())break;disposeNoteAutosave();S.role=v;store.set('role',v);navigate(v==='teacher'?'teach':'dashboard');break;}
      if(S.route.name==='noteHistory'){if(!['student','teacher'].includes(v)||v===S.role||!noteHistoryMayLeave())break;disposeNoteHistory();S.role=v;store.set('role',v);navigate(v==='teacher'?'teach':'dashboard');break;}
      if(['feedbackQueue','feedbackTask'].includes(S.route.name)){if(!['student','teacher'].includes(v)||v===S.role||!feedbackQueueMayLeave())break;disposeFeedbackQueue();S.role=v;store.set('role',v);navigate(v==='teacher'?'teach':'dashboard');break;}
      if(S.route.name==='supportWork'){if(!['student','teacher'].includes(v)||v===S.role||!supportWorkMayLeave())break;disposeSupportWork();S.role=v;store.set('role',v);navigate(v==='teacher'?'teach':'dashboard');break;}
      if(['courseSupport','supportCases','supportQueue'].includes(S.route.name)){if(!['student','teacher'].includes(v)||v===S.role||!courseSupportMayLeave())break;disposeCourseSupport();S.role=v;store.set('role',v);navigate(v==='teacher'?'teach':'dashboard');break;}
      if(S.route.name==='courseVocabulary'){if(!['student','teacher'].includes(v)||v===S.role||!courseVocabularyMayLeave())break;disposeCourseVocabulary();S.role=v;store.set('role',v);navigate(v==='teacher'?'teach':'dashboard');break;}
      if(S.route.name==='teacherStudentLevels'){if(!['student','teacher'].includes(v)||v===S.role||!teacherStudentLevelsMayLeave())break;disposeTeacherStudentLevels();S.role=v;store.set('role',v);navigate(v==='teacher'?'teach':'dashboard');break;}
      if(S.route.name==='learningNeeds'){if(!['student','teacher'].includes(v)||v===S.role||!learningNeedsMayLeave())break;disposeLearningNeeds();S.role=v;store.set('role',v);navigate(v==='teacher'?'teach':'dashboard');break;}
      if(S.route.name==='checkinSource'||S.route.name==='courseGoals'||S.route.name==='classroomNotice'||S.route.name==='paymentEventNotice'||S.route.name==='paymentNotice'||S.route.name==='lessonNotice'||S.route.name==='reschedule'&&S.route.params?.requestId!==undefined){guard(()=>portal.action('role',{dataset:{id:v}},e));break;}
      if(S.route.name==='courseMessages'){if(v===S.role||!['student','teacher'].includes(v)||!courseMessagesRoleChange())break;S.role=v;store.set('role',v);navigate(v==='teacher'?'teach':'dashboard');break;}
      if(v==='teacher'){if(!requireLogin({type:'role'}))break;S.role='teacher';store.set('role','teacher');navigate('teach')}
      else{S.role='student';store.set('role','student');if(S.route.name==='teach')navigate('teachers');else if(S.route.name==='progress')navigate('progress');else render()}
      break}
    case 'login':openAuth('login');break;
    case 'preview-expire':if(PREVIEW)sb.auth.previewEndSession();break;
    case 'auth-mode':if(S.modal&&!S.modal.busy){const email=$('#au_email')?.value||'';S.modal={type:'auth',mode:el.dataset.mode,err:'',info:'',fields:{au_email:{value:email},au_phone:{value:S.modal.phone?S.modal.phone.replace(/^\+86/,''):($('#au_phone')?.value||'')}}};renderModal();}break;
    case 'auth-go':doAuth();break;
    case 'logout':guard(logout);break;
    case 'learn':S.filters={...DEFAULT_FILTERS,learn:el.dataset.v};S.resultPage=1;navigate('teachers',{},{focusHeading:e.detail===0});break;
    case 'slot':openBooking(el.dataset.tid,Number(el.dataset.ts));break;
    case 'day':S.dayTab=Number(el.dataset.i);render();break;
    case 'booking-units':if((PREVIEW||bookingRemoteEditable(el.dataset.bookingFrame))&&!S.modal.unknown&&S.modal.checked&&[1,2].includes(Number(el.dataset.v))){S.modal.units=Number(el.dataset.v);S.modal.quote=PREVIEW?quoteFor(S.modal.teacherSnapshot,S.modal.ts,S.modal.units):bookingModalQuote(S.modal,S.modal.units);S.modal.request=crypto.randomUUID();S.modal.args=null;S.modal.err='';bookingReframe(S.modal);renderModal();}break;
    case 'booking-refresh':refreshBookingQuote(el.dataset.bookingFrame);break;
    case 'booking-retry':confirmBooking(el.dataset.bookingFrame,true);break;
    case 'booking-lookup':lookupBooking(el.dataset.bookingFrame);break;
    case 'booking-result-order':followBookingResult('order',el.dataset.bookingResultFrame,e.detail===0);break;
    case 'booking-result-classroom':followBookingResult('classroom',el.dataset.bookingResultFrame,e.detail===0);break;
    case 'booking-result-refresh':followBookingResult('refresh',el.dataset.bookingResultFrame);break;
    case 'booking-result-lessons':openKnownBooking(el.dataset.bookingFrame);break;
    case 'booking-conflict-schedule':openBookingConflictSchedule(el.dataset.bookingFrame);break;
    case 'booking-restore':openBookingRecovery(el.dataset.bookingOwner,el.dataset.bookingEpoch,el.dataset.bookingEntry);break;
    case 'redeem-open':S.modal={type:'redeem',err:''};renderModal();break;
    case 'redeem-submit':redeemCode();break;
    case 'profile-save':saveProfile(false);break;
    case 'onboarding-save':saveProfile(true);break;
    case 'close':if(!S.modal?.busy){S.modal=null;renderModal();}break;
    case 'confirm':confirmBooking(el.dataset.bookingFrame);break;
    case 'cancel-ask':openCancel(el.dataset.id,el.dataset.cancelActor,el.dataset.cancelRole,el.dataset.ts);break;
    case 'cancel-do':doCancel(el.dataset.cancelFrame);break;
    case 'cancel-refresh':refreshCancellation(el.dataset.cancelFrame);break;
    case 'cancel-lookup':lookupCancellation(el.dataset.cancelFrame);break;
    case 'cancel-finish':leaveCancellation(el.dataset.cancelFrame);break;
    case 'review-ask':if(!PREVIEW&&S.role==='student'&&CFG.LESSON_RATING?.enabled===true&&CFG.LESSON_RATING.environment==='isolated'){void navigate('lessonRating',{id:el.dataset.id});break;}S.modal={type:'review',id:el.dataset.id,rating:5};renderModal();break;
    case 'star':S.modal.rating=Number(el.dataset.v);S.modal.noFocus=true;renderModal();break;
    case 'review-do':doReview();break;

    case 'teacher-tab':if(!S.teacherBusy&&!S.dateEditorState?.busy&&!S.dateBatchState?.busy){if(S.dateEditorState?.dirty||S.dateBatchState?.dirty||availabilityChanged(S.availability,S.savedAvailability)){toast(S.lang==='zh'?'先保存或撤销当前日程草稿，再切换入口。':'Save or discard the schedule draft before switching.');break;}S.teacherTab=el.dataset.v;render();}break;
    case 'cell':if(!S.dateBatchState?.busy&&!S.teacherBusy&&S.availabilityVersion&&!S.availabilityRemote){S.availability=toggleAvailability(S.availability,Number(el.dataset.d),Number(el.dataset.m));el.setAttribute('aria-pressed',String(S.availability.some(x=>x.d===Number(el.dataset.d)&&x.m===Number(el.dataset.m))));$('#openn').textContent=t('teacher_slots',{n:S.availability.length});const dirty=availabilityChanged(S.availability,S.savedAvailability);$('#schedule-state').textContent=t(dirty?'teacher_unsaved':'teacher_saved_state');for(const act of ['availability-save','availability-reset'])$('[data-act="'+act+'"]').disabled=!dirty||!S.availabilityVersion||!!S.availabilityRemote;}break;
    case 'availability-save':if(!S.dateBatchState?.busy)saveAvailability();break;
    case 'availability-inspect':guard(inspectAvailability);break;
    case 'availability-merge':resolveAvailability(true);break;
    case 'availability-adopt':resolveAvailability(false);break;
    case 'availability-reset':if(!S.teacherBusy){S.availability=normalizeAvailability(S.savedAvailability);render();}break;
    case 'batch-mode':guard(()=>teacherDates.action('batch','mode',el));break;
    case 'batch-cell':guard(()=>teacherDates.action('batch','cell',el));break;
    case 'batch-review':guard(()=>teacherDates.action('batch','review',el));break;
    case 'batch-reset':guard(()=>teacherDates.action('batch','reset',el));break;
    case 'batch-confirm':guard(()=>teacherDates.action('batch','confirm',el));break;
    case 'batch-load':guard(()=>teacherDates.action('batch','load',el));break;
    case 'batch-keep':guard(()=>teacherDates.action('batch','keep',el));break;
    case 'batch-adopt':guard(()=>teacherDates.action('batch','adopt',el));break;
    case 'date-mode':guard(()=>teacherDates.action('single','mode',el));break;
    case 'date-cell':guard(()=>teacherDates.action('single','cell',el));break;
    case 'date-select':guard(()=>teacherDates.action('single','select',el));break;
    case 'date-review':guard(()=>teacherDates.action('single','review',el));break;
    case 'date-reset':guard(()=>teacherDates.action('single','reset',el));break;
    case 'date-confirm':guard(()=>teacherDates.action('single','confirm',el));break;
    case 'date-reload':guard(()=>teacherDates.action('single','reload',el));break;
    case 'date-keep':guard(()=>teacherDates.action('single','keep',el));break;
    case 'date-adopt':guard(()=>teacherDates.action('single','adopt',el));break;
    case 'teacher-profile-save':S.teacherNotice=S.lang==='zh'?'当前仅可查看公开教学资料，编辑功能暂未开放。':'Your public teaching profile is read-only. Editing is not available yet.';render();break;
    case 'review-plan-discard':{const target=S.modal?.target;portal.disposeSubscriptionPrice?.();portal.disposeTeacherProfileOwnerFeedback?.();portal.disposeTeacherProfilePublication?.();portal.disposeTeacherProfileReview?.();portal.disposeTeacherProfileProposal?.();portal.disposeTeacherProfile?.();portal.disposeMaterials?.();portal.disposeTutorReviews?.();portal.disposeOnboarding?.();portal.disposePayment?.();portal.disposeReviewPlan?.();S.modal=null;if(target?.logout)guard(logout);else if(target)navigate(target.name,target.params,{...target.options,discard:true});break;}
    case 'homework-discard':{const target=S.modal?.target;portal.disposeSubscriptionPrice?.();portal.disposeTeacherProfileOwnerFeedback?.();portal.disposeTeacherProfilePublication?.();portal.disposeTeacherProfileReview?.();portal.disposeTeacherProfileProposal?.();portal.disposeTeacherProfile?.();portal.disposeMaterials?.();portal.disposeTutorReviews?.();portal.disposeOnboarding?.();portal.disposePayment?.();portal.disposeReviewPlan?.();portal.disposeHomeworkHistory?.();portal.disposeProgress?.();portal.disposeHomework();S.modal=null;if(target?.logout)guard(logout);else if(target)navigate(target.name,target.params,{...target.options,discard:true});break;}
    case 'review-discard':{const target=S.modal?.target;portal.disposeSubscriptionPrice?.();portal.disposeTeacherProfileOwnerFeedback?.();portal.disposeTeacherProfilePublication?.();portal.disposeTeacherProfileReview?.();portal.disposeTeacherProfileProposal?.();portal.disposeTeacherProfile?.();portal.disposeMaterials?.();portal.disposeTutorReviews?.();portal.disposeOnboarding?.();portal.disposePayment?.();portal.disposeReviewPlan?.();portal.disposeHomeworkHistory?.();portal.disposeProgress?.();portal.disposeHomework();portal.disposeReview();S.modal=null;if(target?.logout)guard(logout);else if(target)navigate(target.name,target.params,{...target.options,discard:true});break;}
    case 'profile-revision-discard':{const m=S.modal;if(m?.type!=='leave-profile'||!portal.discardTeacherProfile(m.binding))break;S.modal=null;if(m.target.logout)guard(logout);else navigate(m.target.name,m.target.params,{...m.target.options,discard:true});break;}
    case 'material-discard':{if(S.modal?.type!=='leave-material'||S.materialState?.busy)break;const target=S.modal.target;portal.disposeSubscriptionPrice?.();portal.disposeTeacherProfileOwnerFeedback?.();portal.disposeTeacherProfilePublication?.();portal.disposeTeacherProfileReview?.();portal.disposeTeacherProfileProposal?.();portal.disposeTeacherProfile?.();portal.disposeMaterials?.();S.modal=null;if(target?.logout)guard(logout);else if(target)navigate(target.name,target.params,{...target.options,discard:true});break;}
    case 'onboarding-discard':{const target=S.modal?.target;portal.disposeSubscriptionPrice?.();portal.disposeTeacherProfileOwnerFeedback?.();portal.disposeTeacherProfilePublication?.();portal.disposeTeacherProfileReview?.();portal.disposeTeacherProfileProposal?.();portal.disposeTeacherProfile?.();portal.disposeMaterials?.();portal.disposeTutorReviews?.();portal.disposeOnboarding?.();S.modal=null;if(target?.logout)guard(logout);else if(target)navigate(target.name,target.params,{...target.options,discard:true});break;}
    case 'settings-discard':{const target=S.modal?.target;portal.disposeSettings();S.modal=null;if(target?.logout)guard(logout);else if(target)navigate(target.name,target.params,{...target.options,discard:true});break;}
    case 'reschedule-discard':{const m=S.modal;if(m?.type!=='leave-reschedule'||el.dataset.rescheduleLeave!==String(m.frame)||!portal.rescheduleMainConsume(m.binding))break;const target=m.target;S.modal=null;if(target?.logout)guard(logout);else if(target)navigate(target.name,target.params,{...target.options,discard:true});break;}
    case 'teacher-discard':{const target=S.modal?.target;if(S.modal?.type!=='leave-teach'||el.dataset.teacherLeaveFrame!==String(S.modal.frame)||!target||teacherDates.busy()||(target.teacherDateIntent?!teacherDates.consume(target.teacherDateIntent):S.dateEditorState?.dirty||S.dateBatchState?.dirty))break;if(typeof teacherDates!=='undefined')teacherDates.dispose();dateEditor?.close();dateEditor=null;S.dateEditorState=null;dateBatch?.close();dateBatch=null;S.dateBatchState=null;S.availability=normalizeAvailability(S.savedAvailability);S.modal=null;if(target?.logout)guard(logout);else if(target)navigate(target.name,target.params,{...target.options,discard:true});break;}
    case 'savelink':saveClassLink(el.dataset.id);break;
    case 'done-ask':beginLessonCompletion(el.dataset.id);break;
    case 'done-confirm':completeLesson(el.dataset.completionFrame);break;
    case 'done-inspect':continueCompletedLesson('inspect',el.dataset.completionFrame);break;
    case 'done-income':continueCompletedLesson('income',el.dataset.completionFrame);break;
    case 'done-workspace':continueCompletedLesson('teacherCourseWorkspace',el.dataset.completionFrame);break;
    case 'admtab':S.adminTab=el.dataset.v;render();break;
    case 'tstatus':toast(teacherReviewClosed());break;
    case 'topup':guard(async()=>{
      const bal=await rpc('admin_topup',{p_email:$('#tp_email').value,p_amount:Number($('#tp_amt').value),p_note:$('#tp_note').value});
      toast(t('ad_topped',{b:money(bal)}));$('#tp_amt').value='';$('#tp_note').value='';await loadAdmin()});break;
    case 'payout':guard(async()=>{await rpc('admin_record_payout',{p_teacher:el.dataset.id,p_amount:Number(el.dataset.amt),p_note:''});toast(t('ad_paid'));await loadAdmin();render()});break;
  }
});
async function openBookingConflictSchedule(frame){
 const m=S.modal;if(!bookingEditable(frame)||m.unknown||m.args||m.errCode!=='student_schedule_conflict')return;
 const navigation=navigate('lessons'),target=S.route;
 // The existing navigator accepts or refuses synchronously before loading. Only
 // consume this modal after acceptance; a replacement modal or identity survives.
 if(target!==m.route&&target.name==='lessons'&&Object.keys(target.params||{}).length===0&&S.modal===m&&S.user?.id===m.actor&&authEpoch===m.epoch&&m.backend===BOOKING_BACKEND&&CFG.SUPABASE_URL===BOOKING_BACKEND){S.modal=null;renderModal();}
 await navigation;
}
async function refreshBookingQuote(frame,retried=false){
 const m=S.modal;if(!bookingEditable(frame)||m.unknown||m.args)return;let retry=false;
 if(PREVIEW){m.err=t('preview_blocked');bookingReframe(m);renderModal();return;}
 if(!m.workspace?.available()){m.suspended=true;m.checked=false;m.quote=null;m.err=t('booking_unavailable');bookingReframe(m);renderModal();return;}
 const flight={};bookingFlight=flight;m.busy=true;m.checked=false;m.quote=null;m.quoteState=null;m.err='';bookingReframe(m);renderModal();let permit=null;
 try{const state=await m.workspace.run(async bound=>{permit=bound;return bound.quote(m.tid);},()=>bookingBound(m));if(!bookingBound(m)||!permit.current())return;
  m.quoteState=state;m.checked=true;m.suspended=false;m.quote=bookingModalQuote(m,m.units);m.teacherSnapshot={...m.teacherSnapshot,price25:state.teacher.price25,trialOk:state.teacher.trialOk};m.err='';m.errCode='';m.request=crypto.randomUUID();
 }catch(e){if(bookingBound(m)){
  // Supabase replays the stored session (INITIAL_SESSION) right after the workspace subscribes, which voids the first
  // read. This quote is read-only, so re-read once for the same signed-in student instead of showing "please log in".
  if(!retried&&['not_authenticated','booking_revoked'].includes(e?.message)&&S.user?.id===m.actor)retry=true;else m.err=errText(e);}}
 finally{if(bookingFlight===flight)bookingFlight=null;if(bookingBound(m)){m.busy=false;bookingReframe(m);if(!retry)renderModal();}}
 if(retry&&bookingBound(m)){m.err='';await refreshBookingQuote(m.frame,true);}
}
async function finishBooked(m,booked,journal,bound){await journal.finish(m.args);if(!bound.current()||!bookingBound(m))return null;return booked;}
function bookingResultBound(m,r){return !!r&&S.modal===m&&['book','ok'].includes(m?.type)&&bookingOwnerBound(m)&&S.role==='student'&&bookingWorkspaceOwner?.modal===m&&bookingWorkspaceOwner.active()&&m.args===r.args&&m.currentResult===(r.ready?r.value:null);}
function bookingOrderTarget(){const flag=CFG.ACCOUNT_HISTORY;return {flag,enabled:flag?.enabled,environment:flag?.environment};}
function bookingOrderReady(target){return target?.flag===CFG.ACCOUNT_HISTORY&&target.enabled===true&&target.environment==='isolated'&&target.flag?.enabled===target.enabled&&target.flag?.environment===target.environment&&CFG.SUPABASE_URL===ACCOUNT_HISTORY_BACKEND;}
function bookingResultState(m){const r=bookingResults.get(m);if(!r)return null;const bound=bookingResultBound(m,r),available=bound&&r.workspace.available();return {ready:bound&&r.ready&&available,busy:bookingIOBusy()||!!m.busy,available,orderReady:bound&&r.ready&&available&&bookingOrderReady(r.order),value:bound&&r.ready&&available?r.value:null,args:bound&&r.ready&&available?r.args:null,error:m.resultError||''};}
function bookingResultEditable(frame){const m=S.modal,r=bookingResults.get(m);return bookingResultBound(m,r)&&!bookingIOBusy()&&!m.busy&&String(m.frame)===String(frame)&&!r.used;}
function bindBookingResult(m,args,value,workspace){const original=Object.freeze({...args}),current=Object.freeze({...value});m.args=original;m.currentResult=current;m.resultError='';bookingResults.set(m,{args:original,value:current,workspace,ready:true,order:bookingOrderTarget(),generation:0,used:false});}
async function presentBooked(m,booked,permit){
 if(!booked||!bookingBound(m)||!permit?.current())return;
 m.unknown=false;m.lookupMissing=false;m.quote=null;m.checked=false;m.err='';
 if(booked.status!=='confirmed'||m.recovered||m.fromLookup){bindBookingResult(m,m.args,booked,m.workspace);bookingReframe(m);renderModal();return;}
 const success={type:'ok',actor:m.actor,epoch:m.epoch,route:m.route,backend:m.backend,tid:m.tid,ts:Date.parse(booked.starts_at),bookingId:booked.id,teacherSnapshot:m.teacherSnapshot,workspace:m.workspace};
 bindBookingResult(success,m.args,booked,m.workspace);bookingReframe(success);if(bookingWorkspaceOwner?.modal===m)bookingWorkspaceOwner.modal=success;S.modal=success;S.teachersAt=0;renderModal();
 refreshAfterBookingChange(m.actor,m.epoch);
}
// Header balance and the teacher's open slots are cached; re-read them in the background after a booking or cancellation.
function refreshAfterBookingChange(actor,epoch){if(PREVIEW)return;void Promise.allSettled([loadBalances(),loadTeachers(true)]).then(()=>{if(S.user?.id===actor&&authEpoch===epoch)render();});}
const sameBookingResult=(a,b)=>a.id.toLowerCase()===b.id.toLowerCase()&&a.status===b.status&&a.starts_at===b.starts_at&&a.duration_min===b.duration_min;
async function followBookingResult(kind,frame,focusHeading=false){
 if(!['order','classroom','refresh'].includes(kind)||!bookingResultEditable(frame)||PREVIEW)return;const m=S.modal,r=bookingResults.get(m),expected=r.value;
 if(kind!=='refresh'&&!r.ready||kind==='order'&&!bookingOrderReady(r.order)||!r.workspace.available())return;
 const order=bookingOrderTarget(),targetCurrent=()=>kind!=='order'&&kind!=='refresh'||order.flag===CFG.ACCOUNT_HISTORY&&order.enabled===order.flag?.enabled&&order.environment===order.flag?.environment&&(kind!=='order'||bookingOrderReady(order));
 const generation=++r.generation,source=()=>bookingResultBound(m,r)&&r.generation===generation&&targetCurrent();
 r.ready=false;m.currentResult=null;m.localVerified=false;m.resultError='';m.busy=true;const flight={};bookingFlight=flight;bookingReframe(m);renderModal();let found=null,permit=null,failed=false;
 try{found=await r.workspace.run(async bound=>{permit=bound;return bound.original(bookingSix(r.args));},source);}catch{failed=true;}
 finally{if(bookingFlight===flight)bookingFlight=null;if(S.modal===m)m.busy=false;}
 if(!source()||!permit?.current()){if(S.modal===m){m.resultError='booking_result_unknown';bookingReframe(m);renderModal();}return;}
 if(failed||!found||found.id.toLowerCase()!==expected.id.toLowerCase()){m.resultError='booking_result_unknown';bookingReframe(m);renderModal();return;}
 if(kind!=='refresh'&&!sameBookingResult(found,expected)){m.resultError='changed';bookingReframe(m);renderModal();return;}
 r.value=Object.freeze({...found});r.ready=true;m.currentResult=r.value;m.localVerified=true;m.suspended=false;m.resultError='';if(kind==='refresh')r.order=order;bookingReframe(m);
 if(kind==='refresh'){renderModal();return;}
 if(!permit.current()||!source()||!bookingResultBound(m,r)||kind==='order'&&!bookingOrderReady(order)){r.ready=false;m.currentResult=null;renderModal();return;}
 r.used=true;const name=kind==='order'?'lessonOrder':'classroom',navigation=navigate(name,{id:found.id},{focusHeading}),target=S.route;
 if(target!==m.route&&target.name===name&&Object.keys(target.params||{}).join(',')==='id'&&target.params.id===found.id&&S.user?.id===m.actor&&authEpoch===m.epoch){if(S.modal===m){S.modal=null;disposeBookingWorkspace();renderModal();}}
 else if(S.modal===m){r.used=false;bookingReframe(m);renderModal();}
 await navigation;
}
async function openBookingWallet(frame,focusHeading=false){
 const m=S.modal;if(!bookingRemoteEditable(frame)||!m.checked||m.args||m.unknown||!m.quote?.short)return;
 const funding=typeof bookingFundingHost==='function'?bookingFundingHost():null;funding?.begin(m);const navigation=navigate('wallet',{}, {focusHeading}),target=S.route;
 if(target!==m.route&&target.name==='wallet'&&Object.keys(target.params||{}).length===0&&S.user?.id===m.actor&&authEpoch===m.epoch){if(S.modal===m){S.modal=null;disposeBookingWorkspace();renderModal();}}else funding?.close();
 await navigation;
}
async function openBookingSuccess(frame,focusHeading=false){
 if(!bookingSuccessEditable(frame))return;const m=S.modal,navigation=navigate('lessons',{}, {focusHeading}),target=S.route;
 if(target!==m.route&&target.name==='lessons'&&Object.keys(target.params||{}).length===0&&S.modal===m&&S.user?.id===m.actor&&authEpoch===m.epoch){S.modal=null;disposeBookingWorkspace();renderModal();}
 await navigation;
}
async function openKnownBooking(frame){const m=S.modal;if(!bookingResultEditable(frame))return;const navigation=navigate('lessons'),target=S.route;if(target!==m.route&&target.name==='lessons'&&Object.keys(target.params||{}).length===0&&S.modal===m&&S.user?.id===m.actor&&authEpoch===m.epoch){S.modal=null;disposeBookingWorkspace();renderModal();}await navigation;}
async function confirmBooking(frame,retry=false){
 const m=S.modal;if(PREVIEW&&bookingEditable(frame)){m.err=t('preview_blocked');bookingReframe(m);renderModal();return;}if(!bookingRemoteEditable(frame)||m.err&&!retry||m.unknown&&!retry||retry&&(!m.unknown||m.resolved||m.recovered&&!m.lookupMissing)||!m.args&&!m.checked)return;
 if(PREVIEW){m.err=t('preview_blocked');bookingReframe(m);renderModal();return;}
 const x=m.teacherSnapshot;if(!x&&!m.args)return;
 try{if(!m.args)m.args=Object.freeze({...bookingRequest(x,m.ts,m.quote,m.request),p_student:m.actor});}catch(e){m.err=errText(e);bookingReframe(m);renderModal();return;}
 const args=m.args,flight={};bookingFlight=flight;m.busy=true;m.err='';m.lookupMissing=false;m.noFocus=true;bookingReframe(m);renderModal();let sent=false,completed=null,permit=null,pendingRecord=null;
 try{await m.workspace.run(async bound=>{permit=bound;return bookingJournal(m.actor,m.epoch).execute(m.actor,async journal=>{
 try{
  await journal.reserve(args);if(!bookingBound(m)||!bound.current())return;
  m.unknown=true;m.suspended=false;m.localVerified=true;sent=true;const booked=await bound.submit(bookingSix(args));if(!bookingBound(m)||!bound.current())return;
  m.resolved=true;completed=await finishBooked(m,booked,journal,bound);
 }catch(e){if(!bookingBound(m)||!bound.current())return;
  if(!sent&&e?.message==='pending_booking_exists'){try{const record=await journal.load();if(record&&bookingBound(m)&&bound.current()){pendingRecord=record;m.unknown=false;m.args=null;m.checked=false;m.quote=null;m.err=t('pending_booking_exists');return;}}catch{}m.unknown=true;return;}
  const known=sent&&bookingWorkspaceRefusal(e,bookingSix(args),m.actor);
  if(known){try{await journal.finish(args);if(!bookingBound(m)||!bound.current())return;m.unknown=false;m.args=null;m.checked=false;m.quote=null;m.errCode=e.message;m.err=errText(e);}catch{if(bookingBound(m)&&bound.current()){m.unknown=true;m.err=t('booking_storage_unavailable');}}}
  else {m.unknown=true;m.errCode='';m.err=t(m.resolved?'booking_cleanup_failed':sent?'booking_result_unknown':'booking_storage_unavailable');}
 }
 },bound.checkpoint,bound.current);},()=>bookingBound(m));}catch{if(bookingBound(m)){m.unknown=true;m.err=t('booking_storage_unavailable');}}finally{if(bookingFlight===flight)bookingFlight=null;if(bookingBound(m)){m.busy=false;bookingReframe(m);renderModal();}}
 if(pendingRecord&&bookingBound(m)&&permit?.current() ){await adoptBookingRecord(pendingRecord,m.actor,m.epoch,m.route,m.backend);return;}
 await presentBooked(m,completed,permit);
}
async function lookupBooking(frame){
 const m=S.modal;if(!bookingRemoteEditable(frame)||!m.unknown||!m.args||PREVIEW)return;
 const flight={};bookingFlight=flight;m.busy=true;m.lookupMissing=false;m.err='';m.quote=null;bookingReframe(m);renderModal();let completed=null,permit=null,pendingRecord=null;
 try{await m.workspace.run(async bound=>{permit=bound;return bookingJournal(m.actor,m.epoch).execute(m.actor,async journal=>{
 try{const record=await journal.load();if(!bookingBound(m)||!bound.current())return;if(record&&JSON.stringify(record.args)!==JSON.stringify(m.args)){pendingRecord=record;m.unknown=false;m.args=null;m.checked=false;m.quote=null;m.err=t('pending_booking_exists');return;}
  // A completed deletion can lose its acknowledgement. Missing local storage is
  // not a receipt: explicitly read the same in-memory tuple without recreating it.
  const booked=await bound.original(bookingSix(m.args));if(!bookingBound(m)||!bound.current())return;
  m.localVerified=true;if(!booked){m.suspended=false;m.lookupMissing=true;m.err=t('booking_no_record');return;}
  m.resolved=true;m.fromLookup=true;m.suspended=false;completed=await finishBooked(m,booked,journal,bound);
 }catch{if(bookingBound(m)&&bound.current())m.err=t(m.resolved?'booking_cleanup_failed':'booking_result_unknown');}
 },bound.checkpoint,bound.current);},()=>bookingBound(m));}catch{if(bookingBound(m))m.err=t('booking_storage_unavailable');}
 finally{if(bookingFlight===flight)bookingFlight=null;if(bookingBound(m)){m.busy=false;bookingReframe(m);renderModal();}}
 if(pendingRecord&&bookingBound(m)&&permit?.current()){await adoptBookingRecord(pendingRecord,m.actor,m.epoch,m.route,m.backend);return;}
 await presentBooked(m,completed,permit);
}
async function finishCancellation(m){
 if(!cancelBound(m))return;
 try{await refreshMoney();}catch{if(cancelBound(m))toast(t('booking_saved_refresh_failed'));}
 if(!cancelBound(m))return;S.modal=null;render();refreshAfterBookingChange(m.actor,m.epoch);
}
async function doCancel(){
 const frame=arguments[0];
 const m=S.modal;if(!cancelEditable(frame)||m.unknown||(m.lessonSnapshot.my_role==='student'&&!m.quote))return;
 if(PREVIEW){m.err=t('preview_blocked');cancelReframe(m);renderModal();return;}
 const flight={};cancelFlight=flight;m.busy=true;m.err='';m.noFocus=true;cancelReframe(m);renderModal();
 const student=m.lessonSnapshot.my_role==='student';
 try{
  const status=await rpc(student?'cancel_booking_checked':'cancel_booking',student?{p_booking:m.id,p_student:m.actor,p_window:m.quote.minutes,p_expected_late:m.quote.late}:{p_booking:m.id});
  if(!(student?['cancelled_by_student','cancelled_late']:['cancelled_by_teacher']).includes(status))throw Error('cancellation_result_unknown');
  if(cancelBound(m)){toast(t(status==='cancelled_late'?'cancelled_late_notice':'l_cancelled'));await finishCancellation(m);}
 }catch(e){if(cancelBound(m)){
  const changed=e?.code==='P0001'&&e?.message==='cancellation_changed';m.quote=null;m.unknown=!changed;m.err=t(changed?'cancel_changed':'cancel_unknown');
 }}finally{if(cancelFlight===flight)cancelFlight=null;if(cancelBound(m)){m.busy=false;cancelReframe(m);renderModal();}else if(!S.user&&S.route===m.route){void navigate('home',{},{history:'replace',discard:true});}}
}
async function lookupCancellation(frame){
 const m=S.modal;if(!cancelEditable(frame)||!m.unknown)return;
 const flight={};cancelFlight=flight;m.busy=true;m.err='';m.status=null;cancelReframe(m);renderModal();
 try{
  const rows=await rpc('my_lessons');if(!Array.isArray(rows))throw Error('cancellation_result_unknown');
  const match=rows.filter(b=>b.booking_id===m.id&&b.my_role===m.lessonSnapshot.my_role);
  if(match.length!==1||!['confirmed','completed','cancelled_by_student','cancelled_by_teacher','cancelled_by_admin','cancelled_late'].includes(match[0].status))throw Error('cancellation_result_unknown');
  if(cancelBound(m)){m.status=match[0].status;m.err=m.status==='confirmed'?t('cancel_still_confirmed'):'';}
 }catch{if(cancelBound(m))m.err=t('cancel_unknown');}
 finally{if(cancelFlight===flight)cancelFlight=null;if(cancelBound(m)){m.busy=false;cancelReframe(m);renderModal();}else if(!S.user&&S.route===m.route){void navigate('home',{},{history:'replace',discard:true});}}
}
async function leaveCancellation(frame){
 const m=S.modal;if(!cancelEditable(frame)||!m.unknown||!m.status)return;
 const flight={};cancelFlight=flight;m.busy=true;cancelReframe(m);renderModal();
 try{await finishCancellation(m);}finally{if(cancelFlight===flight)cancelFlight=null;if(cancelBound(m)){m.busy=false;cancelReframe(m);renderModal();}else if(!S.user&&S.route===m.route){void navigate('home',{},{history:'replace',discard:true});}}
}
async function saveProfile(inModal){
 const m=inModal?S.modal:null;if(S.profileBusy||m?.busy)return;
 const name=($('#pf_name')?.value||'').trim(),goal=$('#pf_goal')?.value||'',adult=!!S.profile?.adult_confirmed_at||!!$('#pf_adult')?.checked;
 if(!name||!adult){const msg=t(!adult?'err_adult_required':'profile_name_required');if(m){m.err=msg;renderModal();}else $('#profile-status').textContent=msg;return;}
 if(PREVIEW){if(m){m.err=t('preview_blocked');renderModal();}else $('#profile-status').textContent=t('preview_blocked');return;}
 S.profileBusy=true;if(m){m.busy=true;renderModal();}else $('[data-act="profile-save"]').disabled=true;
 try{await rpc('complete_onboarding',{p_name:name,p_goal:goal,p_adult:adult});await loadMe();if(m){S.modal=null;renderModal();const a=S.after;S.after=null;if(a?.type==='book')await openBooking(a.tid,a.ts);}else{render();$('#profile-status').textContent=t('profile_saved');}}
 catch(e){if(m){m.err=errText(e);m.busy=false;renderModal();}else $('#profile-status').textContent=errText(e);}
 finally{S.profileBusy=false;const button=$('[data-act="profile-save"]');if(button)button.disabled=false;}
}
async function redeemCode(){
 const m=S.modal;if(!m||m.busy)return;const code=($('#redeem_code').value||'').trim();if(!code){m.err=t('err_invalid_code');renderModal();return;}
 if(PREVIEW){m.err=t('preview_blocked');renderModal();return;}
 if(!S.profile?.adult_confirmed_at){S.modal={type:'onboarding',err:''};renderModal();return;}
 m.busy=true;renderModal();try{const r=await rpc('redeem_code',{p_code:code});if(!r?.ok)throw new Error(r?.error||'invalid_code');S.modal=null;await navigate('wallet');toast(t('redeem_success'));}catch(e){m.busy=false;m.err=errText(e);renderModal();}
}
async function doReview(){
  const m=S.modal;if(!m||m.busy)return;m.busy=true;m.noFocus=true;renderModal();
  try{await rpc('submit_review',{p_booking:m.id,p_rating:m.rating,p_comment:($('#rv_text').value||'').trim()});await loadBookings();S.modal=null;toast(t('rv_done'));render()}
  catch(e){S.modal=null;toast(errText(e));render()}
}
async function teacherWrite(fn,{refresh=false}={}){
 if(S.teacherBusy)return false;if(PREVIEW){S.teacherNotice=t('preview_blocked');const status=$('#teacher-status');if(status)status.textContent=S.teacherNotice;return false;}
 const epoch=authEpoch;S.teacherBusy=true;const buttons=[...document.querySelectorAll('.teacher-page button,[data-act="apply"]')];const disabled=buttons.map(b=>b.disabled);buttons.forEach(b=>b.disabled=true);S.teacherNotice='';
 try{await fn();if(epoch!==authEpoch)return false;S.teacherNotice=t('teacher_saved');if(refresh){try{await loadTeachSide({keepDraft:true});}catch{S.teacherNotice=t('teacher_saved_refresh_failed');}}return epoch===authEpoch;}
 catch(e){if(epoch===authEpoch)S.teacherNotice=errText(e);return false;}
 finally{if(epoch===authEpoch){S.teacherBusy=false;buttons.forEach((b,i)=>b.disabled=disabled[i]);const status=$('#teacher-status');if(status)status.textContent=S.teacherNotice;}}
}
async function saveAvailability(){
 if(!S.availabilityVersion||S.availabilityRemote)return;const payload=normalizeAvailability(S.availability),uid=S.user?.id,epoch=authEpoch;let latest;
 if(await teacherWrite(async()=>{latest=availabilitySnapshot(await rpc('save_availability_versioned',{p_teacher:uid,p_slots:payload,p_version:S.availabilityVersion}));})&&epoch===authEpoch){S.savedAvailability=latest.slots;S.availability=normalizeAvailability(latest.slots);S.availabilityVersion=latest.version;S.availabilityTimezone=latest.tz;S.teachersAt=0;render();}
}
async function inspectAvailability(){
 if(S.materialState?.busy||S.tutorReviewActionState?.busy||S.teacherBusy||!S.user)return;const epoch=authEpoch;S.teacherBusy=true;
 try{const latest=availabilitySnapshot(await rpc('my_availability',{p_teacher:S.user.id}));if(epoch===authEpoch)S.availabilityRemote=latest;}
 catch(e){if(epoch===authEpoch)S.teacherNotice=errText(e);}
 finally{if(epoch===authEpoch){S.teacherBusy=false;render();}}
}
function resolveAvailability(merge){
 const latest=S.availabilityRemote;if(!latest||S.materialState?.busy||S.tutorReviewActionState?.busy||S.teacherBusy||(merge&&latest.tz!==S.availabilityTimezone))return;
 S.availability=merge?mergeAvailability(S.savedAvailability,S.availability,latest.slots):normalizeAvailability(latest.slots);
 S.savedAvailability=latest.slots;S.availabilityVersion=latest.version;S.availabilityTimezone=latest.tz;S.availabilityRemote=null;S.teacherNotice=merge?t('teacher_unsaved'):t('teacher_saved_state');render();
}
async function saveClassLink(id){const value=($('#cl_'+id)?.value||'').trim();let url='';if(value){try{url=teacherProfileInput({bio:'link',video:value}).p_video;}catch{S.teacherNotice=t('err_invalid_url');$('#teacher-status').textContent=S.teacherNotice;return;}}
 if(await teacherWrite(()=>rpc('set_class_link',{p_booking:id,p_url:url}))){const b=S.bookings.find(x=>x.booking_id===id);if(b)b.class_url=url;}}
function beginLessonCompletion(id,sourceCurrent){if(!completionForeground()||completionFlight||!goalID(id))return;S.modal={type:'complete',id:id,err:'',completionScope:sourceCurrent,completionBinding:{actor:S.user?.id,route:S.route,routeName:S.route.name,routeID:S.route.params?.id,params:S.route.params,role:S.role,epoch:authEpoch,generation:completionGeneration,flag:CFG.LESSON_STATEMENT,enabled:CFG.LESSON_STATEMENT?.enabled,environment:CFG.LESSON_STATEMENT?.environment,client:sb,auth:sb?.auth,getSession:sb?.auth?.getSession,subscribe:sb?.auth?.onAuthStateChange,backend:CFG.SUPABASE_URL,key:CFG.SUPABASE_ANON_KEY}};renderModal();}
async function completeLesson(buttonFrame){
 const m=S.modal;if(!m||m.type!=='complete'||m.busy||completionFlight||String(m.frame)!==buttonFrame||!completionForeground())return;const binding=m.completionBinding;if(m.completionScope?.()===false||!binding||binding.actor!==S.user?.id||binding.route!==S.route||binding.params!==S.route.params||binding.routeName!==undefined&&binding.routeName!==S.route.name||binding.routeID!==S.route.params?.id||binding.role!==S.role||binding.epoch!==authEpoch||binding.generation!==completionGeneration||binding.flag!==CFG.LESSON_STATEMENT||binding.enabled!==CFG.LESSON_STATEMENT?.enabled||binding.environment!==CFG.LESSON_STATEMENT?.environment||binding.client!==sb||binding.auth!==sb?.auth||binding.getSession&&binding.getSession!==sb?.auth?.getSession||binding.subscribe&&binding.subscribe!==sb?.auth?.onAuthStateChange||typeof sb?.auth?.getSession!=='function'||typeof sb?.auth?.onAuthStateChange!=='function'||binding.backend!==CFG.SUPABASE_URL||binding.key!==CFG.SUPABASE_ANON_KEY){S.modal=null;renderModal();return;}if(PREVIEW){m.err=t('preview_blocked');renderModal();return;}const epoch=authEpoch,actor=S.user?.id,client=sb,auth=sb?.auth,flag=CFG.LESSON_STATEMENT,enabled=flag?.enabled===true&&flag.environment==='isolated',id=m.id;
 const current=()=>m.completionScope?.()!==false&&completionForeground()&&binding.generation===completionGeneration&&binding.route===S.route&&binding.params===S.route.params&&(binding.routeName??binding.route.name)===S.route.name&&binding.routeID===S.route.params?.id&&binding.role===S.role&&epoch===authEpoch&&S.modal===m&&m.id===id&&S.user?.id===actor&&sb===client&&sb?.auth===auth&&(binding.getSession??auth?.getSession)===auth?.getSession&&(binding.subscribe??auth?.onAuthStateChange)===auth?.onAuthStateChange&&CFG.LESSON_STATEMENT===flag&&(flag?.enabled===true&&flag.environment==='isolated')===enabled&&CFG.SUPABASE_URL===LESSON_STATEMENT_BACKEND&&CFG.SUPABASE_ANON_KEY===LESSON_STATEMENT_KEY;
 const flight={};completionFlight=flight;m.busy=true;renderModal();let initial=false;const completionAuth={getSession:()=>auth.getSession(),onAuthStateChange:fn=>auth.onAuthStateChange((event,value)=>{if(!initial&&event==='INITIAL_SESSION'){initial=true;if(value?.user?.id===actor&&typeof value.access_token==='string'&&value.access_token.length>0&&value.access_token.length<=8000&&/^[A-Za-z0-9._~+\/-]+=*$/.test(value.access_token))return;}fn(event,value);})};let identity=null,off=()=>{},who=null;const fresh=async()=>{if(!current())throw Error('completion_inactive');const v=await identity.session();if(!current()||v.actor!==actor||!identity.sessionCurrent(v)||who&&who.token!==v.token)throw Error('completion_identity');who=v;};const checkedRPC=async(name,args)=>{await fresh();if(!current()||!identity.sessionCurrent(who))throw Error('completion_inactive');const v=await rpc(name,args);await fresh();return v;};
 try{
  identity=createProfileProposalSession(completionAuth,current);off=identity.subscribe(()=>{completionGeneration++;m.statement=null;m.completionSource=null;m.statementCompleted=false;});
  if(enabled){const src=statementSource(await checkedRPC('lesson_statement_source',{p_user:actor,p_booking:id}),actor,id);if(!current())return;if(src.teacher!==actor)throw Error('completion_unavailable');if(src.status==='completed'){m.statement=null;m.completionSource=src;m.completionToken=who.token;m.statementCompleted=true;m.busy=false;m.err='课程当前已记录完课，请核对这节课的原收入与教学资料。此状态不证明由本次请求造成，也不代表已付款。';renderModal();return;}if(src.status!=='confirmed'||Date.parse(src.ends_at)>Date.now())throw Error('completion_unavailable');
   if(src.held){m.statement=null;m.busy=false;m.err='该课存在学生明确异议，结算已冻结，等待人工核对。这里不能完课或解冻；请保留原课号。';renderModal();return;}
   if(!m.statement||m.statementToken!==who.token||JSON.stringify(m.statement)!==JSON.stringify(src)){m.statement=src;m.statementToken=who.token;m.busy=false;m.err='请核对原课号 '+id+'；原学生 '+src.student+'；原UTC时段 '+src.starts_at+' → '+src.ends_at+'；陈述版本 '+src.version+'。核对后再次明确确认完课。';renderModal();return;}
  }
  if(!current())return;m.completionAttempted=true;m.completionToken=who.token;await checkedRPC('complete_booking',{p_booking:id});if(!current())return;
  if(enabled){const after=statementSource(await checkedRPC('lesson_statement_source',{p_user:actor,p_booking:id}),actor,id);if(!current())return;if(after.status!=='completed')throw Error('completion_unknown');m.statement=null;m.completionSource=after;m.completionToken=who.token;m.statementCompleted=true;m.busy=false;m.err='课程当前已记录完课，请核对这节课的原收入与教学资料。此状态不证明由本次请求造成，也不代表已付款。';renderModal();return;}
 }catch(e){if(current()){m.statement=null;m.busy=false;m.err='原课程结果尚未核实，请重新核对。没有回应不表示失败；不会自动重发。';renderModal();}return;}finally{off();identity?.close();if(completionFlight===flight)completionFlight=null;if(S.modal===m&&current())renderModal();if(S.modal===m&&!current()){m.statement=null;m.busy=false;renderModal();}}
 if(!current())return;S.modal=null;renderModal();
 try{await loadTeachSide({keepDraft:true});if(epoch===authEpoch&&S.user?.id===actor){render();const currentRow=S.bookings.find(x=>x.booking_id===id);toast(currentRow?.status==='completed'?'课程当前已记录完课，请到原收入账本核对。此状态不证明由本次请求造成。':t('teacher_saved_refresh_failed'));}}
 catch{if(epoch===authEpoch){render();toast(t('teacher_saved_refresh_failed'));}}
}
async function continueCompletedLesson(kind,buttonFrame){
 const m=S.modal,b=m?.completionBinding;if(!m||m.type!=='complete'||m.busy||completionFlight||String(m.frame)!==buttonFrame||!['inspect','income','teacherCourseWorkspace'].includes(kind)||!b)return;
 const client=sb,auth=client?.auth,getSession=auth?.getSession,subscribe=auth?.onAuthStateChange,flag=CFG.LESSON_STATEMENT,targetName=kind==='income'?'TEACHER_INCOME':kind==='teacherCourseWorkspace'?'TEACHER_COURSE_WORKSPACE':null,target=targetName?CFG[targetName]:null,original=m.completionSource?{...m.completionSource}:null,actor=b.actor,id=m.id;
 const current=()=>!PREVIEW&&completionForeground()&&S.modal===m&&m.id===id&&m.completionScope?.()!==false&&b.actor===S.user?.id&&S.role==='teacher'&&S.me?.status==='approved'&&b.route===S.route&&b.params===S.route.params&&(b.routeName??b.route.name)===S.route.name&&b.routeID===S.route.params?.id&&b.role===S.role&&b.epoch===authEpoch&&b.generation===completionGeneration&&b.flag===flag&&b.enabled===true&&b.environment==='isolated'&&CFG.LESSON_STATEMENT===flag&&flag?.enabled===true&&flag.environment==='isolated'&&CFG.SUPABASE_URL===b.backend&&CFG.SUPABASE_ANON_KEY===b.key&&sb===client&&client===b.client&&client.auth===auth&&auth===b.auth&&(b.getSession??getSession)===getSession&&(b.subscribe??subscribe)===subscribe&&auth?.getSession===getSession&&auth?.onAuthStateChange===subscribe&&(!targetName||CFG[targetName]===target&&target?.enabled===true&&target.environment==='isolated');
 if(typeof getSession!=='function'||typeof subscribe!=='function'||!current()||kind!=='inspect'&&(!m.statementCompleted||original?.booking!==id||original.status!=='completed'))return;
 const flight={};completionFlight=flight;m.busy=true;renderModal();let initial=false,ticket=false,who=null;const wrapped={getSession:()=>auth.getSession(),onAuthStateChange:fn=>auth.onAuthStateChange((event,value)=>{if(!initial&&event==='INITIAL_SESSION'){initial=true;if(value?.user?.id===actor&&typeof value.access_token==='string'&&value.access_token)return;}fn(event,value);})};let identity=null,off=()=>{};
 try{identity=createProfileProposalSession(wrapped,current);off=identity.subscribe(()=>{completionGeneration++;m.completionSource=null;m.statementCompleted=false;});const first=await identity.session();if(!current()||first.actor!==actor||kind!=='inspect'&&m.completionToken&&m.completionToken!==first.token||!identity.sessionCurrent(first))throw Error('completion_inactive');who=first;const src=statementSource(await rpc('lesson_statement_source',{p_user:actor,p_booking:id}),actor,id);const last=await identity.session();if(!current()||last.actor!==who.actor||last.token!==who.token||!identity.sessionCurrent(who)||src.teacher!==actor)throw Error('completion_inactive');m.statement=null;m.completionSource=src;m.completionToken=first.token;m.completionNeedsQuery=false;m.statementCompleted=src.status==='completed';m.err=m.statementCompleted?'课程当前已记录完课。原收入是内部账本，不代表已付款；此状态不证明由本次请求造成。':src.held?'原课存在明确异议，结算冻结；这里不完课或解冻。':'原课当前尚未核实为完课；没有回应不表示原提交失败，请返回原课重新核对。';ticket=kind!=='inspect'&&m.statementCompleted&&!!original&&['booking','student','teacher','starts_at','ends_at','status','version','held','settled_at'].every(k=>src[k]===original[k]);
 }catch{if(S.modal===m){m.completionSource=null;m.statementCompleted=false;m.completionNeedsQuery=true;m.err='原课程结果尚未核实，请明确只读查询；不会再次提交完课。';}}
 finally{off();identity?.close();if(completionFlight===flight)completionFlight=null;if(S.modal===m){m.busy=false;renderModal();}}
 if(ticket&&current()){m.continuationUsed=true;S.modal=null;renderModal();navigate(kind==='income'?'income':'teacherCourseWorkspace',{id});}
}
function captureTeacherDraft(){if($('#tp_bio'))S.teacherDraft={bio:$('#tp_bio').value,video_url:$('#tp_video').value,tags:[...document.querySelectorAll('.tp_tag:checked')].map(c=>c.value)};}
window.addEventListener('beforeunload',e=>{if(S.route.name==='reschedule'&&S.route.params?.requestId===undefined&&(S.reschedulerState?.selected||S.reschedulerState?.review)||typeof weeklyOrderReadBusy==='function'&&weeklyOrderReadBusy()||typeof notificationArchiveBusy==='function'&&notificationArchiveBusy()||typeof teacherUnsettledBusy==='function'&&teacherUnsettledBusy()||typeof lessonRatingWarnLeave==='function'&&lessonRatingWarnLeave()||typeof lessonStatementWarnLeave==='function'&&lessonStatementWarnLeave()||typeof reviewReportsWarnLeave==='function'&&reviewReportsWarnLeave()||typeof fileReportsOpsWarnLeave==='function'&&fileReportsOpsWarnLeave()||typeof classroomWarnLeave==='function'&&classroomWarnLeave()||typeof lessonWhiteboardWarnLeave==='function'&&lessonWhiteboardWarnLeave()||typeof documentArchiveWarnLeave==='function'&&documentArchiveWarnLeave()||typeof lessonDocumentsWarnLeave==='function'&&lessonDocumentsWarnLeave()||typeof noteAutosaveWarnLeave==='function'&&noteAutosaveWarnLeave()||typeof opsOrderSearchWarnLeave==='function'&&opsOrderSearchWarnLeave()||typeof noteHistoryWarnLeave==='function'&&noteHistoryWarnLeave()||typeof feedbackQueueWarnLeave==='function'&&feedbackQueueWarnLeave()||typeof supportWorkWarnLeave==='function'&&supportWorkWarnLeave()||typeof courseSupportWarnLeave==='function'&&courseSupportWarnLeave()||typeof courseVocabularyWarnLeave==='function'&&courseVocabularyWarnLeave()||typeof teacherStudentLevelsWarnLeave==='function'&&teacherStudentLevelsWarnLeave()||typeof learningNeedsWarnLeave==='function'&&learningNeedsWarnLeave()||typeof courseMessagesWarnLeave==='function'&&courseMessagesWarnLeave()||typeof vocabularyWarnLeave==='function'&&vocabularyWarnLeave()||typeof goalCheckinsWarnLeave==='function'&&goalCheckinsWarnLeave()||typeof learningGoalsWarnLeave==='function'&&learningGoalsWarnLeave()||typeof bookingBlocked==='function'&&bookingBlocked()||typeof portal!=='undefined'&&portal.subscriptionPriceBusy?.()||S.subscriptionPriceState?.busy||typeof portal!=='undefined'&&portal.teacherProfileOwnerFeedbackBusy?.()||S.teacherProfileOwnerFeedbackState?.busy||typeof portal!=='undefined'&&portal.teacherProfilePublicationBusy?.()||S.teacherProfilePublicationState?.review||S.teacherProfilePublicationState?.busy||typeof portal!=='undefined'&&portal.teacherProfileReviewBusy?.()||S.teacherProfileReviewState?.review||S.teacherProfileReviewState?.busy||typeof portal!=='undefined'&&portal.teacherProfileProposalBusy?.()||S.teacherProfileProposalState?.dirty||S.teacherProfileProposalState?.review||S.teacherProfileProposalState?.busy||typeof portal!=='undefined'&&portal.teacherProfileBusy?.()||S.teacherProfileState?.dirty||S.teacherProfileState?.review||S.teacherProfileState?.busy||S.materialState?.selected||S.materialState?.review||S.materialState?.busy||S.tutorReviewActionState?.busy||S.onboardingState?.publicDirty||S.onboardingState?.name||S.onboardingState?.agreed||S.onboardingState?.busy||availabilityChanged(S.availability,S.savedAvailability)||S.dateEditorState?.dirty||S.dateBatchState?.dirty||S.lessonReviewState?.dirty||S.lessonReviewState?.busy||S.homeworkState?.dirty||S.homeworkState?.busy||S.reviewPlanState?.dirty||S.onboardingState?.busy||S.paymentState?.busy||S.reviewPlanState?.busy){e.preventDefault();e.returnValue='';}});
document.addEventListener('input',function(e){
  if(e.target.id?.startsWith('tp_')||e.target.classList?.contains('tp_tag'))captureTeacherDraft();
 const f=e.target.dataset&&e.target.dataset.f;
  if(f==='q'){S.filters.q=e.target.value;updateResults()}
  else if(f==='max'){S.filters.max=Number(e.target.value);updateResults()}

});
document.addEventListener('change',function(e){
  if(e.target.id?.startsWith('tp_')||e.target.classList?.contains('tp_tag'))captureTeacherDraft();
  const f=e.target.dataset&&e.target.dataset.f;if(!f)return;
  if(S.teacherBusy)return;
  if(f==='cur'){S.cur=e.target.value;store.set('cur',S.cur);render()}
  else if(f==='native'){S.filters.native=e.target.checked;updateResults()}
  else if(['learn','tag','sort','country','availability','max','studentLevel'].includes(f)){S.filters[f]=f==='max'?Number(e.target.value):e.target.value;updateResults()}
});
document.addEventListener('keydown',function(e){
  if(e.key==='Tab'&&S.modal){const items=[...document.querySelectorAll('#modal button:not([disabled]),#modal input,#modal textarea,#modal select,#modal a[href]')].filter(x=>x.getClientRects().length);const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}
  if(focusFirstMobileMenuLinkOnTab(e,{open:S.menuOpen,fromToggle:!!e.target.closest?.('.menu-toggle'),firstLink:$('#primary-nav a[href]')}))return;
  if(e.key==='Escape'&&S.menuOpen){S.menuOpen=false;render();$('.menu-toggle')?.focus();}
  if(e.key==='Escape'&&S.modal&&S.modal.type!=='cancel-outcome'&&!S.modal.busy&&!(typeof bookingBlocked==='function'&&bookingBlocked())){S.modal=null;renderModal();return}
  if(e.key==='Enter'&&S.modal&&e.target.closest&&e.target.closest('#modal')&&e.target.tagName==='INPUT'){const b=$('#modal [data-primary]');if(b&&!b.disabled)b.click()}
});
document.addEventListener('focusin',e=>{keepFocusedWorkspaceLinkVisible(e.target);requestAnimationFrame(()=>keepFocusedPageElementVisible(e.target));});

/* ---------- boot ---------- */
(async function boot(){
 const route=parseRoute(location.hash);S.route={name:route.name,params:route.params};S.filters=route.filters;
 if(!READY){render();return;}
 let recovery=callback.recovery;
 sb.auth.onAuthStateChange((ev,session)=>{if(ev==='PASSWORD_RECOVERY')recovery=true;if(authBooted)setTimeout(()=>onAuthChange(ev,session),0);});
 S.loading=true;render();let authIssue='';
 try{
  const r=await sb.auth.getSession();if(r.error)throw r.error;
  let session=r.data?.session;
  if(session&&!PREVIEW){const valid=await sb.auth.getUser();if(valid.error)throw valid.error;else if(!valid.data?.user)session=null;else session={...session,user:valid.data.user};}
  identity(session);
 }catch(e){authIssue=callback.present?'auth_link_expired':authError(e);identity(null);if(!PREVIEW&&authIssue==='auth_session_expired')await sb.auth.signOut({scope:'local'}).catch(()=>{});}
 authBooted=true;
 if(callback.present)history.replaceState(null,'',clearAuthCallback(location.href));
 try{await Promise.all([loadCfg(),loadCatalog(),loadMe(),['home','teachers'].includes(route.name)?loadTeachers().catch(()=>{}):null]);}
 catch{S.error='load_failed';S.loading=false;render();return;}
 await navigate(route.name,route.params,{history:'replace'});
 if(callback.error||authIssue==='auth_link_expired'){S.modal={type:'auth',mode:'reset',err:t('auth_link_expired'),info:''};renderModal();}
 else if(authIssue){toast(t(authIssue));}
 else if(recovery){if(S.user)await onAuthChange('PASSWORD_RECOVERY',{user:S.user});else{S.modal={type:'auth',mode:'reset',err:t('auth_link_expired'),info:''};renderModal();}}
})();

document.addEventListener('change',e=>{if(e.target.id==='date-day')teacherDates.field('single','date',e.target.value,e.target);});

document.addEventListener('change',e=>{const field=e.target.dataset?.weeklyField;if(field)guard(()=>portal.weeklyField(field,e.target.value,e.target));if(e.target.id==='portal-setting-timezone')portal.settingsField('timezone',e.target.value);if(e.target.id==='portal-setting-language')portal.settingsField('language',e.target.value);});

document.addEventListener('change',e=>{if(e.target.id==='batch-from')teacherDates.field('batch','from',e.target.value,e.target);if(e.target.id==='batch-to')teacherDates.field('batch','to',e.target.value,e.target);});

document.addEventListener('input',e=>{const field=e.target.dataset?.reviewField;if(field)portal.reviewField(field,e.target.value);});

document.addEventListener('input',e=>{if(e.target.hasAttribute('data-homework-field'))portal.homeworkField(e.target.value);});

document.addEventListener('input',e=>{const field=e.target.dataset?.planField;if(field)portal.reviewPlanField(field,e.target.value,e.target.dataset.studyFrame);});

document.addEventListener('input',e=>{const key=e.target.dataset?.onboardField;if(['bio','video','name'].includes(key))portal.onboardingField(key,e.target.value);});
document.addEventListener('change',e=>{const key=e.target.dataset?.onboardField;if(key&&!['bio','video','name'].includes(key))portal.onboardingField(key,['agreed','tag','script'].includes(key)?e.target.checked:e.target.value,e.target.dataset.code);});

document.addEventListener('input',e=>{const key=e.target.dataset?.tutorReviewField;if(key)portal.tutorReviewField(key,e.target.value);});

document.addEventListener('change',e=>{if(e.target.hasAttribute?.('data-material-kind'))portal.materialKind(e.target.value);if(e.target.hasAttribute?.('data-material-file')&&S.route.name==='teacherMaterials'&&!PREVIEW&&S.materialState?.enabled&&!S.materialState?.busy&&!S.teacherFollowupState?.busy&&!S.materialState?.record)guard(()=>portal.materialFile(e.target.files?.[0]||null));});

document.addEventListener('input',e=>{const key=e.target.dataset?.materialReconcileField;if(key)portal.materialReconcileField(key,e.target.value);});

document.addEventListener('input',e=>{if(!e.target.hasAttribute?.('data-profile-revision-field')||PREVIEW||S.route.name!=='teacherProfile'||!portal.teacherProfileEditable())return;portal.teacherProfileField(e.target.dataset.profileRevisionField,e.target.value);});
document.addEventListener('change',e=>{if(!e.target.hasAttribute?.('data-profile-revision-tag')||PREVIEW||S.route.name!=='teacherProfile'||!portal.teacherProfileEditable())return;portal.teacherProfileTag(e.target.dataset.profileRevisionTag);});

document.addEventListener('input',e=>{if(!e.target.hasAttribute?.('data-profile-history-field')||PREVIEW||S.route.name!=='teacherProfile'||!portal.teacherProfileHistoryEditable())return;portal.teacherProfileHistoryField(e.target.value);});

document.addEventListener('input',e=>{if(!e.target.hasAttribute?.('data-profile-proposal-field')||PREVIEW||S.route.name!=='teacherProfileProposal'||!portal.teacherProfileProposalEditable(e.target.dataset.proposalPage))return;portal.teacherProfileProposalField(e.target.dataset.profileProposalField,e.target.value,e.target.dataset.proposalPage);});
document.addEventListener('change',e=>{if(!e.target.hasAttribute?.('data-profile-proposal-tag')||PREVIEW||S.route.name!=='teacherProfileProposal'||!portal.teacherProfileProposalEditable(e.target.dataset.proposalPage))return;portal.teacherProfileProposalTag(e.target.dataset.profileProposalTag,e.target.dataset.proposalPage);});

document.addEventListener('input',e=>{if(!e.target.hasAttribute?.('data-owner-feedback-field')||PREVIEW||S.route.name!=='teacherProfileOwnerFeedback'||!portal.teacherProfileOwnerFeedbackEditable(e.target.dataset.ownerFeedbackPage,e.target.dataset.ownerFeedbackFrame))return;portal.teacherProfileOwnerFeedbackField(e.target.value,e.target.dataset.ownerFeedbackPage,e.target.dataset.ownerFeedbackFrame);});

document.addEventListener('change',e=>{if(!e.target.hasAttribute?.('data-price-teacher')||PREVIEW||S.route.name!=='subscriptionPriceReview'||!portal.subscriptionPriceEditable(e.target.dataset.pricePage,e.target.dataset.priceFrame))return;portal.subscriptionPriceSelect(e.target.value,e.target.dataset.pricePage,e.target.dataset.priceFrame);});
