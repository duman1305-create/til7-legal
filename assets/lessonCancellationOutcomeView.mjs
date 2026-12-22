// Generated from lessonCancellationOutcomeView.ts. Do not edit independently.
import { lessonCancellationOutcome, lessonCancellationQuote } from './lessonCancellation.mjs';
const messages = {
    zh: { loading: '正在查看上次的取消结果…', empty: '没有待核对的取消请求。', cancelled: '服务器已确认原取消请求完成；本页面不会再次提交。', rejected: '服务器已明确拒绝原取消请求，该请求没有执行取消。请刷新规则后另行确认；系统不会自动重试。', missing: '尚未找到原请求的确定回执；这不表示取消没有执行。请勿重复提交。', unknown: '暂时无法核实原取消结果；稍后可再次核对，系统不会自动重试。', unavailable: '当前不能显示已核实的取消结果。' },
    en: { loading: 'Checking the original cancellation request…', empty: 'There is no cancellation request to check.', cancelled: 'The server confirmed the original cancellation; this view will not submit it again.', rejected: 'The server definitively rejected the original cancellation, so that request did not cancel the lesson. Refresh the rules and confirm separately; nothing is retried automatically.', missing: 'No definitive receipt was found. This does not mean the cancellation did not execute. Do not submit it again.', unknown: 'The original cancellation result cannot be verified yet. You may check again later; nothing is retried automatically.', unavailable: 'A verified cancellation result cannot be shown right now.' }
};
// Read-only copy for App/Web. Never infer non-execution from a missing/unknown read.
export function lessonCancellationOutcomeNotice(state, language = 'zh') {
    const m = messages[language];
    const notice = (kind, role, text, currentRules = null) => ({ kind, role, text, currentRules });
    if (!state || state.enabled !== true)
        return notice('hidden', 'status', '');
    if (state.busy === true || state.waiting === true)
        return notice('loading', 'status', m.loading);
    if (state.phase === 'empty')
        return notice('empty', 'status', m.empty);
    if (state.phase === 'missing')
        return notice('missing', 'alert', m.missing);
    if (state.phase === 'unknown')
        return notice('unknown', 'alert', m.unknown);
    if (state.phase === 'pending')
        return notice('unknown', 'alert', language === 'zh' ? '本机已有取消请求待核对；本次没有再次提交。' : 'A local cancellation request is already pending. No additional cancellation was submitted.');
    if (state.phase !== 'found' && state.phase !== 'retired')
        return notice('hidden', 'status', '');
    try {
        const args = state.record?.args;
        if (!args || !state.outcome)
            throw Error();
        const outcome = lessonCancellationOutcome(state.outcome, args);
        if (state.phase === 'retired') {
            if (outcome.kind !== 'cancelled' || state.persisted !== false)
                throw Error();
            return notice('retired', 'status', language === 'zh' ? '原取消结果已重新核实，本机记录已清理。课程取消和退款结果不变；返回课表后可继续其他课程。' : 'The original cancellation was reverified and its local record cleared. Cancellation and refund results are unchanged. Return to your schedule to continue with other lessons.');
        }
        if (outcome.kind === 'cancelled')
            return notice('cancelled', 'status', m.cancelled);
        let currentRules = null;
        if (state.currentRules !== undefined && state.currentRules !== null)
            try {
                const q = lessonCancellationQuote(state.currentRules, args.p_booking);
                currentRules = { minutes: q.minutes, late: q.late, pay_mode: q.pay_mode };
            }
            catch { }
        return notice('rejected', 'alert', m.rejected, currentRules);
    }
    catch {
        return notice('unavailable', 'alert', m.unavailable);
    }
}
