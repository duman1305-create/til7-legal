// Generated from lessonStatement.ts. Do not edit independently.
import { goalClone, goalID, goalExact } from './learningGoalsProtocol.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
export const statementDisclaimer = '这是学生本人课后陈述。课程结束后48小时内可提出异议，期满无异议自动完课结算。确认收到课程不触发完课或结算，也不是免责。未结算课程的明确异议会冻结原课结算；再次确认、求助关案均不解冻。已结算后的异议仅留记录，不自动冲账。';
const exact = goalExact, clone = (v) => v === undefined ? v : goalClone(v), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), stamp = (v) => typeof v === 'string' && v.length <= 40 && Number.isFinite(Date.parse(v)), integer = (v) => Number.isInteger(v) && v >= 0 && v < 2147483647, hash = (v) => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v), fail = () => { throw Error('statement_invalid_response'); };
export function statementSource(v, actor, booking) { if (!exact(v, ['actor', 'booking', 'student', 'teacher', 'starts_at', 'ends_at', 'status', 'pay_mode', 'settled_at', 'version', 'held']) || v.actor !== actor || v.booking !== booking || ![v.booking, v.student, v.teacher].every(goalID) || ![v.student, v.teacher].includes(actor) || ![v.starts_at, v.ends_at].every(stamp) || Date.parse(v.ends_at) <= Date.parse(v.starts_at) || !['confirmed', 'completed', 'cancelled_by_student', 'cancelled_by_teacher', 'cancelled_by_admin', 'cancelled_late'].includes(v.status) || !['wallet', 'credits'].includes(v.pay_mode) || v.settled_at !== null && !stamp(v.settled_at) || !integer(v.version) || typeof v.held !== 'boolean')
    fail(); return clone(v); }
function original(v, actor) { if (!exact(v, ['actor', 'request', 'booking', 'action', 'expected', 'hash']) || v.actor !== actor || ![v.actor, v.request, v.booking].every(goalID) || !['ack', 'dispute'].includes(v.action) || !integer(v.expected) || !hash(v.hash))
    fail(); return clone(v); }
const args = (p) => ({ p_user: p.actor, p_request: p.request, p_booking: p.booking, p_action: p.action, p_expected: p.expected, p_hash: p.hash });
function receipt(v, p) { if (!exact(v, ['actor', 'request', 'found', 'receipt']) || v.actor !== p.actor || v.request !== p.request || typeof v.found !== 'boolean')
    fail(); if (!v.found) {
    if (v.receipt !== null)
        fail();
    return clone(v);
} const r = v.receipt; if (!exact(r, ['booking', 'action', 'expected', 'hash', 'outcome', 'code', 'version', 'held', 'recorded_at']) || r.booking !== p.booking || r.action !== p.action || r.expected !== p.expected || r.hash !== p.hash || !stamp(r.recorded_at))
    fail(); if (r.outcome === 'applied') {
    if (r.version !== p.expected + 1 || typeof r.held !== 'boolean' || !['held', 'post_settlement', 'recorded'].includes(r.code) || r.code === 'held' && (p.action !== 'dispute' || !r.held) || r.code === 'recorded' && p.action !== 'ack' || r.code === 'post_settlement' && p.action !== 'dispute')
        fail();
}
else if (r.version !== null || r.held !== null || !(r.outcome === 'closed' && r.code === 'request_closed' || r.outcome === 'rejected' && ['source_unavailable', 'source_changed', 'not_ended', 'dispute_window_closed'].includes(r.code)))
    fail(); return clone(v); }
function history(v, actor, booking, before) { if (!exact(v, ['actor', 'booking', 'items', 'next']) || v.actor !== actor || v.booking !== booking || !Array.isArray(v.items) || v.items.length > 20)
    fail(); let prev = before ?? 2147483647; for (const r of v.items) {
    if (!exact(r, ['version', 'action', 'source', 'held', 'recorded_at', 'request']) || !integer(r.version) || r.version < 1 || r.version >= prev || !['ack', 'dispute'].includes(r.action) || !goalID(r.request) || !stamp(r.recorded_at) || typeof r.held !== 'boolean' || r.held && r.action !== 'dispute')
        fail();
    const src = statementSource(r.source, actor, booking);
    if (src.student !== actor || src.version !== r.version - 1)
        fail();
    prev = r.version;
} if (v.next !== null && (v.items.length !== 20 || v.next !== prev))
    fail(); return clone(v); }
export function createLessonStatement(o) {
    const { actor, booking, backend } = o, client = o.resolve(), auth = client?.auth, storage = o.storage, lease = o.lease;
    if (!goalID(actor) || !goalID(booking) || cancellationBackend(backend) !== backend)
        throw Error('statement_disabled');
    const key = 'til7:lesson-statement85:' + encodeURIComponent(backend) + ':' + actor;
    let alive = true, serial = 0, frame = 0, flight = false, known = null, terminal = null, ticket = null;
    const blank = () => ({ source: null, history: null, review: null, pending: clone(known), receipt: null, error: '' });
    let s = blank();
    const bound = () => { try {
        return alive && o.active() && o.visible() && o.resolve() === client && client.auth === auth && o.storage === storage && o.lease === lease;
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; ticket = null; s = blank(); s.error = 'scope_changed'; };
    const state = () => { if (!bound() && (s.source || s.history || s.review || s.receipt))
        wipe(); return { ...clone(s), frame, busy: flight }; };
    const emit = () => { frame++; if (alive)
        o.onChange?.(); }, guard = (n) => { if (n !== serial || !bound())
        throw Error('scope_changed'); };
    const identity = createProfileProposalSession(auth, bound), off = identity.subscribe(() => { wipe(); emit(); });
    async function fresh(n, prior) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who) || prior && who.token !== prior.token)
        throw Error('scope_changed'); return who; }
    async function rpc(name, a, n) { const who = await fresh(n), r = await client.rpc(name, a); guard(n); const e = r?.error; if ([401, 403].includes(r?.status) || ['PGRST301', 'PGRST303', '42501'].includes(e?.code) || /forbidden|not_authenticated|permission denied/.test(e?.message ?? '')) {
        wipe();
        throw Error('scope_changed');
    } if (e)
        throw e; const data = clone(r?.data); guard(n); if (!identity.sessionCurrent(who))
        throw Error('scope_changed'); await fresh(n, who); guard(n); return data; }
    const current = (f) => f === frame && !flight && bound() && !o.blocked?.();
    async function run(fn) { if (flight || !bound())
        return; const n = serial; flight = true; s.error = ''; emit(); try {
        await fn(n);
        guard(n);
    }
    catch (e) {
        if (n === serial && bound()) {
            ticket = null;
            s.review = null;
            s.source = null;
            s.history = null;
            s.receipt = null;
            s.pending = clone(known);
            s.error = known ? 'statement_unknown' : 'statement_unavailable';
        }
    }
    finally {
        flight = false;
        emit();
        o.onSettled?.();
    } }
    async function stored(n) { await fresh(n); const raw = await storage.getItem(key); guard(n); await fresh(n); if (raw === null)
        return null; if (typeof raw !== 'string' || raw.length > 1000)
        fail(); return original(JSON.parse(raw), actor); }
    async function sync(n) { const p = await stored(n); if (known && p && !eq(p, known))
        throw Error('statement_slot_changed'); if (p)
        known = clone(p); s.pending = clone(known); return known; }
    async function source(n) { const v = statementSource(await rpc('lesson_statement_source', { p_user: actor, p_booking: booking }, n), actor, booking); if (v.student !== actor)
        fail(); return v; }
    function remember(v, p) { if (terminal && !eq(v, terminal))
        fail(); if (v.found)
        terminal = clone(v); known = clone(p); s.pending = clone(p); s.receipt = clone(v); }
    const api = { key, get state() { return state(); },
        async load(f = frame) { if (!current(f) || ticket)
            return; await run(async (n) => { await lease(key, async () => { if (await sync(n))
            return; s.source = await source(n); s.history = history(await rpc('my_lesson_statements', { p_user: actor, p_booking: booking, p_before: null }, n), actor, booking, null); }); }); },
        async readHistory(f = frame) { if (!current(f) || known || ticket)
            return; await run(async (n) => { s.source = null; s.history = history(await rpc('my_lesson_statements', { p_user: actor, p_booking: booking, p_before: null }, n), actor, booking, null); }); },
        async older(f = frame) { if (!current(f) || known || ticket || s.history?.next == null)
            return; const before = s.history.next; await run(async (n) => { s.history = history(await rpc('my_lesson_statements', { p_user: actor, p_booking: booking, p_before: before }, n), actor, booking, before); }); },
        async review(action, f = frame) { if (!current(f) || known || ticket || !s.source || !['ack', 'dispute'].includes(action))
            return; const old = clone(s.source); await run(async (n) => { const v = await source(n); if (!eq(v, old))
            throw Error('statement_source_changed'); if (!['confirmed', 'completed'].includes(v.status))
            throw Error('statement_unavailable'); const who = await fresh(n); ticket = { action, source: v, token: who.token, until: performance.now() + 45000 }; s.review = { action, source: v }; }); },
        cancelReview(f = frame) { if (!current(f))
            return; ticket = null; s.review = null; emit(); },
        async confirm(f = frame) { if (!current(f) || known || !ticket)
            return; const t = ticket; ticket = null; s.review = null; await run(async (n) => { await lease(key, async () => { const who = await fresh(n); if (who.token !== t.token || performance.now() >= t.until)
            throw Error('statement_expired'); if (await stored(n))
            throw Error('statement_pending_elsewhere'); const v = await source(n); if (!eq(v, t.source))
            throw Error('statement_source_changed'); const raw = JSON.stringify(v), digest = await o.digest(raw); guard(n); if (performance.now() >= t.until)
            throw Error('statement_expired'); const p = original({ actor, request: o.uuid(), booking, action: t.action, expected: v.version, hash: digest }, actor); await fresh(n, who); known = clone(p); s.pending = clone(p); await storage.setItem(key, JSON.stringify(p)); guard(n); if (!eq(await stored(n), p))
            throw Error('statement_storage_changed'); await fresh(n, who); if (performance.now() >= t.until)
            throw Error('statement_expired'); const result = receipt(await rpc('change_lesson_statement', { ...args(p), p_body: raw }, n), p); remember(result, p); s.source = null; s.history = null; }); }); },
        async query(close = false, f = frame) { if (!current(f) || typeof close !== 'boolean')
            return; await run(async (n) => { await lease(key, async () => { const p = await sync(n); if (!p)
            return; const v = receipt(await rpc(close ? 'close_lesson_statement_request' : 'my_lesson_statement_request', args(p), n), p); remember(v, p); }); }); },
        async clear(f = frame) { if (!current(f) || !known || !s.receipt?.found)
            return; const p = clone(known), proof = clone(s.receipt); await run(async (n) => { await lease(key, async () => { const old = await stored(n); if (old && !eq(old, p))
            throw Error('statement_slot_changed'); const v = receipt(await rpc('my_lesson_statement_request', args(p), n), p); if (!eq(v, proof))
            fail(); await fresh(n); if (old)
            await storage.removeItem(key); guard(n); if (await stored(n) !== null)
            throw Error('statement_slot_changed'); known = null; terminal = null; s = blank(); }); }); },
        invalidate() { if (alive) {
            wipe();
            emit();
        } }, close() { if (!alive)
            return; alive = false; wipe(); off(); identity.close(); } };
    return api;
}
