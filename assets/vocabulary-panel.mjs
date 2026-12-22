import {createWebVocabulary} from './vocabulary-local.mjs';

export function createWebVocabularyPanel(options){
 const {document:doc,window:win}=options;let root=null,closed=false,drawing=0,composing=null;
 const client=createWebVocabulary({...options,onChange:()=>{if(composing&&client.state.ready&&!client.state.error&&!client.busy)return;composing=null;draw();}});
 const visible=()=>doc.visibilityState!=='hidden';
 const change=()=>{if(!visible())client.invalidate();},hide=()=>client.invalidate();
 doc.addEventListener('visibilitychange',change);win.addEventListener('pagehide',hide);
 const permitted=()=>!closed&&root?.isConnected!==false&&options.active()&&options.visible()&&visible();
 function draw(){
  if(closed||!root||root.isConnected===false)return;const s=client.state,frame=s.frame,view=++drawing,zh=options.language()==='zh',tx=(a,b)=>zh?a:b;
  const focused=doc.activeElement,focusField=root.contains?.(focused)?focused?.dataset?.vocabularyField:null,selection=focusField?{start:focused.selectionStart,end:focused.selectionEnd}:null;
  root.replaceChildren();
  const text=(tag,value,parent=root)=>{const e=doc.createElement(tag);e.textContent=value;e.style.whiteSpace='pre-wrap';e.style.overflowWrap='anywhere';parent.append(e);return e;};
  const valid=()=>permitted()&&view===drawing&&frame===client.state.frame;
  const btn=(label,kind,disabled=false,id,parent=root)=>{const b=text('button',label,parent);b.type='button';b.className='btn ghost';b.disabled=disabled;b.addEventListener('click',()=>{if(!valid())return;if(kind==='load'&&client.dirty()&&!win.confirm(tx('重新读取会放弃未保存的卡片草稿，继续吗？','Reload and discard the unsaved card draft?')))return;void client.action(kind,frame,id);});return b;};
  const field=(name,label,value,max=500,parent=root)=>{const wrap=text('label',label,parent),e=doc.createElement(name==='search'?'input':'textarea');e.dataset.vocabularyField=name;e.value=value;e.maxLength=max;e.disabled=s.busy;e.readOnly=!s.ready||!!s.error;e.style.width='100%';e.style.boxSizing='border-box';wrap.append(e);e.addEventListener('compositionstart',()=>{if(valid())composing={element:e,view};});e.addEventListener('input',()=>{if(composing?.element===e){if(permitted()&&view===drawing)client.field(name,e.value,client.state.frame);}else if(valid())client.field(name,e.value,frame);});e.addEventListener('compositionend',()=>{if(composing?.element!==e)return;composing=null;if(permitted()&&view===drawing)client.field(name,e.value,client.state.frame);});return e;};
  text('h2',tx('我的词汇卡片','My vocabulary cards'));
  text('p',tx('仅当前浏览器保存，按平台与本人账号隔离。不会同步到App或其他设备，也不是老师发布的课程资料。不要填写敏感信息；清除浏览器数据会丢失卡片。','Saved only in this browser, separated by platform and account. Cards do not sync to the App or other devices and are not tutor-published lesson material. Avoid sensitive information. Clearing browser data removes cards.'));
  text('p',tx('这是个人无排期练习，不记录成绩、学习进度或复习计划，也不发送提醒。切换账号或隐藏页面会清除当前显示及未保存草稿；回来后请明确重新读取。','Personal unscheduled practice. It records no score, progress or review plan and sends no reminders. Account changes or hiding the page clear the current view and unsaved draft; explicitly reload when returning.'));
  btn(tx('读取本机卡片','Read browser cards'),'load',s.busy);
  if(s.busy)text('p',tx('正在核对身份或保存本机卡片…','Checking identity or saving browser cards…')).setAttribute('role','status');
  if(s.error){const messages={scope_changed:tx('卡片显示已关闭。确认当前账号后重新读取。','Card view closed. Verify your account and reload.'),vocabulary_conflict:tx('本机卡片已被其他页面修改。没有覆盖；请重新读取后核对。','Cards changed in another page. Nothing overwritten; reload and check.'),vocabulary_unconfirmed:tx('保存结果未确认。请重新读取核对，避免重复新增。','Save result unconfirmed. Reload and check before adding again.'),invalid_vocabulary:tx('请核对卡片内容和输入长度限制。','Check the card content and field length limits.'),vocabulary_limit:tx('已达200张上限，删除卡片后再添加。','The 200-card limit is reached. Delete a card before adding.')};text('p',messages[s.error]||tx('本机卡片暂时无法读取或写入；没有自动清空或重试。请检查浏览器存储并重新读取。','Browser cards unavailable. No automatic reset or retry. Check browser storage and reload.')).setAttribute('role','alert');}
  if(!s.ready&&!s.cards.length&&!client.dirty())return;
  if(!s.ready)text('p',tx('以下保留上次读到的卡片与未确认草稿，仅供核对或复制；请先重新读取，再继续修改。','Previous cards and the unconfirmed draft remain available to check or copy. Reload before making further changes.'));
  const disabled=!s.ready||s.busy||!!s.error;
  field('front',tx('正面 · 单词或短语','Front · word or phrase'),s.draft.front);field('back',tx('背面 · 含义或译文','Back · meaning or translation'),s.draft.back);field('example',tx('例句（可选）','Example (optional)'),s.draft.example);
  btn(tx(s.editing?'保存修改':'保存卡片',s.editing?'Save changes':'Save card'),'save',disabled||!s.draft.front.trim()||!s.draft.back.trim()||!s.editing&&s.cards.length>=client.limit);
  if(client.dirty())btn(tx('放弃卡片草稿','Discard card draft'),'cancel-edit',disabled);
  text('p',tx('已保存 ','Saved ')+s.cards.length+' / '+client.limit+(s.search.trim()?tx(' · 匹配 ',' · Matched ')+client.matching().length:''));
  if(s.notice)text('p',tx(s.notice==='saved'?'卡片已写入并读回核对。':s.notice==='deleted'?'卡片已从本机删除并读回核对。':'已读取当前浏览器卡片。',s.notice==='saved'?'Card stored and read back.':s.notice==='deleted'?'Card deleted and read back.':'Browser cards loaded.')).setAttribute('role','status');
  if(s.practice){const p=s.practice,c=s.cards.find(c=>c.id===p.ids[p.index]);if(c){text('h3',tx('逐张复习 · ','Card practice · ')+(p.index+1)+' / '+p.ids.length);text('p',c.front);if(p.revealed){text('p',c.back);if(c.example)text('p',c.example);}else btn(tx('显示答案','Show answer'),'practice-reveal',disabled);btn(tx('上一张','Previous'),'practice-back',disabled||p.index===0);btn(tx(p.index===p.ids.length-1?'完成复习':'下一张',p.index===p.ids.length-1?'Finish practice':'Next'),'practice-next',disabled);btn(tx('退出复习','Exit practice'),'practice-exit',disabled);}}
  else{
   field('search',tx('搜索单词、含义或例句','Search words, meanings or examples'),s.search,200);
   const cards=client.matching();if(cards.length)btn(tx('开始逐张复习','Start card practice'),'practice',disabled);
   for(const c of cards){const box=text('article','');box.className='panel';text('h3',c.front,box);if(s.revealed[c.id]){text('p',c.back,box);if(c.example)text('p',c.example,box);}btn(tx(s.revealed[c.id]?'收起答案':'翻看答案',s.revealed[c.id]?'Hide answer':'Reveal answer'),'reveal',disabled,c.id,box);btn(tx('编辑','Edit'),'edit',disabled||client.dirty(),c.id,box);btn(tx('删除','Delete'),'delete',disabled,c.id,box);if(s.deleteID===c.id){text('p',tx('确认从本机删除？无法撤销。','Delete from this browser? This cannot be undone.'),box);btn(tx('取消删除','Cancel delete'),'delete-cancel',disabled,c.id,box);btn(tx('确认删除','Confirm delete'),'delete-confirm',disabled,c.id,box);}}
   if(!cards.length)text('p',tx(s.cards.length?'没有匹配的卡片。':'还没有卡片，先添加单词与含义。',s.cards.length?'No matching cards.':'No cards yet. Add a word and meaning.'));
  }
  if(focusField){const e=root.querySelector?.('[data-vocabulary-field="'+focusField+'"]');e?.focus?.({preventScroll:true});if(selection&&typeof e?.setSelectionRange==='function')e.setSelectionRange(selection.start,selection.end);}
 }
 return {state:client.state,get busy(){return client.busy;},mount(el){if(root!==el)composing=null;root=el;draw();},mayLeave(){return !composing&&!client.busy&&(!client.dirty()||win.confirm(options.language()==='zh'?'放弃未保存的卡片草稿并离开？':'Discard the unsaved card draft and leave?'));},warnLeave:()=>!!composing||client.busy||client.dirty(),close(){if(closed)return;closed=true;drawing++;composing=null;root=null;client.close();doc.removeEventListener('visibilitychange',change);win.removeEventListener('pagehide',hide);}};
}
