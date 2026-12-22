// Generated from statementCase.ts. Do not edit independently.
import { goalClone, goalID, goalExact } from './learningGoalsProtocol.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { statementSource } from './lessonStatement.mjs';
export const statementCaseDisclaimer = '关联只保存您明确选择的原陈述与原案件版本。陈述不是到课证明或判责结论；关联、回复、内部跟进和关案均不解除结算冻结，也不自动退款或补偿。案件当前状态与关联时版本分别显示。';
const requestID = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v);
const exact = goalExact, clone = (v) => v === undefined ? v : goalClone(v), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), stamp = (v) => typeof v === 'string' && v.length <= 40 && Number.isFinite(Date.parse(v)), integer = (v) => Number.isInteger(v) && v > 0 && v < 2147483647, fail = () => { throw Error('statement_case_invalid'); };
function link(v) { if (!exact(v, ['case_version', 'request', 'linked_at']) || !integer(v.case_version) || !requestID(v.request) || !stamp(v.linked_at))
    fail(); return clone(v); }
export function statementCaseValue(v, actor, id, operator, before = null) {
    const c = v?.case;
    if (!exact(v, ['actor', 'operator', 'case', 'items', 'next']) || v.actor !== actor || v.operator !== operator || !exact(c, ['id', 'booking', 'owner', 'teacher', 'subject', 'version', 'status']) || c.id !== id || ![c.id, c.booking, c.owner, c.teacher].every(goalID) || c.owner === c.teacher || !operator && c.owner !== actor || typeof c.subject !== 'string' || !c.subject.trim() || c.subject.length > 120 || !integer(c.version) || !['open', 'waiting', 'resolved', 'escalated'].includes(c.status) || !Array.isArray(v.items) || v.items.length > 20)
        fail();
    let prev = before ?? 2147483647;
    for (const row of v.items) {
        if (!exact(row, ['version', 'action', 'request', 'source', 'held', 'recorded_at', 'link']) || !integer(row.version) || row.version >= prev || !['ack', 'dispute'].includes(row.action) || !requestID(row.request) || !stamp(row.recorded_at) || typeof row.held !== 'boolean' || row.held && row.action !== 'dispute')
            fail();
        const src = statementSource(row.source, c.owner, c.booking);
        if (src.student !== c.owner || src.teacher !== c.teacher || src.version !== row.version - 1)
            fail();
        if (row.link !== null) {
            const l = link(row.link);
            if (l.case_version > c.version)
                fail();
        }
        else if (operator)
            fail();
        prev = row.version;
    }
    if (v.next !== null && (v.items.length !== 20 || v.next !== prev))
        fail();
    return clone(v);
}
function original(v, actor) { if (!exact(v, ['actor', 'request', 'case', 'booking', 'statement_version', 'case_version']) || v.actor !== actor || !requestID(v.request) || ![v.actor, v.case, v.booking].every(goalID) || !integer(v.statement_version) || !integer(v.case_version))
    fail(); return clone(v); }
const args = (p) => ({ p_user: p.actor, p_request: p.request, p_case: p.case, p_booking: p.booking, p_statement_version: p.statement_version, p_case_version: p.case_version });
function receipt(v, p) {
    if (!exact(v, ['actor', 'request', 'found', 'receipt']) || v.actor !== p.actor || v.request !== p.request || typeof v.found !== 'boolean')
        fail();
    if (!v.found) {
        if (v.receipt !== null)
            fail();
        return clone(v);
    }
    const r = v.receipt;
    if (!exact(r, ['case', 'booking', 'statement_version', 'case_version', 'outcome', 'code', 'link', 'recorded_at']) || r.case !== p.case || r.booking !== p.booking || r.statement_version !== p.statement_version || r.case_version !== p.case_version || !stamp(r.recorded_at))
        fail();
    if (r.outcome === 'applied') {
        const l = link(r.link);
        if (!['linked', 'already_linked'].includes(r.code) || l.case_version > p.case_version || r.code === 'linked' && (l.case_version !== p.case_version || l.request !== p.request) || r.code === 'already_linked' && l.request === p.request)
            fail();
    }
    else if (r.link !== null || !(r.outcome === 'closed' && r.code === 'request_closed' || r.outcome === 'rejected' && ['source_unavailable', 'case_changed', 'too_many'].includes(r.code)))
        fail();
    return clone(v);
}
export function createStatementCase(o) {
    const { actor, caseId, backend } = o, client = o.resolve(), auth = client?.auth, storage = o.storage, lease = o.lease, operator = o.operator;
    if (!goalID(actor) || !goalID(caseId) || typeof operator !== 'boolean' || cancellationBackend(backend) !== backend)
        throw Error('statement_case_disabled');
    const key = 'til7:statement-case86:' + encodeURIComponent(backend) + ':' + actor;
    let alive = true, serial = 0, frame = 0, flight = false, known = null, terminal = null, ticket = null;
    const blank = () => ({ value: null, review: null, pending: clone(known), receipt: null, error: '' });
    let s = blank();
    const bound = () => { try {
        return alive && o.operator === operator && o.active() && o.visible() && o.resolve() === client && client.auth === auth && o.storage === storage && o.lease === lease;
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; ticket = null; s = blank(); s.error = 'scope_changed'; }, emit = () => { frame++; if (alive)
        o.onChange?.(); }, guard = (n) => { if (n !== serial || !bound())
        throw Error('scope_changed'); };
    const identity = createProfileProposalSession(auth, bound), off = identity.subscribe(() => { wipe(); emit(); });
    async function fresh(n, prior) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who) || prior && who.token !== prior.token)
        throw Error('scope_changed'); return who; }
    async function rpc(name, a, n) { const who = await fresh(n); guard(n); const r = await client.rpc(name, a); guard(n); const e = r?.error; if ([401, 403].includes(r?.status) || ['PGRST301', 'PGRST303', '42501'].includes(e?.code) || /forbidden|not_authenticated|permission denied/.test(e?.message ?? '')) {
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
    catch {
        if (n === serial && bound()) {
            ticket = null;
            s.review = null;
            s.value = null;
            s.receipt = null;
            s.pending = clone(known);
            s.error = known ? 'statement_case_unknown' : 'statement_case_unavailable';
        }
    }
    finally {
        flight = false;
        emit();
        o.onSettled?.();
    } }
    async function stored(n) { await fresh(n); guard(n); const raw = await storage.getItem(key); guard(n); await fresh(n); guard(n); if (raw === null)
        return null; if (typeof raw !== 'string' || raw.length > 1000)
        fail(); return original(JSON.parse(raw), actor); }
    async function sync(n) { const p = await stored(n); guard(n); if (known && p && !eq(p, known))
        throw Error('slot_changed'); if (p)
        known = clone(p); s.pending = clone(known); return known; }
    async function read(n, before = null) { return statementCaseValue(await rpc('read_statement_case', { p_user: actor, p_case: caseId, p_operator: operator, p_before: before }, n), actor, caseId, operator, before); }
    function remember(v, p) { if (terminal && !eq(v, terminal))
        fail(); if (v.found)
        terminal = clone(v); known = clone(p); s.pending = clone(p); s.receipt = clone(v); }
    return { key, get state() { if (!bound() && (s.value || s.review || s.receipt))
            wipe(); return { ...clone(s), frame, busy: flight }; },
        async load(f = frame) { if (!current(f) || ticket)
            return; await run(async (n) => { if (operator) {
            const v = await read(n);
            guard(n);
            s.value = v;
            return;
        } await lease(key, async () => { const p = await sync(n); guard(n); if (p)
            return; const v = await read(n); guard(n); s.value = v; }); }); },
        async older(f = frame) { if (!current(f) || known || ticket || s.value?.next == null)
            return; const before = s.value.next; await run(async (n) => { const v = await read(n, before); guard(n); s.value = v; }); },
        async review(version, f = frame) { if (operator || !current(f) || known || ticket || !s.value)
            return; const row = s.value.items.find(x => x.version === version); if (!row || row.link)
            return; const old = clone(s.value.case), selected = clone(row); await run(async (n) => { const v = await read(n, version + 1), now = v.items.find(x => x.version === version); if (!eq(v.case, old) || !eq(now, selected))
            throw Error('source_changed'); const who = await fresh(n); guard(n); ticket = { case: v.case, statement: selected, token: who.token, until: performance.now() + 45000 }; s.review = { case: v.case, statement: selected }; }); },
        cancelReview(f = frame) { if (!current(f))
            return; ticket = null; s.review = null; emit(); },
        async confirm(f = frame) { if (operator || !current(f) || known || !ticket)
            return; const t = ticket; ticket = null; s.review = null; await run(async (n) => { await lease(key, async () => { const who = await fresh(n); guard(n); if (who.token !== t.token || performance.now() >= t.until)
            throw Error('expired'); const old = await stored(n); guard(n); if (old)
            throw Error('pending_elsewhere'); const v = await read(n, t.statement.version + 1); guard(n); if (!eq(v.case, t.case) || !eq(v.items.find(x => x.version === t.statement.version), t.statement))
            throw Error('source_changed'); const p = original({ actor, request: o.uuid(), case: caseId, booking: t.case.booking, statement_version: t.statement.version, case_version: t.case.version }, actor); await fresh(n, who); guard(n); known = clone(p); s.pending = clone(p); await storage.setItem(key, JSON.stringify(p)); guard(n); if (!eq(await stored(n), p))
            throw Error('storage_changed'); await fresh(n, who); guard(n); if (performance.now() >= t.until)
            throw Error('expired'); const result = receipt(await rpc('link_statement_case', args(p), n), p); guard(n); remember(result, p); s.value = null; }); }); },
        async query(close = false, f = frame) { if (operator || !current(f) || typeof close !== 'boolean')
            return; await run(async (n) => { await lease(key, async () => { let p; try {
            p = await sync(n);
            guard(n);
        }
        catch (e) {
            guard(n);
            if (close || !known)
                throw e;
            p = clone(known);
            s.pending = clone(known);
            s.error = 'statement_case_storage';
        } if (p) {
            const v = receipt(await rpc(close ? 'close_statement_case_request' : 'my_statement_case_request', args(p), n), p);
            guard(n);
            remember(v, p);
        } }); }); },
        async clear(f = frame) { if (operator || !current(f) || !known || !s.receipt?.found)
            return; const p = clone(known), proof = clone(s.receipt); await run(async (n) => { await lease(key, async () => { const old = await stored(n); guard(n); if (old && !eq(old, p))
            throw Error('slot_changed'); const v = receipt(await rpc('my_statement_case_request', args(p), n), p); guard(n); if (!eq(v, proof))
            fail(); await fresh(n); guard(n); if (old)
            await storage.removeItem(key); guard(n); if (await stored(n) !== null)
            throw Error('slot_changed'); guard(n); known = null; terminal = null; s = blank(); }); }); },
        invalidate() { if (alive) {
            wipe();
            emit();
        } }, close() { if (!alive)
            return; alive = false; wipe(); off(); identity.close(); } };
}
