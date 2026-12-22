// Generated from App lessonFiles.ts. Do not edit independently.
import { boardImageHeader } from './board-image-bytes.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { goalID, goalExact, goalClone } from './learningGoalsProtocol.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { planHistoryStamp } from './reviewPlanHistory.mjs';
export const lessonFilesContract = { version: 1, read: 'my_lesson_files', write: '/lesson-files/publish', bytes: '/lesson-files/content', request: 'my_lesson_file_request', close_missing: 'close_lesson_file_request', max_events: 16, max_images: 8, max_input: 262144, max_output: 1048576, max_dimension: 1024, format: 'png_rgba8', first_stroke: false };
const clone = (v) => goalClone(v), exact = goalExact, int = (v, max = 1000) => Number.isInteger(v) && v > 0 && v <= max;
const ordered = (v) => Array.isArray(v) ? v.map(ordered) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, ordered(v[k])])) : v;
const equal = (a, b) => JSON.stringify(ordered(a)) === JSON.stringify(ordered(b)), fail = () => { throw Error('invalid_file_response'); };
export function validFilePayload(kind, v) { if (kind === 'hide')
    return exact(v, ['target']) && int(v.target, 16); return kind === 'image' && exact(v, ['hash', 'bytes', 'width', 'height']) && typeof v.hash === 'string' && /^[0-9a-f]{64}$/.test(v.hash) && int(v.bytes, 1048576) && v.bytes >= 67 && int(v.width, 1024) && int(v.height, 1024); }
const stamp = (v) => { try {
    planHistoryStamp(v);
    return true;
}
catch {
    return false;
} };
export function parseLessonFiles(v, actor, booking, role) {
    if (!exact(v, ['actor', 'booking_id', 'student_id', 'teacher_id', 'role', 'can_share', 'head', 'events']) || v.actor !== actor || v.booking_id !== booking || v.role !== role || !goalID(v.student_id) || !goalID(v.teacher_id) || v.student_id === v.teacher_id || v[role + '_id'] !== actor || typeof v.can_share !== 'boolean' || !Number.isInteger(v.head) || v.head < 0 || v.head > 16 || !Array.isArray(v.events) || v.events.length !== v.head)
        fail();
    const strokes = new Map(), undone = new Set();
    for (let i = 0; i < v.events.length; i++) {
        const e = v.events[i];
        if (!exact(e, ['seq', 'actor', 'kind', 'payload', 'recorded_at']) || e.seq !== i + 1 || ![v.student_id, v.teacher_id].includes(e.actor) || !validFilePayload(e.kind, e.payload) || !stamp(e.recorded_at))
            fail();
        if (e.kind === 'image')
            strokes.set(e.seq, e);
        else {
            const t = strokes.get(e.payload.target);
            if (!t || t.actor !== e.actor || undone.has(t.seq))
                fail();
            undone.add(t.seq);
        }
    }
    if (v.events.filter((e) => e.kind === 'image').length > 8)
        fail();
    return clone(v);
}
export function visibleLessonFiles(events) { const undone = new Set(events.filter(e => e.kind === 'hide').map(e => e.payload.target)); return events.filter((e) => e.kind === 'image' && !undone.has(e.seq)); }
const metadataKeys = ['actor', 'request', 'booking', 'student', 'teacher', 'role', 'kind', 'hash'];
function metadata(v, actor) { if (!exact(v, metadataKeys) || v.actor !== actor || ![v.request, v.booking, v.student, v.teacher].every(goalID) || v.student === v.teacher || !['student', 'teacher'].includes(v.role) || v[v.role] !== actor || !['image', 'hide'].includes(v.kind) || typeof v.hash !== 'string' || !/^[0-9a-f]{64}$/.test(v.hash))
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
    if (!(r.outcome === 'applied' && r.code === 'file_saved' && int(r.seq, 16) || r.outcome === 'closed' && r.code === 'request_closed' && r.seq === null || r.outcome === 'rejected' && ['file_unavailable', 'file_source_changed', 'file_full', 'file_hide_invalid'].includes(r.code) && r.seq === null))
        fail();
    return clone(v);
}
export function createLessonFiles(o) {
    const { actor, booking, role, backend, config, storage, lease, uuid, digest, apiOrigin, fetch: fetcher, digestBytes, expectedPeer } = o;
    if (expectedPeer !== undefined && !goalID(expectedPeer))
        throw Error('invalid_file_source');
    if (!goalID(actor) || !goalID(booking) || !['student', 'teacher'].includes(role) || cancellationBackend(backend) !== backend)
        throw Error('invalid_files_source');
    if (cancellationBackend(apiOrigin) !== apiOrigin || typeof fetcher !== 'function' || typeof digestBytes !== 'function')
        throw Error('invalid_file_source');
    const key = 'til7.lesson-files73:' + encodeURIComponent(backend) + ':' + actor;
    let alive = true, serial = 0, frame = 0, flight = false, client, auth, identity = null, off = () => { }, frozen = null, timer = null, known = null, terminal = null, provenance = null;
    const blank = () => ({ loaded: false, snapshot: null, draft: null, consent: false, drawing: false, content: null, pending: null, receipt: null, sync: false, error: '', notice: '' });
    let s = blank();
    const same = () => { try {
        return alive && o.expectedPeer === expectedPeer && o.actor === actor && o.booking === booking && o.role === role && o.backend === backend && o.config === config && o.storage === storage && o.lease === lease && o.uuid === uuid && o.digest === digest && o.apiOrigin === apiOrigin && o.fetch === fetcher && o.digestBytes === digestBytes && config?.enabled === true && config.environment === 'isolated' && config.apiOrigin === apiOrigin && o.active() && o.visible() && (client === undefined || o.resolve() === client && client.auth === auth);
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
    async function gateway(path, a, n) { const who = await session(n); guard(n); if (!identity.sessionCurrent(who))
        throw Error('scope_changed'); const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 8000); let response, reader, done = false; try {
        response = await fetcher(apiOrigin + path, { method: 'POST', headers: { Authorization: 'Bearer ' + who.token, 'Content-Type': 'application/json' }, body: JSON.stringify(a), credentials: 'omit', cache: 'no-store', redirect: 'error', signal: controller.signal });
        guard(n);
        if (!identity.sessionCurrent(who))
            throw Error('scope_changed');
        if (response.redirected || response.status === 401 || response.status === 403)
            throw Error('forbidden');
        if (!/^application\/json(?:;|$)/i.test(response.headers.get('content-type') ?? '') || !response.body)
            fail();
        reader = response.body.getReader();
        const chunks = [];
        let size = 0;
        while (true) {
            const part = await reader.read();
            guard(n);
            if (!identity.sessionCurrent(who))
                throw Error('scope_changed');
            if (part.done) {
                done = true;
                break;
            }
            if (!(part.value instanceof Uint8Array) || (size += part.value.length) > 1500000)
                fail();
            chunks.push(part.value);
        }
        const bytes = new Uint8Array(size);
        let at = 0;
        for (const chunk of chunks) {
            bytes.set(chunk, at);
            at += chunk.length;
        }
        const value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
        guard(n);
        if (!identity.sessionCurrent(who))
            throw Error('scope_changed');
        if (response.status !== 200)
            throw Error(['forbidden', 'not_authenticated', 'file_source_changed'].includes(value?.error) ? value.error : 'file_unconfirmed');
        return value;
    }
    finally {
        clearTimeout(timer);
        if (!done)
            try {
                if (reader)
                    await reader.cancel();
                else
                    await response?.body?.cancel();
            }
            catch { }
    } }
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
        const c = await rpc('lesson_files_contract', {}, n);
        guard(n);
        if (!exact(c, Object.keys(lessonFilesContract)) || Object.entries(lessonFilesContract).some(([k, v]) => c[k] !== v))
            fail();
        await fn(n);
        guard(n);
    }
    catch (e) {
        if (n === serial && same()) {
            stop();
            s.error = e?.message === 'invalid_file_response' ? 'invalid_file_response' : 'files_unconfirmed';
            s.snapshot = null;
            s.content = null;
            s.loaded = false;
            s.pending = clone(known);
            s.receipt = clone(terminal);
            if (['forbidden', 'not_authenticated', 'scope_changed', 'file_source_changed'].includes(e?.message) || ['42501', 'PGRST301', 'PGRST303'].includes(e?.code) || [401, 403].includes(e?.status))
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
        throw Error('files_terminal_changed'); if (result.found)
        terminal = clone(result); known = clone(p); s.pending = clone(p); s.receipt = clone(terminal ?? result); }
    const writable = () => s.loaded && s.snapshot?.can_share && s.snapshot.head < 16 && !s.pending && !s.error;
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
                    throw Error('files_slot_changed');
                if (p) {
                    known = clone(p);
                    s.pending = clone(p);
                    stop();
                    s.notice = 'inspect_original';
                    return;
                }
                const v = parseLessonFiles(await rpc('my_lesson_files', { p_user: actor, p_booking: booking, p_role: role }, n), actor, booking, role);
                guard(n);
                if (expectedPeer && v[role === 'student' ? 'teacher_id' : 'student_id'] !== expectedPeer)
                    throw Error('file_source_changed');
                if (provenance && (provenance.student_id !== v.student_id || provenance.teacher_id !== v.teacher_id || v.head < provenance.head || !equal(v.events.slice(0, provenance.head), provenance.events)))
                    throw Error('file_source_changed');
                provenance = clone(v);
                s.snapshot = v;
                s.content = null;
                s.loaded = true;
                s.notice = 'loaded';
            });
        },
        async open(seq, f = frame) { if (!current(f) || !s.loaded || s.pending || !s.snapshot)
            return; const v = clone(s.snapshot), selected = visibleLessonFiles(v.events).find(e => e.seq === seq); if (!selected)
            return; await run(async (n) => { s.content = null; const content = await gateway('/lesson-files/content', { p_user: actor, p_booking: booking, p_role: role, p_seq: selected.seq, p_hash: selected.payload.hash }, n); guard(n); if (!exact(content, ['actor', 'booking_id', 'student_id', 'teacher_id', 'role', 'hash', 'bytes', 'width', 'height', 'seq', 'base64']) || content.actor !== actor || content.booking_id !== booking || content.student_id !== v.student_id || content.teacher_id !== v.teacher_id || content.role !== role || content.seq !== selected.seq || !equal(Object.fromEntries(['hash', 'bytes', 'width', 'height'].map(k => [k, content[k]])), selected.payload))
            fail(); const decoded = boardImageHeader(content.base64, 1048576); if (decoded.bytes.length !== content.bytes || decoded.width !== content.width || decoded.height !== content.height || await digestBytes(decoded.bytes) !== content.hash)
            fail(); guard(n); await authGuard(n); guard(n); s.content = { seq: content.seq, hash: content.hash, base64: content.base64 }; }); },
        async select(read, f = frame) { if (!current(f) || !writable() || s.pending || s.snapshot.events.filter(e => e.kind === 'image').length >= 8)
            return; stop(); await run(async (n) => { await authGuard(n); guard(n); const value = await read(); guard(n); await authGuard(n); guard(n); if (value === null)
            return; boardImageHeader(value); s.draft = value; s.consent = false; }); },
        consent(value, f = frame) { if (current(f) && s.draft && typeof value === 'boolean') {
            s.consent = value;
            emit();
        } },
        discard(f = frame) { if (!current(f) || s.pending)
            return; s.draft = null; s.consent = false; s.error = ''; emit(); },
        sync(enabled, f = frame) { if (!current(f) || typeof enabled !== 'boolean')
            return; stop(); if (enabled && s.loaded && !s.pending && !s.draft && !s.drawing)
            s.sync = true; emit(); schedule(); },
        async save(kind = 'image', target = null, f = frame) {
            if (!current(f) || !writable() || s.drawing)
                return;
            if (kind === 'image' && (!s.draft || !s.consent))
                return;
            const text = kind === 'image' ? s.draft : JSON.stringify({ target });
            if (kind === 'image')
                boardImageHeader(text);
            else if (!validFilePayload('hide', { target }))
                return;
            if (kind === 'hide' && !visibleLessonFiles(s.snapshot.events).some(e => e.seq === target && e.actor === actor))
                return;
            stop();
            const snapshot = clone(s.snapshot);
            await run(async (n) => {
                await lease(key, async () => {
                    guard(n);
                    if (await localGet(n))
                        throw Error('files_pending_elsewhere');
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
                        throw Error('files_storage_mismatch');
                    known = clone(p);
                    s.pending = clone(p);
                    frozen = { original: clone(p), kind, payload: text };
                    const result = receipt(await gateway('/lesson-files/publish', { ...args(p), p_payload: text }, n), p);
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
            await run(async (n) => { await lease(key, async () => { guard(n); const result = receipt(await rpc(closeMissing ? 'close_lesson_file_request' : 'my_lesson_file_request', args(p), n), p); guard(n); remember(result, p); s.notice = result.found ? 'original_terminal' : 'missing_not_safe_to_retry'; }); guard(n); });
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
                    if (stored !== null && !equal(stored, p))
                        throw Error('files_storage_mismatch');
                    const result = receipt(await rpc('my_lesson_file_request', args(p), n), p);
                    guard(n);
                    if (!equal(result, expectedTerminal))
                        fail();
                    await authGuard(n);
                    guard(n);
                    if (stored !== null)
                        await storage.removeItem(key);
                    guard(n);
                    await authGuard(n);
                    guard(n);
                    if (await localGet(n) !== null)
                        throw Error('files_storage_mismatch');
                    guard(n);
                    if (expectedTerminal.receipt.outcome === 'applied' && equal(frozen?.original, p) && frozen?.kind === 'image' && equal(s.draft, frozen.payload))
                        s.draft = null;
                    s.consent = false;
                    s.pending = null;
                    s.receipt = null;
                    known = null;
                    terminal = null;
                    frozen = null;
                    s.snapshot = null;
                    s.content = null;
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
