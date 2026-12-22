// Authenticated self-only reads. No service credentials, persistence, images or writes.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const isMaterialID=v=>typeof v==='string'&&uuid.test(v);
const fail=()=>{throw Error('invalid_material_view_record');};
const exact=(v,n)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===n;
function stamp(v){
 const m=typeof v==='string'&&/^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.(\d{1,6}))?(?:Z|\+00:00)$/.exec(v);
 if(!m)fail();const ms=Date.parse(m[1]+'Z');if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,19)!==m[1])fail();
 return BigInt(ms)*1000n+BigInt((m[2]||'').padEnd(6,'0'));
}
function anchor(v){if(!exact(v,2)||!isMaterialID(v.request_id))fail();stamp(v.prepared_at);return {...v};}
function cmp(a,b){const x=stamp(a.prepared_at),y=stamp(b.prepared_at);return x===y?(a.request_id>b.request_id?1:a.request_id<b.request_id?-1:0):x>y?1:-1;}
function record(v,actor){
 if(!exact(v,10)||v.reviewer_id!==actor||!['request_id','case_id','case_revision','material_id','material_revision'].every(k=>isMaterialID(v[k]))||!Number.isSafeInteger(v.page)||v.page<1||v.page>20||!['prepared','not_sent','server_finished','interrupted'].includes(v.state))fail();
 const at=stamp(v.prepared_at);if(v.state==='prepared'?v.completed_at!==null:stamp(v.completed_at)<at)fail();return {...v};
}
function page(v,b){
 if(!exact(v,5)||v.actor!==b.actor||!Array.isArray(v.items)||v.items.length>20)fail();
 const cutoff=v.cutoff===null?null:anchor(v.cutoff),before=v.before===null?null:anchor(v.before);
 if(b.cutoff!==null&&cutoff?.request_id!==b.cutoff||b.before!==null&&before?.request_id!==b.before||b.before===null&&before!==null||!cutoff&&(before||v.items.length||v.next!==null)||before&&(cmp(before,cutoff)>0||before.request_id===cutoff.request_id&&cmp(before,cutoff)!==0))fail();
 const seen=new Set(),items=[];let last;
 for(const raw of v.items){const j=record(raw,b.actor);if(j.state!=='prepared'||seen.has(j.request_id)||cmp(j,cutoff)>0||j.request_id===cutoff.request_id&&cmp(j,cutoff)!==0||before&&(j.request_id===before.request_id||cmp(j,before)>=0)||last&&cmp(j,last)>=0)fail();seen.add(j.request_id);items.push(j);last=j;}
 let next=null;if(v.next!==null){if(!exact(v.next,3)||items.length!==20||v.next.actor!==b.actor||v.next.cutoff!==cutoff.request_id||v.next.before!==last.request_id)fail();next={...v.next};}
 return {actor:b.actor,cutoff,before,items,next};
}

function receipt(v,actor,id){
 if(!exact(v,3)||v.request_id!==id||typeof v.found!=='boolean'||!v.found&&v.request!==null)fail();
 const row=v.found?record(v.request,actor):null;if(row&&row.request_id!==id)fail();
 return {request_id:id,found:v.found,request:row};
}
function contract(v){if(!exact(v,9)||v.version!==1||v.reconciliation_enabled!==false||v.list!=='my_pending_teacher_material_views'||v.receipt!=='my_teacher_material_view_receipt'||v.page_size!==20||JSON.stringify(v.states)!=='["prepared"]'||v.readonly!==true||v.client_access!=='self_reviewer'||v.image_authority!==false)fail();}
const copy=v=>JSON.parse(JSON.stringify(v));
const blank=()=>({enabled:true,ready:false,busy:false,waiting:false,error:'',items:[],cutoff:null,before:null,next:null,receipt:null,requestInput:''});
const off=()=>({get state(){return {...blank(),enabled:false};},load:async()=>{},query:async()=>{},edit(){},clear(){},close(){}});
export function createWebMaterialReconciliation(options={}){
 if(options.preview||options.config?.enabled!==true)return off();
 const {config,backendOrigin,actor,rpc,session,active=()=>true,onChange=()=>{},subscribeSession,doc=globalThis.document,win=globalThis.window,timeoutMs=15000}=options;
 try{const u=new URL(backendOrigin);if(config.environment!=='isolated'||u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.pathname!=='/'||!isMaterialID(actor)||typeof rpc!=='function'||typeof session!=='function'||!Number.isSafeInteger(timeoutMs)||timeoutMs<1||timeoutMs>15000)throw Error();}catch{return off();}
 let alive=true,generation=0,inFlight=false,controller;let state=blank();
 const visible=()=>doc?.visibilityState!=='hidden',emit=()=>{if(alive&&active())onChange(copy(state));};
 function clear(notify=true){generation++;controller?.abort();state={...blank(),busy:inFlight,waiting:inFlight};if(notify)emit();}
 const hidden=()=>{if(!visible())clear();},hide=()=>clear();
 doc?.addEventListener('visibilitychange',hidden);win?.addEventListener('pagehide',hide);const unsubscribe=subscribeSession?.(()=>clear());
 async function run(task,requestInput=''){
  if(!alive||!active()||!visible()||inFlight)return;
  const own=++generation,ctrl=new AbortController(),expires=performance.now()+timeoutMs;controller=ctrl;inFlight=true;
  state={...blank(),busy:true,requestInput};emit();
  const check=()=>{if(!alive||!active()||!visible()||own!==generation||ctrl.signal.aborted||performance.now()>=expires)throw Error('material_view_read_unavailable');};
  let rejectStop;const stopped=new Promise((_,reject)=>rejectStop=reject),abort=()=>rejectStop(Error('material_view_read_unavailable'));void stopped.catch(()=>{});ctrl.signal.addEventListener('abort',abort,{once:true});const timer=setTimeout(()=>ctrl.abort(),timeoutMs);
  // The actual session/RPC chain retains single-flight until it settles, even after the wait ends.
  const operation=(async()=>{try{
   check();const first=await session();check();if(first?.actor!==actor||typeof first.token!=='string'||!first.token)throw Error('not_authenticated');
   const current=async()=>{const s=await session();check();if(s?.actor!==actor||s.token!==first.token)throw Error('not_authenticated');};
   contract(await rpc('teacher_material_view_client_contract',{}));check();await current();
   const result=await task();check();await current();check();return result;
  }finally{inFlight=false;if(alive){state.busy=false;state.waiting=false;emit();}}})();
  try{const result=await Promise.race([operation,stopped]);check();state={...blank(),...result};}
  catch(e){if(alive&&own===generation&&active())state={...blank(),busy:inFlight,waiting:inFlight,requestInput:/forbidden|permission denied/.test(String(e?.message))||e?.message==='not_authenticated'?'':requestInput,error:/forbidden|permission denied/.test(String(e?.message))?'forbidden':e?.message==='not_authenticated'?'not_authenticated':e?.message==='invalid_material_view_record'?'invalid_material_view_record':'material_view_read_unavailable'};}
  finally{clearTimeout(timer);ctrl.abort();ctrl.signal.removeEventListener('abort',abort);if(controller===ctrl)controller=null;if(alive&&own===generation)emit();}
 }
 async function load(more=false){
  if(!alive||!active()||inFlight||!visible())return;if(more&&!state.next)return;
  const b=more?{...state.next}:{actor,cutoff:null,before:null};
  await run(async()=>{const q=page(await rpc('my_pending_teacher_material_views',{p_actor:actor,p_cutoff:b.cutoff,p_before:b.before}),b);return {...q,ready:true,requestInput:''};});
 }
 async function query(id=state.requestInput){
  if(!alive||!active()||inFlight||!visible())return;
  if(!isMaterialID(id)){clear(false);state.error='invalid_material_view_record';emit();return;}
  await run(async()=>({receipt:receipt(await rpc('my_teacher_material_view_receipt',{p_actor:actor,p_request:id}),actor,id),requestInput:id}),id);
 }
 function edit(value){if(!alive||!active()||!visible()||inFlight)return;clear(false);state.requestInput=typeof value==='string'?value.slice(0,36):'';emit();}
 function close(){if(!alive)return;clear(false);alive=false;state=blank();state.busy=false;state.waiting=false;doc?.removeEventListener('visibilitychange',hidden);win?.removeEventListener('pagehide',hide);if(typeof unsubscribe==='function')unsubscribe();}
 return {get state(){if(alive&&!active())clear(false);return copy(state);},load,query,edit,clear,close};
}
