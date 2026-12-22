// Generated from App lessonRequestHistory.ts. Do not edit independently.
import { goalClone, goalExact, goalID } from './learningGoalsProtocol.mjs';
import { historyStamp } from './accountHistory.mjs';
import { lessonCancellationOutcome } from './lessonCancellation.mjs';
const sources = ['booking', 'reschedule', 'cancelled', 'rejected'], statuses = ['confirmed', 'completed', 'cancelled_by_student', 'cancelled_late', 'cancelled_by_teacher', 'cancelled_by_admin'], reschedules = ['pending', 'accepted', 'declined', 'withdrawn', 'expired', 'superseded'];
const requestID = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v);
const key = (v) => typeof v === 'string' && sources.some(s => v.startsWith(s + ':') && requestID(v.slice(s.length + 1)) && v === v.toLowerCase());
const compare = (a, b) => { const x = historyStamp(a.recorded_at), y = historyStamp(b.recorded_at); return x === y ? (a.key === b.key ? 0 : a.key > b.key ? 1 : -1) : x > y ? 1 : -1; };
export function lessonRequestHistorySnapshot(v, actor, booking, anchor, before) {
    if (!goalExact(v, ['version', 'actor', 'booking_id', 'current', 'anchor', 'before', 'items', 'next']) || v.version !== 1 || v.actor !== actor || v.booking_id !== booking || !goalID(booking) || v.before !== before || anchor !== null && v.anchor !== anchor || v.anchor !== null && !key(v.anchor) || !Array.isArray(v.items) || v.items.length > 20)
        throw Error('invalid_request_history');
    const c = v.current;
    if (c !== null) {
        if (!goalExact(c, ['id', 'status', 'starts_at', 'ends_at', 'duration_min']) || c.id !== booking || !statuses.includes(c.status) || ![25, 50].includes(c.duration_min))
            throw Error('invalid_request_history');
        historyStamp(c.starts_at);
        historyStamp(c.ends_at);
        if (Date.parse(c.ends_at) <= Date.parse(c.starts_at))
            throw Error('invalid_request_history');
    }
    let prior = null;
    const seen = new Set();
    for (const r of v.items) {
        if (!goalExact(r, ['key', 'source', 'request_id', 'recorded_at', 'data']) || !sources.includes(r.source) || !requestID(r.request_id) || r.key !== r.source + ':' + r.request_id || !key(r.key) || seen.has(r.key) || prior && compare(prior, r) <= 0)
            throw Error('invalid_request_history');
        historyStamp(r.recorded_at);
        seen.add(r.key);
        prior = r;
        const d = r.data;
        if (r.source === 'booking') {
            if (!goalExact(d, ['starts_at', 'units', 'pay_mode', 'wallet_price_hint']) || ![1, 2].includes(d.units) || !['wallet', 'credits'].includes(d.pay_mode) || d.pay_mode === 'credits' && d.wallet_price_hint !== null || d.wallet_price_hint !== null && (typeof d.wallet_price_hint !== 'string' || !/^\d{1,10}\.\d{2}$/.test(d.wallet_price_hint)))
                throw Error('invalid_request_history');
            historyStamp(d.starts_at);
        }
        else if (r.source === 'reschedule') {
            if (!goalExact(d, ['old_start', 'new_start', 'status', 'expires_at', 'decided_at', 'effective_status']) || !reschedules.includes(d.status) || d.effective_status !== null && !reschedules.includes(d.effective_status) || c === null && d.effective_status !== null)
                throw Error('invalid_request_history');
            for (const k of ['old_start', 'new_start', 'expires_at'])
                historyStamp(d[k]);
            if (d.decided_at !== null)
                historyStamp(d.decided_at);
        }
        else {
            const result = d?.result;
            if (result?.actor !== actor || result?.request_id !== r.request_id || result?.booking_id !== booking || result?.role !== 'student' || d?.kind !== r.source)
                throw Error('invalid_request_history');
            const checked = lessonCancellationOutcome(d, { p_actor: actor, p_request: r.request_id, p_booking: booking, p_role: 'student', p_window: result.window_minutes, p_expected_late: result.expected_late });
            if (historyStamp(checked.kind === 'cancelled' ? checked.result.executed_at : checked.result.rejected_at) !== historyStamp(r.recorded_at))
                throw Error('invalid_request_history');
        }
    }
    if (v.anchor === null && v.items.length || anchor === null && v.items.length && v.anchor !== v.items[0].key || v.next !== null && (!key(v.next) || v.items.length !== 20 || v.next !== v.items.at(-1).key))
        throw Error('invalid_request_history');
    return goalClone(v);
}
export function createLessonRequestHistory(o) {
    const client = o.resolve(), auth = client.auth;
    let alive = true, serial = 0, frame = 0, busy = false, value = null, error = '', history = [];
    const bound = () => { try {
        return alive && o.active() && o.visible() && o.resolve() === client && client.auth === auth;
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; frame++; value = null; error = ''; history = []; }, emit = () => { frame++; if (alive)
        o.onChange?.(); }, sub = auth?.onAuthStateChange?.(() => { wipe(); emit(); });
    const identity = async () => { const r = await auth?.getSession?.(), s = r?.data?.session; if (r?.error || s?.user?.id !== o.actor || typeof s?.access_token !== 'string' || !s.access_token || s.access_token.length > 8000)
        throw Error('request_history_session_unavailable'); return s.user.id + ':' + s.access_token; };
    const state = () => { if (!bound())
        wipe(); return { value: value ? goalClone(value) : null, error, busy, frame, page: history.length + 1 }; };
    return { get state() { return state(); }, async read(f = frame, direction = 'refresh') { if (!goalID(o.actor) || !goalID(o.booking) || !bound() || busy || f !== frame || !['refresh', 'next', 'back'].includes(direction))
            return; let anchor = null, before = null; if (direction === 'next') {
            if (!value?.next)
                return;
            anchor = value.anchor;
            before = value.next;
        }
        else if (direction === 'back') {
            if (!history.length)
                return;
            ({ anchor, before } = history.at(-1));
        } const edge = value?.items.at(-1), previous = { anchor: value?.anchor ?? null, before: value?.before ?? null }, n = serial; busy = true; value = null; error = ''; emit(); try {
            const who = await identity();
            if (!bound() || n !== serial)
                throw Error('scope_changed');
            const r = await client.rpc('my_lesson_request_history', { p_user: o.actor, p_booking: o.booking, p_anchor: anchor, p_before: before }), failure = r?.error, raw = goalClone(r?.data);
            if (!bound() || n !== serial)
                throw Error('scope_changed');
            if (failure)
                throw failure;
            const parsed = lessonRequestHistorySnapshot(raw, o.actor, o.booking, anchor, before);
            if (direction === 'next' && edge && parsed.items[0] && compare(parsed.items[0], edge) >= 0)
                throw Error('invalid_request_history_boundary');
            const fresh = await identity();
            if (!bound() || n !== serial || fresh !== who)
                throw Error('scope_changed');
            if (direction === 'next')
                history.push(previous);
            else if (direction === 'back')
                history.pop();
            else
                history = [];
            value = parsed;
        }
        catch {
            if (n === serial) {
                value = null;
                error = 'request_history_unconfirmed';
                history = [];
            }
        }
        finally {
            busy = false;
            emit();
        } }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); try {
            sub?.data?.subscription?.unsubscribe();
        }
        catch { } } };
}
export const lessonRequestHistoryLimits = '仅显示本人原预约、本人发起的改约，以及本人学生取消成功/政策变化拒绝的现存来源，不涵盖对方发起、旧接口或全部历史。缺少记录不表示从未操作；不补造请求或响应人。原预约来源不是当时完整响应；改约状态和决定时间是本次所读保留值，不是完整不可变决策审计。取消成功与政策变化拒绝分开，拒绝不是已取消；所载窗口/迟取消预期只是当次提交参数，不是当前政策或购买版本。当前课程另列；本页不重试、取消、改约、清理或替换本机恢复记录，不是正式收据或银行到账证明。分页按来源时间和编号，每页重新读取，不冻结后续变化。';
export function lessonRequestHistoryCurrentLines(v, zh = true) { const c = v.current; return [(zh ? '原课程编号：' : 'Original course: ') + v.booking_id, ...(c ? [(zh ? '当前本人课程状态：' : 'Current owned course status: ') + c.status, (zh ? '当前课程UTC安排：' : 'Current course UTC schedule: ') + c.starts_at + ' → ' + c.ends_at + ' · ' + c.duration_min + ' min'] : [zh ? '当前课程无法按本人身份核验；只保留本人原来源，不显示替代成员信息。' : 'Current course ownership is unconfirmed; only original owned sources remain, with no replacement member details.'])]; }
export function lessonRequestHistoryRowLines(r, zh = true) { const d = r.data, base = [(zh ? '原请求编号：' : 'Original request: ') + r.request_id, (zh ? '来源类别：' : 'Source: ') + r.source, (zh ? '来源记录UTC：' : 'Source record UTC: ') + r.recorded_at]; if (r.source === 'booking')
    return [...base, (zh ? '原请求上课UTC：' : 'Original requested lesson UTC: ') + d.starts_at, (zh ? '原请求课时/方式：' : 'Original requested units/mode: ') + d.units + ' / ' + d.pay_mode, (zh ? '原学习金期望报价（非实际扣款）：' : 'Original balance quote hint (not actual debit): ') + (d.wallet_price_hint === null ? (zh ? '本来源不提供，课时模式不作现金金额解释' : 'Not supplied here; credits are not a cash amount') : 'CNY ' + d.wallet_price_hint)]; if (r.source === 'reschedule')
    return [...base, (zh ? '原安排UTC → 申请安排UTC：' : 'Original → requested schedule UTC: ') + d.old_start + ' → ' + d.new_start, (zh ? '改约记录状态 / 本次推导状态：' : 'Stored reschedule status / derived status in this read: ') + d.status + ' / ' + (d.effective_status ?? (zh ? '当前课程不可核验' : 'Current course unconfirmed')), (zh ? '原申请到期UTC：' : 'Request expiry UTC: ') + d.expires_at, (zh ? '保留决定时间UTC（不推断响应人）：' : 'Stored decision UTC (no inferred responder): ') + (d.decided_at ?? '—')]; const x = d.result; return [...base, zh ? (r.source === 'cancelled' ? '原成功取消回执（不是银行退款）' : '原政策变化拒绝回执（没有执行取消）') : (r.source === 'cancelled' ? 'Original successful cancellation outcome (not bank refund)' : 'Original policy-change rejection (no cancellation executed)'), (zh ? '当次提交窗口（分钟）/迟取消预期：' : 'Submitted window minutes / late expectation: ') + x.window_minutes + ' / ' + x.expected_late, (zh ? '原结果：' : 'Original result: ') + (r.source === 'cancelled' ? x.result_status : x.rejection_code)]; }
