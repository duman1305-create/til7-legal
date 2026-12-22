// Explicit preview only: demo IDs never enter the formal core, storage, or mutations.
// Account/backend/booking-bound recovery. Never automatically retries a mutation.
function previewCore({rpc,userId,bookingId,namespace='til7',storage=null,preview=false,onChange=()=>{},uuid=()=>crypto.randomUUID(),targetRequest='',active=()=>true}){
 let alive=true;const live=()=>alive&&active();const key='til7.reschedule.v1:'+encodeURIComponent(namespace)+':'+userId+':'+bookingId;
 const state={targetRequest,snapshot:null,slots:[],offset:0,selected:'',review:null,busy:false,error:'',pending:null,storageBlocked:false};
 const notify=()=>{if(live())onChange({...state});};
 const clear=()=>{storage?.removeItem(key);state.pending=null;};
 const save=p=>{storage?.setItem(key,JSON.stringify(p));state.pending=p;};
 try{const p=JSON.parse(storage?.getItem(key)||'null');if(p&&p.args?.p_actor===userId&&p.args?.p_booking===bookingId&&['request_reschedule','respond_reschedule'].includes(p.name)&&typeof p.args.p_request==='string')state.pending=p;else if(p){state.storageBlocked=true;state.error='storage_failed';}}catch{state.storageBlocked=true;state.error='storage_failed';}
 async function inspect(){if(state.busy||!live())return;state.busy=true;state.error='';notify();try{
  const data=await rpc('my_reschedules',{p_booking:bookingId,p_actor:userId});if(!live())return;
  if(!data?.booking||data.booking.id!==bookingId||!Array.isArray(data.requests))throw Error('service_unavailable');state.snapshot=data;state.review=null;
  if(state.pending){const r=data.requests.find(r=>r.id===state.pending.args.p_request);if(r&&(state.pending.name==='request_reschedule'||r.status!=='pending'))clear();}
 }catch(e){if(live())state.error=e.message||'service_unavailable';}finally{if(live()){state.busy=false;if(state.storageBlocked)state.error='storage_failed';notify();}}}
 async function slots(offset=state.offset){if(targetRequest||state.busy||state.pending||!live()||!state.snapshot)return;state.busy=true;state.error='';state.review=null;state.selected='';notify();try{
  const from=new Date(Date.now()+offset*7*86400000),to=new Date(from.getTime()+7*86400000);
  const data=await rpc('reschedule_slots',{p_booking:bookingId,p_actor:userId,p_from:from.toISOString(),p_to:to.toISOString()});if(live()){state.slots=(data||[]).map(r=>r.slot);state.offset=offset;}
 }catch(e){if(live()){state.error=e.message||'service_unavailable';state.slots=[];}}finally{if(live()){state.busy=false;if(state.storageBlocked)state.error='storage_failed';notify();}}}
 function select(value){if(!live()||targetRequest||state.busy||state.pending)return;if(!state.slots.includes(value))return;state.selected=value;state.review=null;notify();}
 function review(decision='',id=''){if(!live()||state.busy||state.pending||state.storageBlocked||!state.snapshot||targetRequest&&(!decision||id!==targetRequest))return;
  if(!decision){if(!state.snapshot.eligible||!state.selected||state.snapshot.requests.some(r=>r.status==='pending'))return;state.review={name:'request_reschedule',args:{p_booking:bookingId,p_actor:userId,p_new:state.selected,p_original:state.snapshot.booking.starts_at,p_request:uuid()}};}
  else{const r=state.snapshot.requests.find(r=>r.id===id&&r.status==='pending');if(!r||!['accepted','declined','withdrawn'].includes(decision)||(decision==='withdrawn')!==(r.requester_id===userId))return;state.review={name:'respond_reschedule',args:{p_booking:bookingId,p_actor:userId,p_request:id,p_decision:decision},new_start:r.new_start};}notify();
 }
 async function send(retry=false){const p=retry?state.pending:state.review;if(!p||state.busy||state.storageBlocked||!live()||targetRequest&&(p.name!=='respond_reschedule'||p.args.p_request!==targetRequest))return;if(preview){state.error='preview_read_only';notify();return;}
  // Persist before network; an unavailable store blocks submission rather than losing recovery.
  try{save(p);}catch{state.error='storage_failed';notify();return;}
  state.busy=true;state.error='';notify();try{const data=await rpc(p.name,p.args);if(!live())return;if(!data?.booking||data.booking.id!==bookingId||!Array.isArray(data.requests))throw Error('invalid_response');state.snapshot=data;clear();state.review=null;state.selected='';state.slots=[];}
  catch(e){if(!live())return;const m=String(e.message||'');state.error=m;const known=['forbidden','slot_unavailable','reschedule_pending','reschedule_changed','reschedule_cutoff','not_reschedulable','request_conflict','invalid_request','invalid_decision','no_teacher_overlap','no_student_overlap'];const code=known.find(c=>m.includes(c));if(code){state.error=code;try{clear();}catch{}state.review=null;}else state.error='result_unknown';}
  finally{if(live()){state.busy=false;if(state.storageBlocked)state.error='storage_failed';notify();}}}
 return {state,start:async()=>{await inspect();if(!targetRequest&&!state.pending&&state.snapshot?.eligible)await slots();},inspect,slots,select,review,send,reset:()=>{if(live()&&!state.busy&&!state.pending){state.selected='';state.review=null;notify();}},close:()=>{alive=false;}};
}

export const createPreviewRescheduler=options=>previewCore({...options,preview:true,storage:null});
