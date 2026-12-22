// SDK is injected; importing this module never connects or requests devices.
const records=new Set();
export function classroomMediaBusy(){return [...records].some(r=>r.work.size>0||r.cleaning||r.failed);}
export function createLivekitTransport({sdk,peer,active=()=>true,onChange=()=>{},onSettled=()=>{},targets=()=>({}),screenShare=()=>false,screenCaptureSupported=()=>globalThis.isSecureContext===true&&typeof globalThis.navigator?.mediaDevices?.getDisplayMedia==='function'}){
 const {Room,RoomEvent:E,Track,LogLevel,setLogLevel}=sdk;setLogLevel(LogLevel.silent);
 let record=null;
 const state={camera:'off',microphone:'off',error:'',peerPresent:false,audioBlocked:false,screen:'off',screenError:'',peerScreen:false,screenEnabled:false,screenSupported:false,busy:false};
 const allowed=()=>{try{return screenShare()===true;}catch{return false;}};
 const supported=()=>{try{return screenCaptureSupported()===true;}catch{return false;}};
 const busy=r=>!!r&&(r.work.size>0||!!r.cleaning||r.failed);
 const publish=()=>{state.busy=busy(record);if(!state.busy&&state.screen==='stopping')state.screen='off';state.screenEnabled=allowed();state.screenSupported=supported();if(active())onChange({...state});};
 function notify(){publish();onSettled();}
 function work(r,run){const token={promise:null};r.work.add(token);publish();let task;try{task=Promise.resolve(run());}catch(e){task=Promise.reject(e);}token.promise=task.finally(()=>{r.work.delete(token);notify();});return token.promise;}
 function detach(r){for(const t of r.tracks.keys())try{t.detach();}catch{}r.attached.clear();}
 function stopLocal(r){for(const pub of r.room.localParticipant.trackPublications.values())try{pub.track?.stop();}catch{}for(const t of r.locals)try{t.stop();}catch{}}
 const keyFor=(source,local)=>source===Track.Source.ScreenShare?(local?'localScreen':'remoteScreen'):source===Track.Source.Camera?(local?'local':'remote'):source===Track.Source.Microphone&&!local?'audio':null;
 function attach(){const r=record;if(!r||r.closed||!active())return;const nodes=targets();
  for(const [t,source] of r.tracks){const local=r.locals.has(t),key=keyFor(source,local),node=key&&nodes[key];if(!node)continue;if(r.attached.get(t)===node)continue;
   try{t.detach();if(local)node.muted=true;node.autoplay=true;node.playsInline=true;t.attach(node);r.attached.set(t,node);}catch{if(state.error!=='media_failed'){state.error='media_failed';queueMicrotask(publish);}}
  }
 }
 async function cleanup(r){if(r.cleaning)return r.cleaning;
  r.closed=true;r.shareVersion++;detach(r);stopLocal(r);state.camera='off';state.microphone='off';state.screen='off';state.peerScreen=false;state.peerPresent=false;state.audioBlocked=false;
  const hadWork=r.work.size>0;
  r.cleaning=Promise.resolve().then(async()=>{let failure;try{await r.room.disconnect(true);}catch(e){failure=e;}
   // A browser chooser is not cancellable by a UI timeout. Keep its lease until
   // the actual SDK work and late-track disposal have finished.
   await Promise.allSettled([...r.work].map(t=>t.promise));detach(r);stopLocal(r);
   if(failure)throw failure;if(hadWork)await r.room.disconnect(true);
   r.failed=false;if(record===r)record=null;records.delete(r);
  }).catch(e=>{r.failed=true;throw e;}).finally(()=>{r.cleaning=null;detach(r);stopLocal(r);notify();});
  publish();return r.cleaning;
 }
 async function connect(grant,event,signal){
  if(record||[...records].some(r=>r.closed&&(r.cleaning||r.work.size||r.failed))){const previous=record||[...records].find(r=>r.closed&&(r.cleaning||r.work.size||r.failed));throw Object.assign(Error('cleanup_failed'),previous?{cleanupHandle:{disconnect:()=>previous.cleanup()}}:{});}
  if(signal.aborted||!active())throw Error('aborted');
  state.error='';state.camera='off';state.microphone='off';state.screen='off';state.screenError='';state.peerPresent=false;state.peerScreen=false;state.audioBlocked=false;
  const room=new Room({adaptiveStream:true,dynacast:true,reconnectPolicy:{nextRetryDelayInMs:()=>null},disconnectOnPageLeave:true,stopLocalTrackOnUnpublish:true});
  const r={room,event,closed:false,cleaning:null,failed:false,work:new Set(),tracks:new Map(),locals:new Set(),attached:new Map(),shareVersion:0};r.cleanup=()=>cleanup(r);record=r;records.add(r);publish();
  const participant=room.localParticipant,unpublish=participant.unpublishTrack.bind(participant);
  // The SDK also calls this method when the browser's own Stop button fires.
  // Track that original Promise, including the negotiation after its early event.
  participant.unpublishTrack=(...args)=>{const pending=work(r,()=>unpublish(...args));void pending.catch(()=>{if(!r.closed)event('interrupted');});return pending;};
  const interrupted=()=>{if(!r.closed)event('interrupted');};
  const add=(track,source,local=false)=>{if(!track)return;if(r.closed||!active()){if(local)track.stop();return;}
   if(!keyFor(source,local)||source===Track.Source.ScreenShare&&!allowed()){if(local&&source!==Track.Source.Microphone)track.stop();return;}
   r.tracks.set(track,source);if(local)r.locals.add(track);if(source===Track.Source.ScreenShare&&!local)state.peerScreen=true;attach();publish();};
  const remove=track=>{if(record!==r||r.closed){try{track?.detach();}catch{}return;}const source=r.tracks.get(track),local=r.locals.has(track);track?.detach();r.tracks.delete(track);r.locals.delete(track);r.attached.delete(track);if(source===Track.Source.ScreenShare){if(local)state.screen=r.work.size?'stopping':'off';else state.peerScreen=false;}publish();};
  room.on(E.Reconnecting,interrupted).on(E.SignalReconnecting,interrupted).on(E.Disconnected,interrupted);
  room.on(E.TrackSubscribed,(track,pub,participant)=>{if(r.closed||!active())return;if(participant.identity!=='til7-user-'+peer){event('ended');return;}add(track,pub?.source??track.source);});
  room.on(E.TrackUnsubscribed,remove);
  room.on(E.LocalTrackPublished,pub=>add(pub.track,pub.source??pub.track?.source,true));
  room.on(E.LocalTrackUnpublished,pub=>remove(pub.track));
  const participants=()=>{if(r.closed)return;state.peerPresent=[...room.remoteParticipants.values()].some(p=>p.identity==='til7-user-'+peer);if([...room.remoteParticipants.values()].some(p=>p.identity!=='til7-user-'+peer))event('ended');publish();};
  room.on(E.ParticipantConnected,participants).on(E.ParticipantDisconnected,participants);
  room.on(E.AudioPlaybackStatusChanged,()=>{if(r.closed)return;state.audioBlocked=!room.canPlaybackAudio;publish();});
  const abort=()=>{void cleanup(r).catch(()=>{});};signal.addEventListener('abort',abort,{once:true});
  try{await work(r,()=>room.connect(grant.server_url,grant.participant_token,{autoSubscribe:true,maxRetries:0}));
   if(signal.aborted||r.closed||!active())throw Error('aborted');if(room.name!==grant.room||room.localParticipant.identity!==grant.identity)throw Error('blocked');participants();if(r.closed)throw Error('blocked');
   return {disconnect:async()=>{signal.removeEventListener('abort',abort);await cleanup(r);}};
  }catch(e){signal.removeEventListener('abort',abort);try{await cleanup(r);}catch{throw Object.assign(Error('cleanup_failed'),{cleanupHandle:{disconnect:()=>cleanup(r)}});}throw Error(e?.message==='blocked'?'blocked':'network');}
 }
 async function toggle(kind){const r=record;if(!r||r.closed||!active()||!['camera','microphone'].includes(kind)||busy(r))return;
  return work(r,async()=>{const source=kind==='camera'?Track.Source.Camera:Track.Source.Microphone,pub=r.room.localParticipant.getTrackPublication(source),turnOn=!pub?.track||pub.isMuted;state[kind]='pending';state.error='';publish();
   try{if(turnOn){const p=await(kind==='camera'?r.room.localParticipant.setCameraEnabled(true):r.room.localParticipant.setMicrophoneEnabled(true));if(r.closed||record!==r||!active()){p?.track?.stop();stopLocal(r);return;}if(p?.track){r.tracks.set(p.track,source);r.locals.add(p.track);attach();}state[kind]='on';}
    else{pub.track.stop();try{await r.room.localParticipant.unpublishTrack(pub.track,true);}catch{stopLocal(r);r.event('interrupted');throw Error('media_failed');}if(r.closed||record!==r||!active())return;state[kind]='off';}
   }catch(e){if(!r.closed&&record===r&&active()){state[kind]='off';state.error=({NotAllowedError:'permission_denied',NotFoundError:'device_missing',NotReadableError:'device_busy'})[e?.name]||'media_failed';}}
  });
 }
 async function share(enabled){const r=record;if(!r||r.closed||!active())return;
  if(!enabled){r.shareVersion++;for(const t of r.locals)if(t.source===Track.Source.ScreenShare)t.stop();const tracks=[...r.tracks].filter(([t,s])=>r.locals.has(t)&&s===Track.Source.ScreenShare).map(([t])=>t);for(const t of tracks)t.stop();state.screen=r.work.size?'stopping':'off';publish();if(!tracks.length)return;
   return work(r,async()=>{try{for(const t of tracks)await r.room.localParticipant.unpublishTrack(t,true);}catch{if(!r.closed){state.screenError='screen_failed';r.event('interrupted');}}finally{for(const t of tracks){t.detach();r.tracks.delete(t);r.locals.delete(t);r.attached.delete(t);}if(record===r&&!r.closed){state.screen=r.work.size>1?'stopping':'off';publish();}}});
  }
  if(!allowed()||busy(r)||state.screen==='on')return;if(!supported()||typeof r.room.localParticipant.createScreenTracks!=='function'){state.screenError='screen_unsupported';publish();return;}
  const version=++r.shareVersion,current=()=>record===r&&!r.closed&&active()&&allowed()&&r.shareVersion===version;
  state.screen='pending';state.screenError='';
  return work(r,async()=>{let captured=[],success=false;try{
    // Invoke capture synchronously inside the user's click; never await an RPC first.
    if(!current())return;captured=await r.room.localParticipant.createScreenTracks({audio:false});
    if(!Array.isArray(captured))throw Error('invalid_capture');for(const t of captured)r.locals.add(t);
    if(!current())return;
    if(captured.length!==1||captured[0]?.kind!=='video'||captured[0]?.source!==Track.Source.ScreenShare)throw Error('invalid_capture');
    const track=captured[0];if(track.mediaStreamTrack?.readyState==='ended')return;
    const publication=await r.room.localParticipant.publishTrack(track,{source:Track.Source.ScreenShare});
    if(!current()||track.mediaStreamTrack?.readyState==='ended'||r.room.localParticipant.getTrackPublication(Track.Source.ScreenShare)?.track!==track)return;
    if(publication?.track!==track||publication.source!==Track.Source.ScreenShare)throw Error('invalid_publication');r.tracks.set(track,Track.Source.ScreenShare);attach();state.screen='on';success=true;
   }catch(e){if(current())state.screenError=({NotAllowedError:'screen_denied',AbortError:'screen_cancelled',NotReadableError:'screen_system_denied',TypeError:'screen_unsupported',DeviceUnsupportedError:'screen_unsupported'})[e?.name]||'screen_failed';}
   finally{if(!success||!current()){for(const t of Array.isArray(captured)?captured:[])try{t.stop();t.detach();if(r.tracks.has(t)||r.room.localParticipant.getTrackPublication(Track.Source.ScreenShare)?.track===t)await r.room.localParticipant.unpublishTrack(t,true);r.tracks.delete(t);r.locals.delete(t);r.attached.delete(t);}catch{if(!r.closed)r.event('interrupted');}if(record===r&&!r.closed)state.screen='off';}publish();}
  });
 }
 async function startAudio(){const r=record;if(!r||r.closed||!active()||busy(r))return;return work(r,async()=>{try{await r.room.startAudio();if(r===record&&!r.closed){state.audioBlocked=!r.room.canPlaybackAudio;publish();}}catch{if(r===record&&!r.closed){state.error='audio_failed';publish();}}});}
 return {connect,toggle,share,startAudio,attach,state,close:async()=>{if(record)await cleanup(record);}};
}
