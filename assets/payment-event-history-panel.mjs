import {historyDetailLines} from './accountHistoryPresentation.mjs';
import {createPaymentEventHistory,paymentEventHistoryLimits,paymentEventHistoryCurrentLines,paymentEventHistoryRowLines} from './payment-event-history.mjs';
export function createWebPaymentEventHistoryPanel(o){let root=null,alive=true,departed=false;const c=createPaymentEventHistory({...o,onChange:()=>paint()}),tx=(a,b)=>o.zh===false?b:a;
 const add=(tag,text,parent=root)=>{const e=o.document.createElement(tag);e.textContent=text;e.style.whiteSpace='pre-wrap';e.style.overflowWrap='anywhere';parent.append(e);return e;};
 function paint(){if(!root||!alive)return;root.replaceChildren();const s=c.state,f=s.frame,v=s.value;
  const button=(label,disabled,fn)=>{const b=add('button',label);b.type='button';b.className='btn ghost';b.disabled=disabled;b.addEventListener('click',()=>{if(alive&&!departed&&!b.disabled&&c.state.frame===f)fn();});};
  add('p',tx(paymentEventHistoryLimits,'Retained sandbox paid/failed/closed events for this original owned request. Historical events do not determine current state. Multiple paid events do not imply multiple credits. Occurrence and server receipt UTC are separate; pages read current sources, not a frozen snapshot. Missing/legacy/real provider events are not reconstructed. This page never creates, retries, restores or clears a device request. This is not bank evidence or a formal receipt.'));
  button(tx('读取原付款全部事件','Read all original payment events'),s.busy,()=>void c.read(f));if(s.busy)add('p',tx('正在核对原付款事件来源…','Checking original owned sources…')).setAttribute('role','status');if(s.error)add('p',tx(s.error==='payment_credit_unconfirmed'?'原钱包明细未确认，明细已撤显；事件仍是上次读取，请重新核对。':'原付款事件未确认，旧事实已撤显，请明确重新读取。','Original source verification failed; read again explicitly. Earlier event observations are separate from the unconfirmed wallet detail.')).setAttribute('role','alert');if(!v)return;
  for(const line of paymentEventHistoryCurrentLines(v,o.zh!==false))add('p',line);add('p',tx('页码：','Page: ')+s.page+tx(' · 每页最多20笔历史事件；当前状态单列。',' · Up to 20 historical events; current state is separate.'));if(!v.items.length)add('p',tx('本页没有保留事件；不据此判断真实付款结果。','No retained owned sources on this page does not prove no action occurred.'));
  for(const r of v.items){const a=add('article','');for(const line of paymentEventHistoryRowLines(r,o.zh!==false))add('p',line,a);}
  button(tx('事件上一页','Previous event page'),s.busy||s.page===1,()=>void c.read(f,'back'));button(tx('更早原事件','Earlier original events'),s.busy||!v.next,()=>void c.read(f,'next'));
  if(v.credit&&o.creditEnabled?.())button(tx('核对这条原钱包明细','Verify this original wallet detail'),s.busy,()=>void c.verifyCredit(f));
  if(s.ledger)for(const [k,line] of historyDetailLines(s.ledger,o.zh!==false))add('p',k+'：'+line);

 }
 const hide=()=>c.invalidate();o.document.addEventListener('visibilitychange',hide);o.window.addEventListener('blur',hide);o.window.addEventListener('pagehide',hide);
 return{get state(){return c.state;},mount(r){root=r;paint();},close(){if(!alive)return;alive=false;c.close();o.document.removeEventListener('visibilitychange',hide);o.window.removeEventListener('blur',hide);o.window.removeEventListener('pagehide',hide);root?.replaceChildren();root=null;}};
}
