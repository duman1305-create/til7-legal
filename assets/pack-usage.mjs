// Generated from App packUsage.ts. Do not edit independently.
import { goalClone, goalExact, goalID } from './learningGoalsProtocol.mjs';
import { historyStamp } from './accountHistory.mjs';
const useID = (v) => typeof v === 'string' && /^[1-9]\d{0,18}$/.test(v) && BigInt(v) <= 9223372036854775807n;
const integer = (v, min = 0) => Number.isInteger(v) && v >= min && v <= 32767;
const money = (v) => typeof v === 'string' && /^(?:0|[1-9]\d{0,9})\.\d{2}$/.test(v);
const unit = (v) => typeof v === 'string' && /^(?:0|[1-9]\d{0,5})(?:\.\d{1,4})?$/.test(v);
export function packUsageSnapshot(v, actor, order, anchor, before) {
    const o = v?.order;
    if (!goalExact(v, ['version', 'actor', 'order', 'anchor', 'before', 'items', 'next']) || v.version !== 1 || v.actor !== actor || !goalExact(o, ['id', 'name', 'credits', 'amount', 'channel', 'status', 'created_at']) || o.id !== order || !goalID(o.id) || typeof o.name !== 'string' || [...o.name].length > 200 || !integer(o.credits, 1) || !money(o.amount) || !['test', 'redeem', 'manual', 'wechat', 'alipay', 'iap'].includes(o.channel) || !['paid', 'refunded'].includes(o.status) || v.before !== before || anchor !== null && v.anchor !== anchor || v.anchor !== null && !useID(v.anchor) || !Array.isArray(v.items) || v.items.length > 20)
        throw Error('invalid_pack_usage');
    historyStamp(o.created_at);
    let prior = before ?? (v.anchor === null ? null : (BigInt(v.anchor) + 1n).toString());
    for (const r of v.items) {
        const b = r?.batch, l = r?.lesson;
        if (!goalExact(r, ['id', 'booking_id', 'batch_id', 'credits', 'unit_value', 'restored_at', 'batch', 'lesson']) || !useID(r.id) || !goalID(r.booking_id) || !goalID(r.batch_id) || !integer(r.credits, 1) || !unit(r.unit_value) || !goalExact(b, ['credits_total', 'credits_left', 'status', 'expires_at']) || !integer(b.credits_total, 1) || !integer(b.credits_left) || b.credits_left > b.credits_total || !['active', 'used_up', 'expired', 'refunded'].includes(b.status) || prior === null || BigInt(r.id) >= BigInt(prior) || BigInt(r.id) > BigInt(v.anchor))
            throw Error('invalid_pack_usage');
        prior = r.id;
        historyStamp(b.expires_at);
        if (r.restored_at !== null)
            historyStamp(r.restored_at);
        if (l !== null) {
            if (!goalExact(l, ['id', 'status', 'pay_mode', 'starts_at', 'ends_at', 'duration_min', 'teacher_name']) || l.id !== r.booking_id || !['confirmed', 'completed', 'cancelled_by_student', 'cancelled_late', 'cancelled_by_teacher', 'cancelled_by_admin'].includes(l.status) || !['wallet', 'credits'].includes(l.pay_mode) || ![25, 50].includes(l.duration_min) || l.teacher_name !== null && (typeof l.teacher_name !== 'string' || [...l.teacher_name].length > 200))
                throw Error('invalid_pack_usage');
            historyStamp(l.starts_at);
            historyStamp(l.ends_at);
            if (Date.parse(l.ends_at) <= Date.parse(l.starts_at))
                throw Error('invalid_pack_usage');
        }
    }
    if (v.anchor === null && v.items.length || anchor === null && v.items.length && v.anchor !== v.items[0].id || v.next !== null && (!useID(v.next) || v.items.length !== 20 || v.next !== v.items.at(-1).id))
        throw Error('invalid_pack_usage');
    return goalClone(v);
}
export function createPackUsage(o) {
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
        throw Error('pack_session_unavailable'); return s.user.id + ':' + s.access_token; };
    const state = () => { if (!bound())
        wipe(); return { value: value ? goalClone(value) : null, error, busy, frame, page: history.length + 1 }; };
    return { get state() { return state(); }, async read(f = frame, direction = 'refresh') { if (!goalID(o.actor) || !goalID(o.order) || !bound() || busy || f !== frame || !['refresh', 'next', 'back'].includes(direction))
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
        } const previous = { anchor: value?.anchor ?? null, before: value?.before ?? null }, n = serial; busy = true; value = null; error = ''; emit(); try {
            const who = await identity();
            if (!bound() || n !== serial)
                throw Error('scope_changed');
            const r = await client.rpc('my_pack_usage', { p_user: o.actor, p_order: o.order, p_anchor: anchor, p_before: before }), failure = r?.error, raw = goalClone(r?.data);
            if (!bound() || n !== serial)
                throw Error('scope_changed');
            if (failure)
                throw failure;
            const parsed = packUsageSnapshot(raw, o.actor, o.order, anchor, before), fresh = await identity();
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
                error = 'pack_usage_unconfirmed';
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
export const packUsageLimits = '查询源库现存分配记录及本次当前状态；旧库删除课程会级联删除使用记录，本页不恢复已缺失历史，也不新增不可变账本。按原使用编号倒序分页；编号不是发生时间，原使用表没有单独发生时间。当前课程安排不是使用时间。每笔是原批次使用，跨批次的一课可能多笔；恢复后再次使用会有新记录，不把累计笔数或课时相加当消费总额。原恢复标记不表示现在可预约、现金或银行退款；当前批次状态、剩余、到期分别核对，实际预约仍由原规则复核。这里不退款、恢复、转移或过期任何权益，不是正式收据。';
export function packUsageOrderLines(v, zh = true) { const o = v.order; return [(zh ? '原课包订单：' : 'Original pack order: ') + o.id, o.name, (zh ? '原课包课时：' : 'Original pack credits: ') + o.credits, (zh ? '原内部订单金额（非渠道凭证）：CNY ' : 'Original internal order amount (not provider proof): CNY ') + o.amount, (zh ? '原订单记录状态/渠道：' : 'Order record status/channel: ') + o.status + ' / ' + o.channel, (zh ? '原订单创建UTC：' : 'Order creation UTC: ') + o.created_at]; }
export function packUsageRowLines(r, zh = true) { return [(zh ? '原使用编号：' : 'Original use ID: ') + r.id, (zh ? '原批次：' : 'Original batch: ') + r.batch_id, (zh ? '本笔分配课时：' : 'Credits allocated in this row: ') + r.credits, (zh ? '本笔内部单位账面值：CNY ' : 'Original internal unit value: CNY ') + r.unit_value, (zh ? '原恢复标记UTC：' : 'Original restoration marker UTC: ') + (r.restored_at ?? (zh ? '未记录恢复' : 'No restoration recorded')), (zh ? '本次批次记录状态：' : 'Batch record status in this read: ') + r.batch.status, (zh ? '本次批次剩余/原总课时：' : 'Batch remaining/original credits in this read: ') + r.batch.credits_left + ' / ' + r.batch.credits_total, (zh ? '本次批次到期UTC：' : 'Batch expiry UTC in this read: ') + r.batch.expires_at, (zh ? '关联原课程：' : 'Original lesson: ') + r.booking_id, ...(r.lesson ? [(zh ? '当前本人课程状态/方式：' : 'Current owned lesson status/mode: ') + r.lesson.status + ' / ' + r.lesson.pay_mode, (zh ? '当前老师显示名（非原分配快照）：' : 'Current tutor display name (not an allocation snapshot): ') + (r.lesson.teacher_name ?? (zh ? '未提供' : 'Not supplied')), (zh ? '当前课程UTC安排（不是使用发生时间）：' : 'Current lesson UTC schedule (not allocation time): ') + r.lesson.starts_at + ' → ' + r.lesson.ends_at + ' · ' + r.lesson.duration_min + ' min'] : [zh ? '当前课程无法按本人身份核验，保留本人原使用记录，不展示其他成员信息或换绑课程。' : 'Current lesson ownership is unconfirmed. Keep the original owned use; no replacement members or lesson details are shown.'])]; }
