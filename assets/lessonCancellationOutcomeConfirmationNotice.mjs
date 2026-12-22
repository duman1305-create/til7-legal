import { lessonCancellationOutcomeConfirmationNotice } from './lessonCancellationOutcomeConfirmationView.mjs';
export function renderLessonCancellationOutcomeConfirmation(state,{document:doc=globalThis.document,language='zh',onConfirm,onBack}={}){
 const notice=lessonCancellationOutcomeConfirmationNotice(state,language);
 if(notice.kind==='hidden')return null;
 const el=doc.createElement('section');el.className='notice cancellation-outcome-confirmation';el.setAttribute('role',notice.role);el.setAttribute('aria-live',notice.role==='alert'?'assertive':'polite');el.dataset.kind=notice.kind;
 const copy=doc.createElement('p');copy.textContent=notice.text;el.append(copy);
 if(notice.kind==='confirm'){
  const rules=doc.createElement('p');rules.className='cancellation-confirm-current-rules';rules.textContent=state.teacher===true?(language==='zh'?'老师取消按原订单处理，不使用学生免费取消窗口。':'Tutor cancellation uses the original order, without the student cancellation window.'):language==='zh'?`免费取消窗口：${notice.minutes} 分钟；当前${notice.late?'已超出窗口':'仍在窗口内'}；付款方式：${notice.pay_mode==='wallet'?'学习金':'课时'}。`:`Free-cancellation window: ${notice.minutes} minutes; currently ${notice.late?'outside':'within'} the window; payment mode: ${notice.pay_mode}.`;el.append(rules);
  const confirm=doc.createElement('button');confirm.type='button';confirm.className='btn primary';confirm.textContent=language==='zh'?(state.initial===true?'按以上规则确认取消':'按以上规则再次确认取消'):'Confirm cancellation under these rules';confirm.disabled=notice.busy||typeof onConfirm!=='function';if(typeof onConfirm==='function')confirm.addEventListener('click',onConfirm);el.append(confirm);
  if(typeof onBack==='function'){const back=doc.createElement('button');back.type='button';back.className='btn';back.textContent=language==='zh'?'暂不取消':'Do not cancel yet';back.disabled=notice.busy;back.addEventListener('click',onBack);el.append(back);}
 }
 return el;
}
