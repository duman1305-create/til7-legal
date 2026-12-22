// Generated from App reviewReports.ts. Do not edit independently.
import { goalClone } from './learningGoalsProtocol.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
const id = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v), hash = (v) => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
const exact = (v, k) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === k.length && k.every(x => Object.hasOwn(v, x)), clone = (v) => v === undefined ? v : goalClone(v), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), int = (v) => Number.isInteger(v) && v >= 1 && v <= 32;
const states = ['open', 'hidden', 'restored', 'appealed'], actions = ['report', 'decide', 'appeal'], fail = () => { throw Error('invalid_report_response'); }, stamp = (v) => typeof v === 'string' && v.length <= 40 && Number.isFinite(Date.parse(v));
export const reviewReportContract = { version: 1, list: 'list_review_reports', detail: 'read_review_report', source: 'review_report_source', write: 'change_review_report', request: 'my_review_report_request', close_missing: 'close_review_report_request', page_size: 20, max_events: 32, max_chars: 1000, automatic: false };
const keys = ['actor', 'request', 'report', 'action', 'hash'];
function original(p, actor) { if (!exact(p, keys) || p.actor !== actor || ![p.actor, p.request, p.report].every(id) || !actions.includes(p.action) || !hash(p.hash))
    fail(); return clone(p); }
const args = (p) => ({ p_user: p.actor, p_request: p.request, p_report: p.report, p_action: p.action, p_hash: p.hash });
function receipt(v, p) { if (!exact(v, ['actor', 'request', 'found', 'receipt']) || v.actor !== p.actor || v.request !== p.request || typeof v.found !== 'boolean')
    fail(); if (!v.found) {
    if (v.receipt !== null)
        fail();
    return clone(v);
} const r = v.receipt; if (!exact(r, ['report', 'action', 'hash', 'outcome', 'version']) || r.report !== p.report || r.action !== p.action || r.hash !== p.hash || !(r.outcome === 'applied' && int(r.version) || r.outcome === 'closed' && r.version === null))
    fail(); return clone(v); }
function source(v) { if (!exact(v, ['booking', 'student', 'teacher', 'evidence']) || ![v.booking, v.student, v.teacher].every(id) || v.student === v.teacher)
    fail(); const e = v.evidence; if (!exact(e, ['id', 'rating', 'comment', 'created_at']) || typeof e.id !== 'string' || !/^([1-9][0-9]{0,18})$/.test(e.id) || !Number.isInteger(e.rating) || e.rating < 1 || e.rating > 5 || typeof e.comment !== 'string' || Array.from(e.comment).length > 1000 || !stamp(e.created_at))
    fail(); return clone(v); }
function detail(v, o) {
    if (!exact(v, ['actor', 'operator', 'case', 'events']) || v.actor !== o.actor || v.operator !== o.operator)
        fail();
    const c = v.case;
    if (!exact(c, ['id', 'booking', 'student', 'teacher', 'evidence', 'version', 'status', 'hidden', 'created_at']) || !id(c.id) || !int(c.version) || !states.includes(c.status) || typeof c.hidden !== 'boolean' || !stamp(c.created_at))
        fail();
    source(Object.fromEntries(['booking', 'student', 'teacher', 'evidence'].map(k => [k, c[k]])));
    if (!o.operator && (![c.student, c.teacher].includes(o.actor) || o.booking !== null && c.booking !== o.booking))
        fail();
    if (!Array.isArray(v.events) || v.events.length !== c.version)
        fail();
    for (let i = 0; i < v.events.length; i++) {
        const e = v.events[i];
        if (!exact(e, ['version', 'action', 'text', 'status', 'hidden', 'recorded_at']) || e.version !== i + 1 || !actions.includes(e.action) || !states.includes(e.status) || typeof e.hidden !== 'boolean' || !stamp(e.recorded_at) || !(e.text === null || typeof e.text === 'string' && e.text.length > 0 && Array.from(e.text).length <= 1000))
            fail();
    }
    const last = v.events.at(-1);
    if (last.status !== c.status || last.hidden !== c.hidden)
        fail();
    return clone(v);
}
// Shared participant/operator workflow. No native structuredClone dependency. Persistent slot contains request metadata only;
// a lost result can only be read or explicitly closed, never resubmitted by this UI.
export function createReviewReports(o) {
    const actor = o.actor, operator = o.operator === true, booking = o.booking ?? null, client = o.resolve(), auth = client.auth, options = { actor, operator, booking };
    if (!id(actor) || booking !== null && !id(booking) || o.config?.enabled !== true || o.config.environment !== 'isolated' || !/^https:\/\/[^/?#]+$/.test(o.backend))
        throw Error('review_reports_disabled');
    const key = 'til7:review-report78:' + encodeURIComponent(o.backend) + ':' + actor;
    let alive = true, serial = 0, frame = 0, flight = false, known = null, terminal = null, draftCase = null, draftSource = null;
    let s = { items: [], next: null, detail: null, source: null, pending: null, receipt: null, loaded: false, error: '', text: '', reason: 'privacy', decision: 'hidden' };
    const bound = () => { try {
        return alive && o.active() && o.visible() && o.resolve() === client && client.auth === auth;
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; frame++; draftCase = null; draftSource = null; s = { ...s, items: [], next: null, detail: null, source: null, loaded: false, text: '', error: 'scope_changed', pending: clone(known), receipt: clone(terminal) }; };
    const state = () => { if (!bound() && (s.items.length || s.loaded || s.detail || s.source || s.text))
        wipe(); return { ...clone(s), frame, busy: flight, dirty: !!s.text, draftCase }; };
    const emit = () => { frame++; if (alive)
        o.onChange?.(); }, guard = (n) => { if (n !== serial || !bound())
        throw Error('scope_changed'); };
    const identity = createProfileProposalSession(auth, bound), off = identity.subscribe(() => { wipe(); emit(); });
    async function fresh(n, prior) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who) || prior && (who.actor !== prior.actor || who.token !== prior.token))
        throw Error('scope_changed'); return who; }
    async function rpc(name, a, n) { const who = await fresh(n); const r = await client.rpc(name, a); const error = r?.error, data = clone(r?.data); guard(n); if ([401, 403].includes(r?.status) || ['PGRST301', 'PGRST303', '42501'].includes(error?.code))
        throw Error('not_authenticated'); if (!identity.sessionCurrent(who) || error)
        throw error ?? Error('scope_changed'); await fresh(n, who); guard(n); return data; }
    async function stored(n) { await fresh(n); const raw = await o.storage.getItem(key); guard(n); await fresh(n); if (raw === null)
        return null; if (typeof raw !== 'string' || raw.length > 600)
        fail(); return original(JSON.parse(raw), actor); }
    const current = (f) => f === frame && !flight && bound() && !o.blocked?.();
    async function run(fn) { const n = serial; flight = true; s.error = ''; emit(); try {
        const c = await rpc('review_reports_contract', {}, n);
        if (!exact(c, Object.keys(reviewReportContract)) || Object.keys(c).some(k => c[k] !== reviewReportContract[k]))
            fail();
        await fn(n);
        guard(n);
    }
    catch (e) {
        if (n === serial && bound() && (/forbidden|not_authenticated|permission/i.test(String(e?.message ?? e)) || [401, 403].includes(e?.status))) {
            wipe();
        }
        else if (n === serial && bound()) {
            s.error = 'report_unconfirmed';
            s.items = [];
            s.next = null;
            s.detail = null;
            s.source = null;
            s.loaded = false;
            s.pending = clone(known);
            s.receipt = clone(terminal);
        }
    }
    finally {
        flight = false;
        emit();
        o.onSettled?.();
    } }
    function remember(v, p) { if (terminal && !eq(v, terminal))
        fail(); if (v.found)
        terminal = clone(v); known = clone(p); s.pending = clone(p); s.receipt = clone(v); }
    const api = { key, get state() { return state(); },
        edit(field, value, f = frame) { if (!current(f) || s.pending)
            return; if (field === 'text' && typeof value === 'string' && value.length <= 1000) {
            s.text = value;
            if (value && s.source)
                draftSource = clone(s.source);
            if (!value)
                draftSource = null;
            draftCase = value ? (s.detail?.case.id ?? s.source?.booking ?? draftCase) : null;
        }
        else if (field === 'reason' && ['privacy', 'inappropriate', 'safety', 'other'].includes(value))
            s.reason = value;
        else if (field === 'decision' && ['hidden', 'restored'].includes(value))
            s.decision = value;
        else
            return; emit(); },
        async load(next = false, f = frame) {
            if (!current(f) || s.text || typeof next !== 'boolean' || next && !s.next)
                return;
            await run(async (n) => {
                const p = await stored(n);
                if (known && p && !eq(p, known))
                    throw Error('report_slot_changed');
                if (p) {
                    known = clone(p);
                    s.pending = clone(p);
                    return;
                }
                if (o.recoveryOnly === true) {
                    s.items = [];
                    s.next = null;
                    s.detail = null;
                    s.source = null;
                    s.loaded = true;
                    return;
                }
                const v = await rpc('list_review_reports', { p_user: actor, p_booking: booking, p_operator: operator, p_before: next ? s.next : null }, n);
                if (!exact(v, ['actor', 'operator', 'booking', 'items', 'next']) || v.actor !== actor || v.operator !== operator || v.booking !== booking || !Array.isArray(v.items) || v.items.length > 20 || v.next !== null && !id(v.next))
                    fail();
                const ids = new Set();
                for (const r of v.items) {
                    if (!exact(r, ['id', 'booking', 'version', 'status', 'hidden']) || r.id !== null && !id(r.id) || !id(r.booking) || booking !== null && r.booking !== booking || !(r.id === null ? r.version === 0 && r.status === 'unreported' && !r.hidden : int(r.version) && states.includes(r.status)) || typeof r.hidden !== 'boolean' || ids.has(r.booking))
                        fail();
                    ids.add(r.booking);
                }
                if (v.next !== null && (v.items.length !== 20 || v.items.at(-1).booking !== v.next))
                    fail();
                guard(n);
                s.items = v.items;
                s.next = v.next;
                s.detail = null;
                s.source = null;
                s.loaded = true;
            });
        },
        async open(report, f = frame) { if (!current(f) || o.recoveryOnly === true || s.pending || !id(report) || !!s.text && draftCase !== report)
            return; await run(async (n) => { s.source = null; const v = detail(await rpc('read_review_report', { p_user: actor, p_report: report, p_operator: operator }, n), options); if (v.case.id !== report)
            fail(); guard(n); s.detail = v; if (draftCase !== report) {
            s.text = '';
            draftCase = null;
        } }); },
        async openSource(b, f = frame) { if (!current(f) || operator || o.recoveryOnly === true || s.pending || !!s.text && draftCase !== b || !id(b) || booking !== null && b !== booking)
            return; await run(async (n) => { const v = source(await rpc('review_report_source', { p_user: actor, p_booking: b }, n)); if (v.booking !== b || ![v.student, v.teacher].includes(actor) || draftSource && !eq(v, draftSource))
            fail(); s.source = v; s.detail = null; s.loaded = true; }); },
        async reopenDraft(f = frame) { if (draftSource)
            return api.openSource(draftSource.booking, f); if (draftCase)
            return api.open(draftCase, f); },
        async send(action, f = frame) {
            if (!current(f) || o.recoveryOnly === true || s.pending || !actions.includes(action) || !s.text.trim() || action === 'report' && (operator || !s.source || !s.loaded) || action === 'decide' && (!operator || !s.detail) || action === 'appeal' && (operator || !s.detail || !['hidden', 'restored'].includes(s.detail.case.status)))
                return;
            const text = s.text.trim(), src = clone(s.source), decision = s.decision, c = s.detail ? clone(s.detail.case) : null;
            await run(async (n) => {
                await o.lease(key, async () => {
                    guard(n);
                    if (await stored(n))
                        throw Error('report_pending_elsewhere');
                    let report = c?.id, body;
                    if (action === 'report') {
                        const latest = source(await rpc('review_report_source', { p_user: actor, p_booking: src.booking }, n));
                        if (!eq(latest, src))
                            throw Error('review_source_changed');
                        report = o.uuid();
                        body = { ...src, text };
                    }
                    else {
                        const latest = detail(await rpc('read_review_report', { p_user: actor, p_report: report, p_operator: operator }, n), options);
                        if (latest.case.version !== c.version || !eq(latest.case.evidence, c.evidence))
                            throw Error('report_changed');
                        body = action === 'decide' ? { expected: c.version, status: decision, text } : { expected: c.version, text };
                    }
                    const raw = JSON.stringify(body), digest = await o.digest(raw);
                    guard(n);
                    const p = original({ actor, request: o.uuid(), report, action, hash: digest }, actor);
                    await fresh(n);
                    known = clone(p);
                    s.pending = clone(p);
                    await o.storage.setItem(key, JSON.stringify(p));
                    guard(n);
                    if (!eq(await stored(n), p))
                        throw Error('report_storage_changed');
                    const v = receipt(await rpc('change_review_report', { ...args(p), p_body: raw }, n), p);
                    guard(n);
                    remember(v, p);
                    s.detail = null;
                    s.items = [];
                    s.loaded = false;
                    s.next = null;
                    s.source = null;
                });
            });
        },
        async inspect(close = false, f = frame) { if (!current(f) || !s.pending || typeof close !== 'boolean')
            return; const p = clone(s.pending); await run(async (n) => { await o.lease(key, async () => { const v = receipt(await rpc(close ? 'close_review_report_request' : 'my_review_report_request', args(p), n), p); guard(n); remember(v, p); }); }); },
        async clear(f = frame) { if (!current(f) || !s.pending || !s.receipt?.found)
            return; const p = clone(s.pending), prior = clone(s.receipt); await run(async (n) => { await o.lease(key, async () => { const raw = await stored(n); if (raw && !eq(raw, p))
            throw Error('report_slot_changed'); const v = receipt(await rpc('my_review_report_request', args(p), n), p); if (!eq(v, prior))
            fail(); await fresh(n); if (raw)
            await o.storage.removeItem(key); guard(n); if (await stored(n) !== null)
            throw Error('report_slot_changed'); known = null; terminal = null; s.pending = null; s.receipt = null; s.text = ''; draftCase = null; draftSource = null; s.detail = null; s.source = null; s.loaded = false; s.items = []; s.next = null; }); }); },
        invalidate() { if (alive) {
            wipe();
            emit();
        } }, close() { if (!alive)
            return; alive = false; wipe(); off(); identity.close(); } };
    return api;
}
