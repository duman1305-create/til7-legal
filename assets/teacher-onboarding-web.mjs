import {createApplicationStore,createTeacherOnboarding} from './teacherOnboarding.mjs';
// Preview exits before touching browser storage or lock getters.
export function createWebTeacherOnboarding(options){
 if(options.preview)return null;
 const locks=options.locks??globalThis.navigator?.locks;
 if(!locks?.request)throw Error('application_storage_unavailable');
 const raw=options.storage??globalThis.localStorage;
 const storage={getItem:async k=>raw.getItem(k),setItem:async(k,v)=>raw.setItem(k,v),removeItem:async k=>raw.removeItem(k)};
 const store=createApplicationStore(storage,new URL(options.scope).origin,options.actor,(key,run)=>locks.request(key,{mode:'exclusive'},run));
 return createTeacherOnboarding({...options,store,uuid:options.uuid??(()=>globalThis.crypto.randomUUID())});
}
