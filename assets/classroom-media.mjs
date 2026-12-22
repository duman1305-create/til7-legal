// Local device preview only: no recording, upload, remote participant or RTC transport.
export function createClassroomMedia({getUserMedia,active=()=>true,onChange=()=>{},onVideo=()=>{}}){
 let alive=true,generation=0;const streams={},state={camera:'off',microphone:'off'},live=()=>alive&&active();
 const stop=stream=>stream?.getTracks().forEach(t=>t.stop()),publish=()=>{if(live())onChange({...state});};
 function attach(){onVideo(streams.camera||null);}
 function clear(){generation++;for(const k of ['camera','microphone']){stop(streams[k]);delete streams[k];state[k]='off';}onVideo(null);publish();}
 async function toggle(kind){if(!['camera','microphone'].includes(kind)||!live())return;if(state[kind]==='pending')return;if(streams[kind]){stop(streams[kind]);delete streams[kind];state[kind]='off';attach();publish();return;}if(!getUserMedia){state[kind]='unsupported';publish();return;}const g=generation;state[kind]='pending';publish();try{const stream=await getUserMedia(kind==='camera'?{video:{width:{ideal:640},height:{ideal:360}},audio:false}:{audio:true,video:false});if(!live()||g!==generation){stop(stream);return;}const tracks=kind==='camera'?stream.getVideoTracks():stream.getAudioTracks();if(!tracks.length){stop(stream);state[kind]='missing';publish();return;}streams[kind]=stream;state[kind]='on';for(const t of tracks)t.onended=()=>{if(live()&&streams[kind]===stream){stop(stream);delete streams[kind];state[kind]='ended';attach();publish();}};attach();publish();}catch(e){if(live()&&g===generation){state[kind]=({NotAllowedError:'denied',NotFoundError:'missing',NotReadableError:'busy'})[e?.name]||'failed';publish();}}}
 return {state,toggle,attach,clear,close:()=>{alive=false;clear();}};
}
