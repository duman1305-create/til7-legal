import {createTeacherIncome,incomeSources,incomeLinks} from './teacherIncome.mjs';
import {incomeTitles,incomeWord,incomeHeading,incomeDisclaimer,incomeDetailLines,courseIncomeNotice,courseIncomeMissing} from './teacherIncomePresentation.mjs';
export function createWebTeacherIncomePanel(options){
 let root=null,view=0,closed=false;const {document:doc,lessonId}=options;const pinned=lessonId!==undefined;
 const client=createTeacherIncome({...options,onChange:()=>draw()});
 function draw(){if(closed||!root||root.isConnected===false)return;const s=client.state,f=s.frame,v=++view,zh=options.language()==='zh';root.replaceChildren();
  const text=(tag,value)=>{const el=doc.createElement(tag);el.textContent=value;root.append(el);return el;};
  const button=(label,disabled,action)=>{const b=text('button',label);b.type='button';b.className='btn ghost';b.disabled=disabled;b.addEventListener('click',async()=>{if(!closed&&root?.isConnected!==false&&v===view){try{await action();}finally{draw();}}});};
  text('h2',zh?'教师收入明细':'Teacher income activity');text('p',incomeDisclaimer(zh));
  if(!s.enabled){text('p',zh?'查询尚未开放或配置不可用。':'History is unavailable.');return;}
  if(pinned){text('p',courseIncomeNotice(zh));}else for(const k of incomeSources)button(incomeTitles[k][zh?0:1],s.busy,()=>client.load(k,'refresh',f));
  if(s.error)text('p',zh?'读取失败；已有内容为上次观察，可重新查询，不会补账或重发付款。':'Read failed. Existing content is a previous observation. You can read again; no payment is retried.').setAttribute('role','alert');
  if(s.busy)text('p',zh?'正在查询…':'Reading…').setAttribute('role','status');
  if(s.detail){text('h3',zh?'记录详情':'Record details');for(const [k,value] of pinned&&!s.detail.found?[[zh?'查询结果':'Result',courseIncomeMissing(zh,s.detail.source)]]:incomeDetailLines(s.detail,zh)){const p=text('p',k+'：'+value);p.style.overflowWrap='anywhere';}for(const l of incomeLinks(s.detail))button((zh?'查看关联':'View linked ')+incomeTitles[l.source][zh?0:1],s.busy,()=>client.follow(l.source,l.id,f));if(!pinned)button(zh?'返回原列表':'Return to list',s.busy,()=>client.closeDetail(f));else button(zh?'重新查询这节课的课酬与流水':'Read this lesson again',s.busy,()=>client.openLesson(lessonId,f));return;}
  if(pinned){button(zh?'查询这节课的课酬与流水':'Read this lesson earnings',s.busy,()=>client.openLesson(lessonId,f));return;}
  if(s.loaded&&!s.items.length)text('p',zh?'此类暂无记录。':'No records in this source.');
  for(const r of s.items){text('p',incomeHeading(s.source,r,zh)+' · CNY '+r.amount+' · '+incomeWord(r.status,zh));text('small',r.created_at);button(zh?'查看记录详情':'View details',s.busy,()=>client.detail(r.id,f));}
  if(s.loaded)text('p',(zh?'页码：':'Page: ')+s.page+' · '+(zh?'每页最多20条':'Up to 20 records per page'));
  button(zh?(s.loaded?'从最新记录刷新':'查询最新记录'):'Read latest',s.busy,()=>client.load(s.source,'refresh',f));button(zh?'上一页':'Previous',s.busy||s.page===1,()=>client.load(s.source,'back',f));button(zh?'下一页（较早记录）':'Next (older)',s.busy||!s.next,()=>client.load(s.source,'next',f));
  button(zh?'下载本页CSV':'Download current page CSV',s.busy||!s.loaded,()=>{const data=client.exportPage(f);if(!data)return;if(options.exportFile){options.exportFile(data);return;}const a=doc.createElement('a');a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(data.text);a.download=data.filename;root.append(a);a.click();a.remove();});
  text('p',zh?'仅导出当前已读页，不含其他页或明细。编号和金额保留为表格文本。':'Only the current page is exported; other pages and details are not included. IDs and amounts use spreadsheet text.');
 }
 return {mount(el){root=el;draw();},close(){closed=true;view++;root=null;client.close();},get state(){return client.state;}};
}
