// Generated from weeklyOrderContext.ts. Do not edit independently.
import { goalClone, goalExact, goalID, goalSame } from './learningGoalsProtocol.mjs';
import { historyStamp } from './accountHistory.mjs';
import { parseGroup, stable } from './weeklyProtocol.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
export const weeklyOrderContract = { version: 1, read: 'my_weekly_order_context', scope: 'original_student_group_current_pair', readonly: true, ledger_included: false, projection: 'explicit_children' };
export function parseWeeklyOrderGroup(v, actor) {
    const g = parseGroup(v, actor);
    if (g.role !== 'student' || !goalExact(g, ['id', 'spec', 'expected', 'created_at', 'role', 'bookings']))
        throw Error('invalid_weekly_order_source');
    for (const x of g.bookings)
        if (!goalExact(x, ['index', 'original_start', 'booking']) || !goalExact(x.booking, ['id', 'student_id', 'teacher_id', 'starts_at', 'ends_at', 'duration_min', 'status', 'student_paid', 'pay_mode', 'credits_used']))
            throw Error('invalid_weekly_order_source');
    return goalClone(g);
}
export function parseWeeklyOrderContext(v, actor, series) {
    if (!goalExact(v, ['version', 'actor', 'series', 'observed_at', 'group']) || v.version !== 1 || v.actor !== actor || v.series !== series)
        throw Error('invalid_weekly_order_source');
    historyStamp(v.observed_at);
    const g = parseWeeklyOrderGroup(v.group, actor);
    if (g.id !== series)
        throw Error('invalid_weekly_order_source');
    return g;
}
export function createWeeklyOrderContext(o) {
    const actor = o.actor, client = o.resolve(), auth = client?.auth, getSession = auth?.getSession, onAuthStateChange = auth?.onAuthStateChange, rpc = client?.rpc;
    let alive = true, serial = 0, frame = 0, busy = false, error = '';
    const bound = () => { try {
        return alive && goalID(actor) && o.actor === actor && o.active() === true && o.visible() === true && o.resolve() === client && client.auth === auth && auth?.getSession === getSession && auth?.onAuthStateChange === onAuthStateChange && client.rpc === rpc && typeof getSession === 'function' && typeof onAuthStateChange === 'function' && typeof rpc === 'function';
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; frame++; error = ''; }, emit = () => { frame++; if (alive)
        o.onChange?.(); };
    const session = typeof getSession === 'function' && typeof onAuthStateChange === 'function' ? createProfileProposalSession(auth, bound) : null, off = session?.subscribe(() => { wipe(); emit(); }) ?? (() => { });
    return { get state() { if (!bound())
            wipe(); return { busy, frame, error }; },
        async open(source, booking, f, allowed, consume) {
            if (!bound() || busy || f !== frame || !goalID(booking) || allowed() !== true)
                return;
            let group;
            try {
                group = parseWeeklyOrderGroup(source, actor);
                if (!group.bookings.some(x => x.booking.id === booking))
                    return;
            }
            catch {
                error = 'weekly_order_unconfirmed';
                emit();
                return;
            }
            const n = serial;
            let who = null, ok = false;
            busy = true;
            error = '';
            emit();
            const guard = () => { if (!bound() || n !== serial || who && !session?.sessionCurrent(who))
                throw Error('weekly_order_revoked'); };
            const identity = async () => { guard(); const next = await session.session(); guard(); if (next.actor !== actor || !session?.sessionCurrent(next) || who && !goalSame(next, who))
                throw Error('weekly_order_identity'); return next; };
            const read = async (name, args) => { await identity(); guard(); const response = await rpc.call(client, name, args); guard(); if (response?.error)
                throw Error('weekly_order_read'); const v = goalClone(response?.data); await identity(); guard(); return v; };
            try {
                who = await identity();
                const c = await read('weekly_order_context_contract', {});
                if (!goalExact(c, Object.keys(weeklyOrderContract)) || Object.keys(weeklyOrderContract).some(k => !goalSame(c[k], weeklyOrderContract[k])))
                    throw Error('weekly_order_contract');
                const fresh = parseWeeklyOrderContext(await read('my_weekly_order_context', { p_user: actor, p_series: group.id }), actor, group.id);
                if (stable(fresh) !== stable(group) || !fresh.bookings.some(x => x.booking.id === booking))
                    throw Error('weekly_order_changed');
                guard();
                ok = true;
            }
            catch {
                if (n === serial)
                    error = 'weekly_order_unconfirmed';
            }
            finally {
                busy = false;
                emit();
                o.onSettled?.();
            }
            if (!ok || !who || !bound() || serial !== n || busy || !session?.sessionCurrent(who) || allowed() !== true)
                return;
            wipe();
            const dispatched = serial;
            emit();
            if (!bound() || serial !== dispatched || busy || !session?.sessionCurrent(who) || allowed() !== true)
                return;
            consume(booking);
        }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); off(); session?.close(); } };
}
export const weeklyOrderLimits = '先重新核对这组原安排及所选原课程，再打开该节本人订单与扣退流水。每节原订单独立核对；本页不把整组报价当作实付或退款回执，不重发原预约/取消、不清除原恢复记录。';
