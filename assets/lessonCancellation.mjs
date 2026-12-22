// Generated from lessonCancellation.ts. Do not edit independently.
//46: pure original cancellation receipt codec. No SDK, storage, UI or auto-submit.
const fail = () => { throw Error('lesson_cancellation_response_invalid'); };
const object = (value, keys) => {
    if (value === null || typeof value !== 'object' || Array.isArray(value) || ![Object.prototype, null].includes(Object.getPrototypeOf(value)))
        fail();
    const ds = Object.getOwnPropertyDescriptors(value);
    if (Reflect.ownKeys(ds).length !== keys.length || !keys.every(k => Object.hasOwn(ds, k) && ds[k].enumerable && Object.hasOwn(ds[k], 'value')))
        fail();
    return Object.fromEntries(keys.map(k => [k, ds[k].value]));
};
const uuid = (value) => { if (typeof value !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value))
    fail(); return value.toLowerCase(); };
function stamp(value) {
    const m = typeof value === 'string' && /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(?:Z|\+00:00)$/.exec(value);
    if (!m || +m[1] < 1 || +m[4] > 23 || +m[5] > 59 || +m[6] > 59 || !Number.isFinite(Date.parse(value)) || new Date(value.slice(0, 10) + 'T00:00:00Z').toISOString().slice(0, 10) !== value.slice(0, 10))
        fail();
    return value;
}
const argsKeys = ['p_actor', 'p_request', 'p_booking', 'p_role', 'p_window', 'p_expected_late'];
const windowValid = (v) => Number.isInteger(v) && !Object.is(v, -0) && v >= 0 && v <= 2147483647;
export function lessonCancellationArgs(value) {
    const a = object(value, argsKeys);
    a.p_actor = uuid(a.p_actor);
    a.p_request = uuid(a.p_request);
    a.p_booking = uuid(a.p_booking);
    if (a.p_role === 'student') {
        if (!windowValid(a.p_window) || typeof a.p_expected_late !== 'boolean')
            fail();
    }
    else if (a.p_role !== 'teacher' || a.p_window !== null || a.p_expected_late !== null)
        fail();
    return a;
}
// Current policy is a separate read, bound only to the already rejected booking.
export function lessonCancellationQuote(value, bookingId) {
    const booking = uuid(bookingId), q = object(value, ['booking_id', 'minutes', 'late', 'pay_mode', 'quoted_at']);
    if (q.booking_id !== booking || !windowValid(q.minutes) || typeof q.late !== 'boolean' || !['credits', 'wallet'].includes(q.pay_mode))
        fail();
    q.quoted_at = stamp(q.quoted_at);
    return q;
}
export function lessonCancellationContract(value) {
    const expected = { version: 1, write: 'cancel_lesson_for_actor', read: 'my_lesson_cancellation', binding: 'actor_booking_request', replay: 'same_frozen_tuple', receipt: 'immutable_original_result', policy_basis: 'current_checked_student_legacy_teacher', refund_destination: 'wallet_or_original_credits', purchase_version_policy: false, client_enabled: false, durable_client_journal: false, automatic_submit: false };
    const v = object(value, Object.keys(expected));
    if (Object.entries(expected).some(([k, x]) => v[k] !== x))
        fail();
    return true;
}
export function lessonCancellationContractV2(value) {
    const expected = { version: 2, write: 'cancel_lesson_for_actor', read: 'my_lesson_cancellation', binding: 'actor_booking_request', replay: 'same_frozen_tuple', receipt: 'immutable_original_outcome', rejection: 'changed_policy_only', policy_basis: 'current_checked_student_legacy_teacher', refund_destination: 'wallet_or_original_credits', purchase_version_policy: false, client_enabled: false, durable_client_journal: false, automatic_submit: false };
    const v = object(value, [...Object.keys(expected), 'outcomes']);
    if (Object.entries(expected).some(([k, x]) => v[k] !== x))
        fail();
    const a = v.outcomes;
    if (!Array.isArray(a) || Object.getPrototypeOf(a) !== Array.prototype)
        fail();
    const ds = Object.getOwnPropertyDescriptors(a);
    if (Reflect.ownKeys(ds).length !== 3 || ds.length.value !== 2 || !ds.length.writable || ds.length.configurable
        || !Object.hasOwn(ds, '0') || !ds[0].enumerable || !Object.hasOwn(ds[0], 'value') || ds[0].value !== 'cancelled'
        || !Object.hasOwn(ds, '1') || !ds[1].enumerable || !Object.hasOwn(ds[1], 'value') || ds[1].value !== 'rejected')
        fail();
    return true;
}
export function lessonCancellationLookup(value) { const a = lessonCancellationArgs(value); return { p_actor: a.p_actor, p_request: a.p_request, p_booking: a.p_booking }; }
export function lessonCancellationReceipt(value, original) {
    const a = lessonCancellationArgs(original), r = object(value, ['version', 'actor', 'request_id', 'booking_id', 'role', 'window_minutes', 'expected_late', 'result_status', 'executed_at']);
    if (r.version !== 1 || r.actor !== a.p_actor || r.request_id !== a.p_request || r.booking_id !== a.p_booking || r.role !== a.p_role || r.window_minutes !== a.p_window || r.expected_late !== a.p_expected_late)
        fail();
    const status = a.p_role === 'teacher' ? 'cancelled_by_teacher' : a.p_expected_late ? 'cancelled_late' : 'cancelled_by_student';
    if (r.result_status !== status)
        fail();
    r.executed_at = stamp(r.executed_at);
    return r;
}
export function lessonCancellationRejectionReceipt(value, original) {
    const a = lessonCancellationArgs(original), r = object(value, ['version', 'actor', 'request_id', 'booking_id', 'role', 'window_minutes', 'expected_late', 'rejection_code', 'rejected_at']);
    if (a.p_role !== 'student' || r.version !== 2 || r.actor !== a.p_actor || r.request_id !== a.p_request || r.booking_id !== a.p_booking || r.role !== 'student' || r.window_minutes !== a.p_window || r.expected_late !== a.p_expected_late || r.rejection_code !== 'cancellation_changed')
        fail();
    r.rejected_at = stamp(r.rejected_at);
    return r;
}
export function lessonCancellationOutcome(value, original) {
    const v = object(value, ['kind', 'result']);
    if (v.kind === 'cancelled')
        return { kind: 'cancelled', result: lessonCancellationReceipt(v.result, original) };
    if (v.kind === 'rejected')
        return { kind: 'rejected', result: lessonCancellationRejectionReceipt(v.result, original) };
    return fail();
}
export function lessonCancellationLookupResult(value, original) {
    const a = lessonCancellationArgs(original), v = object(value, ['actor', 'request_id', 'booking_id', 'found', 'receipt']);
    if (v.actor !== a.p_actor || v.request_id !== a.p_request || v.booking_id !== a.p_booking || typeof v.found !== 'boolean')
        fail();
    if (!v.found) {
        if (v.receipt !== null)
            fail();
        return { ...v, receipt: null };
    }
    return { ...v, receipt: lessonCancellationReceipt(v.receipt, a) };
}
export function lessonCancellationLookupOutcomeResult(value, original) {
    const a = lessonCancellationArgs(original), v = object(value, ['actor', 'request_id', 'booking_id', 'found', 'receipt']);
    if (v.actor !== a.p_actor || v.request_id !== a.p_request || v.booking_id !== a.p_booking || typeof v.found !== 'boolean')
        fail();
    if (!v.found) {
        if (v.receipt !== null)
            fail();
        return { ...v, receipt: null };
    }
    return { ...v, receipt: lessonCancellationOutcome(v.receipt, a) };
}
