import {createPaymentRecovery,createPaymentStore} from './paymentRecovery.mjs';
import {paymentScope,createPaymentTransport} from './paymentTransport.mjs';
export function createWebPayment({config,actor,onChange,active,session,preview=false,storage,locks,uuid=()=>globalThis.crypto.randomUUID(),fetcher=fetch}){
 const scope=preview?null:paymentScope(config);
 if(!scope)return createPaymentRecovery({actor,onChange,active});
 if(storage===undefined)storage=globalThis.localStorage;if(locks===undefined)locks=globalThis.navigator?.locks;
 if(!locks?.request)throw Error('payment_storage_unavailable');
 const store=createPaymentStore({getItem:async k=>storage.getItem(k),setItem:async(k,v)=>storage.setItem(k,v),removeItem:async k=>storage.removeItem(k)},scope,actor,(key,run)=>locks.request(key,{mode:'exclusive'},run));
 return createPaymentRecovery({enabled:true,scope,actor,onChange,active,uuid,store,api:createPaymentTransport({origin:config.apiOrigin,actor,session,fetcher})});
}
