import {studentLevelMatches} from './teacherStudentLevels.mjs';
import {platformRoute} from './platform-model.mjs?v=20261014-journal80';
export const DEFAULT_FILTERS = Object.freeze({learn:'', country:'', native:false, max:0, tag:'', studentLevel:'', q:'', sort:'next', availability:'any'});
export function configIssue(config = {}) {
  if (!config.SUPABASE_URL || !config.SUPABASE_ANON_KEY) return 'configuration';
  if (/example\.supabase|YOUR|REPLACE|PLACEHOLDER/i.test(config.SUPABASE_URL+' '+config.SUPABASE_ANON_KEY)) return 'configuration';
  try { const url = new URL(config.SUPABASE_URL); if (url.protocol !== 'https:') return 'configuration'; } catch { return 'configuration'; }
  return null;
}
export const futureSlots = (slots = [], now = Date.now()) => slots.filter(s => Number.isFinite(s) && s > now).sort((a,b)=>a-b);
export function filterTeachers(teachers, filters, {slots = {}, price, text = x => x.name+' '+x.bio, now = Date.now()} = {}) {
  const f = {...DEFAULT_FILTERS,...filters};
  const query = String(f.q).trim().normalize('NFKC').toLocaleLowerCase();
  const available = x => futureSlots(slots[x.id],now);
  const next = x => available(x)[0] ?? Infinity;
  const result = teachers.filter(x => {
    if(f.learn && !x.teach[f.learn]) return false;
    if(f.studentLevel&&!studentLevelMatches(x,f.learn,f.studentLevel))return false;
    if(f.country && f.country !== x.country) return false;
    if(f.native && !(f.learn ? x.teach[f.learn] === 'N' : Object.values(x.teach).includes('N'))) return false;
    if(f.max > 0 && price(x) > f.max) return false;
    if(f.tag && !x.tags.includes(f.tag)) return false;
    if(query && !text(x).normalize('NFKC').toLocaleLowerCase().includes(query)) return false;
    if(f.availability === 'week' && next(x) > now + 7*86400000) return false;
    if(f.availability === 'soon' && next(x) > now + 48*3600000) return false;
    return true;
  });
  return result.sort((a,b) => {
    let order = 0;
    if(f.sort === 'price') order=price(a)-price(b);
    else if(f.sort === 'rating') order=(b.rating||0)-(a.rating||0);
    else order=next(a)-next(b);
    return (Number.isNaN(order)?0:order) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
  });
}
export function paginate(items, requestedPage = 1, pageSize = 6) {
  const pages=Math.max(1,Math.ceil(items.length/pageSize));
  const page=Math.max(1,Math.min(pages,Math.floor(Number(requestedPage))||1));
  return {items:items.slice((page-1)*pageSize,page*pageSize),page,pages,total:items.length};
}
export function parseRoute(hash) {
  const [path,query=''] = String(hash||'').replace(/^#\/?/,'').split('?');
  const parts=path.split('/'); const p=new URLSearchParams(query);
  const filters={...DEFAULT_FILTERS};
  for(const k of ['learn','country','tag','q','studentLevel']) filters[k]=(p.get(k)||'').slice(0,200);
  filters.native=p.get('native')==='1';
  filters.max=Math.max(0,Math.min(10000,Number(p.get('max'))||0));
  if(['next','price','rating'].includes(p.get('sort'))) filters.sort=p.get('sort');
  if(['any','week','soon'].includes(p.get('availability'))) filters.availability=p.get('availability');
  let route=platformRoute(parts)||{name:'home',params:{}};
  if(['teachers','lessons','teach','wallet','admin','help','account'].includes(parts[0])) route.name=parts[0];
  else if(parts[0]==='teacher'&&parts[1]) {
    try { route={name:'teacher',params:{id:decodeURIComponent(parts[1])}}; } catch { /* invalid link returns home */ }
  }
  return {...route,filters};
}
export function routeHash(route, filters=DEFAULT_FILTERS) {
  if(route.name==='reviewPlanCompletion')return '#/reviewPlanCompletion/'+encodeURIComponent(route.params?.id||'')+'/'+encodeURIComponent(String(route.params?.planVersion??0));
  if(route.name==='paymentEvents'&&route.params?.request!==undefined)return '#/paymentEvents/'+encodeURIComponent(route.params.id||'')+'/'+encodeURIComponent(route.params.request||'')+'/'+encodeURIComponent(String(route.params.amount??0));
  if(route.name==='feedbackTask')return '#/feedbackTask/'+encodeURIComponent(route.params?.id||'')+'/'+encodeURIComponent(String(route.params?.reviewVersion??0))+'/'+encodeURIComponent(String(route.params?.attempt??0));
  if(route.name==='reschedule'&&route.params?.requestId!==undefined)return '#/reschedule/'+encodeURIComponent(route.params.id||'')+'/'+encodeURIComponent(route.params.requestId);
  if(route.name==='checkinSource'&&route.params?.id&&route.params.checkin!==undefined)return '#/checkinSource/'+encodeURIComponent(route.params.id)+'/'+encodeURIComponent(route.params.checkin??'');
  if(route.name==='homeworkHistory'&&route.params?.id&&route.params.reviewVersion!==undefined)return '#/homeworkHistory/'+encodeURIComponent(route.params.id)+'/'+encodeURIComponent(String(route.params.reviewVersion));
  if(route.name!=='teacher'&&route.params?.id) return '#/'+route.name+'/'+encodeURIComponent(route.params.id);
  if(route.name==='teacher') return '#/teacher/'+encodeURIComponent(route.params.id);
  const path='#/'+(route.name==='home'?'':route.name);
  if(route.name!=='teachers') return path;
  const p=new URLSearchParams();
  for(const [key,value] of Object.entries(DEFAULT_FILTERS)) if(filters[key]!==undefined && filters[key]!==value) p.set(key,typeof filters[key]==='boolean'?(filters[key]?'1':'0'):String(filters[key]));
  return path+(p.size?'?'+p.toString():'');
}
export function safeVideoUrl(value) {
  try { const u=new URL(value); return u.protocol==='https:' && !u.username && !u.password ? u.href : ''; } catch { return ''; }
}
