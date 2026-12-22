// Disposable loopback test adapter only. No network RTC, hardware or credentials.
import {createWebClassroom as actualClassroom} from './classroom-web.mjs';
import {createClassroomMedia as actualMedia} from './classroom-media.mjs';
const metricsBySource=new Map();
export function createClassroomMedia(o){if(location.hostname!=='127.0.0.1'||window.parent?.til7Journey?.context()?.capabilities?.classroomBoard!==true)throw Error('explicit_local_classroom_required');return actualMedia({...o,getUserMedia:null});}
export async function createWebClassroom(o){
 const host=globalThis.window?.parent?.til7Journey,ctx=host?.context();
 if(location.hostname!=='127.0.0.1'||window===window.parent||ctx?.capabilities?.classroomBoard!==true||ctx.id!==o.actor||ctx.virtualOrigin!=='https://local-journey.example.invalid')throw Error('explicit_local_classroom_required');
 const E=Object.fromEntries(['Reconnecting','SignalReconnecting','Disconnected','TrackSubscribed','TrackUnsubscribed','LocalTrackPublished','LocalTrackUnpublished','ParticipantConnected','ParticipantDisconnected','AudioPlaybackStatusChanged'].map(k=>[k,k])),key=o.actor+':'+o.booking,metrics=metricsBySource.get(key)||{factory:0,connect:0,disconnect:0,camera:0,microphone:0,attach:0,check:0,capture:0,publish:0,unpublish:0,screenStop:0},identity='til7-user-'+o.actor,roomName='til7-lesson-'+o.booking+'-'+'d'.repeat(24);let room;metrics.factory++;metricsBySource.set(key,metrics);
 const bar=document.createElement('aside'),status=document.createElement('p'),pulse=document.createElement('button');bar.id='classroom-local-proof';status.setAttribute('role','status');pulse.type='button';pulse.textContent='三秒后模拟对方状态变化（无媒体）';bar.append(status,pulse);document.getElementById('classroom-local-proof')?.remove();document.getElementById('app').before(bar);
 let selection=null,screenTrack=null;const screenEnabled=ctx.capabilities.classroomScreen===true;
 const report=()=>{status.textContent='本机模拟SDK，不连接媒体服务器或设备 · '+JSON.stringify(metrics);};report();
 pulse.addEventListener('click',()=>{pulse.disabled=true;setTimeout(()=>{if(room&&o.active()){room.remoteParticipants.set('peer',{identity:'til7-user-'+o.peer});room.emit(E.ParticipantConnected);}pulse.disabled=false;},3000);});
 const makeTrack=(kind,source)=>{let stream=null;const nodes=new Set();return {kind,source,mediaStreamTrack:{readyState:'live'},attach(node){metrics.attach++;nodes.add(node);if(source==='screen_share'){for(const track of stream?.getTracks()||[])track.stop();const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;const paint=canvas.getContext('2d');paint.fillStyle='#16382e';paint.fillRect(0,0,960,540);paint.fillStyle='white';paint.font='36px sans-serif';paint.fillText('LOCAL SIMULATED SCREEN',70,200);paint.font='28px sans-serif';paint.fillText('Generated video. No screen capture.',70,270);stream=canvas.captureStream(1);node.srcObject=stream;}report();},detach(){for(const node of nodes)node.srcObject=null;nodes.clear();},stop(){this.mediaStreamTrack.readyState='ended';for(const track of stream?.getTracks()||[])track.stop();}};};
 if(screenEnabled){for(const [label,accept] of [['模拟选择练习画面（无捕获）',true],['模拟取消选屏',false],['模拟浏览器停止共享',null]]){const control=document.createElement('button');control.type='button';control.textContent=label;bar.append(control);control.addEventListener('click',()=>{if(accept===null){if(screenTrack){screenTrack.stop();metrics.screenStop++;void room.localParticipant.unpublishTrack(screenTrack,true);report();}return;}if(!selection)return;const pending=selection;selection=null;if(accept){screenTrack=makeTrack('video','screen_share');pending.resolve([screenTrack]);}else pending.reject(Object.assign(Error('simulated_cancel'),{name:'NotAllowedError'}));});}}
 class LocalRoom{
  constructor(){room=this;this.handlers=new Map();this.name=roomName;this.remoteParticipants=new Map();this.canPlaybackAudio=true;this.localParticipant={identity,trackPublications:new Map(),getTrackPublication:k=>this.localParticipant.trackPublications.get(k),setCameraEnabled:()=>this.enable('camera'),setMicrophoneEnabled:()=>this.enable('microphone'),createScreenTracks:options=>{if(!screenEnabled||options.audio!==false)throw Error('local_screen_disabled');metrics.capture++;report();return new Promise((resolve,reject)=>{selection={resolve,reject};});},publishTrack:async(t,options)=>{metrics.publish++;const p={track:t,source:options.source,isMuted:false};this.localParticipant.trackPublications.set(options.source,p);this.emit(E.LocalTrackPublished,p);report();return p;},unpublishTrack:async t=>{metrics.unpublish++;t.stop();for(const [k,p] of this.localParticipant.trackPublications)if(p.track===t)this.localParticipant.trackPublications.delete(k);this.emit(E.LocalTrackUnpublished,{track:t});report();}};}
  on(k,fn){if(!this.handlers.has(k))this.handlers.set(k,new Set());this.handlers.get(k).add(fn);return this;}
  emit(k,...args){for(const fn of this.handlers.get(k)||[])fn(...args);}
  async connect(){metrics.connect++;report();}
  async disconnect(){metrics.disconnect++;report();this.emit(E.Disconnected);}
  async startAudio(){}
  async enable(kind){metrics[kind]++;const track=makeTrack(kind==='camera'?'video':'audio',kind);const p={track,source:kind,isMuted:false};this.localParticipant.trackPublications.set(kind,p);this.emit(E.LocalTrackPublished,p);report();return p;}
 }
 const config={enabled:true,environment:'isolated',api_origin:ctx.virtualOrigin,server_origin:'wss://isolated.livekit.cloud',screen_share:screenEnabled};
 const fetcher=async(url,init)=>{
  if(![ctx.virtualOrigin+'/classroom/admission',ctx.virtualOrigin+'/classroom/check'].includes(url)||init.method!=='POST'||init.headers.Authorization!=='Bearer '+ctx.token||JSON.stringify(JSON.parse(init.body))!==JSON.stringify({booking_id:o.booking}))throw Error('local_classroom_scope');
  const result=await host.call('/journey/rpc',{name:'my_classroom_context',args:{p_booking:o.booking}},ctx.token),c=result.data;
  if(!o.active()||c.actor!==o.actor||c.peer_id!==o.peer||c.status!=='confirmed'||c.phase!=='lobby')return Response.json({error:'blocked'},{status:403});
  const proof={booking_id:o.booking,identity,room:roomName,ttl_seconds:120};if(url.endsWith('/check')){metrics.check++;report();return Response.json(proof);}
  return Response.json({...proof,server_url:config.server_origin,participant_token:'local.simulated.credential'});
 };
 return actualClassroom({...o,config,screenCaptureSupported:()=>screenEnabled,fetcher,loadSDK:async()=>({Room:LocalRoom,RoomEvent:E,Track:{Source:{Camera:'camera',Microphone:'microphone',ScreenShare:'screen_share',ScreenShareAudio:'screen_share_audio'}},LogLevel:{silent:5},setLogLevel(){}})});
}
