import {createClassroomConnection} from './classroom-connection.mjs';
import {createClassroomAdmission,createClassroomCheck} from './classroom-admission.mjs';
import {createLivekitTransport} from './classroom-livekit.mjs';
export async function createWebClassroom({config,booking,actor,peer,session,active,onChange,onMedia,onSettled,screenCaptureSupported,targets,fetcher=fetch,loadSDK=()=>import('./vendor/livekit-client.mjs')}){
 if(config?.enabled!==true||config.environment!=='isolated')return null;
 const originalActive=active,signature=JSON.stringify([config.enabled,config.environment,config.api_origin,config.server_origin,config.screen_share]);active=()=>originalActive()&&JSON.stringify([config.enabled,config.environment,config.api_origin,config.server_origin,config.screen_share])===signature;
 try{
  const endpoint=new URL(config.api_origin),server=new URL(config.server_origin);
  if(endpoint.protocol!=='https:'||endpoint.pathname!=='/'||endpoint.search||endpoint.hash||endpoint.username||endpoint.password||endpoint.origin!==config.api_origin||server.protocol!=='wss:'||!(server.hostname.endsWith('.livekit.cloud')||config.rtc_self_hosted===true)||server.origin!==config.server_origin||server.pathname!=='/'||server.username||server.password)throw Error('invalid_classroom_config');
  const options={serverOrigin:server.origin,booking,actor,session,fetcher};
  const authorize=createClassroomAdmission({...options,endpoint:endpoint.origin+'/classroom/admission'}),verify=createClassroomCheck({...options,endpoint:endpoint.origin+'/classroom/check'});
  const sdk=await loadSDK();if(!active())return null;
  const transport=createLivekitTransport({sdk,peer,active,onChange:onMedia,onSettled,targets,screenShare:()=>config.screen_share===true,...(screenCaptureSupported?{screenCaptureSupported}:{})});
  const controller=createClassroomConnection({booking,actor,serverOrigin:server.origin,authorize,verify,transport,enabled:true,active,onChange});
  return {controller,transport};
 }catch{return null;}
}
