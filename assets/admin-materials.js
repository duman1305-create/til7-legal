// Ops desk for the platform public materials library (migration 111). Classic script; also loadable in tests.
(function(root){
 'use strict';
 const LEVEL={all:'不限',beginner:'入门',elementary:'初级',intermediate:'中级',upper_intermediate:'中高级',advanced:'高级'};
 const LIC={owned:'平台自有',licensed:'已获授权（需到期日）',cc_by:'CC BY',cc_by_sa:'CC BY-SA',public_domain:'公有领域'};
 const ST={draft:['草稿','warn'],published:['已发布','ok'],withdrawn:['已下架','bad']};
 const ERR={invalid_material:'请检查标题、语言、级别、文件类型（PDF/PNG，≤5MB）和授权信息',license_expired:'授权已过期，不能创建或发布',material_conflict:'同一编号的教材内容不一致',material_changed:'记录已变化，请刷新后再试',material_not_found:'教材不存在',forbidden:'没有权限'};
 function enabled(cfg){const f=cfg&&cfg.PUBLIC_MATERIALS;return !!f&&f.enabled===true&&f.environment==='isolated';}
 function error(e){const m=String((e&&e.message)||e||'');const k=Object.keys(ERR).find(x=>m.includes(x));return k?ERR[k]:'操作失败，请稍后重试';}
 const opts=(o,v)=>Object.keys(o).map(k=>'<option value="'+k+'"'+(k===v?' selected':'')+'>'+o[k]+'</option>').join('');
 function view(s,{esc,dt}){
  s=s||{};const f=s.form||{};const tag=x=>{const t=ST[x]||[x,''];return '<span class="tag '+t[1]+'">'+esc(t[0])+'</span>';};
  let h='<h1>公共教材库</h1><div class="card" role="note"><b>版权要求</b><p class="muted">每份教材必须填写来源、版权方和授权方式；“已获授权”必须填写到期日，到期后自动对老师和学生隐藏。只接受 PDF 或 PNG，最大 5MB。当前为隔离测试环境。</p></div>';
  h+='<div class="card"><h2>新增教材（草稿）</h2><label>标题 <input id="pm-title" maxlength="120" value="'+esc(f.title||'')+'"></label> <label>语言代码 <input id="pm-lang" maxlength="3" value="'+esc(f.language||'ru')+'" placeholder="ru / kk / en / zh"></label> <label>级别 <select id="pm-level">'+opts(LEVEL,f.level||'all')+'</select></label>';
  h+='<label>文件 <input id="pm-file" type="file" accept="application/pdf,image/png"></label> <label>来源 <input id="pm-source" maxlength="200" value="'+esc(f.source||'')+'" placeholder="例如：平台自编 / 出版社名称与书名"></label> <label>版权方 <input id="pm-holder" maxlength="120" value="'+esc(f.holder||'')+'"></label>';
  h+='<label>授权方式 <select id="pm-license">'+opts(LIC,f.license||'owned')+'</select></label> <label>授权到期日 <input id="pm-expires" type="date" value="'+esc(f.expires||'')+'"></label> <label>授权说明 <input id="pm-note" maxlength="500" value="'+esc(f.note||'')+'" placeholder="合同编号、授权范围等"></label> <button class="btn sm" data-act="pm-create"'+(s.busy?' disabled':'')+'>保存为草稿</button>';
  if(s.error)h+='<p class="err" role="alert">'+esc(s.error)+'</p>';
  h+='</div><div class="card"><h2>教材列表</h2>';
  const list=s.list||[];
  h+=list.length?'<table><thead><tr><th>标题</th><th>语言/级别</th><th>来源与版权</th><th>状态</th><th>操作</th></tr></thead><tbody>'+list.map(m=>'<tr><td>'+esc(m.title)+'<div class="muted small">'+esc(m.kind.toUpperCase())+' · '+Math.ceil(m.bytes/1024)+'KB</div></td><td>'+esc(m.language)+' · '+esc(LEVEL[m.level]||m.level)+'</td><td>'+esc(m.source)+'<div class="muted small">'+esc(m.rights_holder)+' · '+esc(LIC[m.license_type]||m.license_type)+(m.license_expires_at?' · 至 '+esc(dt(m.license_expires_at)):'')+'</div></td><td>'+tag(m.status)+(m.status==='published'&&!m.available?' <span class="tag bad">授权已过期</span>':'')+'</td><td>'+
   (m.status!=='published'?'<button class="btn sm" data-act="pm-publish" data-id="'+esc(m.id)+'" data-v="'+esc(m.version)+'"'+(s.busy?' disabled':'')+'>发布</button>':'<button class="btn ghost sm" data-act="pm-withdraw" data-id="'+esc(m.id)+'" data-v="'+esc(m.version)+'"'+(s.busy?' disabled':'')+'>下架</button>')+'</td></tr>').join('')+'</tbody></table>':'<p class="muted">暂无教材</p>';
  return h+'</div>';
 }
 function create({rpc,newId}){
  let s={list:[],form:{},error:'',busy:false};
  const run=async fn=>{if(s.busy)return s;s={...s,busy:true,error:''};try{await fn();}catch(e){s={...s,error:error(e)};}s={...s,busy:false};return s;};
  const reload=async()=>{s={...s,list:await rpc('admin_public_materials',{p_status:null})||[]};};
  return {state:()=>s,load:()=>run(reload),
   // form: {title,language,level,source,holder,license,expires(YYYY-MM-DD),note}; file: {type,size,base64}
   create:(form,file)=>run(async()=>{s={...s,form};
    const kind=file&&file.type==='application/pdf'?'pdf':file&&file.type==='image/png'?'png':null;
    if(!kind||!file.base64||file.size>5242880||!String(form.title||'').trim()||!/^[a-z]{2,3}$/.test(form.language||'')||!String(form.source||'').trim()||!String(form.holder||'').trim()||!LIC[form.license]||!LEVEL[form.level]||(form.license==='licensed'&&!form.expires))throw Error('invalid_material');
    const expires=form.expires?new Date(form.expires+'T23:59:59+08:00').toISOString():null;
    await rpc('admin_create_public_material',{p_id:newId(),p_title:String(form.title).trim(),p_language:form.language,p_level:form.level,p_kind:kind,p_content_base64:file.base64,p_source:String(form.source).trim(),p_rights_holder:String(form.holder).trim(),p_license_type:form.license,p_license_note:String(form.note||'').slice(0,500),p_license_expires_at:expires});
    s={...s,form:{}};await reload();}),
   setStatus:(id,status,version)=>run(async()=>{await rpc('admin_set_public_material_status',{p_id:id,p_status:status,p_version:Number(version)});await reload();})};
 }
 root.TIL7AdminMaterials={enabled,error,view,create,LEVEL,LICENSE:LIC};
})(typeof window!=='undefined'?window:globalThis);
