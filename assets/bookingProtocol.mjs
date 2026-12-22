// Derived from Native booking-protocol.ts; regenerate, do not edit.
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const statuses = ['confirmed', 'completed', 'cancelled_late', 'cancelled_by_student', 'cancelled_by_teacher', 'cancelled_by_admin'];
const invalid = () => { throw Error('booking_result_unknown'); };
function object(v, names) { if (!v || typeof v !== 'object' || Array.isArray(v) || (Object.getPrototypeOf(v) !== null && Object.getPrototypeOf(Object.getPrototypeOf(v)) !== null))
    return false; const d = Object.getOwnPropertyDescriptors(v); return Reflect.ownKeys(d).every(k => typeof k === 'string' && Object.hasOwn(d[k], 'value')) && (!names || Object.keys(d).sort().join(',') === names); }
const id = (v) => typeof v === 'string' && uuid.test(v), sameID = (a, b) => id(a) && id(b) && a.toLowerCase() === b.toLowerCase();
function instant(v, legacy = false) {
    if (typeof v !== 'string' || !Number.isFinite(Date.parse(v)))
        return null;
    const m = v.match(/^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d):(\d\d)(?:\.(\d{1,6}))?(Z|[+-]\d\d(?::?\d\d)?)$/i);
    if (!m)
        return legacy && !/^\d{4}-\d\d-\d\d[T ]/.test(v) ? BigInt(Date.parse(v)) * 1000n : null;
    const [y, mo, d, h, mi, se] = m.slice(1, 7).map(Number), calendar = new Date(0);
    calendar.setUTCFullYear(y, mo - 1, d);
    calendar.setUTCHours(h, mi, se, 0);
    if (calendar.getUTCFullYear() !== y || calendar.getUTCMonth() !== mo - 1 || calendar.getUTCDate() !== d || h > 23 || mi > 59 || se > 59)
        return null;
    const z = m[8];
    if (z !== 'Z' && z !== 'z') {
        const bits = z.slice(1).replace(':', '');
        if (Number(bits.slice(0, 2)) > 23 || Number(bits.slice(2) || '0') > 59)
            return null;
    }
    const base = Date.parse(v.replace(/\.\d+/, ''));
    return Number.isFinite(base) ? BigInt(base) * 1000n + BigInt((m[7] || '').padEnd(6, '0')) : null;
}
function amount(v) { if (typeof v !== 'number' && (typeof v !== 'string' || !/^(0|[1-9]\d*)(?:\.\d+)?$/.test(v)))
    return null; const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : null; }
export function bookingResult(v, units) { if (!object(v, 'duration_min,id,starts_at,status') || !id(v.id) || !statuses.includes(v.status) || instant(v.starts_at) === null || ![25, 50].includes(v.duration_min) || (units && v.duration_min !== (units === 1 ? 25 : 50)))
    invalid(); return { id: v.id, status: v.status, starts_at: v.starts_at, duration_min: v.duration_min }; }
// The writer returns the current full row, which has no original request UUID.
// Validate its current members and shape, then retain only four safe facts.
export function bookingAcknowledgement(args, actor, v) { if (!object(v) || !sameID(v.student_id, actor) || !sameID(v.teacher_id, args.p_teacher) || !sameID(v.id, v.id) || v.pay_mode !== args.p_pay_mode || instant(v.ends_at) === null || instant(v.starts_at) === null || instant(v.ends_at) !== (instant(v.starts_at) + BigInt((args.p_units === 1 ? 25 : 50) * 60000000)) || amount(v.student_paid) === null || (args.p_pay_mode === 'wallet' && amount(v.student_paid) !== args.p_expected))
    invalid(); return bookingResult({ id: v.id, status: v.status, starts_at: v.starts_at, duration_min: v.duration_min }, args.p_units); }
// Only SQL NULL is currently missing. A current booking may have been rescheduled.
export function recoveredBooking(args, v) { if (v === null)
    return null; if (!object(v, 'booking,expected_price,pay_mode,request_id,starts_at,teacher_id,units') || !sameID(v.request_id, args.p_request) || !sameID(v.teacher_id, args.p_teacher) || instant(v.starts_at) === null || instant(v.starts_at) !== instant(args.p_starts, true) || v.units !== args.p_units || amount(v.expected_price) === null || amount(v.expected_price) !== args.p_expected || v.pay_mode !== args.p_pay_mode)
    invalid(); return bookingResult(v.booking, args.p_units); }
