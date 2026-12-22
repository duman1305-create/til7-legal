import {profileEditorScope} from './teacherProfileEditor.mjs';
import {createSubscriptionPriceReviewClient} from './subscriptionPriceReviewClient.mjs';
import {createSubscriptionPriceReviewSession,createSubscriptionPriceReviewTransport,subscriptionPriceReviewPublicKey} from './subscriptionPriceReviewRuntime.mjs';
// A manual reader; no localStorage, Locks, UUID, form or submission slot.
export function webSubscriptionPriceReviewClient(options={}){
 if(options.preview||options.config?.enabled!==true)return createSubscriptionPriceReviewClient();
 try{profileEditorScope(options.config,options.backendOrigin,options.actor);if(!subscriptionPriceReviewPublicKey(options.apiKey))throw Error();}catch{return createSubscriptionPriceReviewClient();}
 const doc=options.doc??globalThis.document,win=options.win??globalThis.window,active=options.active??(()=>true);
 let present=true;const visible=()=>present&&doc?.visibilityState!=='hidden';
 const bridge=createSubscriptionPriceReviewSession(options.client().auth,()=>active()===true&&visible()),events=[];
 const cleanup=()=>{bridge.close();for(const [target,name,fn] of events.splice(0))try{target.removeEventListener(name,fn);}catch{}};
 const listen=(target,name,fn)=>{events.push([target,name,fn]);target.addEventListener(name,fn);};
 try{
  const rpc=createSubscriptionPriceReviewTransport({config:options.config,backendOrigin:options.backendOrigin,actor:options.actor,apiKey:options.apiKey,fetch:options.fetch??globalThis.fetch.bind(globalThis),sessionCurrent:bridge.sessionCurrent,onInvalidation:bridge.invalidate});
  const c=createSubscriptionPriceReviewClient({config:options.config,backendOrigin:options.backendOrigin,actor:options.actor,rpc,session:bridge.session,sessionCurrent:bridge.sessionCurrent,active,visible,onChange:options.onChange,onInvalidation:options.onInvalidation,timeoutMs:options.timeoutMs,subscribeInvalidation:clear=>{
   const off=bridge.subscribe(clear);
   try{listen(doc,'visibilitychange',()=>{if(!visible())clear();});listen(win,'pagehide',()=>{present=false;clear();});listen(win,'pageshow',()=>{present=true;});}catch(e){off();cleanup();throw e;}
   return()=>{off();cleanup();};
  }});if(!c.state.enabled)cleanup();return c;
 }catch(e){cleanup();throw e;}
}
