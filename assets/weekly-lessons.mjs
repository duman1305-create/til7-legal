// Web compatibility adapter; all business parsing/state transitions live in the shared typed core.
import {createWeeklyLessons as shared,WeeklyStore} from './weeklyLessons.mjs';
import {validSpec} from './weeklyProtocol.mjs';
export const validSeriesSpec=validSpec;
export const seriesStamp=(v,tz,lang='zh')=>new Intl.DateTimeFormat(lang==='zh'?'zh-CN':'en-GB',{timeZone:tz,year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'}).format(new Date(v));
export function createWeeklyLessons({rpc,actor,namespace='til7',storage=null,preview=false,onChange=()=>{},randomUUID=()=>crypto.randomUUID(),initialZone=Intl.DateTimeFormat().resolvedOptions().timeZone,active=()=>true,onSettled}={}){
 const adapter={getItem:async key=>preview?null:storage?.getItem(key)??null,setItem:async(key,value)=>{if(!storage||preview)throw Error('storage_failed');storage.setItem(key,value);},removeItem:async key=>{if(!storage||preview)throw Error('storage_failed');storage.removeItem(key);}};
 const c=shared({rpc,actor,store:new WeeklyStore(adapter,namespace,{web:true}),randomUUID,initialZone,active,onChange,onSettled,preview}),edit=c.edit;
 c.edit=(field,value)=>edit(field,['weeks','units'].includes(field)?Number(value):value);return c;
}
