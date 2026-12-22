import {lessonCancellationOutcomeNotice} from './lessonCancellationOutcomeView.mjs';

// Caller inserts the returned node; textContent avoids treating server copy as markup.
export function renderLessonCancellationOutcomeNotice(state,{document:doc=globalThis.document,language='zh',onRefreshCurrentRules,refreshing=false}={}){
 const notice=lessonCancellationOutcomeNotice(state,language);
 if(notice.kind==='hidden')return null;
 const el=doc.createElement('div');el.className='notice cancellation-outcome-notice';el.setAttribute('role',notice.role);el.setAttribute('aria-live',notice.role==='alert'?'assertive':'polite');el.dataset.kind=notice.kind;const copy=doc.createElement('p');copy.textContent=notice.text;el.append(copy);if(notice.currentRules){const rules=doc.createElement('p');rules.className='cancellation-current-rules';rules.textContent=language==='zh'?`最新规则：免费取消窗口 ${notice.currentRules.minutes} 分钟；当前${notice.currentRules.late?'已超出':'仍在'}窗口；付款方式 ${notice.currentRules.pay_mode==='credits'?'课时':'学习金'}。`:`Latest rules: ${notice.currentRules.minutes}-minute free-cancellation window; currently ${notice.currentRules.late?'outside':'within'} the window; payment mode ${notice.currentRules.pay_mode}.`;el.append(rules);}if(notice.kind==='rejected'&&typeof onRefreshCurrentRules==='function'){const button=doc.createElement('button');button.type='button';button.className='btn sm';button.textContent=language==='zh'?'刷新当前取消规则':'Refresh current cancellation rules';button.disabled=refreshing;button.addEventListener('click',onRefreshCurrentRules);el.append(button);}return el;
}
