// Local recovery facts are never a receipt or permission to make a new booking.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fail=()=>{throw Error('booking_storage_unavailable');};
const id=v=>{if(typeof v!=='string'||!uuid.test(v))fail();return v.toLowerCase();};
function fields(value,keys){
 if(!value||typeof value!=='object'||Array.isArray(value)||(Object.getPrototypeOf(value)!==null&&Object.getPrototypeOf(Object.getPrototypeOf(value))!==null))fail();
 const ds=Object.getOwnPropertyDescriptors(value),names=Reflect.ownKeys(ds);
 if(names.length!==keys.length||names.some(k=>typeof k!=='string'||!keys.includes(k)))fail();
 const out={};for(const k of keys){if(!ds[k]||!Object.hasOwn(ds[k],'value'))fail();out[k]=ds[k].value;}return out;
}
export function bookingBackend(scope){
 if(typeof scope!=='string')fail();let u;try{u=new URL(scope);}catch{fail();}
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.pathname!=='/')fail();return u.origin;
}
export function originalBookingArgs(input,owner){
 const a=fields(input,['p_request','p_teacher','p_starts','p_units','p_expected','p_pay_mode','p_student']);
 a.p_request=id(a.p_request);a.p_teacher=id(a.p_teacher);a.p_student=id(a.p_student);
 if(a.p_student!==id(owner)||a.p_teacher===a.p_student||typeof a.p_starts!=='string'||(!Number.isFinite(Date.parse(a.p_starts))||new Date(Date.parse(a.p_starts)).toISOString()!==a.p_starts)||![1,2].includes(a.p_units)||typeof a.p_expected!=='number'||!Number.isFinite(a.p_expected)||a.p_expected<0||(!Number.isSafeInteger(Math.round(a.p_expected*100))||Math.round(a.p_expected*100)/100!==a.p_expected)||!['credits','wallet'].includes(a.p_pay_mode))fail();
 return Object.freeze(a);
}
const same=(a,b)=>Object.keys(a).every(k=>a[k]===b[k]);
export function createWebBookingJournal({scope,storage,locks,active=()=>true}){
 const backend=bookingBackend(scope),get=storage?.getItem,set=storage?.setItem,remove=storage?.removeItem,request=locks?.request;
 if(![get,set,remove,request].every(f=>typeof f==='function'))fail();
 const check=()=>{if(active()!==true||storage.getItem!==get||storage.setItem!==set||storage.removeItem!==remove||locks.request!==request)throw Error('booking_identity_changed');};
 const key=owner=>'til7:web-booking:v1:'+encodeURIComponent(backend)+':'+id(owner);
 const run=(owner,fn,checkpoint=async()=>{},current=()=>true)=>request.call(locks,key(owner),{mode:'exclusive'},async()=>{
  let open=true,accepting=true,tail=Promise.resolve();const sync=()=>{check();if(!open||current()!==true)throw Error('booking_identity_changed');};
  const guard=async()=>{sync();await checkpoint();sync();};
  const read=async()=>{await guard();sync();const text=await get.call(storage,key(owner));await guard();sync();if(text===null)return null;if(typeof text!=='string'||text.length>2048)fail();let value;try{value=JSON.parse(text);}catch{fail();}const r=fields(value,['version','backend','owner','args']);if(r.version!==1||r.backend!==backend||r.owner!==id(owner))fail();return Object.freeze({version:1,backend,owner:id(owner),args:originalBookingArgs(r.args,owner)});};
  const port=work=>{if(!accepting)return Promise.reject(Error('booking_transaction_closed'));const p=tail.then(work,work);tail=p.catch(()=>{});return p;};
  const io=Object.freeze({load:()=>port(read),reserve:input=>{const a=originalBookingArgs(input,owner);return port(async()=>{const old=await read();await guard();sync();if(old&&!same(old.args,a))throw Error('pending_booking_exists');if(!old){await set.call(storage,key(owner),JSON.stringify({version:1,backend,owner:id(owner),args:a}));await guard();sync();}const saved=await read();await guard();sync();if(!saved||!same(saved.args,a))fail();return saved;});},finish:input=>{const a=originalBookingArgs(input,owner);return port(async()=>{const old=await read();await guard();sync();if(old&&!same(old.args,a))throw Error('pending_booking_exists');if(old){await remove.call(storage,key(owner));await guard();sync();}if(await read()!==null)fail();await guard();sync();});}});
  try{await guard();sync();return await fn(io);}finally{accepting=false;await tail;open=false;}
 });
 return{load:owner=>run(owner,io=>io.load()),reserve:(owner,args)=>{const a=originalBookingArgs(args,owner);return run(owner,io=>io.reserve(a));},finish:(owner,args)=>{const a=originalBookingArgs(args,owner);return run(owner,io=>io.finish(a));},execute:run};
}
export function recoveredBooking(args,value){
 if(value===null)return null;
 try{
  const a=originalBookingArgs(args,args.p_student),r=fields(value,['request_id','teacher_id','starts_at','units','expected_price','pay_mode','booking']);
  if(id(r.request_id)!==a.p_request||id(r.teacher_id)!==a.p_teacher||typeof r.starts_at!=='string'||Date.parse(r.starts_at)!==Date.parse(a.p_starts)||r.units!==a.p_units||r.expected_price!==a.p_expected||r.pay_mode!==a.p_pay_mode)fail();
  const b=fields(r.booking,['id','status','starts_at','duration_min']);
  if(!['confirmed','cancelled_by_student','cancelled_by_teacher','cancelled_by_admin','cancelled_late','completed'].includes(b.status)||typeof b.starts_at!=='string'||!Number.isFinite(Date.parse(b.starts_at))||b.duration_min!==(a.p_units===2?50:25))fail();
  // Current lesson time can differ after a legitimate reschedule. Match original facts above.
  return Object.freeze({id:id(b.id),status:b.status,starts_at:b.starts_at,duration_min:b.duration_min});
 }catch{throw Error('booking_result_unknown');}
}
export function bookingAcknowledgement(args,value){
 try{
  const a=originalBookingArgs(args,args.p_student);if(!value||typeof value!=='object'||Array.isArray(value))fail();
  const ds=Object.getOwnPropertyDescriptors(value),r={};for(const k of ['id','status','student_id','teacher_id','starts_at','duration_min']){if(!Object.hasOwn(ds[k]||{},'value'))fail();r[k]=ds[k].value;}
  if(id(r.student_id)!==a.p_student||id(r.teacher_id)!==a.p_teacher||typeof r.starts_at!=='string'||Date.parse(r.starts_at)!==Date.parse(a.p_starts)||r.duration_min!==(a.p_units===2?50:25)||!['confirmed','cancelled_by_student','cancelled_by_teacher','cancelled_by_admin','cancelled_late','completed'].includes(r.status))fail();
  return Object.freeze({id:id(r.id),status:r.status,starts_at:r.starts_at,duration_min:r.duration_min});
 }catch{throw Error('booking_result_unknown');}
}
