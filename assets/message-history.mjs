// Read-only cursor history. Realtime is an invalidation signal, never trusted as message content.
function timestamp(value){
 const date=new Date(value);if(!Number.isFinite(date.getTime()))throw new Error('invalid_message_page');
 const fraction=String(value).match(/\.(\d+)(?:Z|[+-]\d\d:?\d\d)$/)?.[1]||'';
 return date.toISOString().slice(0,19)+'.'+fraction.padEnd(6,'0').slice(0,6);
}
export const compareMessages=(a,b)=>{const x=timestamp(a.created_at),y=timestamp(b.created_at);return x<y?-1:x>y?1:a.id<b.id?-1:a.id>b.id?1:0;};
export function mergeMessages(before,items){return [...new Map([...before,...items].map(m=>[m.id,m])).values()].sort(compareMessages);}
export function createMessageHistory({rpc,userId,peer,onChange=()=>{},subscribe,onEvent=()=>{}}){
 const state={items:[],hasOlder:false,cursor:null,ready:!peer,busy:false,error:'',status:'connecting',needsSync:false};
 let closed=false,active=false,wanted=false,stop=()=>{};
 const publish=()=>{if(!closed)onChange({...state,items:[...state.items]});};
 function page(value){
  if(!Array.isArray(value?.items)||value.items.length>100||typeof value.has_more!=='boolean')throw new Error('invalid_message_page');
  for(const m of value.items)if(typeof m.id!=='string'||typeof m.body!=='string'||!((m.sender_id===userId&&m.recipient_id===peer)||(m.sender_id===peer&&m.recipient_id===userId)))throw new Error('invalid_message_page');
  const items=mergeMessages([],value.items);
  if(value.has_more&&!items.length)throw new Error('invalid_message_page');
  return {...value,items};
 }
 async function query(direction,cursor=null){return page(await rpc('workspace_message_page',{p_peer:peer,p_cursor:cursor?.at||null,p_cursor_id:cursor?.id||null,p_direction:direction,p_limit:50}));}
 const cursorOf=m=>m?{at:m.created_at,id:m.id}:null;
 async function run(kind){
  if(closed||!peer)return;
  if(active){if(kind==='sync')wanted=true;return;}
  if(kind==='older'&&(!state.ready||!state.hasOlder))return;
  active=true;state.busy=true;state.error='';publish();
  try{
   if(!state.ready){
    const data=await query('older');if(closed)return;
    state.items=data.items;state.cursor=cursorOf(data.items[0]);state.hasOlder=data.has_more;state.ready=true;
   }else if(kind==='older'){
    const data=await query('older',state.cursor);if(closed)return;
    state.items=mergeMessages(state.items,data.items);state.cursor=cursorOf(data.items[0])||state.cursor;state.hasOlder=data.has_more;
   }else{
    // Query forward from the last known message, preserving older loaded history and gaps.
    for(let n=0;n<10;n++){
     const newest=state.items.at(-1),data=await query(newest?'newer':'older',cursorOf(newest));if(closed)return;
     state.items=mergeMessages(state.items,data.items);
     if(!newest){state.cursor=cursorOf(data.items[0]);state.hasOlder=data.has_more;state.needsSync=false;break;}
     state.needsSync=data.has_more;publish();if(!data.has_more){const recent=await query('older');if(closed)return;state.items=mergeMessages(state.items,recent.items);break;}
    }
   }
  }catch{if(!closed)state.error='message_sync_failed';}
  finally{active=false;if(!closed){state.busy=false;publish();if(wanted){wanted=false;void run('sync');}}}
 }
 function invalidate(payload){
  if(closed)return;const m=payload?.new;
  if(!m||![m.sender_id,m.recipient_id].includes(userId))return;
  onEvent();if([m.sender_id,m.recipient_id].includes(peer)){
   // An UPDATE or late commit can sort before our newest cursor. Fetch that row by ID.
   if(m.id)void rpc('workspace_message_get',{p_id:m.id}).then(item=>{
    if(closed||!item)return;const found=page({items:[item],has_more:false});state.items=mergeMessages(state.items,found.items);publish();
   }).catch(()=>{if(!closed){state.error='message_sync_failed';publish();}});
   void run('sync');
  }
 }
 function connect(){
  try{stop=subscribe?.(userId,invalidate,status=>{if(closed)return;state.status=status;publish();if(status==='connected')void run('sync');})||(()=>{});}
  catch{state.status='offline';publish();}
 }
 return {state,start:async()=>{connect();await run('sync');},older:()=>run('older'),refresh:()=>run('sync'),close(){closed=true;wanted=false;stop();}};
}
export function subscribeMessageChanges(client,userId,onEvent,onStatus){
 let closed=false;const channel=client.channel('til7-messages-'+userId);
 for(const event of ['INSERT','UPDATE'])for(const column of ['sender_id','recipient_id'])channel.on('postgres_changes',{event,schema:'public',table:'workspace_messages',filter:column+'=eq.'+userId},payload=>{if(!closed)onEvent(payload);});
 channel.subscribe(status=>{if(!closed)onStatus(status==='SUBSCRIBED'?'connected':['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(status)?'offline':'connecting');});
 return ()=>{closed=true;void client.removeChannel(channel).catch(()=>{});};
}
