const LANGUAGE_NAMES={kk:['哈萨克语','Kazakh'],zh:['中文','Chinese'],ru:['俄语','Russian'],en:['英语','English'],de:['德语','German'],fr:['法语','French'],es:['西班牙语','Spanish'],ja:['日语','Japanese'],ko:['韩语','Korean'],tr:['土耳其语','Turkish'],uz:['乌兹别克语','Uzbek'],ar:['阿拉伯语','Arabic']};
const PUBLIC_CORE=new Set(['home','teachers','teacher','help']);
const cut=(value,max)=>String(value||'').replace(/\s+/g,' ').trim().slice(0,max);

export function routeMetadata({route,lang='zh',filters={},teachers=[],platformRoutes={},preview=false,ready=true}={}){
 const name=route?.name||'';const zh=lang==='zh';let title=zh?'til7 — 和母语老师约一节课':'til7 — Book a lesson with a native speaker';let description=zh?'在 til7 按语言、价格和时间查找老师，查看公开课程信息。':'Find language tutors on til7 by language, price and time, and review public lesson information.';
 let isPublic=PUBLIC_CORE.has(name)||platformRoutes[name]?.area==='public';
 if(name==='teachers'){
  const code=String(filters.learn||'');const language=LANGUAGE_NAMES[code];
  if(language){const label=language[zh?0:1];title=zh?'和老师学习'+label+' | til7':'Learn '+label+' with a tutor | til7';description=zh?'按时间、价格和专长查找'+label+'老师，浏览公开课程信息。':'Browse '+label+' tutors and compare public lesson information by availability, price and specialty.';}
  else {title=zh?'寻找语言老师 | til7':'Find a language tutor | til7';description=zh?'按语言、价格和时间查找老师，查看公开课程信息。':'Find language tutors by language, price and availability.';}
 }
 if(name==='teacher'){
  const id=String(route?.params?.id||'');const teacher=id&&teachers.find(row=>String(row?.id)===id);
  isPublic=!!teacher;
  if(teacher){const tutorName=cut(teacher.name,90);const subjects=Object.keys(teacher.teach||{}).map(code=>LANGUAGE_NAMES[code]?.[zh?0:1]).filter(Boolean).slice(0,3);title=(zh?tutorName+' — 语言老师 | til7':tutorName+' — Language tutor | til7');description=zh?'查看'+tutorName+'的公开介绍'+(subjects.length?'、教学语言（'+subjects.join('、')+'）':'')+'与课程信息。':'View '+tutorName+'\'s public introduction'+(subjects.length?', teaching languages ('+subjects.join(', ')+')':'')+' and lesson information.';}
  else {title=zh?'老师资料不可用 | til7':'Tutor profile unavailable | til7';description=zh?'此老师资料当前不可用。':'This tutor profile is currently unavailable.';}
 }
 if(platformRoutes[name]?.area==='public'){
  const label=platformRoutes[name].title?.[zh?0:1];if(label)title=label+' | til7';
  description=zh?'了解 til7 的语言学习服务与公开信息。':'Learn about til7 language-learning services and public information.';
 }
 if(name==='help'){title=zh?'帮助与支持 | til7':'Help & support | til7';description=zh?'查看 til7 使用帮助与支持信息。':'Find til7 usage help and support information.';}
 const indexable=!!isPublic&&!preview&&ready!==false;
 return Object.freeze({title:cut(title,140),description:cut(description,300),robots:indexable?'index,follow':'noindex,nofollow',indexable,structuredData:null});
}

export function applyRouteMetadata(documentLike,options){
 const value=routeMetadata(options);if(!documentLike?.head)return value;
 documentLike.title=value.title;
 for(const [name,content] of [['description',value.description],['robots',value.robots]]){
  let node=documentLike.head.querySelector?.('meta[name="'+name+'"]');
  if(!node){node=documentLike.createElement('meta');node.name=name;documentLike.head.append(node);}
  node.content=content;
 }
 return value;
}
