import {createLocalVocabulary,VOCABULARY_LIMIT} from './vocabulary.mjs';
import {createProfileProposalSession} from './teacherProfileProposalRuntime.mjs';

export function webVocabularyKey(backend,actor){
 const u=new URL(backend);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.pathname!=='/'||typeof actor!=='string'||!actor||actor.length>200)throw Error('vocabulary_scope');
 return '@til7/web-vocabulary/v1/'+encodeURIComponent(u.origin)+'/'+encodeURIComponent(actor);
}
// Personal browser data only. No RPC, lesson publication, scheduling or progress writes.
export function createWebVocabulary({actor,backendOrigin,storage,resolve,uuid,now=Date.now,active=()=>true,visible=()=>true,onChange=()=>{}}){
 const key=webVocabularyKey(backendOrigin,actor);
 let closed=false,revoked=false,identity=null,off=null,flow=null,sequence=0,pending=0,observed=null;
 const s={frame:0,ready:false,busy:false,error:'',notice:'',cards:[],draft:{front:'',back:'',example:''},editing:null,search:'',revealed:{},practice:null,deleteID:null};
 const allowed=()=>!closed&&!revoked&&active()===true&&visible()===true;
 const emit=()=>{if(!closed){s.frame++;onChange(s);}};
 const clear=()=>{flow?.close();flow=null;s.ready=false;s.cards=[];s.draft={front:'',back:'',example:''};s.editing=null;s.search='';s.revealed={};s.practice=null;s.deleteID=null;};
 function revoke(){if(closed||revoked)return;revoked=true;sequence++;clear();s.error='scope_changed';s.notice='';s.busy=pending>0;emit();}
 function session(){off?.();identity?.close();off=null;identity=null;revoked=false;identity=createProfileProposalSession(resolve().auth,allowed);off=identity.subscribe(revoke);}
 async function authorize(){if(!allowed()||!identity)throw Error('not_authenticated');const v=await identity.session();if(!allowed()||v.actor!==actor||!identity.sessionCurrent(v))throw Error('not_authenticated');return v;}
 const current=(frame)=>allowed()&&frame===s.frame&&!s.busy;
 const matching=()=>{const q=s.search.trim().toLowerCase();return s.cards.filter(c=>!q||[c.front,c.back,c.example].some(v=>v.toLowerCase().includes(q)));};
 const dirty=()=>s.editing!==null||Object.values(s.draft).some(v=>v.length>0);
 async function operation(task){
  const seq=++sequence;s.busy=true;s.error='';s.notice='';pending++;emit();
  try{await task(seq);}catch(e){if(!closed&&seq===sequence&&allowed()){s.error=['vocabulary_conflict','vocabulary_unconfirmed','vocabulary_limit','invalid_vocabulary'].includes(e?.message)?e.message:'vocabulary_unavailable';if(s.error!=='invalid_vocabulary'&&s.error!=='vocabulary_limit')s.ready=false;}}
  finally{pending--;if(!closed){s.busy=pending>0;if(seq===sequence||revoked)emit();}}
 }
 async function load(frame){
  if(closed||!active()||!visible()||s.busy||frame!==s.frame)return;
  await operation(async seq=>{
   clear();revoked=false;if(!identity)session();const who=await authorize();if(seq!==sequence||!allowed())return;
   const valid=()=>allowed()&&seq===sequence&&identity.sessionCurrent(who);
   const getItem=async()=>{if(!valid())throw Error('not_authenticated');const raw=storage.getItem(key);if(raw!==null&&typeof raw!=='string')throw Error('vocabulary_unavailable');observed=raw;return raw;};
   // A later mutation gets its own operation sequence, so bind storage to this flow instead.
   const original=valid;
   const store={getItem,setItem:async(_k,value)=>{
    const target=flow,sessionAtWrite=identity,whoNow=await authorize();
    if(!allowed()||target!==flow||sessionAtWrite!==identity||!identity.sessionCurrent(whoNow))throw Error('not_authenticated');
    if(storage.getItem(key)!==observed)throw Error('vocabulary_conflict');
    try{storage.setItem(key,value);if(storage.getItem(key)!==value)throw Error('vocabulary_unconfirmed');observed=value;}catch{throw Error('vocabulary_unconfirmed');}
   }};
   const c=createLocalVocabulary({actor,storage:store,uuid,now,active:()=>allowed()&&flow===c,onChange:cards=>{if(allowed()&&flow===c)s.cards=cards;}});flow=c;
   await c.load();if(original()&&flow===c){s.ready=true;s.notice='loaded';}
  });
 }
 async function action(kind,frame,id){
  if(kind==='load')return load(frame);
  if(!current(frame)||!s.ready||s.error)return;
  if(kind==='save'){
   if(!s.draft.front.trim()||!s.draft.back.trim())return;
   const draft={...s.draft},edit=s.editing,target=flow;
   return operation(async seq=>{await authorize();if(seq!==sequence||!allowed()||flow!==target)return;const ok=edit?await target.update(edit,draft):await target.add(draft);if(ok&&seq===sequence&&allowed()){s.draft={front:'',back:'',example:''};s.editing=null;s.search='';s.practice=null;s.revealed={};s.deleteID=null;s.notice='saved';}});
  }
  if(kind==='delete-confirm'){
   if(s.deleteID!==id||!s.cards.some(c=>c.id===id))return;const target=flow;
   return operation(async seq=>{await authorize();if(seq!==sequence||!allowed()||flow!==target)return;const ok=await target.remove(id);if(ok&&seq===sequence&&allowed()){s.deleteID=null;s.practice=null;delete s.revealed[id];if(s.editing===id){s.editing=null;s.draft={front:'',back:'',example:''};}s.notice='deleted';}});
  }
  if(kind==='edit'){const card=s.cards.find(c=>c.id===id);if(!card)return;if(dirty())return;s.editing=id;s.draft={front:card.front,back:card.back,example:card.example};s.deleteID=null;}
  else if(kind==='cancel-edit'){s.editing=null;s.draft={front:'',back:'',example:''};}
  else if(kind==='delete')s.deleteID=s.cards.some(c=>c.id===id)?id:null;
  else if(kind==='delete-cancel')s.deleteID=null;
  else if(kind==='reveal'){if(!s.cards.some(c=>c.id===id))return;s.revealed[id]=!s.revealed[id];}
  else if(kind==='practice'){const ids=matching().map(c=>c.id);if(!ids.length)return;s.practice={ids,index:0,revealed:false};}
  else if(kind==='practice-reveal'){if(!s.practice)return;s.practice.revealed=true;}
  else if(kind==='practice-exit')s.practice=null;
  else if(kind==='practice-next'){if(!s.practice)return;if(s.practice.index===s.practice.ids.length-1)s.practice=null;else{s.practice.index++;s.practice.revealed=false;}}
  else if(kind==='practice-back'){if(!s.practice||s.practice.index===0)return;s.practice.index--;s.practice.revealed=false;}
  else return;
  emit();
 }
 try{session();}catch{s.error='vocabulary_unavailable';}
 return {state:s,matching,dirty,get busy(){return pending>0;},action,
  field(name,value,frame){if(!current(frame)||!s.ready||s.error||typeof value!=='string')return;if(name==='search'){if(s.practice||value.length>200)return;s.search=value;}else{if(!Object.hasOwn(s.draft,name)||value.length>500)return;s.draft={...s.draft,[name]:value};}s.notice='';emit();},
  invalidate:revoke,
  close(){if(closed)return;closed=true;sequence++;clear();off?.();identity?.close();off=null;identity=null;},
  limit:VOCABULARY_LIMIT
 };
}
