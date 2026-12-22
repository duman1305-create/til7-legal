// Generated from supportWork.ts. Do not edit independently.
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { goalID, goalExact, goalClone } from './learningGoalsProtocol.mjs';
import { planHistoryStamp } from './reviewPlanHistory.mjs';
import { parseSupportList } from './courseSupport.mjs';
export const workDisclaimer = '这是授权运营的内部责任与下一次跟进计划，不是学生可见的处理时限或退款承诺。不自动回复、发送通知、取消课程、退款或结算。处理回复仍需返回同一原案件明确追加。';
export const workFilters = { mine: '我的待跟进', unassigned: '未分派或需转交', overdue: '已过计划时间', all: '全部案件（含已处理）' };
const sorted = (v) => Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])])) : v;
const eq = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const integer = (v, min = 0) => Number.isInteger(v) && v >= min && v <= 2147483647;
const stamp = (v) => { try {
    planHistoryStamp(v);
    return true;
}
catch {
    return false;
} };
const fail = () => { throw Error('work_invalid_response'); };
function caseRow(v, actor) { return parseSupportList({ actor, operator: true, status: 'all', items: [v], next: null }, actor, true, 'all').items[0]; }
function record(v, c) { if (!goalExact(v, ['case_id', 'version', 'case_version', 'assignee', 'assignee_name', 'due_at', 'changed_by', 'changed_at']) || v.case_id !== c.id || !integer(v.version, 1) || !integer(v.case_version, 1) || v.case_version > c.version || !goalID(v.changed_by) || !stamp(v.changed_at) || !(v.assignee === null && v.assignee_name === null && v.due_at === null || goalID(v.assignee) && typeof v.assignee_name === 'string' && v.assignee_name.length <= 500 && (v.due_at === null || stamp(v.due_at))))
    fail(); return goalClone(v); }
export function parseWorkContext(v, actor, id) { if (!goalExact(v, ['actor', 'found', 'case', 'work', 'staff', 'observed_at', 'anchor', 'events', 'next']) || v.actor !== actor || typeof v.found !== 'boolean' || !stamp(v.observed_at) || !Array.isArray(v.staff) || v.staff.length > 1000 || !Array.isArray(v.events) || v.events.length > 20)
    fail(); if (!v.found) {
    if (v.case !== null || v.work !== null || v.anchor !== null || v.next !== null || v.staff.length || v.events.length)
        fail();
    return goalClone(v);
} const c = caseRow(v.case, actor); if (c.id !== id)
    fail(); const w = v.work === null ? null : record(v.work, c); if (!integer(v.anchor) || v.anchor > (w?.version ?? 0))
    fail(); const seen = new Set(); for (const p of v.staff) {
    if (!goalExact(p, ['id', 'name']) || !goalID(p.id) || typeof p.name !== 'string' || p.name.length > 500 || seen.has(p.id))
        fail();
    seen.add(p.id);
} let last = v.anchor + 1; for (const event of v.events) {
    const e = record(event, c);
    if (e.version >= last || e.version > v.anchor)
        fail();
    last = e.version;
} if (v.next !== null && (!integer(v.next, 1) || v.events.length !== 20 || v.next !== v.events.at(-1).version))
    fail(); return goalClone(v); }
export function parseWorkQueue(v, actor, filter) { if (!goalExact(v, ['actor', 'filter', 'observed_at', 'items', 'next']) || v.actor !== actor || v.filter !== filter || !stamp(v.observed_at) || !Array.isArray(v.items) || v.items.length > 20)
    fail(); const cases = v.items.map((r) => { if (!goalExact(r, ['case', 'work', 'assignee_active']) || typeof r.assignee_active !== 'boolean')
    fail(); const c = caseRow(r.case, actor), w = r.work === null ? null : record(r.work, c); if (r.assignee_active && w?.assignee == null || filter !== 'all' && c.status === 'resolved' || filter === 'mine' && (w?.assignee !== actor || !r.assignee_active) || filter === 'unassigned' && w?.assignee != null && r.assignee_active || filter === 'overdue' && (!r.assignee_active || !w?.due_at || planHistoryStamp(w.due_at) > planHistoryStamp(v.observed_at)))
    fail(); return c; }); parseSupportList({ actor, operator: true, status: 'all', items: cases, next: v.next }, actor, true, 'all'); return goalClone(v); }
export function workStorageKey(actor, backend) { if (!goalID(actor) || cancellationBackend(backend) !== backend)
    throw Error('work_storage_invalid'); return 'til7.support-work.v1:' + encodeURIComponent(backend) + ':' + actor; }
function original(v, actor, backend) { if (!goalExact(v, ['v', 'actor', 'backend', 'request', 'case', 'expected', 'case_version']) || v.v !== 1 || v.actor !== actor || v.backend !== backend || ![v.request, v.case].every(goalID) || !integer(v.expected) || v.expected >= 2147483647 || !integer(v.case_version, 1))
    throw Error('work_storage_invalid'); return goalClone(v); }
export function parseWorkReceipt(v, r) { if (!goalExact(v, ['actor', 'request', 'found', 'receipt']) || v.actor !== r.actor || v.request !== r.request || typeof v.found !== 'boolean')
    fail(); if (!v.found) {
    if (v.receipt !== null)
        fail();
    return goalClone(v);
} const p = v.receipt; if (!goalExact(p, ['case', 'expected', 'case_version', 'outcome', 'code', 'data', 'created_at']) || p.case !== r.case || p.expected !== r.expected || p.case_version !== r.case_version || !stamp(p.created_at) || !['applied', 'rejected', 'cancelled'].includes(p.outcome))
    fail(); if (p.outcome === 'applied') {
    const d = p.data;
    if (p.code !== 'work_saved' || !goalExact(d, ['case', 'version', 'case_version', 'event_at']) || d.case !== r.case || d.version !== r.expected + 1 || d.case_version !== r.case_version || !stamp(d.event_at))
        fail();
}
else if (p.data !== null || p.outcome === 'cancelled' && p.code !== 'request_cancelled' || p.outcome === 'rejected' && !['work_changed', 'case_changed', 'case_unavailable', 'invalid_plan', 'staff_changed', 'case_resolved', 'too_many'].includes(p.code))
    fail(); return goalClone(v); }
export function workDraft(c) { return { assignee: c?.work?.assignee ?? '', due: c?.work?.due_at ? c.work.due_at.slice(0, 16).replace('T', ' ') : '' }; }
export function workDirty(s) { return !!s.review || !!s.draft && !eq(s.draft, workDraft(s.context)); }
export function workForm(d, c) { if (!goalExact(d, ['assignee', 'due']) || typeof d.assignee !== 'string' || typeof d.due !== 'string')
    throw Error('work_invalid_plan'); if (d.assignee === '') {
    if (d.due !== '')
        throw Error('work_invalid_plan');
    return { assignee: null, assignee_name: null, due_at: null };
} const target = c.staff.find((p) => p.id === d.assignee); if (!target)
    throw Error('work_staff_changed'); if (c.case.status === 'resolved')
    throw Error('work_case_resolved'); let due_at = null; if (d.due !== '') {
    if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(d.due))
        throw Error('work_invalid_plan');
    const iso = d.due.replace(' ', 'T') + ':00.000Z', n = Date.parse(iso);
    if (!Number.isFinite(n) || new Date(n).toISOString() !== iso || n <= Date.parse(c.observed_at) || n > Date.parse(c.observed_at) + 90 * 86400000)
        throw Error('work_invalid_plan');
    due_at = iso;
} return { assignee: target.id, assignee_name: target.name, due_at }; }
const names = ['support_work_contract', 'read_support_work', 'support_work_queue', 'change_support_work', 'my_support_work_request', 'close_support_work_request'];
export function createSupportWork(o) {
    const { actor, backend, caseId, recoveryOnly } = o, key = workStorageKey(actor, backend);
    if (caseId !== undefined && !goalID(caseId) || recoveryOnly !== undefined && typeof recoveryOnly !== 'boolean')
        throw Error('work_invalid_source');
    let alive = true, flight = false, serial = 0, frame = 0, client, authSource, storage, lease, uuid, bridge, off = () => { }, known = null, knownResult = null, reviewToken = '', expires = 0;
    const blank = () => ({ frame, busy: flight, context: null, queue: null, draft: null, review: null, pending: null, receipt: null, error: '' });
    let value = blank();
    const same = () => { try {
        const r = o.resolve();
        return alive && o.actor === actor && o.backend === backend && o.caseId === caseId && o.recoveryOnly === recoveryOnly && o.active() && o.visible() && r.client === client && r.client?.auth === authSource && r.storage === storage && r.lease === lease;
    }
    catch {
        return false;
    } };
    const guard = (n) => { if (n !== serial || !same())
        throw Error('scope_changed'); };
    const apiState = () => { if (client !== undefined && !same()) {
        serial++;
        value = blank();
        value.error = 'scope_changed';
    } return goalClone({ ...value, frame, busy: flight }); };
    const emit = () => { frame++; if (alive)
        try {
            o.onChange(apiState());
        }
        catch { } };
    function invalidate() { serial++; reviewToken = ''; value = blank(); value.error = 'scope_changed'; emit(); }
    async function auth(n) { guard(n); if (!bridge)
        throw Error('scope_changed'); const who = await bridge.session(); guard(n); if (who.actor !== actor || !bridge.sessionCurrent(who))
        throw Error('scope_changed'); return who; }
    async function rpc(name, args, n) { if (!names.includes(name))
        throw Error('work_unavailable'); try {
        const who = await auth(n);
        guard(n);
        if (!bridge.sessionCurrent(who))
            throw Error('scope_changed');
        const r = await client.rpc(name, args);
        guard(n);
        if (!bridge.sessionCurrent(who))
            throw Error('scope_changed');
        if (r?.error)
            throw r.error;
        const data = r?.data;
        guard(n);
        return data;
    }
    catch (e) {
        if (!same() || ['forbidden', 'not_authenticated', 'scope_changed'].includes(e?.message) || ['42501', 'PGRST301', 'PGRST303'].includes(e?.code) || [401, 403].includes(e?.status))
            invalidate();
        throw e;
    } }
    const current = (f) => f === frame && same() && !flight;
    async function run(task) { if (flight || !same())
        return; const n = serial; flight = true; value.error = ''; emit(); try {
        await task(n);
    }
    catch (e) {
        if (n === serial && same()) {
            value.review = null;
            value.error = value.pending ? 'work_request_unknown' : e?.message?.startsWith('work_') ? e.message : 'work_unavailable';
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
    async function slot(n, fn) { await auth(n); guard(n); if (!storage || !['getItem', 'setItem', 'removeItem'].every(k => typeof storage[k] === 'function') || typeof lease !== 'function')
        throw Error('work_storage_invalid'); return lease(key, async () => { await auth(n); guard(n); const io = { get: async () => { guard(n); const raw = await storage.getItem(key); guard(n); await auth(n); guard(n); if (raw === null)
            return null; if (typeof raw !== 'string' || raw.length > 2000)
            throw Error('work_storage_invalid'); try {
            return original(JSON.parse(raw), actor, backend);
        }
        catch {
            throw Error('work_storage_invalid');
        } }, put: async (r) => { await auth(n); guard(n); await storage.setItem(key, JSON.stringify(original(r, actor, backend))); guard(n); await auth(n); guard(n); }, remove: async () => { await auth(n); guard(n); await storage.removeItem(key); guard(n); await auth(n); guard(n); } }; return fn(io); }); }
    async function sync(n) { let stored = null, issue = ''; try {
        stored = await slot(n, (io) => io.get());
    }
    catch (e) {
        guard(n);
        if (!known)
            throw e;
        issue = 'work_storage_invalid';
    } guard(n); if (known && (issue || !eq(stored, known))) {
        value.pending = known;
        return { record: known, issue: issue || 'work_storage_changed' };
    } known = known ?? stored; value.pending = known; return { record: known, issue }; }
    const args = (r) => ({ p_user: actor, p_request: r.request, p_case: r.case, p_expected: r.expected, p_case_version: r.case_version });
    async function receipt(name, r, n, form) { const result = parseWorkReceipt(await rpc(name, { ...args(r), ...(form ? { p_form: form } : {}) }, n), r); guard(n); if (knownResult && (!result.found || !eq(knownResult, result)))
        fail(); if (result.found)
        knownResult = goalClone(result); return result; }
    async function contract(n) { const v = await rpc(names[0], {}, n); guard(n); if (!eq(v, { version: 1, read: names[1], queue: names[2], write: names[3], request: names[4], close_missing: names[5], page_size: 20, horizon_days: 90, manual: true, notification: false, case_write: false }))
        throw Error('work_unavailable'); }
    async function context(id, n, anchor = null, before = null) { if (recoveryOnly)
        throw Error('work_unavailable'); const v = parseWorkContext(await rpc(names[1], { p_user: actor, p_case: id, p_anchor: anchor, p_before: before }, n), actor, id); guard(n); if (anchor !== null && v.found && v.anchor !== anchor || before !== null && v.events.some((e) => e.version >= before))
        fail(); return v; }
    async function queue(n, filter = 'mine', cursor = null) { if (recoveryOnly)
        throw Error('work_unavailable'); const v = parseWorkQueue(await rpc(names[2], { p_user: actor, p_filter: filter, p_before: cursor?.at ?? null, p_id: cursor?.id ?? null }, n), actor, filter); guard(n); if (cursor && v.items.some((r) => planHistoryStamp(r.case.created_at) > planHistoryStamp(cursor.at) || planHistoryStamp(r.case.created_at) === planHistoryStamp(cursor.at) && r.case.id >= cursor.id))
        fail(); return v; }
    const api = { get state() { return apiState(); }, invalidate,
        async load() { if (flight || !alive)
            return; off(); bridge?.close(); serial++; value = blank(); try {
            const r = o.resolve();
            client = r.client;
            authSource = client.auth;
            storage = r.storage;
            lease = r.lease;
            uuid = r.uuid;
            bridge = createProfileProposalSession(authSource, same);
            off = bridge.subscribe(invalidate);
        }
        catch {
            value.error = 'work_unavailable';
            emit();
            return;
        } await run(async (n) => { await contract(n); guard(n); const p = await sync(n); guard(n); value.error = p.issue; if (!recoveryOnly) {
            if (caseId) {
                const v = await context(caseId, n);
                guard(n);
                value.context = v;
                value.draft = v.found ? workDraft(v) : null;
            }
            else {
                const v = await queue(n);
                guard(n);
                value.queue = v;
            }
        } }); },
        edit(field, textValue, f = frame) { if (!current(f) || recoveryOnly || known || value.review || !value.draft || !['assignee', 'due'].includes(field) || typeof textValue !== 'string' || textValue.length > 100)
            return; value.draft = { ...value.draft, [field]: textValue }; emit(); },
        async open(id, f = frame) { if (!current(f) || recoveryOnly || workDirty(value) || !goalID(id))
            return; await run(async (n) => { const v = await context(id, n); guard(n); value.context = v; value.draft = v.found ? workDraft(v) : null; }); },
        async page(filter, cursor = null, f = frame) { if (!current(f) || recoveryOnly || workDirty(value) || !Object.hasOwn(workFilters, filter) || cursor !== null && !eq(cursor, value.queue?.next))
            return; await run(async (n) => { const v = await queue(n, filter, cursor); guard(n); value.queue = v; value.context = null; value.draft = null; }); },
        async older(f = frame) { if (!current(f) || recoveryOnly || workDirty(value) || !value.context?.found || value.context.next === null)
            return; const d = goalClone(value.context); await run(async (n) => { const v = await context(d.case.id, n, d.anchor, d.next); guard(n); if (!v.found || v.case.version !== d.case.version || (v.work?.version ?? 0) !== (d.work?.version ?? 0))
            throw Error('work_source_changed'); value.context = v; }); },
        async review(f = frame) { if (!current(f) || recoveryOnly || known || !value.draft || !value.context?.found)
            return; const d = goalClone(value.draft), old = goalClone(value.context); await run(async (n) => { const v = await context(old.case.id, n); guard(n); if (!v.found || v.case.version !== old.case.version || (v.work?.version ?? 0) !== (old.work?.version ?? 0))
            throw Error('work_source_changed'); const form = workForm(d, v), who = await auth(n); guard(n); reviewToken = who.token; expires = performance.now() + 45000; value.review = { case: v.case.id, case_version: v.case.version, expected: v.work?.version ?? 0, form, previous: v.work }; }); },
        cancelReview(f = frame) { if (!current(f))
            return; value.review = null; reviewToken = ''; emit(); },
        async confirm(f = frame) { if (!current(f) || recoveryOnly || known || !value.review)
            return; const r = goalClone(value.review), token = reviewToken, limit = expires; value.review = null; reviewToken = ''; await run(async (n) => { const who = await auth(n); guard(n); if (who.token !== token || performance.now() >= limit)
            throw Error('work_review_expired'); const v = await context(r.case, n); guard(n); if (!v.found || v.case.version !== r.case_version || (v.work?.version ?? 0) !== r.expected)
            throw Error('work_source_changed'); if (!eq(workForm({ assignee: r.form.assignee ?? '', due: r.form.due_at ? r.form.due_at.slice(0, 16).replace('T', ' ') : '' }, v), r.form))
            throw Error('work_staff_changed'); let p = null; await slot(n, async (io) => { const old = await io.get(); guard(n); if (old) {
            known = old;
            value.pending = old;
            throw Error('work_storage_changed');
        } if (performance.now() >= limit)
            throw Error('work_review_expired'); p = original({ v: 1, actor, backend, request: uuid(), case: r.case, expected: r.expected, case_version: r.case_version }, actor, backend); guard(n); known = p; value.pending = p; await io.put(p); guard(n); const stored = await io.get(); guard(n); if (!eq(stored, p))
            throw Error('work_storage_changed'); }); guard(n); if (!p || performance.now() >= limit)
            throw Error('work_review_expired'); const result = await receipt(names[3], p, n, r.form); guard(n); value.receipt = result; value.context = null; value.queue = null; value.draft = null; }); },
        async query(f = frame) { if (!current(f))
            return; await run(async (n) => { await contract(n); guard(n); const p = await sync(n); guard(n); value.receipt = null; if (p.record) {
            const v = await receipt(names[4], p.record, n);
            guard(n);
            value.receipt = v;
        } value.error = p.issue; }); },
        async closeMissing(f = frame) { if (!current(f) || !value.pending || value.receipt?.found !== false)
            return; const p = goalClone(value.pending); await run(async (n) => { await slot(n, async (io) => { const old = await io.get(); guard(n); if (old !== null && !eq(old, p))
            throw Error('work_storage_changed'); }); guard(n); const v = await receipt(names[5], p, n); guard(n); value.receipt = v; }); },
        async clearRecord(f = frame) { if (!current(f) || !value.pending || !value.receipt?.found)
            return; const p = goalClone(value.pending); await run(async (n) => { const proof = await receipt(names[4], p, n); guard(n); if (!proof.found)
            fail(); await slot(n, async (io) => { const old = await io.get(); guard(n); if (old !== null && !eq(old, p))
            throw Error('work_storage_changed'); if (old !== null) {
            await io.remove();
            guard(n);
        } const stored = await io.get(); guard(n); if (stored !== null)
            throw Error('work_storage_changed'); }); guard(n); known = null; knownResult = null; value.pending = null; value.receipt = null; value.context = null; value.queue = null; value.draft = null; }); },
        async reply(f = frame) { if (!current(f) || recoveryOnly || !value.context?.found || known)
            return null; const id = value.context.case.id, start = serial; let allowed = false; await run(async (n) => { const v = await context(id, n); guard(n); if (!v.found)
            throw Error('work_source_changed'); allowed = true; }); return same() && serial === start && allowed ? { id, frame } : null; },
        close() { alive = false; serial++; off(); bridge?.close(); value = blank(); } };
    return api;
}
