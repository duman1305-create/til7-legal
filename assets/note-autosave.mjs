// Generated from App noteAutosave.ts. Do not edit independently.
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { goalID, goalExact, goalClone } from './learningGoalsProtocol.mjs';
import { validNoteBody } from './lesson-review-validation.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { planHistoryStamp } from './reviewPlanHistory.mjs';
export const noteAutosaveContract = { version: 1, read: 'read_note_autosave', write: 'save_note_autosave', request: 'my_note_autosave_request', close_missing: 'close_note_autosave_request', max_chars: 5000, archive: 'captured_pair_versions', hash: 'sha256_utf8' };
const clone = goalClone, same = (a, b) => { const sorted = (v) => Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])])) : v; return JSON.stringify(sorted(a)) === JSON.stringify(sorted(b)); }, integer = (v) => Number.isInteger(v) && v >= 0 && v < 2147483647, fail = () => { throw Error('invalid_note_autosave'); };
export function parseNoteAutosaveRecord(v, actor, backend) { if (!goalExact(v, ['format', 'actor', 'backend', 'request', 'booking', 'student', 'teacher', 'expected', 'hash']) || v.format !== 1 || v.actor !== actor || v.backend !== backend || ![v.request, v.booking, v.student, v.teacher].every(goalID) || v.student === v.teacher || ![v.student, v.teacher].includes(actor) || !integer(v.expected) || typeof v.hash !== 'string' || !/^[0-9a-f]{64}$/.test(v.hash))
    fail(); return { format: 1, actor, backend, request: v.request, booking: v.booking, student: v.student, teacher: v.teacher, expected: v.expected, hash: v.hash }; }
export function parseNoteAutosaveReceipt(v, r) { if (!goalExact(v, ['actor', 'request', 'found', 'receipt']) || v.actor !== r.actor || v.request !== r.request || typeof v.found !== 'boolean')
    fail(); if (!v.found) {
    if (v.receipt !== null)
        fail();
    return clone(v);
} const p = v.receipt; if (!goalExact(p, ['booking_id', 'student_id', 'teacher_id', 'expected', 'body_hash', 'outcome', 'code', 'version', 'recorded_at']) || p.booking_id !== r.booking || p.student_id !== r.student || p.teacher_id !== r.teacher || p.expected !== r.expected || p.body_hash !== r.hash)
    fail(); planHistoryStamp(p.recorded_at); if (p.outcome === 'applied') {
    if (p.code !== 'note_saved' || p.version !== r.expected + 1)
        fail();
}
else if (p.version !== null || !(p.outcome === 'closed' && p.code === 'request_closed' || p.outcome === 'rejected' && ['note_conflict', 'note_source_changed', 'note_unavailable'].includes(p.code)))
    fail(); return clone(v); }
function context(v, actor, booking) { if (!goalExact(v, ['actor', 'booking_id', 'student_id', 'teacher_id', 'note']) || v.actor !== actor || v.booking_id !== booking || ![v.student_id, v.teacher_id].every(goalID) || v.student_id === v.teacher_id || ![v.student_id, v.teacher_id].includes(actor))
    fail(); const note = parseNote(v.note, actor, booking); if (note.version > 0 && ![v.student_id, v.teacher_id].includes(note.updated_by))
    fail(); return { ...clone(v), note }; }
function parseNote(v, actor, booking) { if (!goalExact(v, ['actor', 'booking_id', 'body', 'version', 'updated_by', 'updated_at']) || v.actor !== actor || v.booking_id !== booking || !validNoteBody(v.body) || !Number.isInteger(v.version) || v.version < 0 || v.version > 2147483647)
    fail(); if (v.version === 0) {
    if (v.body !== '' || v.updated_by !== null || v.updated_at !== null)
        fail();
}
else {
    if (!goalID(v.updated_by))
        fail();
    planHistoryStamp(v.updated_at);
} return clone(v); }
const args = (r) => ({ p_user: r.actor, p_request: r.request, p_booking: r.booking, p_student: r.student, p_teacher: r.teacher, p_expected: r.expected, p_hash: r.hash });
// Content lives only in this page. The durable slot holds a bounded opaque original
// tuple; every write/remove is verified while holding the same caller-provided lease.
export function createNoteAutosave(o) {
    const { actor, booking, backend, config, storage, lease, uuid, digest } = o;
    if (!goalID(actor) || !goalID(booking) || cancellationBackend(backend) !== backend || typeof lease !== 'function' || typeof uuid !== 'function' || typeof digest !== 'function' || !['getItem', 'setItem', 'removeItem'].every(k => typeof storage?.[k] === 'function'))
        fail();
    const key = 'til7.note-autosave.v1:' + encodeURIComponent(backend) + ':' + actor;
    let alive = true, flight = false, serial = 0, frame = 0, timer = null, client, auth, identity, off = () => { }, known = null, terminal = null;
    const blank = () => ({ frame, busy: flight, loaded: false, enabled: false, scheduled: false, composing: false, snapshot: null, draft: '', remote: null, pending: null, receipt: null, error: '', notice: '' });
    let s = blank();
    const allowed = () => { try {
        return alive && o.actor === actor && o.booking === booking && o.backend === backend && o.config === config && o.storage === storage && o.lease === lease && o.uuid === uuid && o.digest === digest && config?.enabled === true && config.environment === 'isolated' && o.active() === true && o.visible() === true && (client === undefined || o.resolve() === client && client.auth === auth);
    }
    catch {
        return false;
    } };
    const cancel = () => { if (timer !== null)
        (o.clearTimeout ?? clearTimeout)(timer); timer = null; s.scheduled = false; };
    const pause = () => { cancel(); s.enabled = false; };
    const wipe = () => { cancel(); serial++; s = blank(); };
    const state = () => { if (!allowed())
        wipe(); return clone({ ...s, frame, busy: flight }); };
    const emit = () => { frame++; if (alive)
        try {
            o.onChange?.(state());
        }
        catch { } };
    const invalidate = () => { wipe(); emit(); }, guard = (n) => { if (n !== serial || !allowed())
        throw Error('scope_changed'); };
    function bind() { if (client && o.resolve() === client && client.auth === auth && identity)
        return; off(); identity?.close(); client = o.resolve(); auth = client.auth; identity = createProfileProposalSession(auth, allowed); off = identity.subscribe(invalidate); }
    async function rpc(name, a, n) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who))
        throw Error('scope_changed'); try {
        const value = await client.rpc(name, clone(a));
        guard(n);
        if (!identity.sessionCurrent(who))
            throw Error('scope_changed');
        if (value?.error)
            throw value.error;
        return value?.data;
    }
    catch (error) {
        if (['42501', 'PGRST301', 'PGRST303'].includes(error?.code) || [401, 403].includes(error?.status) || ['forbidden', 'not_authenticated'].includes(error?.message))
            invalidate();
        throw error;
    } }
    async function authGuard(n) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who))
        throw Error('scope_changed'); }
    async function get(n) { await authGuard(n); guard(n); const raw = await storage.getItem(key); guard(n); await authGuard(n); guard(n); if (raw === null)
        return null; if (typeof raw !== 'string' || raw.length > 1500)
        fail(); return parseNoteAutosaveRecord(JSON.parse(raw), actor, backend); }
    async function locked(n, fn) { guard(n); return lease(key, async () => { guard(n); return fn(); }); }
    async function contract(n) { const c = await rpc('note_autosave_contract', {}, n); if (!goalExact(c, Object.keys(noteAutosaveContract)) || Object.entries(noteAutosaveContract).some(([k, v]) => c[k] !== v))
        fail(); }
    function accept(r, v) { const p = parseNoteAutosaveReceipt(v, r); if (terminal && same(known, r) && !same(terminal, p))
        fail(); if (!p.found)
        return p; known = clone(r); terminal = clone(p); s.pending = clone(r); s.receipt = clone(p); return p; }
    async function clearOriginal(r, n) { const stored = await get(n); guard(n); if (stored !== null && !same(stored, r))
        throw Error('note_slot_changed'); if (stored !== null) {
        await authGuard(n);
        guard(n);
        await storage.removeItem(key);
        guard(n);
        await authGuard(n);
        guard(n);
        const remaining = await get(n);
        guard(n);
        if (remaining !== null)
            throw Error('note_slot_changed');
    } known = null; terminal = null; s.pending = null; s.receipt = null; }
    async function run(fn) { if (flight || !allowed())
        return; const n = serial; flight = true; s.error = ''; emit(); try {
        bind();
        await contract(n);
        guard(n);
        await fn(n);
        guard(n);
    }
    catch {
        if (n === serial && allowed()) {
            pause();
            s.error = 'note_autosave_unavailable';
            if (known)
                s.pending = clone(known);
            if (terminal)
                s.receipt = clone(terminal);
        }
    }
    finally {
        flight = false;
        if (alive)
            emit();
        try {
            o.onSettled?.();
        }
        catch { }
        if (alive && allowed() && s.enabled)
            schedule();
    } }
    const dirty = () => s.snapshot !== null && s.draft !== s.snapshot.note.body;
    function schedule() { cancel(); if (!allowed() || flight || !s.enabled || !s.loaded || s.pending || s.remote || s.composing || s.error || !dirty())
        return; if (s.draft === '') {
        pause();
        s.notice = 'empty_requires_confirmation';
        emit();
        return;
    } const n = serial, body = s.draft, version = s.snapshot.note.version; s.scheduled = true; timer = (o.setTimeout ?? setTimeout)(() => { timer = null; s.scheduled = false; if (n === serial && allowed() && s.enabled && !s.composing && s.draft === body && s.snapshot?.note.version === version)
        void api.save(false); }, 1200); }
    const usable = (f) => f === frame && !flight && allowed() && !s.composing;
    const api = { get state() { return state(); }, get key() { return key; }, invalidate,
        async load(f = frame) { if (!usable(f))
            return; pause(); await run(async (n) => { await locked(n, async () => { const stored = await get(n); guard(n); if (known && stored !== null && !same(known, stored))
            throw Error('note_slot_changed'); if (stored && !known)
            known = stored; s.pending = known && clone(known); s.receipt = terminal && clone(terminal); }); guard(n); if (s.pending) {
            s.notice = 'inspect_original';
            return;
        } const v = context(await rpc('read_note_autosave', { p_user: actor, p_booking: booking }, n), actor, booking); guard(n); if (s.snapshot && (s.snapshot.student_id !== v.student_id || s.snapshot.teacher_id !== v.teacher_id))
            throw Error('note_pair_changed'); if (s.snapshot && (v.note.version < s.snapshot.note.version || v.note.version === s.snapshot.note.version && !same(v.note, s.snapshot.note)))
            fail(); if (dirty() || s.composing) {
            s.remote = v;
            s.notice = 'choose_remote';
        }
        else {
            s.snapshot = v;
            s.draft = v.note.body;
            s.remote = null;
            s.notice = 'loaded';
        } s.loaded = true; }); },
        edit(body) { if (!allowed() || !s.loaded || !s.snapshot || s.remote && !s.composing || s.pending && !flight && !s.composing || typeof body !== 'string')
            return false; s.draft = body; if (!validNoteBody(body)) {
            pause();
            s.error = 'invalid_note_body';
            s.notice = 'invalid_note_body';
            emit();
            return false;
        } if (!s.pending && !s.remote) {
            s.notice = '';
            s.error = '';
        } schedule(); emit(); return true; },
        composition(on) { if (!allowed() || on === true && (!s.loaded || s.remote || s.error && s.error !== 'invalid_note_body' || s.pending && !flight))
            return; s.composing = on === true; cancel(); if (!s.composing)
            schedule(); emit(); },
        finishComposition(body) { if (!allowed() || !s.composing || typeof body !== 'string')
            return; s.draft = body; s.composing = false; cancel(); if (!validNoteBody(body)) {
            pause();
            s.error = 'invalid_note_body';
            s.notice = 'invalid_note_body';
        }
        else {
            if (s.error === 'invalid_note_body') {
                s.error = '';
                s.notice = '';
            }
            if (s.pending || s.remote || s.error)
                pause();
            else
                schedule();
        } emit(); },
        enable(f = frame) { if (!usable(f) || !s.loaded || s.pending || s.remote || s.error || !s.snapshot || s.snapshot.note.version >= 2147483647)
            return; s.enabled = true; s.notice = ''; schedule(); emit(); },
        pause() { pause(); emit(); },
        resolve(keep, f = frame) { if (!usable(f) || !s.remote || s.pending)
            return; pause(); s.snapshot = s.remote; s.remote = null; if (!keep)
            s.draft = s.snapshot.note.body; s.error = ''; s.notice = 'paused_after_review'; emit(); },
        async save(allowEmpty = false) { if (flight || !allowed() || s.composing || !s.loaded || !s.snapshot || s.pending || s.remote || s.error || !dirty() || !s.enabled && !allowEmpty || s.draft === '' && !allowEmpty)
            return; cancel(); const body = s.draft, base = clone(s.snapshot); await run(async (n) => { await locked(n, async () => { const prior = await get(n); guard(n); if (prior) {
            known = prior;
            s.pending = clone(prior);
            pause();
            s.notice = 'inspect_original';
            return;
        } const hash = await digest(body); guard(n); const r = parseNoteAutosaveRecord({ format: 1, actor, backend, booking, student: base.student_id, teacher: base.teacher_id, request: uuid(), expected: base.note.version, hash }, actor, backend); known = clone(r); terminal = null; s.pending = clone(r); await authGuard(n); guard(n); await storage.setItem(key, JSON.stringify(r)); guard(n); await authGuard(n); guard(n); const persisted = await get(n); guard(n); if (!same(persisted, r))
            throw Error('note_slot_changed'); const raw = await rpc('save_note_autosave', { ...args(r), p_body: body }, n); guard(n); const p = accept(r, raw); if (!p.found)
            fail(); if (p.receipt.outcome !== 'applied') {
            pause();
            s.notice = p.receipt.code;
            return;
        } s.snapshot = { ...base, note: { actor, booking_id: booking, body, version: p.receipt.version, updated_by: actor, updated_at: p.receipt.recorded_at } }; await clearOriginal(r, n); guard(n); s.notice = 'saved'; }); }); },
        async inspect(closeMissing = false, f = frame) { if (!usable(f) || !s.pending)
            return; pause(); const r = clone(s.pending); await run(async (n) => { await locked(n, async () => { const stored = await get(n); guard(n); if (stored !== null && !same(stored, r))
            throw Error('note_slot_changed'); const raw = await rpc(closeMissing ? 'close_note_autosave_request' : 'my_note_autosave_request', args(r), n); guard(n); const p = accept(r, raw); if (!p.found) {
            if (terminal)
                fail();
            s.receipt = null;
            s.notice = 'missing_not_safe_to_retry';
        }
        else {
            s.notice = 'original_terminal';
        } }); }); },
        async clear(f = frame) {
            if (!usable(f) || !s.pending || !s.receipt?.found)
                return;
            pause();
            const r = clone(s.pending);
            await run(async (n) => {
                await locked(n, async () => {
                    const raw = await rpc('my_note_autosave_request', args(r), n);
                    guard(n);
                    const p = accept(r, raw);
                    if (!p.found)
                        fail();
                    await clearOriginal(r, n);
                    guard(n);
                    s.notice = 'cleared_read_latest';
                    s.error = ''; // Keep the unsent page draft; a fresh read must be reviewed explicitly.
                    s.loaded = false;
                });
            });
        },
        allowLeave() { pause(); emit(); if (flight || s.composing)
            return false; if (dirty() || s.pending)
            return o.confirmLeave?.() === true; return true; },
        shouldWarnLeave() { return flight || s.composing || dirty() || !!s.pending; }, close() { if (!alive)
            return; alive = false; wipe(); off(); identity?.close(); } };
    return api;
}
