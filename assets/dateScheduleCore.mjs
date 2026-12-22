// Derived full Native date state machine.
export {calendarDay,dayMinutes} from './date-validation.mjs';
import {teacherDateIO} from './teacherDateIO.mjs';
import {calendarDay,dayMinutes,parseDateSnapshot,pairSnapshot} from './date-validation.mjs';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function createDateSchedule(o) {
    const { actor } = o;
    let base = '';
    const state = { frame: 0, snapshot: null, remote: null, ready: false, date: '', mode: 'weekly', minutes: [], dirty: false, busy: false, review: false, conflict: false, error: '', notice: '' };
    const signature = () => JSON.stringify([state.mode, state.mode === 'custom' ? state.minutes : []]);
    const io = teacherDateIO({ ...o, prepare: () => { state.dirty = !!state.snapshot && signature() !== base; } }, state, () => { base = ''; Object.assign(state, { snapshot: null, remote: null, ready: false, date: '', mode: 'weekly', minutes: [], dirty: false, review: false, conflict: false, error: '', notice: '' }); }), { live, rpc } = io;
    const publish = () => { state.dirty = !!state.snapshot && signature() !== base; io.publish(); };
    const available = () => live() && !state.busy;
    const editable = () => available() && state.ready && !!state.snapshot && !state.remote && !state.conflict;
    function useDate(day) { const s = state.snapshot; calendarDay(day); if (day < s.today || day > s.until)
        throw Error('invalid_date'); state.date = day; const row = s.dates.find(x => x.date === day); state.mode = row ? (row.minutes.length ? 'custom' : 'closed') : 'weekly'; state.minutes = row ? [...row.minutes] : []; base = signature(); state.review = false; state.error = ''; state.notice = ''; }
    async function read() {
        if (!UUID.test(actor) && !o.preview)
            throw Error('forbidden');
        const c = await rpc('teacher_contract', {});
        if (!live())
            return null;
        if (c?.version !== 1 || c.date_read !== 'my_date_schedule' || c.date_write !== 'save_date_schedule' || c.availability_read !== 'my_availability')
            throw Error('teacher_contract_unavailable');
        const d = parseDateSnapshot(await rpc('my_date_schedule', { p_teacher: actor }));
        if (!live())
            return null;
        const w = await rpc('my_availability', { p_teacher: actor });
        if (!live())
            return null;
        return pairSnapshot(d, w);
    }
    async function load() { await io.run(async () => { state.ready = false; state.review = false; state.error = ''; publish(); const latest = await read(); if (!live() || !latest)
        return; if (state.snapshot)
        state.remote = latest;
    else {
        state.snapshot = latest;
        useDate(latest.today);
    } state.ready = true; }, e => { state.ready = false; state.error = e?.message || 'date_load_failed'; state.conflict = !!state.snapshot; }); }
    function select(day) { if (!editable() || state.dirty)
        return; try {
        useDate(day);
    }
    catch (e) {
        state.error = e.message;
    } publish(); }
    function mode(m) { if (!editable() || !['weekly', 'closed', 'custom'].includes(m))
        return; if (m === 'custom' && state.mode !== 'custom') {
        const d = (new Date(state.date + 'T00:00:00Z').getUTCDay() + 6) % 7;
        state.minutes = state.snapshot.weekly.filter(x => x.d === d).map(x => x.m);
    } state.mode = m; state.review = false; state.notice = ''; state.error = ''; publish(); }
    function toggle(m) { if (!editable() || state.mode !== 'custom')
        return; try {
        state.minutes = dayMinutes(state.minutes.includes(m) ? state.minutes.filter(x => x !== m) : [...state.minutes, m]);
        state.review = false;
        state.notice = '';
        state.error = '';
    }
    catch (e) {
        state.error = e.message;
    } publish(); }
    function reset() { if (!editable())
        return; useDate(state.date); publish(); }
    function review() { if (!editable() || !state.dirty)
        return; if (state.mode === 'custom' && !state.minutes.length) {
        state.error = 'choose_slots_or_close';
        publish();
        return;
    } state.error = ''; state.review = true; publish(); }
    async function save() { if (!editable() || !state.dirty || !state.review)
        return; if (o.preview) {
        state.error = 'preview_read_only';
        publish();
        return;
    } const args = { p_teacher: actor, p_date: state.date, p_minutes: state.mode === 'weekly' ? null : state.mode === 'closed' ? [] : [...state.minutes], p_version: state.snapshot.version, p_tz: state.snapshot.tz }; let ack = false; await io.run(async () => { state.error = ''; state.review = false; publish(); const raw = await rpc('save_date_schedule', args); ack = true; const d = parseDateSnapshot(raw), row = d.dates.find(x => x.date === args.p_date); if (d.version === args.p_version || d.tz !== args.p_tz || args.p_date < d.today || args.p_date > d.until || (args.p_minutes === null ? !!row : JSON.stringify(row?.minutes) !== JSON.stringify(args.p_minutes)))
        throw Error('invalid_response'); const w = await rpc('my_availability', { p_teacher: actor }); state.snapshot = pairSnapshot(d, w); useDate(args.p_date); state.notice = 'date_saved'; }, e => { state.error = ack ? 'date_save_unknown' : ['availability_conflict', 'invalid_date', 'invalid_slots', 'invalid_local_time', 'too_many_dates', 'not_a_teacher', 'forbidden'].find(code => String(e?.message) === code) || 'date_save_unknown'; state.conflict = ['availability_conflict', 'date_save_unknown', 'invalid_date', 'not_a_teacher', 'forbidden'].includes(state.error); if (['not_a_teacher', 'forbidden'].includes(state.error))
        state.ready = false; state.review = false; }); }
    function resolve(keep) {
        if (!available() || !state.ready || !state.remote)
            return;
        const latest = state.remote;
        if (keep && (!state.snapshot || latest.tz !== state.snapshot.tz || state.date < latest.today || state.date > latest.until))
            return;
        const draft = { date: state.date, mode: state.mode, minutes: [...state.minutes] };
        state.snapshot = latest;
        useDate(draft.date < latest.today || draft.date > latest.until ? latest.today : draft.date);
        if (keep) {
            state.mode = draft.mode;
            state.minutes = draft.minutes;
        }
        state.remote = null;
        state.conflict = false;
        state.review = false;
        state.notice = keep ? (signature() === base ? 'date_matches' : 'draft_review') : 'latest_loaded';
        publish();
    }
    return { state, load, select, mode, toggle, reset, review, save, resolve, invalidate: io.invalidate, close: io.close };
}
