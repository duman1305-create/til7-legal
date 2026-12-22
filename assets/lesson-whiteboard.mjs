// Generated from App lessonWhiteboard.ts. Do not edit independently.
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { goalID, goalExact, goalClone } from './learningGoalsProtocol.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { planHistoryStamp } from './reviewPlanHistory.mjs';
export const boardContract = { version: 1, read: 'my_lesson_board', write: 'append_lesson_board', request: 'my_lesson_board_request', close_missing: 'close_lesson_board_request', max_events: 1000, max_points: 256, sync: 'foreground_poll', images: false, draft: 'page_memory_only' };
export const boardColors = ['#1f2937', '#0f766e', '#1d4ed8', '#be123c'];
const clone = (v) => goalClone(v), exact = goalExact, int = (v, max = 1000) => Number.isInteger(v) && v > 0 && v <= max;
const ordered = (v) => Array.isArray(v) ? v.map(ordered) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, ordered(v[k])])) : v;
const equal = (a, b) => JSON.stringify(ordered(a)) === JSON.stringify(ordered(b)), fail = () => { throw Error('invalid_board_response'); };
export function validBoardPayload(kind, v) {
    if (kind === 'undo')
        return exact(v, ['target']) && int(v.target);
    return kind === 'stroke' && exact(v, ['color', 'width', 'points']) && boardColors.includes(v.color) && int(v.width, 8) && Array.isArray(v.points) && v.points.length >= 2 && v.points.length <= 256 && v.points.every((p) => Array.isArray(p) && p.length === 2 && p.every((x) => Number.isInteger(x) && x >= 0 && x <= 10000));
}
const stamp = (v) => { try {
    planHistoryStamp(v);
    return true;
}
catch {
    return false;
} };
export function parseBoard(v, actor, booking, role) {
    if (!exact(v, ['actor', 'booking_id', 'student_id', 'teacher_id', 'role', 'can_draw', 'head', 'events']) || v.actor !== actor || v.booking_id !== booking || v.role !== role || !goalID(v.student_id) || !goalID(v.teacher_id) || v.student_id === v.teacher_id || v[role + '_id'] !== actor || typeof v.can_draw !== 'boolean' || !Number.isInteger(v.head) || v.head < 0 || v.head > 1000 || !Array.isArray(v.events) || v.events.length !== v.head)
        fail();
    const strokes = new Map(), undone = new Set();
    for (let i = 0; i < v.events.length; i++) {
        const e = v.events[i];
        if (!exact(e, ['seq', 'actor', 'kind', 'payload', 'recorded_at']) || e.seq !== i + 1 || ![v.student_id, v.teacher_id].includes(e.actor) || !validBoardPayload(e.kind, e.payload) || !stamp(e.recorded_at))
            fail();
        if (e.kind === 'stroke')
            strokes.set(e.seq, e);
        else {
            const t = strokes.get(e.payload.target);
            if (!t || t.actor !== e.actor || undone.has(t.seq))
                fail();
            undone.add(t.seq);
        }
    }
    return clone(v);
}
export function visibleBoardStrokes(events) { const undone = new Set(events.filter(e => e.kind === 'undo').map(e => e.payload.target)); return events.filter((e) => e.kind === 'stroke' && !undone.has(e.seq)); }
const metadataKeys = ['actor', 'request', 'booking', 'student', 'teacher', 'role', 'kind', 'hash'];
function metadata(v, actor) { if (!exact(v, metadataKeys) || v.actor !== actor || ![v.request, v.booking, v.student, v.teacher].every(goalID) || v.student === v.teacher || !['student', 'teacher'].includes(v.role) || v[v.role] !== actor || !['stroke', 'undo'].includes(v.kind) || typeof v.hash !== 'string' || !/^[0-9a-f]{64}$/.test(v.hash))
    fail(); return clone(v); }
function args(p) { return { p_user: p.actor, p_request: p.request, p_booking: p.booking, p_student: p.student, p_teacher: p.teacher, p_role: p.role, p_kind: p.kind, p_hash: p.hash }; }
function receipt(v, p) {
    if (!exact(v, ['actor', 'request', 'found', 'receipt']) || v.actor !== p.actor || v.request !== p.request || typeof v.found !== 'boolean')
        fail();
    if (!v.found) {
        if (v.receipt !== null)
            fail();
        return clone(v);
    }
    const r = v.receipt;
    if (!exact(r, ['booking_id', 'student_id', 'teacher_id', 'role', 'kind', 'payload_hash', 'outcome', 'code', 'seq', 'recorded_at']) || r.booking_id !== p.booking || r.student_id !== p.student || r.teacher_id !== p.teacher || r.role !== p.role || r.kind !== p.kind || r.payload_hash !== p.hash || !stamp(r.recorded_at))
        fail();
    if (!(r.outcome === 'applied' && r.code === 'board_saved' && int(r.seq) || r.outcome === 'closed' && r.code === 'request_closed' && r.seq === null || r.outcome === 'rejected' && ['board_unavailable', 'board_source_changed', 'board_full', 'board_undo_invalid'].includes(r.code) && r.seq === null))
        fail();
    return clone(v);
}
export function createLessonWhiteboard(o) {
    const { actor, booking, role, backend, config, storage, lease, uuid, digest } = o;
    if (!goalID(actor) || !goalID(booking) || !['student', 'teacher'].includes(role) || cancellationBackend(backend) !== backend)
        throw Error('invalid_board_source');
    const key = 'til7.board71:' + encodeURIComponent(backend) + ':' + actor;
    let alive = true, serial = 0, frame = 0, flight = false, client, auth, identity = null, off = () => { }, frozen = null, timer = null, known = null, terminal = null, provenance = null;
    const blank = () => ({ loaded: false, snapshot: null, draft: null, drawing: false, pending: null, receipt: null, sync: false, error: '', notice: '' });
    let s = blank();
    const same = () => { try {
        return alive && o.actor === actor && o.booking === booking && o.role === role && o.backend === backend && o.config === config && o.storage === storage && o.lease === lease && o.uuid === uuid && o.digest === digest && config?.enabled === true && config.environment === 'isolated' && o.active() && o.visible() && (client === undefined || o.resolve() === client && client.auth === auth);
    }
    catch {
        return false;
    } };
    const guard = (n) => { if (n !== serial || !same())
        throw Error('scope_changed'); };
    const stop = () => { if (timer !== null)
        (o.clearTimer ?? clearTimeout)(timer); timer = null; s.sync = false; };
    const wipe = () => { stop(); serial++; frozen = null; known = null; terminal = null; provenance = null; s = blank(); };
    const state = () => { if (!same())
        wipe(); return clone({ ...s, frame, busy: flight }); };
    const emit = () => { frame++; if (alive)
        try {
            o.onChange?.(state());
        }
        catch { } };
    const invalidate = () => { wipe(); emit(); };
    const current = (f) => f === frame && !flight && same() && o.blocked?.() !== true;
    const connect = () => { off(); identity?.close(); client = o.resolve(); auth = client.auth; identity = createProfileProposalSession(auth, same); off = identity.subscribe(invalidate); };
    async function session(n) { guard(n); if (!identity)
        connect(); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who))
        throw Error('scope_changed'); return who; }
    async function rpc(name, a, n) { const who = await session(n); guard(n); if (!identity.sessionCurrent(who))
        throw Error('scope_changed'); const r = await client.rpc(name, a); guard(n); if (!identity.sessionCurrent(who))
        throw Error('scope_changed'); if (r?.error)
        throw r.error; return r?.data; }
    async function authGuard(n) { const who = await session(n); guard(n); if (!identity.sessionCurrent(who))
        throw Error('scope_changed'); }
    async function localGet(n) { await authGuard(n); guard(n); const raw = await storage.getItem(key); guard(n); await authGuard(n); guard(n); if (raw === null)
        return null; if (typeof raw !== 'string' || raw.length > 2000)
        fail(); return metadata(JSON.parse(raw), actor); }
    function schedule() { if (timer !== null || !s.sync || !s.loaded || s.pending || s.draft || s.drawing || flight || !same())
        return; timer = (o.setTimer ?? setTimeout)(() => { timer = null; if (!same()) {
        invalidate();
        return;
    } if (!s.sync)
        return; if (flight || s.pending || s.draft || s.drawing || o.blocked?.() === true) {
        schedule();
        return;
    } void api.read(false, frame); }, 3000); }
    async function run(fn) { if (flight || !same() || o.blocked?.() === true)
        return; const n = serial; flight = true; s.error = ''; emit(); try {
        const c = await rpc('lesson_board_contract', {}, n);
        guard(n);
        if (!exact(c, Object.keys(boardContract)) || Object.entries(boardContract).some(([k, v]) => c[k] !== v))
            fail();
        await fn(n);
        guard(n);
    }
    catch (e) {
        if (n === serial && same()) {
            stop();
            s.error = e?.message === 'invalid_board_response' ? 'invalid_board_response' : 'board_unconfirmed';
            s.snapshot = null;
            s.loaded = false;
            s.pending = clone(known);
            s.receipt = clone(terminal);
            if (['forbidden', 'not_authenticated', 'scope_changed', 'board_source_changed'].includes(e?.message) || ['42501', 'PGRST301', 'PGRST303'].includes(e?.code) || [401, 403].includes(e?.status))
                wipe();
        }
    }
    finally {
        flight = false;
        emit();
        try {
            o.onSettled?.();
        }
        catch { }
        schedule();
    } }
    function remember(result, p) { if (terminal && !equal(terminal, result))
        throw Error('board_terminal_changed'); if (result.found)
        terminal = clone(result); known = clone(p); s.pending = clone(p); s.receipt = clone(terminal ?? result); }
    const writable = () => s.loaded && s.snapshot?.can_draw && s.snapshot.head < 1000 && !s.pending && !s.error;
    const api = { get state() { return state(); }, key, invalidate,
        async read(explicit = true, f = frame) {
            if (!current(f) || s.drawing)
                return;
            if (!explicit && (s.draft || s.pending || !s.sync))
                return;
            await run(async (n) => {
                const p = await localGet(n);
                guard(n);
                if (known && !equal(p, known))
                    throw Error('board_slot_changed');
                if (p) {
                    known = clone(p);
                    s.pending = clone(p);
                    stop();
                    s.notice = 'inspect_original';
                    return;
                }
                const v = parseBoard(await rpc('my_lesson_board', { p_user: actor, p_booking: booking, p_role: role }, n), actor, booking, role);
                guard(n);
                if (provenance && (provenance.student_id !== v.student_id || provenance.teacher_id !== v.teacher_id || v.head < provenance.head || !equal(v.events.slice(0, provenance.head), provenance.events)))
                    throw Error('board_source_changed');
                provenance = clone(v);
                s.snapshot = v;
                s.loaded = true;
                s.notice = 'loaded';
            });
        },
        begin(f = frame) { if (!current(f) || !writable() || s.draft || s.drawing)
            return false; stop(); s.drawing = true; emit(); return true; },
        finish(payload) { if (!same() || !s.drawing)
            return; s.drawing = false; if (validBoardPayload('stroke', payload))
            s.draft = clone(payload);
        else
            s.error = 'invalid_board_stroke'; emit(); },
        cancelGesture() { if (!s.drawing)
            return; s.drawing = false; emit(); },
        discard(f = frame) { if (!current(f) || s.pending)
            return; s.draft = null; s.error = ''; emit(); },
        sync(enabled, f = frame) { if (!current(f) || typeof enabled !== 'boolean')
            return; stop(); if (enabled && s.loaded && !s.pending && !s.draft && !s.drawing)
            s.sync = true; emit(); schedule(); },
        async save(kind = 'stroke', target = null, f = frame) {
            if (!current(f) || !writable() || s.drawing)
                return;
            const payload = kind === 'stroke' ? clone(s.draft) : { target };
            if (!validBoardPayload(kind, payload))
                return;
            if (kind === 'undo' && !visibleBoardStrokes(s.snapshot.events).some(e => e.seq === target && e.actor === actor))
                return;
            stop();
            const snapshot = clone(s.snapshot), text = JSON.stringify(payload);
            await run(async (n) => {
                await lease(key, async () => {
                    guard(n);
                    if (await localGet(n))
                        throw Error('board_pending_elsewhere');
                    guard(n);
                    const hash = await digest(text);
                    guard(n);
                    await authGuard(n);
                    guard(n);
                    const request = uuid();
                    guard(n);
                    const p = metadata({ actor, booking, request, student: snapshot.student_id, teacher: snapshot.teacher_id, role, kind, hash }, actor);
                    await authGuard(n);
                    guard(n);
                    await storage.setItem(key, JSON.stringify(p));
                    guard(n);
                    await authGuard(n);
                    guard(n);
                    const stored = await localGet(n);
                    guard(n);
                    if (!equal(stored, p))
                        throw Error('board_storage_mismatch');
                    known = clone(p);
                    s.pending = clone(p);
                    frozen = { original: clone(p), kind, payload: payload };
                    const result = receipt(await rpc('append_lesson_board', { ...args(p), p_payload: text }, n), p);
                    guard(n);
                    remember(result, p);
                    s.notice = 'inspect_original';
                });
                guard(n);
            });
        },
        async inspect(closeMissing = false, f = frame) {
            if (!current(f) || !s.pending || typeof closeMissing !== 'boolean')
                return;
            const p = clone(s.pending);
            stop();
            await run(async (n) => { await lease(key, async () => { guard(n); await localGet(n); guard(n); const result = receipt(await rpc(closeMissing ? 'close_lesson_board_request' : 'my_lesson_board_request', args(p), n), p); guard(n); remember(result, p); s.notice = result.found ? 'original_terminal' : 'missing_not_safe_to_retry'; }); guard(n); });
        },
        async clear(f = frame) {
            if (!current(f) || !s.pending || !s.receipt?.found)
                return;
            const p = clone(s.pending), expectedTerminal = clone(s.receipt);
            stop();
            await run(async (n) => {
                await lease(key, async () => {
                    guard(n);
                    const stored = await localGet(n);
                    guard(n);
                    if (!equal(stored, p))
                        throw Error('board_storage_mismatch');
                    const result = receipt(await rpc('my_lesson_board_request', args(p), n), p);
                    guard(n);
                    if (!equal(result, expectedTerminal))
                        fail();
                    await authGuard(n);
                    guard(n);
                    await storage.removeItem(key);
                    guard(n);
                    await authGuard(n);
                    guard(n);
                    if (await localGet(n) !== null)
                        throw Error('board_storage_mismatch');
                    guard(n);
                    if (expectedTerminal.receipt.outcome === 'applied' && equal(frozen?.original, p) && frozen?.kind === 'stroke' && equal(s.draft, frozen.payload))
                        s.draft = null;
                    s.pending = null;
                    s.receipt = null;
                    known = null;
                    terminal = null;
                    frozen = null;
                    s.snapshot = null;
                    s.loaded = false;
                    s.error = '';
                    s.notice = 'cleared_read_again';
                });
                guard(n);
            });
        },
        allowLeave() { if (flight || s.drawing)
            return false; if (s.draft && o.confirmLeave?.() !== true)
            return false; stop(); return true; },
        shouldWarnLeave: () => flight || s.drawing || !!s.draft,
        close() { if (!alive)
            return; alive = false; wipe(); off(); identity?.close(); } };
    return api;
}
