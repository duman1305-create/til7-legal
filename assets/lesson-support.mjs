// Generated from App lessonSupport.ts. Do not edit independently.
import { goalClone, goalExact, goalID } from './learningGoalsProtocol.mjs';
import { parseSupportList } from './courseSupport.mjs';
import { lessonRecordsSnapshot } from './lesson-records.mjs';
import { planHistoryStamp } from './reviewPlanHistory.mjs';
const before = (time, id, at, last) => planHistoryStamp(time) < planHistoryStamp(at) || planHistoryStamp(time) === planHistoryStamp(at) && id < last;
function ordered(records) { for (let i = 1; i < records.events.length; i++) {
    const a = records.events[i - 1], b = records.events[i];
    if (!before(b.occurred_at, b.id, a.occurred_at, a.id))
        throw Error('invalid_lesson_support_order');
} return records; }
export function lessonSupportSnapshot(v, o) {
    if (o.kind === 'course') {
        if (o.operator || !goalExact(v, ['version', 'actor', 'booking_id', 'records', 'cases']) || v.version !== 1 || v.actor !== o.actor || v.booking_id !== o.id)
            throw Error('invalid_lesson_support');
        const records = ordered(lessonRecordsSnapshot(v.records, o.actor, o.id)), cases = parseSupportList(v.cases, o.actor, false, 'all');
        if (records.booking.student_id !== o.actor || cases.items.some((c) => c.booking !== o.id))
            throw Error('invalid_lesson_support');
        return { kind: 'course', records, cases };
    }
    const c = v?.case;
    if (!goalExact(v, ['version', 'actor', 'operator', 'case', 'source_changed', 'records']) || v.version !== 1 || v.actor !== o.actor || v.operator !== o.operator || !goalExact(c, ['id', 'version', 'status', 'booking', 'owner', 'teacher']) || c.id !== o.id || ![c.id, c.booking, c.owner, c.teacher].every(goalID) || c.owner === c.teacher || !o.operator && c.owner !== o.actor || !Number.isInteger(c.version) || c.version < 1 || c.version >= 2147483647 || !['open', 'waiting', 'resolved', 'escalated'].includes(c.status) || typeof v.source_changed !== 'boolean' || v.source_changed !== (v.records === null))
        throw Error('invalid_lesson_support');
    let records = null;
    if (v.records !== null) {
        if (!goalExact(v.records, ['observations_only', 'booking', 'events', 'next']))
            throw Error('invalid_lesson_support');
        // Reuse the facts validator with the original student as the projection owner.
        // Actual viewer/operator authority is checked by the outer contract and SQL81;
        // this does not let an operator call the member-only SQL80 RPC as the student.
        records = ordered(lessonRecordsSnapshot({ version: 1, actor: c.owner, scope: 'current_pair', ...v.records }, c.owner, c.booking));
        if (records.booking.student_id !== c.owner || records.booking.teacher_id !== c.teacher)
            throw Error('invalid_lesson_support');
    }
    return { kind: 'case', case: goalClone(c), records };
}
export function createLessonSupport(o) {
    const client = o.resolve(), auth = client.auth;
    let alive = true, serial = 0, frame = 0, busy = false, value = null, error = '', pair = null;
    const bound = () => { try {
        return alive && o.active() && o.visible() && o.resolve() === client && client.auth === auth;
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; frame++; value = null; error = ''; }, emit = () => { frame++; if (alive)
        o.onChange?.(); }, sub = auth?.onAuthStateChange?.(() => { wipe(); emit(); });
    const identity = async () => { const r = await auth?.getSession?.(), s = r?.data?.session; if (r?.error || s?.user?.id !== o.actor || typeof s?.access_token !== 'string' || !s.access_token || s.access_token.length > 8000)
        throw Error('support_session_unavailable'); return s.user.id + ':' + s.access_token; };
    const state = () => { if (!bound())
        wipe(); return { value: value ? goalClone(value) : null, error, busy, frame }; };
    return { get state() { return state(); }, async read(f = frame, older = false) {
            if (!goalID(o.actor) || !goalID(o.id) || o.kind === 'course' && o.operator || !bound() || busy || f !== frame)
                return;
            const cursor = older ? (value?.kind === 'course' ? value.cases.next : value?.records?.next) : null;
            if (older && !cursor)
                return;
            const n = serial;
            busy = true;
            value = null;
            error = '';
            emit();
            try {
                const who = await identity();
                if (!bound() || n !== serial)
                    throw Error('scope_changed');
                const args = o.kind === 'course' ? { p_user: o.actor, p_booking: o.id, p_before: cursor?.at ?? null, p_id: cursor?.id ?? null } : { p_user: o.actor, p_case: o.id, p_operator: o.operator, p_before_time: cursor?.time ?? null, p_before_id: cursor?.id ?? null }, r = await client.rpc(o.kind === 'course' ? 'my_lesson_support_workspace' : 'my_support_lesson_records', args), failure = r?.error, raw = goalClone(r?.data);
                if (!bound() || n !== serial)
                    throw Error('scope_changed');
                if (failure)
                    throw failure;
                const parsed = lessonSupportSnapshot(raw, o), fresh = await identity(), b = parsed.records?.booking, observed = b ? b.student_id + ':' + b.teacher_id : null;
                if (cursor && (parsed.kind === 'course' ? parsed.cases.items.some((x) => !before(x.created_at, x.id, cursor.at, cursor.id)) : parsed.records?.events.some(x => !before(x.occurred_at, x.id, cursor.time, cursor.id))))
                    throw Error('invalid_lesson_support_page');
                if (pair !== null && observed !== null && pair !== observed)
                    throw Error('pair_changed');
                if (!bound() || n !== serial || fresh !== who)
                    throw Error('scope_changed');
                if (observed !== null)
                    pair = observed;
                value = parsed;
            }
            catch {
                if (n === serial) {
                    value = null;
                    error = 'lesson_support_unconfirmed';
                }
            }
            finally {
                busy = false;
                emit();
            }
        }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); try {
            sub?.data?.subscription?.unsubscribe();
        }
        catch { } } };
}
export const lessonSupportLimits = '本课可以有多个案件。请选择明确的原案或明确新建，不会自动挑选最近一案。这里读取的是本次可核对的课程与历史事件，不是提交工单时冻结的证据包，也不证明真实到课。求助或处理状态不是学生完课确认，不暂停旧结算，不判缺席责任或承诺退款、补偿。';
