// Generated from reviewPlanCompletion.ts. Do not edit independently.
import { goalClone, goalExact, goalID } from './learningGoalsProtocol.mjs';
import { historyStamp } from './accountHistory.mjs';
import { validPlan } from './review-plan.mjs';
import { validReview } from './lesson-review.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
const integer = (v) => Number.isInteger(v) && v > 0 && v <= 2147483647, fail = () => { throw Error('invalid_plan_completion'); };
export function completionValue(v, actor, booking, version) {
    if (!goalID(actor) || !goalID(booking) || !integer(version) || !goalExact(v, ['version', 'actor', 'booking', 'selected_version', 'course', 'plan', 'source', 'latest_plan_version', 'can_complete', 'completion']) || v.version !== 1 || v.actor !== actor || v.booking !== booking || v.selected_version !== version || !integer(v.latest_plan_version) || v.latest_plan_version < version || typeof v.can_complete !== 'boolean')
        fail();
    const c = v.course, p = v.plan, a = v.source, r = v.completion;
    if (!goalExact(c, ['student', 'teacher', 'starts_at', 'ends_at', 'status']) || c.student !== actor || !goalID(c.teacher) || c.teacher === actor || !['confirmed', 'completed', 'cancelled_by_student', 'cancelled_late', 'cancelled_by_teacher', 'cancelled_by_admin'].includes(c.status) || historyStamp(c.ends_at) <= historyStamp(c.starts_at))
        fail();
    if (!goalExact(p, ['version', 'source_version', 'body', 'planned_on', 'state', 'reflection', 'updated_at', 'completed_at']) || p.version !== version || !integer(p.source_version) || !validPlan(p))
        fail();
    historyStamp(p.updated_at);
    if (p.state === 'done')
        historyStamp(p.completed_at);
    else if (p.completed_at !== null)
        fail();
    if (!goalExact(a, ['version', 'summary', 'homework', 'next_focus', 'updated_at']) || a.version !== p.source_version || !validReview(a))
        fail();
    historyStamp(a.updated_at);
    if (r !== null) {
        if (!goalExact(r, ['plan_version', 'result_version', 'reflection', 'completed_at']) || !integer(r.plan_version) || r.plan_version >= 2147483647 || r.result_version !== r.plan_version + 1 || ![r.plan_version, r.result_version].includes(version) || r.result_version > v.latest_plan_version || !validPlan({ ...p, state: 'done', reflection: r.reflection }))
            fail();
        historyStamp(r.completed_at);
        if (version === r.result_version && (p.state !== 'done' || p.reflection !== r.reflection || p.completed_at !== r.completed_at))
            fail();
        if (version === r.plan_version && p.state !== 'pending')
            fail();
    }
    if (v.can_complete && (r !== null || p.state !== 'pending' || version !== v.latest_plan_version || version >= 2147483647 || !['confirmed', 'completed'].includes(c.status)))
        fail();
    return goalClone(v);
}
export const completionDisclaimer = '仅对这条已保存的原计划自报已复习，保留原内容、日期和老师原发布版本；另写完成回顾。不是成绩、出勤、课程完课或结算。每个原计划版本只完成一次；未知结果只查原计划，不自动重派。查询未见记录不代表迟到操作已取消，离开页面不会撤销已发出的操作。';
export const completionLines = (v) => ['原课程：' + v.booking, '所选计划 v' + v.plan.version + ' · 原发布 v' + v.plan.source_version, '计划内容：' + v.plan.body, '原复习日期：' + v.plan.planned_on, '原总结：' + v.source.summary, '原题：' + v.source.homework, '原下次建议：' + v.source.next_focus, '当前最高计划 v' + v.latest_plan_version, ...(v.completion ? ['原计划 v' + v.completion.plan_version + ' 已自报完成 → 计划 v' + v.completion.result_version, '实际原回顾：' + v.completion.reflection, '记录UTC：' + v.completion.completed_at] : [v.can_complete ? '可以核对这条原计划的自报完成' : '这条计划当前不能新增完成，请返回明确选择当前待复习计划。'])];
const contract = { version: 1, read: 'my_review_plan_completion', complete: 'complete_original_review_plan', key: 'booking_original_plan', max_chars: 2000, self_report: true };
export function createPlanCompletion(o) {
    const client = o.resolve(), auth = client.auth;
    let alive = true, serial = 0, frame = 0, busy = false, value = null, draft = '', error = '', unknown = false, ticket = null;
    const bound = () => { try {
        return alive && o.active() && o.visible() && o.resolve() === client && client.auth === auth;
    }
    catch {
        return false;
    } }, wipe = () => { serial++; value = null; draft = ''; ticket = null; error = ''; }, emit = () => { frame++; if (alive)
        o.onChange?.(); }, guard = (n) => { if (n !== serial || !bound())
        throw Error('scope_changed'); }, bridge = createProfileProposalSession(auth, bound), off = bridge.subscribe(() => { wipe(); emit(); });
    async function fresh(n, prior) { guard(n); const who = await bridge.session(); guard(n); if (who.actor !== o.actor || !bridge.sessionCurrent(who) || prior && who.token !== prior.token)
        throw Error('scope_changed'); return who; }
    async function rpc(n, name, args, beforeDispatch) { const who = await fresh(n); guard(n); beforeDispatch?.(who); const r = await client.rpc(name, args); guard(n); const e = r?.error; if (e) {
        if ([401, 403].includes(r?.status) || ['PGRST301', 'PGRST303', '42501'].includes(e?.code) || /forbidden|not_authenticated|permission denied/.test(e?.message ?? ''))
            wipe();
        throw e;
    } const raw = goalClone(r?.data); guard(n); await fresh(n, who); guard(n); return raw; }
    const args = () => ({ p_user: o.actor, p_booking: o.booking, p_version: o.version }), read = async (n) => completionValue(await rpc(n, 'my_review_plan_completion', args()), o.actor, o.booking, o.version), current = (f) => bound() && !busy && !o.blocked?.() && frame === f;
    async function run(fn) { if (!bound() || busy || o.blocked?.())
        return; const n = serial; busy = true; error = ''; emit(); try {
        await fn(n);
        guard(n);
    }
    catch {
        if (n === serial && bound()) {
            value = null;
            ticket = null;
            error = unknown ? 'completion_unknown' : 'completion_unconfirmed';
        }
    }
    finally {
        busy = false;
        emit();
        o.onSettled?.();
    } }
    return { get state() { if (!bound())
            wipe(); return { frame, busy, value: value ? goalClone(value) : null, draft, review: ticket ? { value: goalClone(ticket.value), reflection: ticket.reflection } : null, unknown, error }; },
        async load(f = frame) { if (!current(f) || ticket)
            return; await run(async (n) => { value = null; const c = await rpc(n, 'review_plan_completion_contract', {}); guard(n); if (!goalExact(c, Object.keys(contract)) || Object.keys(contract).some(k => c[k] !== contract[k]))
            fail(); const v = await read(n); guard(n); value = v; if (v.completion) {
            unknown = false;
            draft = '';
        }
        else if (unknown)
            error = 'completion_missing_unknown'; }); },
        edit(text, f = frame) { if (!current(f) || unknown || !value?.can_complete || ticket || typeof text !== 'string' || Array.from(text).length > 2000)
            return; draft = text; error = ''; emit(); },
        async review(f = frame) { if (!current(f) || unknown || !value?.can_complete || ticket || !validPlan({ ...value.plan, state: 'done', reflection: draft }))
            return; const old = goalClone(value), text = draft; await run(async (n) => { const v = await read(n); guard(n); if (JSON.stringify(v) !== JSON.stringify(old) || !v.can_complete)
            throw Error(); const who = await fresh(n); guard(n); ticket = { value: v, reflection: text, token: who.token, until: performance.now() + 45000 }; }); },
        cancelReview(f = frame) { if (!current(f))
            return; ticket = null; emit(); },
        async confirm(f = frame) { if (!current(f) || unknown || !ticket)
            return; const t = ticket; ticket = null; await run(async (n) => { const who = await fresh(n, t); guard(n); if (who.token !== t.token || performance.now() >= t.until)
            throw Error(); const v = await read(n); guard(n); if (JSON.stringify(v) !== JSON.stringify(t.value) || !v.can_complete)
            throw Error(); await fresh(n, who); guard(n); if (performance.now() >= t.until)
            throw Error(); const r = completionValue(await rpc(n, 'complete_original_review_plan', { ...args(), p_reflection: t.reflection }, who => { if (who.token !== t.token || performance.now() >= t.until)
            throw Error(); guard(n); unknown = true; }), o.actor, o.booking, o.version); guard(n); if (!r.completion || r.completion.plan_version !== o.version || r.completion.reflection !== t.reflection || r.plan.source_version !== t.value.plan.source_version || r.plan.body !== t.value.plan.body || r.plan.planned_on !== t.value.plan.planned_on)
            fail(); value = r; unknown = false; draft = ''; }); },
        discard(f = frame) { if (!current(f))
            return; draft = ''; ticket = null; error = ''; emit(); }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); off(); bridge.close(); } };
}
