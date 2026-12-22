// Generated from App documentArchive.ts. Do not edit independently.
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { goalID, goalExact, goalClone } from './learningGoalsProtocol.mjs';
import { planHistoryStamp } from './reviewPlanHistory.mjs';
import { parseDocumentDetail, lessonDocumentsContract } from './lessonDocuments.mjs';
export const archiveContract = { version: 1, list: 'my_lesson_document_archive', detail: 'my_lesson_document_version', page_size: 20, readonly: true, order: 'booking_created_desc_uuid', snapshot: 'per_query_current', content: 'published_metadata_only' };
export const archiveDisclaimer = '只查本人课程的已发布文档，不受近期课程列表数量限制。按原课程创建顺序每页20课；课程时段、状态和文档版本为本次查询时所见。发布或课程变化后请重新查询；翻页不是冻结快照。列表不读取标题、正文或教师私稿，打开时再核对确切原版本。';
const clone = goalClone, fail = () => { throw Error('invalid_archive_response'); }, equal = (a, b) => JSON.stringify(a) === JSON.stringify(b), stamp = planHistoryStamp;
function cursor(v) { if (v === null)
    return null; if (!goalExact(v, ['created_at', 'booking_id']) || !goalID(v.booking_id))
    fail(); stamp(v.created_at); return clone(v); }
const key = (r) => stamp(r.created_at) + ':' + r.booking_id;
function item(v, actor, role) { if (!goalExact(v, ['booking_id', 'created_at', 'student_id', 'teacher_id', 'role', 'starts_at', 'ends_at', 'status', 'version', 'published_at']) || ![v.booking_id, v.student_id, v.teacher_id].every(goalID) || v.student_id === v.teacher_id || v.role !== role || v[role + '_id'] !== actor || !Number.isInteger(v.version) || v.version < 1 || v.version > 2147483647 || typeof v.status !== 'string' || !/^\w{1,40}$/.test(v.status))
    fail(); for (const k of ['created_at', 'starts_at', 'ends_at', 'published_at'])
    stamp(v[k]); if (stamp(v.ends_at) <= stamp(v.starts_at))
    fail(); return clone(v); }
export function parseArchivePage(v, actor, role, q, before) { if (!goalExact(v, ['actor', 'role', 'kind', 'target', 'before', 'items', 'next']) || v.actor !== actor || v.role !== role || v.kind !== q.kind || v.target !== q.target || !Array.isArray(v.items) || v.items.length > 20)
    fail(); const b = cursor(v.before); if (b === null ? before !== null : before === null || key(b) !== key(before))
    fail(); const items = v.items.map((r) => item(r, actor, role)), next = cursor(v.next), seen = new Set(); let prior = before ? key(before) : null; for (const r of items) {
    if (seen.has(r.booking_id) || prior !== null && key(r) >= prior || q.kind === 'booking' && r.booking_id !== q.target || q.kind === 'peer' && r[role === 'teacher' ? 'student_id' : 'teacher_id'] !== q.target)
        fail();
    seen.add(r.booking_id);
    prior = key(r);
} if (next && (items.length !== 20 || key(next) !== key(items.at(-1))))
    fail(); return { items, next, before: b }; }
export function createDocumentArchive(o) {
    const { actor, role, backend, config, seed } = o;
    if (!goalID(actor) || !['student', 'teacher'].includes(role) || cancellationBackend(backend) !== backend || seed && (!['all', 'booking', 'peer'].includes(seed.kind) || (seed.kind === 'all' ? seed.target !== null : !goalID(seed.target))))
        fail();
    let alive = true, flight = false, frame = 0, serial = 0, client, auth, identity, off = () => { }, stack = [];
    const blank = () => ({ frame, busy: flight, kind: 'all', target: '', composing: false, query: null, before: null, next: null, items: [], page: 1, loaded: false, selected: null, detail: null, error: '' });
    let s = blank();
    if (seed) {
        s.kind = seed.kind;
        s.target = seed.target ?? '';
    }
    const active = () => { try {
        return alive && o.actor === actor && o.role === role && o.backend === backend && o.config === config && o.seed === seed && config?.enabled === true && config.environment === 'isolated' && o.active() && o.visible() && (client === undefined || o.resolve() === client && client.auth === auth);
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; stack = []; s = blank(); }, state = () => { if (!active())
        wipe(); return clone({ ...s, frame, busy: flight }); }, emit = () => { frame++; if (alive)
        try {
            o.onChange?.(state());
        }
        catch { } }, invalidate = () => { wipe(); emit(); }, guard = (n) => { if (n !== serial || !active())
        throw Error('scope_changed'); }, current = (f) => f === frame && !flight && active() && !s.composing;
    function bind() { if (client && o.resolve() === client && client.auth === auth && identity)
        return; off(); identity?.close(); client = o.resolve(); auth = client.auth; identity = createProfileProposalSession(auth, active); off = identity.subscribe(invalidate); }
    async function rpc(name, args, n) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who))
        throw Error('scope_changed'); try {
        const v = await client.rpc(name, clone(args));
        guard(n);
        if (!identity.sessionCurrent(who))
            throw Error('scope_changed');
        if (v?.error)
            throw v.error;
        return v?.data;
    }
    catch (e) {
        if (['42501', 'PGRST301', 'PGRST303'].includes(e?.code) || [401, 403].includes(e?.status) || ['forbidden', 'not_authenticated', 'document_source_changed'].includes(e?.message))
            invalidate();
        throw e;
    } }
    async function contract(name, expected, n) { const v = await rpc(name, {}, n); guard(n); if (!goalExact(v, Object.keys(expected)) || Object.entries(expected).some(([k, x]) => v[k] !== x))
        fail(); }
    async function run(fn) { if (flight || !active())
        return; const n = serial; flight = true; s.error = ''; s.items = []; s.detail = null; s.selected = null; s.loaded = false; emit(); try {
        bind();
        await contract('lesson_document_archive_contract', archiveContract, n);
        guard(n);
        await fn(n);
        guard(n);
    }
    catch {
        if (n === serial && active()) {
            stack = [];
            s.items = [];
            s.detail = null;
            s.selected = null;
            s.query = null;
            s.next = null;
            s.before = null;
            s.loaded = false;
            s.page = 1;
            s.error = 'archive_unavailable';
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
    } }
    const reset = () => { stack = []; s.query = null; s.items = []; s.detail = null; s.selected = null; s.loaded = false; s.next = null; s.before = null; s.page = 1; s.error = ''; };
    const api = { get state() { return state(); }, invalidate,
        kind(kind) { if (!current(frame) || !['all', 'booking', 'peer'].includes(kind))
            return; reset(); s.kind = kind; s.target = ''; emit(); }, edit(value) { if (flight || !active() || s.kind === 'all' || typeof value !== 'string')
            return; reset(); s.target = value; emit(); }, focus() { if (flight || !active() || s.kind === 'all')
            return; s.composing = true; s.detail = null; s.selected = null; emit(); }, finish(value) { if (!active() || !s.composing || typeof value !== 'string')
            return; reset(); s.target = value; s.composing = false; emit(); },
        async read(direction = 'refresh', f = frame) { if (!current(f) || !['refresh', 'next', 'previous', 'current'].includes(direction))
            return; let q, before = null; if (direction === 'refresh') {
            const target = s.target.trim().toLowerCase();
            if (s.kind !== 'all' && (s.target.length > 200 || !goalID(target))) {
                reset();
                s.error = 'invalid_archive_query';
                emit();
                return;
            }
            q = { kind: s.kind, target: s.kind === 'all' ? null : target };
        }
        else {
            if (!s.query || s.error || direction === 'next' && !s.next || direction === 'previous' && !stack.length)
                return;
            q = clone(s.query);
            before = direction === 'next' ? clone(s.next) : direction === 'previous' ? clone(stack.at(-1)) : clone(s.before);
        } const old = clone(s.before); await run(async (n) => { const raw = await rpc('my_lesson_document_archive', { p_user: actor, p_role: role, p_kind: q.kind, p_target: q.target, p_before: before?.created_at ?? null, p_before_booking: before?.booking_id ?? null }, n); guard(n); const p = parseArchivePage(raw, actor, role, q, before); if (direction === 'refresh')
            stack = [];
        else if (direction === 'next')
            stack.push(old);
        else if (direction === 'previous')
            stack.pop(); s = { ...s, ...p, query: q, loaded: true, page: stack.length + 1, selected: null, detail: null, error: '' }; }); },
        async select(booking, f = frame) { if (!current(f) || s.error)
            return; const row = s.items.find(v => v.booking_id === booking); if (!row)
            return; const chosen = clone(row); await run(async (n) => { await contract('lesson_documents_contract', lessonDocumentsContract, n); guard(n); const raw = await rpc('my_lesson_document_version', { p_user: actor, p_booking: chosen.booking_id, p_version: chosen.version }, n); guard(n); if (raw.student_id !== chosen.student_id || raw.teacher_id !== chosen.teacher_id || raw.role !== role)
            throw Error('scope_changed'); const d = parseDocumentDetail(raw, actor, chosen.booking_id, chosen.version); if (d.found && stamp(d.document.published_at) !== stamp(chosen.published_at))
            fail(); s.selected = chosen; s.detail = d; }); },
        allowLeave() { return !flight && !s.composing; }, shouldWarnLeave() { return flight || s.composing; }, close() { if (!alive)
            return; alive = false; wipe(); off(); identity?.close(); } };
    return api;
}
