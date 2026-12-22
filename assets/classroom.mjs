// Derived from native classroom.ts; edit the native source then regenerate.
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const statuses = ['confirmed', 'completed', 'cancelled_by_student', 'cancelled_late', 'cancelled_by_teacher', 'cancelled_by_admin'];
export function classroomPhase(c, now) { return c.status.startsWith('cancelled') ? 'cancelled' : c.status === 'completed' || now >= Date.parse(c.closes_at) ? 'finished' : now < Date.parse(c.opens_at) ? 'early' : 'lobby'; }
export function parseClassroom(v, booking, actor, preview = false) {
    const id = (x) => typeof x === 'string' && (uuid.test(x) || (preview && /^(sample-[a-z0-9-]+|demo-[a-z])$/.test(x)));
    if (!v || !id(booking) || !id(actor) || v.booking_id !== booking || v.actor !== actor || !id(v.peer_id) || v.peer_id === actor || !['student', 'teacher'].includes(v.role) || typeof v.peer_name !== 'string' || !statuses.includes(v.status) || ![25, 50].includes(v.duration_min) || v.rtc_ready !== false)
        throw Error('invalid_classroom_response');
    const dates = ['starts_at', 'ends_at', 'opens_at', 'closes_at', 'server_now'].map(k => typeof v[k] === 'string' && /^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/.test(v[k]) ? Date.parse(v[k]) : NaN);
    if (dates.some(n => !Number.isFinite(n)) || dates[1] <= dates[0] || dates[2] !== dates[0] - 600000 || dates[3] !== dates[1] + 600000 || v.phase !== classroomPhase(v, dates[4]) || v.room_key !== (v.phase === 'lobby' ? 'til7-lesson-' + booking : null))
        throw Error('invalid_classroom_response');
    return { ...v };
}
export function createClassroom({ rpc, booking, actor, preview = false, onChange = () => { }, active = () => true, clock = () => performance.now() }) {
    let alive = true, fetchedAt = 0;
    const state = { context: null, phase: 'stale', busy: false, ready: false, error: '' }, live = () => alive && active(), publish = () => { if (live())
        onChange({ ...state }); };
    async function load() { if (!live() || state.busy)
        return; state.busy = true; state.ready = false; state.context = null; state.phase = 'stale'; state.error = ''; publish(); try {
        const c = await rpc('classroom_contract', {});
        if (!live())
            return;
        if (c?.version !== 1 || c.context !== 'my_classroom_context' || c.early_minutes !== 10 || c.grace_minutes !== 10 || c.fresh_seconds !== 60 || c.rtc !== false)
            throw Error('classroom_contract_unavailable');
        const v = await rpc('my_classroom_context', { p_booking: booking });
        if (!live())
            return;
        state.context = parseClassroom(v, booking, actor, preview);
        state.phase = state.context.phase;
        fetchedAt = clock();
        state.ready = true;
    }
    catch (e) {
        if (live())
            state.error = String(e?.message || 'classroom_unavailable');
    }
    finally {
        if (live()) {
            state.busy = false;
            publish();
        }
    } }
    function tick() { if (!live() || !state.context || !state.ready)
        return; const elapsed = clock() - fetchedAt; const next = elapsed < 0 || elapsed >= 60000 ? 'stale' : classroomPhase(state.context, Date.parse(state.context.server_now) + elapsed); if (next !== state.phase) {
        state.phase = next;
        if (next === 'stale')
            state.ready = false;
        publish();
    } }
    return { state, load, tick, close: () => { alive = false; state.ready = false; state.context = null; } };
}
