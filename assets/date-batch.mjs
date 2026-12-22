// Derived from native dateBatch.ts; no independent controller edits.
import { teacherDateIO } from './teacherDateIO.mjs';
import { calendarDay, dayMinutes, parseDateSnapshot, pairSnapshot } from './date-validation.mjs';
export function rangeDays(from, to) { calendarDay(from); calendarDay(to); const n = (Date.parse(to + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / 864e5 + 1; if (n < 1 || n > 31)
    throw Error('invalid_range'); return Array.from({ length: n }, (_, i) => new Date(Date.parse(from + 'T00:00:00Z') + i * 864e5).toISOString().slice(0, 10)); }
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function batchReview(s, from, to, mode, minutes) {
    const days = rangeDays(from, to);
    if (days[0] < s.today || days.at(-1) > s.until)
        throw Error('invalid_date');
    const after = mode === 'weekly' ? null : mode === 'closed' ? [] : dayMinutes(minutes);
    if (mode === 'custom' && !after?.length)
        throw Error('choose_slots_or_close');
    const rows = days.map(date => { const row = s.dates.find(x => x.date === date), before = row ? [...row.minutes] : null; return { date, before, after: after ? [...after] : null, booked: s.booked_days.find(x => x.date === date)?.count || 0, changed: !same(before, after) }; });
    const count = s.dates.length + rows.filter(r => r.changed && r.before === null && r.after !== null).length - rows.filter(r => r.changed && r.before !== null && r.after === null).length;
    if (count > 90)
        throw Error('too_many_dates');
    return { rows, changes: rows.filter(r => r.changed).map(r => ({ date: r.date, minutes: r.after })), total: rows.reduce((n, r) => n + r.booked, 0), overwrites: rows.filter(r => r.changed && r.before !== null).length, version: s.version, tz: s.tz };
}
export function canKeepBatch(state) { try {
    const s = state.remote;
    if (!s || s.tz !== state.snapshot?.tz)
        return false;
    const days = rangeDays(state.from, state.to);
    return days[0] >= s.today && days.at(-1) <= s.until;
}
catch {
    return false;
} }
export function createDateBatch(o) {
    const { actor, preview = false } = o;
    const state = { frame: 0, snapshot: null, remote: null, from: '', to: '', mode: 'closed', minutes: [], ready: false, busy: false, dirty: false, review: null, error: '', notice: '' };
    const io = teacherDateIO(o, state, () => { Object.assign(state, { snapshot: null, remote: null, from: '', to: '', mode: 'closed', minutes: [], ready: false, dirty: false, review: null, error: '', notice: '' }); }), { live, publish, rpc } = io;
    const editable = () => live() && state.ready && !state.busy && !state.remote && !!state.snapshot;
    function adopt(s) { state.snapshot = s; state.remote = null; state.from = s.today; state.to = s.today; state.mode = 'closed'; state.minutes = []; state.dirty = false; state.review = null; }
    async function read() { const c = await rpc('teacher_contract', {}); if (!live())
        return null; if (c?.version !== 1 || c.date_read !== 'my_date_schedule' || c.availability_read !== 'my_availability' || c.date_batch_write !== 'save_date_schedule_batch' || c.date_batch_max !== 31)
        throw Error('teacher_contract_unavailable'); const d = parseDateSnapshot(await rpc('my_date_schedule', { p_teacher: actor })); if (!live())
        return null; const w = await rpc('my_availability', { p_teacher: actor }); return live() ? pairSnapshot(d, w) : null; }
    async function load() { await io.run(async () => { state.ready = false; state.review = null; state.error = ''; publish(); const s = await read(); if (!live() || !s)
        return; if (state.snapshot && state.dirty)
        state.remote = s;
    else
        adopt(s); state.ready = true; state.notice = state.remote ? 'latest_loaded' : ''; }, e => { state.ready = false; state.error = e?.message || 'date_load_failed'; }); }
    function edit(field, value) { if (!editable())
        return; state[field] = value; state.dirty = true; state.review = null; state.error = ''; state.notice = ''; publish(); }
    function mode(v) { if (!editable() || !['closed', 'weekly', 'custom'].includes(v))
        return; if (v === 'custom' && state.mode !== 'custom') {
        try {
            calendarDay(state.from);
            const d = (new Date(state.from + 'T00:00:00Z').getUTCDay() + 6) % 7;
            state.minutes = state.snapshot.weekly.filter(x => x.d === d).map(x => x.m);
        }
        catch {
            state.minutes = [];
        }
    } state.mode = v; state.dirty = true; state.review = null; state.error = ''; state.notice = ''; publish(); }
    function toggle(m) { if (!editable() || state.mode !== 'custom')
        return; try {
        state.minutes = dayMinutes(state.minutes.includes(m) ? state.minutes.filter(x => x !== m) : [...state.minutes, m]);
        state.dirty = true;
        state.review = null;
        state.error = '';
        state.notice = '';
    }
    catch (e) {
        state.error = e.message;
    } publish(); }
    function review() { if (!editable())
        return; try {
        const q = batchReview(state.snapshot, state.from, state.to, state.mode, state.minutes);
        state.review = q.changes.length ? q : null;
        state.dirty = !!q.changes.length;
        state.notice = q.changes.length ? '' : 'batch_matches';
        state.error = '';
    }
    catch (e) {
        state.review = null;
        state.error = e.message;
    } publish(); }
    function reset() { if (!editable())
        return; adopt(state.snapshot); state.error = ''; state.notice = ''; publish(); }
    async function save() { if (!editable() || !state.review || !state.dirty)
        return; if (preview) {
        state.error = 'preview_read_only';
        publish();
        return;
    } const q = state.review, args = { p_teacher: actor, p_changes: q.changes, p_version: q.version, p_tz: q.tz }; let ack = false; await io.run(async () => { state.review = null; state.error = ''; publish(); const raw = await rpc('save_date_schedule_batch', args); ack = true; const d = parseDateSnapshot(raw); if (d.version === args.p_version || d.tz !== q.tz || q.changes.some(x => { const row = d.dates.find(r => r.date === x.date); return !same(row ? row.minutes : null, x.minutes); }))
        throw Error('invalid_response'); const w = await rpc('my_availability', { p_teacher: actor }); adopt(pairSnapshot(d, w)); state.notice = 'batch_saved'; }, e => { state.error = ack ? 'batch_save_unknown' : ['availability_conflict', 'invalid_date', 'invalid_slots', 'invalid_local_time', 'too_many_dates', 'not_a_teacher', 'forbidden', 'invalid_batch'].find(x => String(e?.message) === x) || 'batch_save_unknown'; if (['availability_conflict', 'invalid_date', 'not_a_teacher', 'forbidden', 'batch_save_unknown'].includes(state.error))
        state.ready = false; }); }
    function resolve(keep) { if (!live() || state.busy || !state.ready || !state.remote)
        return; if (keep && !canKeepBatch(state))
        return; const s = state.remote; if (keep) {
        state.snapshot = s;
        state.remote = null;
        state.review = null;
        state.error = '';
        state.notice = 'draft_review';
        try {
            if (!batchReview(s, state.from, state.to, state.mode, state.minutes).changes.length) {
                state.dirty = false;
                state.notice = 'batch_matches';
            }
        }
        catch {
            state.dirty = true;
        }
    }
    else {
        adopt(s);
        state.error = '';
        state.notice = 'latest_adopted';
    } publish(); }
    return { state, load, edit, mode, toggle, review, save, reset, resolve, invalidate: io.invalidate, close: io.close };
}
