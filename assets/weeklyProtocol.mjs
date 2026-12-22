// Generated from weeklyProtocol.ts. Do not edit independently.
export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const date = (v) => typeof v === 'string' && Number.isFinite(Date.parse(v));
export const number = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
export const exact = (v, keys) => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join(',') === keys;
export const stable = (v) => JSON.stringify(v, (_k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x);
export function validZone(v) { try {
    if (typeof v !== 'string' || !v || v.length >= 80)
        return false;
    new Intl.DateTimeFormat('en', { timeZone: v });
    return true;
}
catch {
    return false;
} }
export function validSpec(s) { return exact(s, 'first,selected,teacher,tz,units,weeks') && uuid.test(s.teacher) && date(s.first) && validZone(s.tz) && [1, 2].includes(s.units) && Number.isInteger(s.weeks) && s.weeks >= 2 && s.weeks <= 8 && Array.isArray(s.selected) && s.selected.length <= s.weeks && s.selected.every((n) => Number.isInteger(n) && n >= 0 && n < s.weeks) && new Set(s.selected).size === s.selected.length; }
export const validLine = (r) => exact(r, 'index,mode,price,starts_at') && Number.isInteger(r.index) && r.index >= 0 && r.index < 8 && date(r.starts_at) && ['credits', 'wallet'].includes(r.mode) && number(r.price);
export const validCancel = (r) => exact(r, 'id,late,minutes,refund_credits,refund_wallet,starts_at') && uuid.test(r.id) && date(r.starts_at) && typeof r.late === 'boolean' && Number.isInteger(r.minutes) && r.minutes >= 0 && Number.isInteger(r.refund_credits) && r.refund_credits >= 0 && r.refund_credits <= 2 && number(r.refund_wallet);
export function validOperation(p, actor) {
    const a = p?.args;
    if (!exact(p, 'args,name') || !uuid.test(actor) || a?.p_actor !== actor || !uuid.test(a.p_request) || !Array.isArray(a.p_expected) || a.p_expected.length < 1 || a.p_expected.length > 8)
        return false;
    if (p.name === 'book_lesson_series')
        return exact(a, 'p_actor,p_expected,p_request,p_spec') && validSpec(a.p_spec) && a.p_spec.selected.length === a.p_expected.length && a.p_expected.every(validLine) && stable(a.p_expected.map((r) => r.index)) === stable(a.p_spec.selected);
    return p.name === 'cancel_lesson_series' && exact(a, 'p_actor,p_expected,p_request,p_series') && uuid.test(a.p_series) && a.p_expected.every(validCancel) && new Set(a.p_expected.map((r) => r.id)).size === a.p_expected.length;
}
export function parseQuote(q, requested) {
    if (!q || !validSpec(q.spec) || q.spec.teacher !== requested.teacher || q.spec.tz !== requested.tz || q.spec.weeks !== requested.weeks || q.spec.units !== requested.units || Date.parse(q.spec.first) !== Date.parse(requested.first) || stable(q.spec.selected) !== stable([...requested.selected].sort((a, b) => a - b)) || !Array.isArray(q.rows) || q.rows.length !== q.spec.weeks || !q.rows.every((r, i) => r.index === i && date(r.starts_at) && typeof r.included === 'boolean' && r.included === q.spec.selected.includes(i) && ['', 'slot_unavailable', 'participant_conflict', 'invalid_local_time', 'insufficient_balance'].includes(r.error) && ['', 'credits', 'wallet'].includes(r.mode) && number(r.price)))
        throw Error('invalid_response');
    const expected = q.rows.filter((r) => r.included && r.mode).map(({ index, starts_at, mode, price }) => ({ index, starts_at, mode, price }));
    if (stable(q.expected) !== stable(expected) || q.ready !== (q.spec.selected.length > 0 && q.rows.every((r) => !r.included || !r.error)) || !number(q.wallet_total) || Math.round(q.wallet_total * 100) !== Math.round(expected.filter((r) => r.mode === 'wallet').reduce((n, r) => n + r.price, 0) * 100) || q.credits_total !== expected.filter((r) => r.mode === 'credits').length * q.spec.units)
        throw Error('invalid_response');
    return q;
}
export function parseGroup(g, actor) {
    if (!g || !uuid.test(g.id) || !validSpec(g.spec) || !date(g.created_at) || !['student', 'teacher'].includes(g.role) || !Array.isArray(g.expected) || !g.expected.length || !g.expected.every(validLine) || stable(g.expected.map((r) => r.index)) !== stable(g.spec.selected) || !Array.isArray(g.bookings) || g.bookings.length !== g.expected.length || new Set(g.bookings.map((x) => x.booking?.id)).size !== g.bookings.length)
        throw Error('invalid_response');
    const status = ['confirmed', 'completed', 'cancelled_by_student', 'cancelled_by_teacher', 'cancelled_by_admin', 'cancelled_late'];
    if (!g.bookings.every((x, i) => { const b = x?.booking, r = g.expected[i]; return x?.index === r.index && date(x.original_start) && Date.parse(x.original_start) === Date.parse(r.starts_at) && uuid.test(b?.id) && uuid.test(b.student_id) && b.teacher_id === g.spec.teacher && (g.role === 'teacher' ? b.teacher_id === actor : b.student_id === actor) && b.student_id === g.bookings[0].booking.student_id && date(b.starts_at) && date(b.ends_at) && b.duration_min === g.spec.units * 25 && Date.parse(b.ends_at) - Date.parse(b.starts_at) === b.duration_min * 60000 && status.includes(b.status) && ['wallet', 'credits'].includes(b.pay_mode) && ['number', 'string'].includes(typeof b.student_paid) && b.student_paid !== '' && Number.isFinite(Number(b.student_paid)) && Number(b.student_paid) >= 0 && Number.isInteger(b.credits_used) && b.credits_used >= 0 && b.credits_used <= 2; }))
        throw Error('invalid_response');
    return g;
}
