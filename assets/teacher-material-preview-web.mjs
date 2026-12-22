import {validateMaterialPreviewPNG} from './teacher-material-preview-png.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const finite=new Set(['not_authenticated','forbidden','review_case_not_found','material_not_found','review_case_changed','application_changed','review_manifest_changed','material_view_not_ready','material_view_rate_limited','teacher_material_view_busy','teacher_material_view_disabled']);
const off=()=>({get state(){return {enabled:false,busy:false,error:'',src:'',metadata:null};},view:async()=>{},clear(){},close(){}});
export function createWebMaterialPreview(options={}){
 if(options.preview||options.config?.enabled!==true)return off();
 const {config,actor,session,active=()=>true,onChange=()=>{},fetcher=globalThis.fetch,urls=globalThis.URL,doc=globalThis.document,win=globalThis.window,subscribeSession,timeoutMs=15000}=options;
 let origin;try{const u=new URL(config.apiOrigin);if(config.environment!=='isolated'||u.protocol!=='https:'||u.origin!==config.apiOrigin||!uuid.test(actor)||typeof session!=='function'||!Number.isSafeInteger(timeoutMs)||timeoutMs<1||timeoutMs>15000)throw Error();origin=u.origin;}catch{return off();}
 let alive=true,serial=0,controller,timer,retire;const state={enabled:true,busy:false,error:'',src:'',metadata:null},snapshot=()=>({...state,metadata:state.metadata?{...state.metadata}:null}),emit=()=>{if(alive&&active())onChange(snapshot());};
 function clear(notify=true){serial++;controller?.abort();controller=null;clearTimeout(timer);clearTimeout(retire);if(state.src)urls.revokeObjectURL(state.src);state.src='';state.metadata=null;state.busy=false;state.error='';if(notify)emit();}
 const hidden=()=>{if(doc?.visibilityState==='hidden')clear();},hide=()=>clear();doc?.addEventListener('visibilitychange',hidden);win?.addEventListener('pagehide',hide);const unsubscribe=subscribeSession?.(()=>clear());
 async function view(c,m,page=1){
  if(!alive||!active()||state.busy)return;clear(false);const generation=serial,ctrl=new AbortController();controller=ctrl;const expires=performance.now()+timeoutMs;
  const check=()=>{if(!alive||!active()||generation!==serial||ctrl.signal.aborted||doc?.visibilityState==='hidden'||performance.now()>=expires)throw Error('material_view_unavailable');};
  let rejectStop;const stopped=new Promise((_,reject)=>rejectStop=reject),abort=()=>rejectStop(Error('material_view_unavailable'));void stopped.catch(()=>{});ctrl.signal.addEventListener('abort',abort,{once:true});timer=setTimeout(()=>ctrl.abort(),timeoutMs);
  const operationTimer=timer,wait=p=>Promise.race([p,stopped]);let bytes,reader,response;const chunks=[];
  state.busy=true;emit();
  try{
   if(!c||c.state!=='open'||!c.current||!m||!c.evidence?.materials?.some(x=>x.id===m.id&&x.revision===m.revision)||!['ready','accepted','needs_changes'].includes(m.state)||![c.id,c.revision,m.id,m.revision].every(v=>uuid.test(v))||!Number.isSafeInteger(page)||page<1||page>20||m.media_type!=='application/pdf'&&page!==1)throw Error('material_view_not_ready');
   const input={actor,case_id:c.id,case_revision:c.revision,material_id:m.id,material_revision:m.revision,page};check();const first=await wait(session());check();if(first?.actor!==actor||typeof first.token!=='string'||!first.token)throw Error('not_authenticated');
   const current=async()=>{const s=await wait(session());check();if(s?.actor!==actor||s.token!==first.token)throw Error('not_authenticated');};
   const pending=Promise.resolve(fetcher(origin+'/teacher-materials/preview',{method:'POST',headers:{Authorization:'Bearer '+first.token,'Content-Type':'application/json'},body:JSON.stringify(input),signal:ctrl.signal,credentials:'omit',cache:'no-store',redirect:'error'}));void pending.then(r=>{if(ctrl.signal.aborted&&!r.body?.locked)void r.body?.cancel().catch(()=>{});},()=>{});response=await wait(pending);check();await current();
   if(response.status!==200){if([401,403].includes(response.status))throw Error(response.status===401?'not_authenticated':'forbidden');if(response.status===409)throw Error('review_case_changed');throw Error(response.status===429?'material_view_rate_limited':'material_view_unavailable');}
   const h=response.headers,number=(name,max)=>{const s=h.get('X-Til7-'+name);if(!/^[1-9]\d*$/.test(s||''))throw Error('material_view_unavailable');const n=Number(s);if(!Number.isSafeInteger(n)||n>max)throw Error('material_view_unavailable');return n;};
   if(h.get('content-type')!=='image/png'||h.get('cache-control')!=='no-store')throw Error('material_view_unavailable');
   for(const [name,key] of [['Case','case_id'],['Case-Revision','case_revision'],['Material','material_id'],['Material-Revision','material_revision']])if(h.get('X-Til7-'+name)!==input[key])throw Error('review_case_changed');
   const metadata={...input,page:number('Page',20),page_count:number('Pages',20),width:number('Width',1600),height:number('Height',1600)};if(metadata.page!==page||page>metadata.page_count)throw Error('material_view_unavailable');
   const declared=h.get('content-length');if(!/^[1-9]\d*$/.test(declared||'')||Number(declared)>10300000)throw Error('material_view_unavailable');reader=response.body?.getReader();if(!reader)throw Error('material_view_unavailable');let size=0;
   while(true){const {done,value}=await wait(reader.read());check();if(done)break;if(!(value instanceof Uint8Array)||size+value.length>Number(declared))throw Error('material_view_unavailable');size+=value.length;chunks.push(value);}
   if(size!==Number(declared))throw Error('material_view_unavailable');bytes=new Uint8Array(size);let pos=0;for(const chunk of chunks){bytes.set(chunk,pos);pos+=chunk.length;}
   await wait(validateMaterialPreviewPNG(bytes,metadata.width,metadata.height,{check,signal:ctrl.signal}));check();await current();check();const blob=new Blob([bytes],{type:'image/png'});state.src=urls.createObjectURL(blob);state.metadata=metadata;retire=setTimeout(()=>clear(),60000);
  }catch(e){if(alive&&generation===serial&&active()){state.error=finite.has(e?.message)?e.message:'material_view_unavailable';}}
  finally{if(reader)void reader.cancel().catch(()=>{});else if(response?.body&&!response.body.locked)void response.body.cancel().catch(()=>{});bytes?.fill(0);for(const c of chunks)c.fill(0);clearTimeout(operationTimer);ctrl.abort();ctrl.signal.removeEventListener('abort',abort);if(generation===serial){controller=null;state.busy=false;emit();}}
 }
 function close(){if(!alive)return;clear(false);alive=false;doc?.removeEventListener('visibilitychange',hidden);win?.removeEventListener('pagehide',hide);if(typeof unsubscribe==='function')unsubscribe();}
 return {get state(){return snapshot();},view,clear,close};
}
