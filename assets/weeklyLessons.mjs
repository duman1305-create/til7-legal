// Generated from weeklyLessons.ts. Do not edit independently.
import { uuid, date, exact, stable, validZone, validSpec, validCancel, validOperation, parseQuote, parseGroup } from './weeklyProtocol.mjs';
export { validZone, parseQuote, parseGroup } from './weeklyProtocol.mjs';
export const weeklyStamp = (value, zone) => new Intl.DateTimeFormat('zh-CN', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'shortOffset' }).format(new Date(value));
// Whole-chain lease and storage queue are separate: no recursive queue deadlock.
const chains = new Map();
export function nativeWeeklyLease(key, work) {
    const prior = chains.get(key) || Promise.resolve(), job = prior.catch(() => { }).then(work);
    chains.set(key, job);
    void job.finally(() => { if (chains.get(key) === job)
        chains.delete(key); }).catch(() => { });
    return job;
}
export class WeeklyStore {
    storage;
    backend;
    options;
    queue = Promise.resolve();
    constructor(storage, backend, options = {}) {
        this.storage = storage;
        this.backend = backend;
        this.options = options;
    }
    key(actor) { if (!uuid.test(actor))
        throw Error('storage_failed'); return (this.options.web ? 'til7.weekly.v1:' : 'til7:weekly:v1:') + encodeURIComponent(this.backend) + ':' + actor; }
    serial(work) { const p = this.queue.then(work, work); this.queue = p.catch(() => { }); return p; }
    run(actor, work) { return (this.options.lease || nativeWeeklyLease)(this.key(actor), work); }
    async read(actor) { const raw = await this.storage.getItem(this.key(actor)); if (raw === null)
        return null; let p; try {
        if (typeof raw !== 'string' || raw.length > 16000)
            throw Error();
        p = JSON.parse(raw);
    }
    catch {
        throw Error('storage_failed');
    } if (!validOperation(p, actor))
        throw Error('storage_failed'); return p; }
    load(actor, guard = () => { }) { return this.serial(async () => { guard(); const p = await this.read(actor); guard(); return p; }); }
    reserve(p, guard = () => { }) { return this.serial(async () => { guard(); if (!validOperation(p, p.args.p_actor))
        throw Error('storage_failed'); const old = await this.read(p.args.p_actor); guard(); if (old && stable(old) !== stable(p))
        throw Error('pending_exists'); if (!old) {
        await this.storage.setItem(this.key(p.args.p_actor), JSON.stringify(p));
        guard();
    } const saved = await this.read(p.args.p_actor); guard(); if (stable(saved) !== stable(p))
        throw Error('storage_failed'); return JSON.parse(JSON.stringify(saved)); }); }
    finish(p, guard = () => { }) { return this.serial(async () => { guard(); const old = await this.read(p.args.p_actor); guard(); if (old && stable(old) !== stable(p))
        throw Error('pending_exists'); if (old) {
        await this.storage.removeItem(this.key(p.args.p_actor));
        guard();
        if (await this.read(p.args.p_actor) !== null)
            throw Error('storage_failed');
        guard();
    } }); }
}
const clone = (v) => JSON.parse(JSON.stringify(v));
export function parseWeeklyCancellation(q, g) {
    if (!exact(q, 'id,rows') || q.id !== g.id || g.role !== 'student' || !Array.isArray(q.rows) || q.rows.length > 8 || !q.rows.every(validCancel) || new Set(q.rows.map((r) => r.id)).size !== q.rows.length || q.rows.some((r) => !g.bookings.some(x => x.booking.id === r.id && Date.parse(x.booking.starts_at) === Date.parse(r.starts_at))))
        throw Error('invalid_response');
    return clone(q);
}
export function associatedWeeklyGroup(v, p, actor) {
    const g = parseGroup(v, actor);
    if (g.role !== 'student')
        throw Error('invalid_response');
    if (p.name === 'book_lesson_series') {
        if (g.id !== p.args.p_request || stable(g.spec) !== stable(p.args.p_spec) || stable(g.expected) !== stable(p.args.p_expected))
            throw Error('invalid_response');
    }
    else if (g.id !== p.args.p_series || p.args.p_expected.some(r => !g.bookings.some(x => x.booking.id === r.id && Date.parse(x.booking.starts_at) === Date.parse(r.starts_at) && x.booking.status === (r.late ? 'cancelled_late' : 'cancelled_by_student'))))
        throw Error('invalid_response');
    return clone(g);
}
export function createWeeklyLessons(o) {
    const { rpc, store, actor, randomUUID } = o;
    let alive = true, serial = 0;
    const live = () => { try {
        return alive && (o.active?.() ?? true) === true;
    }
    catch {
        return false;
    } };
    const state = { frame: 0, ready: false, groups: [], firstSlots: [], teacher: '', first: '', tz: validZone(o.initialZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone) ? (o.initialZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone) : 'UTC', weeks: 4, units: 1, quote: null, cancellation: null, review: null, pending: null, busy: false, storageBlocked: false, checked: false, resolved: false, dirty: false, error: '', result: null };
    const clearDraft = () => { state.quote = null; state.cancellation = null; state.review = null; state.dirty = false; };
    const wipe = () => { serial++; state.frame++; state.ready = false; state.checked = false; state.groups = []; state.result = null; state.pending = null; state.firstSlots = []; state.teacher = ''; state.first = ''; state.resolved = false; clearDraft(); };
    const notify = () => { state.frame++; if (live())
        o.onChange?.(clone(state)); };
    const available = () => live() && !state.busy && (o.canStart?.() ?? true), draftable = () => available() && state.ready && state.checked && !state.pending && !state.storageBlocked;
    async function run(work) {
        if (!available())
            return;
        state.busy = true;
        const n = serial;
        state.error = '';
        o.onStart?.();
        notify();
        const guard = () => { if (!live() || serial !== n)
            throw Error('weekly_revoked'); };
        const io = async (fn) => { guard(); await o.checkpoint?.(); guard(); const v = await fn(); guard(); await o.checkpoint?.(); guard(); return v; };
        try {
            await store.run(actor, async () => { guard(); await o.before?.(); guard(); await work(io, guard); });
        }
        catch (e) {
            if (live() && n === serial) {
                state.error = e?.message || 'service_unavailable';
            }
        }
        finally {
            state.busy = false;
            if (live()) {
                if (state.storageBlocked)
                    state.error = 'storage_failed';
                notify();
            }
            o.onSettled?.();
        }
    }
    const finish = async (p, io, guard) => { try {
        await io(() => store.finish(p, guard));
        state.pending = null;
        state.resolved = false;
    }
    catch (e) {
        guard();
        state.storageBlocked = true;
        state.error = 'storage_failed';
    } };
    const accept = async (g, p, io, guard) => { state.result = clone(g); state.groups = [clone(g), ...state.groups.filter(x => x.id !== g.id)]; clearDraft(); state.teacher = ''; state.first = ''; state.firstSlots = []; state.checked = true; state.resolved = true; await finish(p, io, guard); };
    async function load() {
        return run(async (io, guard) => {
            state.ready = false;
            state.checked = false;
            clearDraft();
            notify();
            try {
                state.pending = await io(() => store.load(actor, guard));
                state.storageBlocked = false;
                if (!state.pending)
                    state.resolved = false;
            }
            catch (e) {
                guard();
                state.storageBlocked = true;
                state.error = 'storage_failed';
            }
            const c = await io(() => rpc('series_contract', {}));
            if (c?.version !== 1 || c.quote !== 'quote_lesson_series' || c.book !== 'book_lesson_series' || c.cancel !== 'cancel_lesson_series' || c.finite_weeks !== 8)
                throw Error('service_unavailable');
            const groups = await io(() => rpc('list_lesson_series', { p_actor: actor }));
            if (!Array.isArray(groups) || groups.length > 50)
                throw Error('invalid_response');
            state.groups = groups.map(g => clone(parseGroup(g, actor)));
            const p = state.pending;
            if (p) {
                const v = await io(() => rpc(p.name === 'book_lesson_series' ? 'my_lesson_series' : 'my_series_action', p.name === 'book_lesson_series' ? { p_actor: actor, p_id: p.args.p_request } : { p_actor: actor, p_request: p.args.p_request }));
                if (v !== null) {
                    if (p.name === 'cancel_lesson_series' && (!exact(v, 'expected,group,request') || v.request !== p.args.p_request || stable(v.expected) !== stable(p.args.p_expected)))
                        throw Error('invalid_response');
                    const g = associatedWeeklyGroup(p.name === 'book_lesson_series' ? v : v.group, p, actor);
                    await accept(g, p, io, guard);
                }
            }
            state.ready = true;
            state.checked = true;
        });
    }
    async function firstSlots(teacher) { if (!draftable() || !uuid.test(teacher) || teacher === actor)
        return; return run(async (io) => { clearDraft(); state.dirty = true; state.teacher = teacher; state.first = ''; state.firstSlots = []; notify(); const from = Date.now() + 3 * 3600000, to = from + 7 * 86400000; const rows = await io(() => rpc('open_slots', { p_teachers: [teacher], p_from: new Date(from).toISOString(), p_to: new Date(to).toISOString() })); if (!Array.isArray(rows) || rows.some(r => r?.teacher_id !== teacher || !date(r.slot) || Date.parse(r.slot) < from || Date.parse(r.slot) >= to))
        throw Error('invalid_response'); state.firstSlots = [...new Set(rows.map(r => r.slot))]; state.first = state.firstSlots[0] || ''; }); }
    function edit(field, value) { if (!draftable())
        return; if (field === 'first') {
        if (typeof value !== 'string' || !state.firstSlots.includes(value))
            return;
        state.first = value;
    }
    else if (field === 'tz') {
        if (!validZone(value))
            return;
        state.tz = value;
    }
    else if (field === 'weeks') {
        if (!Number.isInteger(value) || Number(value) < 2 || Number(value) > 8)
            return;
        state.weeks = Number(value);
    }
    else if (field === 'units') {
        if (value !== 1 && value !== 2)
            return;
        state.units = value;
    }
    else
        return; clearDraft(); state.dirty = true; notify(); }
    async function quote(selected) { if (!draftable())
        return; const spec = { teacher: state.teacher, first: state.first, tz: state.tz, weeks: state.weeks, units: state.units, selected: selected ? [...selected].sort((a, b) => a - b) : Array.from({ length: state.weeks }, (_, i) => i) }; if (!validSpec(spec) || !state.firstSlots.includes(spec.first))
        return; return run(async (io) => { clearDraft(); state.dirty = true; notify(); try {
        state.quote = clone(parseQuote(await io(() => rpc('quote_lesson_series', { p_actor: actor, p_spec: spec })), spec));
        state.result = null;
    }
    catch (e) {
        state.quote = null;
        throw e;
    } }); }
    async function cancellation(id) { const g = state.groups.find(g => g.id === id && g.role === 'student'); if (!draftable() || !g)
        return; return run(async (io) => { clearDraft(); state.dirty = true; notify(); state.cancellation = parseWeeklyCancellation(await io(() => rpc('quote_series_cancellation', { p_actor: actor, p_series: id })), g); state.result = null; }); }
    function review(kind) { if (!draftable())
        return; try {
        if (kind === 'book' && state.quote?.ready)
            state.review = clone({ name: 'book_lesson_series', args: { p_actor: actor, p_request: randomUUID(), p_spec: state.quote.spec, p_expected: state.quote.expected } });
        else if (kind === 'cancel' && state.cancellation?.rows.length)
            state.review = clone({ name: 'cancel_lesson_series', args: { p_actor: actor, p_request: randomUUID(), p_series: state.cancellation.id, p_expected: state.cancellation.rows } });
        if (state.review && !validOperation(state.review, actor)) {
            state.review = null;
            throw Error();
        }
    }
    catch {
        state.error = 'uuid_unavailable';
    } notify(); }
    async function send(retry = false) {
        const source = retry ? state.pending : state.review;
        if (!available() || !state.ready || !source || state.storageBlocked || state.resolved || (retry && !state.checked) || (!retry && state.pending))
            return;
        if (o.preview) {
            state.error = 'preview_read_only';
            notify();
            return;
        }
        const p = clone(source);
        return run(async (io, guard) => {
            try {
                state.pending = await io(() => store.reserve(p, guard));
            }
            catch (e) {
                guard();
                state.storageBlocked = true;
                state.error = 'storage_failed';
                return;
            }
            try {
                const v = await io(() => rpc(p.name, clone(p.args)));
                const g = associatedWeeklyGroup(v, p, actor);
                await accept(g, p, io, guard);
            }
            catch (e) {
                guard();
                if (['series_quote_changed', 'slot_unavailable', 'price_changed', 'payment_method_changed', 'insufficient_balance', 'insufficient_credits', 'blocked', 'teacher_unavailable', 'onboarding_required'].includes(e?.message)) {
                    state.error = e.message;
                    clearDraft();
                    state.checked = false;
                    await finish(p, io, guard);
                }
                else {
                    state.error = 'result_unknown';
                    state.checked = false;
                }
            }
        });
    }
    return { get state() { if (!live())
            wipe(); return state; }, load, firstSlots, edit, quote, cancellation, review, send, reset: () => { if (available() && !state.pending) {
            clearDraft();
            notify();
        } }, dismissReview: () => { if (available() && !state.pending) {
            state.review = null;
            notify();
        } }, discard: () => { if (available() && !state.pending) {
            clearDraft();
            notify();
        } }, invalidate: () => { wipe(); notify(); }, close: () => { if (!alive)
            return; wipe(); alive = false; } };
}
