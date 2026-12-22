import {renderLessonCancellationOutcomeNotice} from './lessonCancellationOutcomeNotice.mjs';
import {renderLessonCancellationOutcomeConfirmation} from './lessonCancellationOutcomeConfirmationNotice.mjs';

// Isolated host owns mounting/re-rendering. Detached controls retain their
// original frame and cannot authorize another request or another quote.
export function renderLessonCancellationOutcomeWorkspace(state,controller,{document:doc=globalThis.document,language='zh'}={}){
 const root=doc.createElement('section'),zh=language==='zh',frame=state.frame;
 root.className='cancellation-workspace';
 const copy=doc.createElement('p');root.append(copy);
 if(!state.enabled){root.dataset.kind='unavailable';copy.textContent=zh?'取消记录核对尚未接通。':'Cancellation recovery is not connected.';return root;}
 copy.textContent=zh?'先查看这节课的取消规则（是否免费、退回多少），确认后才会取消。取消请求会先保存在本机，网络中断也不会重复取消；如之前提交过，可点“查看上次的取消结果”查看结果。':'First view this lesson\'s cancellation rules (free or not, and what is returned); nothing is cancelled until you confirm. The request is saved on this device first so a network drop never cancels twice; if you submitted before, use "View previous cancellation result" to see the result.';
 const button=(label,disabled,action)=>{const el=doc.createElement('button');el.type='button';el.className='btn';el.textContent=label;el.disabled=disabled;el.addEventListener('click',()=>action(frame));root.append(el);return el;};
  button(zh?'查看上次的取消结果':'View previous cancellation result',!state.canRecover,controller.recover);
 if(state.canLoadInitialRules)button(zh?'查看取消规则':'View cancellation rules',false,controller.loadInitialRules);
 const first=renderLessonCancellationOutcomeConfirmation(state.initialConfirmation?{...state.initialConfirmation,busy:!state.canConfirmInitial}:null,{document:doc,language,onConfirm:()=>controller.confirmInitial(frame),onBack:()=>controller.backInitial(frame)});
 if(first)root.append(first);
 if(state.error){const err=doc.createElement('p');err.setAttribute('role','alert');err.textContent=state.error==='lesson_cancellation_saved_record'?(zh?'这台设备上还保存着上一节课的取消记录，要先清理：点“返回课表”，再点页面上方的“核对已保存的取消请求”，依次点“查看上次的取消结果”和“核实并清理本机记录”，然后回来取消这节课。':'This device still holds the record of a previous cancellation. Go back to the schedule, open the saved cancellation check at the top, use "View previous cancellation result" and then "Reverify and clear local record", then come back to cancel this lesson.'):(zh?'核对暂时不可用，请保留原记录，稍后重新核对。':'Checking is unavailable. Keep the original record and check later.');root.append(err);}
 const notice=renderLessonCancellationOutcomeNotice(state.submission||state.recovery,{document:doc,language,refreshing:state.busy,onRefreshCurrentRules:!state.submission&&state.canRefresh?()=>controller.refreshCurrentRules(frame):undefined});
 if(notice)root.append(notice);
 if(state.submission?.phase==='found'&&state.submission.outcome?.kind==='rejected'){const hint=doc.createElement('p');hint.textContent=zh?'请先点“查看上次的取消结果”，再刷新规则并另行确认。':'Check the original cancellation first, then refresh its rules and confirm separately.';root.append(hint);}
 if(state.submission?.phase==='found'&&state.submission.outcome?.kind==='cancelled'){const hint=doc.createElement('p');hint.textContent=zh?'如需继续取消其他课程，请先核对原请求，再手动清理本机记录。':'To cancel another lesson, check this original request first, then explicitly clear its local record.';root.append(hint);}
 if(state.canRetire){const hint=doc.createElement('p');hint.textContent=zh?'仅清理已核实成功的本机恢复记录，不撤销课程取消或退款。':'Only the verified successful local recovery record is cleared. This does not undo cancellation or refunds.';root.append(hint);button(zh?'核实并清理本机记录':'Reverify and clear local record',false,controller.retire);}
 if(state.canReview)button(zh?'核对新的取消确认':'Review a new cancellation confirmation',false,controller.review);
 const confirmation=renderLessonCancellationOutcomeConfirmation(!['found','missing','unknown'].includes(state.submission?.phase)&&state.confirmation?{...state.confirmation,busy:state.busy}:null,{document:doc,language,onConfirm:()=>controller.confirm(frame),onBack:state.canBack?()=>controller.back(frame):undefined});
 if(confirmation)root.append(confirmation);
 return root;
}
