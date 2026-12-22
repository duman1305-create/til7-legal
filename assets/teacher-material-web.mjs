import {createTeacherMaterials,createMaterialStore,materialScope,materialID} from './teacherMaterials.mjs';
// No secrets, object paths or original filenames cross this bridge.
export function createWebTeacherMaterials(options){
 if(options.preview||options.config?.enabled!==true)return createTeacherMaterials();
 const scope=materialScope(options.config,options.backendOrigin);if(!scope)return createTeacherMaterials();
 const locks=options.locks??globalThis.navigator?.locks;if(!locks?.request)throw Error('material_storage_unavailable');
 const raw=options.storage??globalThis.localStorage,actor=options.actor,active=options.active??(()=>true),pending=new Set();let closed=false,serial=0;
 const check=()=>{if(closed||!active())throw Error('material_inactive');};
 const session=async()=>{check();const s=await options.session();check();if(!s||s.actor!==actor||typeof s.token!=='string'||!s.token||s.token.length>8000||!/^[A-Za-z0-9._~+\/-]+=*$/.test(s.token))throw Error('not_authenticated');return s;};
 async function rpc(name,args){
  const abort=new AbortController();pending.add(abort);const timer=setTimeout(()=>abort.abort(),15000),stop=new Promise((_,reject)=>abort.signal.addEventListener('abort',()=>reject(Error('material_result_unknown')),{once:true}));void stop.catch(()=>{});const wait=p=>Promise.race([p,stop]);
  try{const before=await wait(session());check();const v=await wait(options.rpc(name,args));check();const after=await wait(session());check();if(after.token!==before.token)throw Error('not_authenticated');return v;}finally{clearTimeout(timer);pending.delete(abort);}
 }
 async function call(path,r,body){
  const abort=new AbortController();pending.add(abort);const timer=setTimeout(()=>abort.abort(),15000);const stop=new Promise((_,reject)=>{abort.signal.addEventListener('abort',()=>reject(Error('material_result_unknown')),{once:true});});void stop.catch(()=>{});const wait=p=>Promise.race([p,stop]);
  try{const before=await wait(session());check();const receive=path==='receive',fetcher=options.fetcher??fetch;
   const response=await wait(fetcher(options.config.apiOrigin+'/teacher-materials/'+path,{method:'POST',body:receive?body:JSON.stringify({actor,application_request:r.application_request,material_id:r.material_id}),headers:{Authorization:'Bearer '+before.token,'Content-Type':receive?r.media_type:'application/json',...(receive?{'X-Til7-Actor':actor,'X-Til7-Material':r.material_id}:{})},signal:abort.signal,credentials:'omit',cache:'no-store',redirect:'error'}));check();
   if(!response.ok||!/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type')||'')||!response.body){void response.body?.cancel().catch(()=>{});throw Error('material_result_unknown');}
   const reader=response.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let size=0,text='';
   try{for(;;){check();const {value,done}=await wait(reader.read());check();if(done)break;size+=value.byteLength;if(size>32768)throw Error('material_invalid');text+=decoder.decode(value,{stream:true});}text+=decoder.decode();}finally{void reader.cancel().catch(()=>{});}
   const after=await wait(session());check();if(after.token!==before.token)throw Error('not_authenticated');return JSON.parse(text);
  }finally{clearTimeout(timer);pending.delete(abort);}
 }
 const api={context:async()=>{const c=await rpc('teacher_material_client_contract');if(c?.version!==1||c.context!=='my_teacher_material_context'||c.upload_enabled!==false||c.public_files!==false||c.scan_required!==true||c.approval!==false||c.history!=='my_teacher_materials')throw Error('material_contract_unavailable');return rpc('my_teacher_material_context',{p_user:actor});},list:request=>rpc('my_teacher_materials',{p_user:actor,p_request:request}),status:r=>call('status',r),reserve:r=>rpc('reserve_teacher_material',{p_user:actor,p_request:r.application_request,p_version:r.application_version,p_id:r.material_id,p_kind:r.kind,p_media_type:r.media_type,p_byte_size:r.byte_size}),receive:(r,body)=>call('receive',r,body),close:()=>{closed=true;serial++;for(const abort of pending)abort.abort();pending.clear();}};
 if(!materialID(actor))throw Error('material_config_invalid');
 const store=createMaterialStore({getItem:async k=>raw.getItem(k),setItem:async(k,v)=>raw.setItem(k,v),removeItem:async k=>raw.removeItem(k)},scope,actor,(key,run)=>locks.request(key,{mode:'exclusive'},run));
 const controller=createTeacherMaterials({enabled:true,actor,store,api,uuid:options.uuid??(()=>globalThis.crypto.randomUUID()),active,onChange:options.onChange,...(options.now?{now:options.now}:{})});
 return {...controller,get state(){return controller.state;},load:()=>{serial++;return controller.load();},clearSelection:()=>{serial++;controller.clearSelection();},pick:async(kind,file)=>{
  const sequence=++serial;check();if(controller.state.busy||controller.state.record)return;
  controller.clearSelection();if(!file)return;
  try{if(!(file instanceof Blob)||!['photo','qualification'].includes(kind)||!['image/jpeg','image/png','application/pdf'].includes(file.type)||file.size<1||file.size>(kind==='photo'?5242880:8388608)||kind==='photo'&&file.type==='application/pdf')throw Error('material_invalid_file');
   const prefix=new Uint8Array(await file.slice(0,8).arrayBuffer());check();if(sequence!==serial)return;
   const type=prefix.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>prefix[i]===v)?'image/png':prefix.length>=3&&prefix[0]===255&&prefix[1]===216&&prefix[2]===255?'image/jpeg':prefix.length>=8&&/^%PDF-[12]\.[0-9]/.test(String.fromCharCode(...prefix))?'application/pdf':null;
   if(type!==file.type)throw Error('material_invalid_file');controller.select({kind,media_type:file.type,byte_size:file.size,body:new Blob([file],{type:file.type})});
  }catch{if(!closed&&active()&&sequence===serial)controller.select({});}
 }};
}
