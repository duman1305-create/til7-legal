// Generated from lessonCancellationOutcomeConfirmationView.ts. Do not edit independently.
const messages = {
    zh: { confirm: '请再次确认：系统将按以下最新规则创建一条新的取消请求，并由服务器最终核验。若规则再次变化，服务器会拒绝本次请求，不会自动重试。', handed_off: '已将新的取消请求交给独立处理流程；此提示不代表服务器已确认取消。', unknown: '新请求的交接结果尚未确认。请勿重复点击；应先核对该新请求结果。', busy: '正在提交新的取消请求…' },
    en: { confirm: 'Confirm again: a new cancellation request will use these refreshed rules and receive a final server check. If the rules changed again, the server will reject it; nothing is retried automatically.', handed_off: 'The new cancellation request was handed to the separate submission flow; this notice is not server confirmation.', unknown: 'The new request handoff is not confirmed. Do not tap again; check that new request first.', busy: 'Submitting a new cancellation request…' }
};
export function lessonCancellationOutcomeConfirmationNotice(state, language = 'zh') {
    const m = messages[language], hidden = { kind: 'hidden', role: 'status', text: '', minutes: null, late: null, pay_mode: null, busy: false };
    if (!state || state.enabled !== true)
        return hidden;
    if (state.phase === 'handed_off')
        return { ...hidden, kind: 'handed_off', text: m.handed_off };
    if (state.phase === 'unknown')
        return { ...hidden, kind: 'unknown', role: 'alert', text: m.unknown };
    const teacher = state.initial === true && state.teacher === true;
    if (state.phase !== 'ready' || !['credits', 'wallet'].includes(state.pay_mode) || (teacher ? state.minutes !== null || state.late !== null : !Number.isInteger(state.minutes) || state.minutes < 0 || typeof state.late !== 'boolean'))
        return hidden;
    const initial = language === 'zh' ? '请确认：本次取消将按以下规则提交，并由服务器最终核验。若规则已变化，服务器会拒绝；不会自动重试。' : 'Confirm this cancellation under the displayed rules. The server checks them again; a policy change is rejected without automatic retry.';
    const teacherText = language === 'zh' ? '请确认老师取消：服务器将按原订单核验，并退还学生原支付的学习金或课时。不会自动重试。' : 'Confirm tutor cancellation. The server checks the original order and returns the student’s original payment asset. Nothing is retried automatically.';
    return { kind: 'confirm', role: 'alert', text: state.busy === true ? m.busy : teacher ? teacherText : state.initial === true ? initial : m.confirm, minutes: state.minutes, late: state.late, pay_mode: state.pay_mode, busy: state.busy === true };
}
