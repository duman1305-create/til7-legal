// Generated from subscriptionPriceReview.ts. Do not edit independently.
// Pure45 preference quote validation/comparison, not Auth, notice or billing.
// Observing a quote cannot prove agreed renewal terms, delivery or consent.
const fail = () => { throw Error('subscription_price_review_response_invalid'); };
const record = (value, keys) => {
    if (value === null || typeof value !== 'object' || Array.isArray(value)
        || ![Object.prototype, null].includes(Object.getPrototypeOf(value)))
        return fail();
    const descriptors = Object.getOwnPropertyDescriptors(value);
    if (Reflect.ownKeys(descriptors).length !== keys.length || !keys.every(key => Object.hasOwn(descriptors, key) && descriptors[key].enumerable && Object.hasOwn(descriptors[key], 'value')))
        return fail();
    // Capture data fields once. Never invoke source getters or source toJSON.
    return Object.fromEntries(keys.map(key => [key, descriptors[key].value]));
};
const id = (value) => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value);
function stamp(value) {
    const m = typeof value === 'string' && /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(?:Z|\+00:00)$/.exec(value);
    if (!m || +m[1] < 1 || +m[4] > 23 || +m[5] > 59 || +m[6] > 59 || !Number.isFinite(Date.parse(value))
        || new Date(value.slice(0, 10) + 'T00:00:00Z').toISOString().slice(0, 10) !== value.slice(0, 10))
        return fail();
    return BigInt(Date.parse(value.slice(0, 19) + 'Z')) * 1000n + BigInt((m[7] || '').padEnd(6, '0'));
}
const minor = (value) => Number.isSafeInteger(value) && value >= 0 && !Object.is(value, -0);
export function subscriptionPriceReviewContract(value) {
    const contract = { version: 1, read_only: true, read: 'my_subscription_preference_price', binding: 'owner_teacher',
        snapshot: 'single_statement', agreement: 'preference_only', currency: 'CNY', minor_per_major: 100, unit_minutes: 25,
        new_booking_rule: 'fresh_explicit_confirmation', renewal_notice_rule: 'unconfigured', billing_enabled: false,
        renewal_authorized: false, notice_sent: false, paid_booking_changes: false };
    const v = record(value, Object.keys(contract));
    if (Object.entries(contract).some(([key, expected]) => v[key] !== expected))
        fail();
    return true;
}
export function subscriptionPriceReviewArgs(actor, teacher) {
    if (!id(actor) || !id(teacher) || actor === teacher)
        throw Error('invalid_subscription_price_review');
    return { p_user: actor, p_teacher: teacher };
}
export function subscriptionPreferencePrice(value, actor, teacher) {
    subscriptionPriceReviewArgs(actor, teacher);
    const v = record(value, ['actor', 'teacher', 'found', 'preference', 'observed_at', 'quote_status', 'quote']);
    if (v.actor !== actor || v.teacher !== teacher || typeof v.found !== 'boolean')
        fail();
    const seen = stamp(v.observed_at);
    if (!v.found) {
        if (v.preference !== null || v.quote !== null || v.quote_status !== 'missing')
            fail();
        return v;
    }
    const p = record(v.preference, ['status', 'units', 'weekly_lessons', 'updated_at']);
    let q = null;
    if (!['draft', 'paused', 'cancelled'].includes(p.status)
        || ![1, 2].includes(p.units) || !Number.isInteger(p.weekly_lessons) || p.weekly_lessons < 1 || p.weekly_lessons > 7
        || stamp(p.updated_at) > seen)
        fail();
    if (v.quote_status === 'quoted') {
        q = record(v.quote, ['currency', 'minor_per_major', 'unit_minutes', 'unit_minor', 'lesson_minor', 'weekly_minor']);
        if (q.currency !== 'CNY' || q.minor_per_major !== 100 || q.unit_minutes !== 25
            || ![q.unit_minor, q.lesson_minor, q.weekly_minor].every(minor)
            || BigInt(q.lesson_minor) !== BigInt(q.unit_minor) * BigInt(p.units)
            || BigInt(q.weekly_minor) !== BigInt(q.lesson_minor) * BigInt(p.weekly_lessons))
            fail();
    }
    else if (!['teacher_unavailable', 'blocked', 'onboarding_required'].includes(v.quote_status) || v.quote !== null)
        fail();
    return { ...v, preference: p, quote: q };
}
export function compareSubscriptionPreferencePrices(previous, next, actor, teacher) {
    const current = subscriptionPreferencePrice(next, actor, teacher);
    const old = previous === null ? null : subscriptionPreferencePrice(previous, actor, teacher);
    if (old && stamp(old.observed_at) > stamp(current.observed_at))
        throw Error('subscription_price_review_stale');
    let status = 'initial';
    let delta_minor = null;
    if (!current.quote || !current.preference)
        status = 'unavailable';
    else if (old) {
        if (!old.quote || !old.preference)
            status = 'initial';
        else if (old.preference.status !== current.preference.status || old.preference.units !== current.preference.units
            || old.preference.weekly_lessons !== current.preference.weekly_lessons
            || stamp(old.preference.updated_at) !== stamp(current.preference.updated_at))
            status = 'preference_changed';
        else {
            delta_minor = current.quote.unit_minor - old.quote.unit_minor;
            status = delta_minor > 0 ? 'price_increased' : delta_minor < 0 ? 'price_decreased' : 'unchanged';
        }
    }
    return { status, delta_minor, requires_fresh_booking_review: true,
        new_booking_confirmed: false, renewal_authorized: false, notice_policy: 'unconfigured', notice_sent: false,
        paid_booking_changes: false };
}
