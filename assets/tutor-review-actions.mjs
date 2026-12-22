import {reviewID,parseReviewCase,parseReviewContext,parseReviewLookup,parseReviewReceipt} from './tutor-review-reader.mjs';

const choices={needs_changes:['missing_material','unclear_material'],rejected:['ineligible','unsupported_qualification','policy_violation'],superseded:['evidence_changed']};
const clone=v=>JSON.parse(JSON.stringify(v)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const exact=(v,keys)=>{if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).sort().join()!==[...keys].sort().join())throw Error('invalid_review');};
export function reviewScope(value){try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||!['','/'].includes(u.pathname))throw Error();return u.origin;}catch{throw Error('review_storage_unavailable');}}
export function reviewOperation(v){
 const kind=v?.kind;
 exact(v,kind==='open'?['kind','teacher','application','version','case_id']:['kind','teacher','application','version','case_id','request_id','revision','decision','reason']);
 if(!['open','decision'].includes(kind))throw Error('invalid_review');
 const o={kind,teacher:reviewID(v.teacher),application:reviewID(v.application),version:reviewID(v.version),case_id:reviewID(v.case_id)};
 if(kind==='decision'){if(!choices[v.decision]?.includes(v.reason))throw Error('invalid_review');Object.assign(o,{request_id:reviewID(v.request_id),revision:reviewID(v.revision),decision:v.decision,reason:v.reason});}
 return o;
}
// One account/backend slot. No profile, name, fingerprint, tokens or file metadata.
export function createTutorReviewStore(storage,scope,actor,lock){
 scope=reviewScope(scope);actor=reviewID(actor);
 if(typeof lock!=='function')throw Error('review_storage_unavailable');
 const key='til7:tutor-review:v1:'+encodeURIComponent(scope)+':'+actor;
 const envelope=o=>({version:1,scope,actor,operation:reviewOperation(o)});
 async function read(){let raw;try{raw=await storage.getItem(key);}catch{throw Error('review_storage_unavailable');}if(raw===null)return null;if(typeof raw!=='string'||raw.length>4096)throw Error('review_storage_unavailable');
  let v;try{v=JSON.parse(raw);exact(v,['version','scope','actor','operation']);if(v.version!==1||v.scope!==scope||v.actor!==actor)throw Error();return envelope(v.operation).operation;}catch{throw Error('review_storage_unavailable');}}
 async function put(o){o=reviewOperation(o);if(await read()!==null)throw Error('review_record_changed');try{await storage.setItem(key,JSON.stringify(envelope(o)));}catch{throw Error('review_storage_unavailable');}if(!same(await read(),o))throw Error('review_storage_unavailable');}
 async function remove(o){o=reviewOperation(o);const current=await read();if(current!==null&&!same(current,o))throw Error('review_record_changed');if(current!==null){try{await storage.removeItem(key);}catch{throw Error('review_storage_unavailable');}}if(await read()!==null)throw Error('review_storage_unavailable');}
 return {key,exclusive:run=>lock(key,()=>run({read,put,remove}))};
}
function contract(v){if(v?.version!==1||v.open!=='open_teacher_review_case_for_reviewer'||v.decide!=='decide_teacher_review_case_for_reviewer'||v.open_receipt!=='teacher_review_open_receipt'||v.decision_receipt!=='teacher_review_receipt'||v.approval_enabled!==false||v.identity_verification_enabled!==false||v.safe_file_view_enabled!==false||v.expected_actor_checked!==true||!same(v.case_actions,Object.keys(choices)))throw Error('invalid_review');}
function bindCase(c,o){if(c.teacher_id!==o.teacher||c.application_request!==o.application||c.application_version!==o.version)throw Error('invalid_review');return c;}
function decisionCase(c,decision){if(c.state!=='open'||(decision==='superseded'?c.current:!c.current))throw Error('review_evidence_changed');}
export function createTutorReviewActions({actor,rpc,store,enabled=true,active=()=>true,onChange=()=>{},uuid=()=>globalThis.crypto.randomUUID(),now=()=>Date.now()}){
 if(enabled){actor=reviewID(actor);if(!store?.exclusive)throw Error('review_storage_unavailable');}
 let alive=true,candidate=null,accepted=null;
 const state={enabled:!!enabled,ready:false,busy:false,error:'',record:null,persisted:false,result:null,review:null,missing:false};
 const live=()=>alive&&active(),emit=()=>{if(live())onChange(clone(state));},facts=()=>{state.result=null;state.missing=false;};
 function pending(o,persisted){if(state.record&&!same(state.record,o))throw Error('review_record_changed');state.record=clone(o);state.persisted=persisted;candidate=null;state.review=null;}
 function error(e){return /forbidden|permission denied/.test(String(e?.message))?'forbidden':['invalid_review','review_evidence_changed','review_record_changed','review_storage_unavailable','review_confirmation_expired'].includes(e?.message)?e.message:'unconfirmed';}
 async function run(fn){if(!enabled||!live()||state.busy)return;state.busy=true;state.error='';facts();emit();try{await store.exclusive(async lease=>{if(!live())return;await fn(lease);});}catch(e){if(live()){facts();candidate=null;state.review=null;state.ready=false;state.error=error(e);}}finally{if(live()){state.busy=false;emit();}}}
 async function checkContract(){contract(await rpc('teacher_review_action_contract',{}));}
 async function original(o){
  let r;if(o.kind==='open'){r=parseReviewLookup(await rpc('teacher_review_open_receipt',{p_case:o.case_id}),o.case_id);if(r.found)bindCase(r.case,o);}
  else {r=parseReviewReceipt(await rpc('teacher_review_receipt',{p_case:o.case_id,p_request:o.request_id}),o.case_id,o.request_id);if(r.current_case)bindCase(r.current_case,o);
   if(r.found&&(r.receipt.expected_revision!==o.revision||r.receipt.decision!==o.decision||r.receipt.reason!==o.reason))throw Error('invalid_review');}
  if(accepted&&same(accepted,o)&&!r.found)throw Error('invalid_review');
  if(live()){state.result=r;state.missing=!r.found;if(r.found)accepted=clone(o);}return r;
 }
 async function slot(lease){const o=await lease.read();if(!live())return null;if(o){pending(o,true);return o;}if(state.record){state.persisted=false;return state.record;}state.persisted=false;return null;}
 async function load(){await run(async lease=>{candidate=null;state.review=null;const o=await slot(lease);if(!live())return;await checkContract();if(!live())return;state.ready=true;if(o)await original(o);});}
 async function reviewOpen(teacher){await run(async lease=>{candidate=null;state.review=null;if(await slot(lease)||!live())return;await checkContract();if(!live())return;
  teacher=reviewID(teacher);const raw=await rpc('teacher_review_context',{p_user:teacher}),q=parseReviewContext(raw,teacher);if(!live())return;
  if(q.evidence.profile.status!=='pending'||!q.application_request||q.open_case)throw Error('review_evidence_changed');
  candidate={kind:'open',teacher,application:q.application_request,version:q.application_version,fingerprint:raw.fingerprint,checked_at:now()};
  state.review={kind:'open',teacher,application:q.application_request,version:q.application_version,evidence:q.evidence};state.ready=true;
 });}
 async function reviewDecision(id,decision,reason){await run(async lease=>{candidate=null;state.review=null;if(await slot(lease)||!live())return;if(!choices[decision]?.includes(reason))throw Error('invalid_review');await checkContract();if(!live())return;
  id=reviewID(id);const q=parseReviewLookup(await rpc('teacher_review_case',{p_case:id}),id);if(!q.found)throw Error('review_evidence_changed');decisionCase(q.case,decision);if(!live())return;
  candidate={kind:'decision',teacher:q.case.teacher_id,application:q.case.application_request,version:q.case.application_version,case_id:id,revision:q.case.revision,decision,reason,checked_at:now()};
  state.review={...candidate,evidence:q.case.evidence,current:q.case.current};delete state.review.checked_at;state.ready=true;
 });}
 const validTime=c=>{const n=now();if(!Number.isFinite(n)||!Number.isFinite(c.checked_at)||n<c.checked_at||n-c.checked_at>60000)throw Error('review_confirmation_expired');};
 async function confirm(){if(!candidate||candidate.kind==='clear'||!state.review)return;const selected=clone(candidate);
  await run(async lease=>{if(await slot(lease)||!live())return;validTime(selected);await checkContract();if(!live())return;
   if(selected.kind==='open'){const raw=await rpc('teacher_review_context',{p_user:selected.teacher}),q=parseReviewContext(raw,selected.teacher);if(!live())return;
    if(q.evidence.profile.status!=='pending'||q.open_case||q.application_request!==selected.application||q.application_version!==selected.version||raw.fingerprint!==selected.fingerprint)throw Error('review_evidence_changed');
   }else {const q=parseReviewLookup(await rpc('teacher_review_case',{p_case:selected.case_id}),selected.case_id);if(!live())return;if(!q.found)throw Error('review_evidence_changed');bindCase(q.case,selected);decisionCase(q.case,selected.decision);if(q.case.revision!==selected.revision)throw Error('review_evidence_changed');}
   validTime(selected);if(!live())return;
   const o=reviewOperation(selected.kind==='open'?{kind:'open',teacher:selected.teacher,application:selected.application,version:selected.version,case_id:reviewID(uuid())}:{kind:'decision',teacher:selected.teacher,application:selected.application,version:selected.version,case_id:selected.case_id,request_id:reviewID(uuid()),revision:selected.revision,decision:selected.decision,reason:selected.reason});
   pending(o,false);emit();await lease.put(o);if(!live())return;state.persisted=true;
   const existing=await original(o);if(!live()||existing.found)return;
   validTime(selected);if(!same(await lease.read(),o))throw Error('review_record_changed');if(!live())return;
   // Initial, live explicit confirmation only. There is deliberately no retry API.
   if(o.kind==='open')await rpc('open_teacher_review_case_for_reviewer',{p_actor:actor,p_user:o.teacher,p_application:o.application,p_version:o.version,p_case:o.case_id,p_fingerprint:selected.fingerprint});
   else await rpc('decide_teacher_review_case_for_reviewer',{p_actor:actor,p_case:o.case_id,p_revision:o.revision,p_request:o.request_id,p_decision:o.decision,p_reason:o.reason});
   if(!live())return;await original(o);if(live())state.ready=true;
  });
 }
 async function reviewClear(){await run(async lease=>{candidate=null;state.review=null;const o=await slot(lease);if(!o||!live())return;await checkContract();if(!live())return;const r=await original(o);if(!live()||!r.found)return;candidate={kind:'clear',operation:clone(o),checked_at:now()};state.review={kind:'clear',operation:clone(o)};state.ready=true;});}
 async function confirmClear(){if(candidate?.kind!=='clear')return;const selected=clone(candidate);
  await run(async lease=>{validTime(selected);const o=await slot(lease);if(!live())return;if(!o||!same(o,selected.operation))throw Error('review_record_changed');await checkContract();if(!live())return;const r=await original(o);if(!live()||!r.found)return;validTime(selected);await lease.remove(o);if(!live())return;
   candidate=null;accepted=null;state.record=null;state.persisted=false;facts();state.review=null;state.ready=true;
  });
 }
 function cancel(){if(!live()||state.busy)return false;candidate=null;state.review=null;emit();return true;}
 function invalidate(code='unconfirmed',notify=true){if(!live()||state.busy)return;candidate=null;facts();state.review=null;if(code)state.ready=false;state.error=code?error(Error(code)):'';if(notify)emit();}
 function close(){alive=false;candidate=null;accepted=null;state.record=null;state.persisted=false;facts();state.review=null;state.ready=false;state.busy=false;}
 return {get state(){return clone(state);},load,query:load,reviewOpen,reviewDecision,confirm,reviewClear,confirmClear,cancel,invalidate,close};
}
export function createWebTutorReviewActions(options){
 if(options.preview)return createTutorReviewActions({enabled:false,active:options.active,onChange:options.onChange});
 reviewID(options.actor);
 const scope=reviewScope(options.scope),locks=options.locks??globalThis.navigator?.locks;if(!locks?.request)throw Error('review_storage_unavailable');
 const raw=options.storage??globalThis.localStorage;
 const store=createTutorReviewStore({getItem:k=>raw.getItem(k),setItem:(k,v)=>raw.setItem(k,v),removeItem:k=>raw.removeItem(k)},scope,options.actor,(key,run)=>locks.request(key,{mode:'exclusive'},run));
 return createTutorReviewActions({...options,store});
}
