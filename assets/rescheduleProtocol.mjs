// Derived from Native rescheduleProtocol.ts; regenerate, do not edit.
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const date = (v) => typeof v === 'string' && Number.isFinite(Date.parse(v));
const keys = (v, names) => Object.keys(v).sort().join(',') === names;
export function rescheduleStamp(value, zone) {
    return new Intl.DateTimeFormat('zh-CN', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'shortOffset' }).format(new Date(value));
}
export function validOperation(p, owner, booking) {
    const a = p?.args;
    return !!a && (keys(p, 'args,name') || p.name === 'respond_reschedule' && keys(p, 'args,name,new_start') && date(p.new_start)) && uuid.test(owner) && uuid.test(booking) &&
        a.p_actor === owner && a.p_booking === booking && uuid.test(a.p_request) &&
        (p.name === 'request_reschedule'
            ? keys(a, 'p_actor,p_booking,p_new,p_original,p_request') && date(a.p_new) && date(a.p_original) && Date.parse(a.p_new) !== Date.parse(a.p_original)
            : p.name === 'respond_reschedule' && keys(a, 'p_actor,p_booking,p_decision,p_request') && ['accepted', 'declined', 'withdrawn'].includes(a.p_decision));
}
export function parseSnapshot(v, actor, booking) {
    const b = v?.booking;
    if (!b || b.id !== booking || !uuid.test(b.student_id) || !uuid.test(b.teacher_id) || b.student_id === b.teacher_id || ![b.student_id, b.teacher_id].includes(actor) ||
        !date(b.starts_at) || !date(b.ends_at) || ![25, 50].includes(b.duration_min) || Date.parse(b.ends_at) - Date.parse(b.starts_at) !== b.duration_min * 60000 ||
        typeof b.status !== 'string' || !['wallet', 'credits'].includes(b.pay_mode) || !['number', 'string'].includes(typeof b.student_paid) || b.student_paid === '' || !Number.isFinite(Number(b.student_paid)) || Number(b.student_paid) < 0 || !Number.isInteger(b.credits_used) || b.credits_used < 0 ||
        !date(v.deadline) || !Number.isInteger(v.window_minutes) || v.window_minutes < 0 || typeof v.eligible !== 'boolean' || !Array.isArray(v.requests) || v.requests.length > 20 ||
        v.requests.some((r) => !uuid.test(r?.id) || ![b.student_id, b.teacher_id].includes(r.requester_id) || !date(r.old_start) || !date(r.new_start) || !date(r.created_at) || !date(r.expires_at) || !['pending', 'accepted', 'declined', 'withdrawn', 'expired', 'superseded'].includes(r.status)) ||
        new Set(v.requests.map((r) => r.id)).size !== v.requests.length || v.requests.filter((r) => r.status === 'pending').length > 1)
        throw new Error('invalid_response');
    return { booking: { id: b.id, student_id: b.student_id, teacher_id: b.teacher_id, starts_at: b.starts_at, ends_at: b.ends_at, duration_min: b.duration_min, status: b.status, student_paid: b.student_paid, pay_mode: b.pay_mode, credits_used: b.credits_used }, window_minutes: v.window_minutes, deadline: v.deadline, eligible: v.eligible, requests: v.requests.map((r) => ({ id: r.id, requester_id: r.requester_id, old_start: r.old_start, new_start: r.new_start, created_at: r.created_at, expires_at: r.expires_at, status: r.status })) };
}
export { uuid, date };
export function reschedulePlain(v, depth = 0) {
    if (depth > 10)
        throw Error();
    if (v === null || typeof v === 'string' || typeof v === 'boolean')
        return v;
    if (typeof v === 'number' && Number.isFinite(v))
        return v;
    if (Array.isArray(v)) {
        const ds = Object.getOwnPropertyDescriptors(v);
        if (v.length > 4096 || Reflect.ownKeys(ds).length !== v.length + 1)
            throw Error();
        return Array.from({ length: v.length }, (_, i) => {
            const d = ds[String(i)];
            if (!d || !Object.hasOwn(d, 'value') || !d.enumerable)
                throw Error();
            return reschedulePlain(d.value, depth + 1);
        });
    }
    if (!v || typeof v !== 'object' || ![Object.prototype, null].includes(Object.getPrototypeOf(v)))
        throw Error();
    return Object.fromEntries(Reflect.ownKeys(v).map(k => {
        const d = Object.getOwnPropertyDescriptor(v, k);
        if (typeof k !== 'string' || !d.enumerable || !Object.hasOwn(d, 'value'))
            throw Error();
        return [k, reschedulePlain(d.value, depth + 1)];
    }));
}
export const clone = (v) => reschedulePlain(v);
export function stable(v) { return JSON.stringify(v, (_k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x); }
