// Generated from App lessonFileReports.ts. Do not edit independently.
import { goalClone } from './learningGoalsProtocol.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { parseLessonFiles, validFilePayload } from './lesson-files.mjs';
import { boardImageHeader } from './board-image-bytes.mjs';
const id = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v), hash = (v) => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
const exact = (v, k) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === k.length && k.every(x => Object.hasOwn(v, x)), clone = (v) => v === undefined ? v : goalClone(v), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), int = (v) => Number.isInteger(v) && v >= 1 && v <= 32;
const states = ['open', 'quarantined', 'released', 'dismissed', 'appealed'], actions = ['report', 'decide', 'appeal'], fail = () => { throw Error('invalid_report_response'); }, stamp = (v) => typeof v === 'string' && v.length <= 40 && Number.isFinite(Date.parse(v));
export const fileReportContract = { version: 1, list: 'list_lesson_file_reports', detail: 'read_lesson_file_report', evidence: 'read_lesson_file_report_bytes', write: 'change_lesson_file_report', request: 'my_lesson_file_report_request', close_missing: 'close_lesson_file_report_request', page_size: 20, max_events: 32, max_chars: 1000, scanner: false };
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
function detail(v, o) {
    if (!exact(v, ['actor', 'operator', 'case', 'events']) || v.actor !== o.actor || v.operator !== o.operator)
        fail();
    const c = v.case;
    if (!exact(c, ['id', 'booking', 'seq', 'student', 'teacher', 'uploader', 'evidence', 'version', 'status', 'quarantined', 'created_at']) || ![c.id, c.booking, c.student, c.teacher, c.uploader].every(id) || c.student === c.teacher || ![c.student, c.teacher].includes(c.uploader) || !Number.isInteger(c.seq) || c.seq < 1 || c.seq > 16 || !validFilePayload('image', c.evidence) || !int(c.version) || !states.includes(c.status) || typeof c.quarantined !== 'boolean' || !stamp(c.created_at) || !o.operator && (![c.student, c.teacher].includes(o.actor) || c.booking !== o.booking))
        fail();
    if (o.target && (c.booking !== o.target.booking || c.seq !== o.target.seq || c.evidence.hash !== o.target.hash || c.student !== o.target.student || c.teacher !== o.target.teacher))
        fail();
    if (!Array.isArray(v.events) || v.events.length !== c.version)
        fail();
    for (let i = 0; i < v.events.length; i++) {
        const e = v.events[i];
        if (!exact(e, ['version', 'action', 'reason', 'text', 'status', 'quarantined', 'recorded_at']) || e.version !== i + 1 || !actions.includes(e.action) || !states.includes(e.status) || typeof e.quarantined !== 'boolean' || !stamp(e.recorded_at) || !(e.text === null && e.reason === null || typeof e.text === 'string' && e.text.length > 0 && e.text.length <= 1000 && ['privacy', 'inappropriate', 'safety', 'other', 'none'].includes(e.reason)))
            fail();
    }
    const last = v.events.at(-1);
    if (last.status !== c.status || last.quarantined !== c.quarantined)
        fail();
    return clone(v);
}
// Shared participant/operator workflow. No native structuredClone dependency. Persistent slot contains request metadata only;
// a lost result can only be read or explicitly closed, never resubmitted by this UI.
export function createLessonFileReports(o) {
    const actor = o.actor, operator = o.operator === true, booking = o.booking ?? null, client = o.resolve(), auth = client.auth, target = o.target ? clone(o.target) : null, options = { actor, operator, booking, target };
    if (!id(actor) || !operator && !id(booking) || o.config?.enabled !== true || o.config.environment !== 'isolated' || !/^https:\/\/[^/?#]+$/.test(o.backend))
        throw Error('file_reports_disabled');
    if (target && (!id(target.booking) || target.booking !== booking || !id(target.student) || !id(target.teacher) || target.student === target.teacher || !Number.isInteger(target.seq) || target.seq < 1 || target.seq > 16 || !hash(target.hash)))
        throw Error('invalid_report_target');
    const key = 'til7:file-report74:' + encodeURIComponent(o.backend) + ':' + actor;
    let alive = true, serial = 0, frame = 0, flight = false, known = null, terminal = null, draftCase = null;
    let s = { items: [], next: null, detail: null, bytes: null, pending: null, receipt: null, loaded: false, error: '', text: '', reason: 'privacy', decision: 'quarantined' };
    const bound = () => { try {
        return alive && o.active() && o.visible() && o.resolve() === client && client.auth === auth;
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; draftCase = null; s = { ...s, items: [], next: null, detail: null, bytes: null, loaded: false, text: '', error: 'scope_changed', pending: clone(known), receipt: clone(terminal) }; };
    const state = () => { if (!bound() && (s.detail || s.bytes || s.text))
        wipe(); return { ...clone(s), frame, busy: flight, dirty: !!s.text, draftCase }; };
    const emit = () => { frame++; if (alive)
        o.onChange?.(); }, guard = (n) => { if (n !== serial || !bound())
        throw Error('scope_changed'); };
    const identity = createProfileProposalSession(auth, bound), off = identity.subscribe(() => { wipe(); emit(); });
    async function fresh(n, prior) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who) || prior && (who.actor !== prior.actor || who.token !== prior.token))
        throw Error('scope_changed'); return who; }
    async function rpc(name, a, n) { const who = await fresh(n); const r = await client.rpc(name, a); const error = r?.error, data = clone(r?.data); guard(n); if (!identity.sessionCurrent(who) || error)
        throw error ?? Error('scope_changed'); await fresh(n, who); guard(n); return data; }
    async function stored(n) { await fresh(n); const raw = await o.storage.getItem(key); guard(n); await fresh(n); if (raw === null)
        return null; if (typeof raw !== 'string' || raw.length > 600)
        fail(); return original(JSON.parse(raw), actor); }
    const current = (f) => f === frame && !flight && bound() && !o.blocked?.();
    async function run(fn) { const n = serial; flight = true; s.error = ''; emit(); try {
        const c = await rpc('lesson_file_reports_contract', {}, n);
        if (!exact(c, Object.keys(fileReportContract)) || Object.keys(c).some(k => c[k] !== fileReportContract[k]))
            fail();
        await fn(n);
        guard(n);
    }
    catch {
        if (n === serial && bound()) {
            s.error = 'report_unconfirmed';
            s.items = [];
            s.next = null;
            s.detail = null;
            s.bytes = null;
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
            draftCase = value ? (s.detail?.case.id ?? draftCase) : null;
        }
        else if (field === 'reason' && ['privacy', 'inappropriate', 'safety', 'other'].includes(value))
            s.reason = value;
        else if (field === 'decision' && ['quarantined', 'released', 'dismissed'].includes(value))
            s.decision = value;
        else
            return; emit(); },
        async load(next = false, f = frame) {
            if (!current(f) || typeof next !== 'boolean' || next && !s.next)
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
                    s.bytes = null;
                    s.loaded = true;
                    return;
                }
                const v = await rpc('list_lesson_file_reports', { p_user: actor, p_booking: booking, p_operator: operator, p_before: next ? s.next : null }, n);
                if (!exact(v, ['actor', 'operator', 'booking', 'items', 'next']) || v.actor !== actor || v.operator !== operator || v.booking !== booking || !Array.isArray(v.items) || v.items.length > 20 || v.next !== null && !id(v.next))
                    fail();
                const ids = new Set();
                for (const r of v.items) {
                    if (!exact(r, ['id', 'booking', 'seq', 'version', 'status', 'quarantined', 'created_at']) || !id(r.id) || !id(r.booking) || !operator && r.booking !== booking || !Number.isInteger(r.seq) || r.seq < 1 || r.seq > 16 || !int(r.version) || !states.includes(r.status) || typeof r.quarantined !== 'boolean' || !stamp(r.created_at) || ids.has(r.id))
                        fail();
                    ids.add(r.id);
                }
                if (v.next !== null && (v.items.length !== 20 || v.items.at(-1).id !== v.next))
                    fail();
                guard(n);
                s.items = v.items;
                s.next = v.next;
                s.detail = null;
                s.bytes = null;
                s.loaded = true;
            });
        },
        async open(report, f = frame) { if (!current(f) || o.recoveryOnly === true || s.pending || !id(report) || !!s.text && draftCase !== report)
            return; await run(async (n) => { s.bytes = null; const v = detail(await rpc('read_lesson_file_report', { p_user: actor, p_report: report, p_operator: operator }, n), options); if (v.case.id !== report)
            fail(); guard(n); s.detail = v; if (draftCase !== report) {
            s.text = '';
            draftCase = null;
        } }); },
        async evidence(f = frame) { if (!current(f) || o.recoveryOnly === true || !operator || !s.detail || s.pending)
            return; const c = clone(s.detail.case); await run(async (n) => { s.bytes = null; const v = await rpc('read_lesson_file_report_bytes', { p_user: actor, p_report: c.id, p_expected: c.version, p_hash: c.evidence.hash }, n); if (!exact(v, ['actor', 'report', 'version', 'hash', 'base64']) || v.actor !== actor || v.report !== c.id || v.version !== c.version || v.hash !== c.evidence.hash)
            fail(); const data = boardImageHeader(v.base64, 1048576); if (data.bytes.length !== c.evidence.bytes || data.width !== c.evidence.width || data.height !== c.evidence.height || await o.digestBytes(data.bytes) !== v.hash)
            fail(); guard(n); await fresh(n); guard(n); s.bytes = v.base64; }); },
        async send(action, f = frame) {
            if (!current(f) || o.recoveryOnly === true || s.pending || !actions.includes(action) || !s.text.trim() || action === 'report' && (operator || !target || !s.loaded) || action === 'decide' && (!operator || !s.detail) || action === 'appeal' && (operator || !s.detail || !['quarantined', 'released', 'dismissed'].includes(s.detail.case.status)))
                return;
            const text = s.text.trim(), reason = s.reason, decision = s.decision, c = s.detail ? clone(s.detail.case) : null;
            await run(async (n) => {
                await o.lease(key, async () => {
                    guard(n);
                    if (await stored(n))
                        throw Error('report_pending_elsewhere');
                    let report = c?.id, body;
                    if (action === 'report') {
                        const snap = parseLessonFiles(await rpc('my_lesson_files', { p_user: actor, p_booking: booking, p_role: target.student === actor ? 'student' : 'teacher' }, n), actor, booking, target.student === actor ? 'student' : 'teacher');
                        const event = snap.events.find(e => e.seq === target.seq && e.kind === 'image');
                        if (snap.student_id !== target.student || snap.teacher_id !== target.teacher || (event?.kind === 'image' ? event.payload.hash : null) !== target.hash)
                            throw Error('report_source_changed');
                        report = o.uuid();
                        body = { booking, seq: target.seq, hash: target.hash, student: target.student, teacher: target.teacher, reason, text };
                    }
                    else {
                        const latest = detail(await rpc('read_lesson_file_report', { p_user: actor, p_report: report, p_operator: operator }, n), options);
                        if (latest.case.version !== c.version || latest.case.evidence.hash !== c.evidence.hash)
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
                    const v = receipt(await rpc('change_lesson_file_report', { ...args(p), p_body: raw }, n), p);
                    guard(n);
                    remember(v, p);
                    s.detail = null;
                    s.items = [];
                    s.loaded = false;
                    s.next = null;
                    s.bytes = null;
                });
            });
        },
        async inspect(close = false, f = frame) { if (!current(f) || !s.pending || typeof close !== 'boolean')
            return; const p = clone(s.pending); await run(async (n) => { await o.lease(key, async () => { const v = receipt(await rpc(close ? 'close_lesson_file_report_request' : 'my_lesson_file_report_request', args(p), n), p); guard(n); remember(v, p); }); }); },
        async clear(f = frame) { if (!current(f) || !s.pending || !s.receipt?.found)
            return; const p = clone(s.pending), prior = clone(s.receipt); await run(async (n) => { await o.lease(key, async () => { const raw = await stored(n); if (raw && !eq(raw, p))
            throw Error('report_slot_changed'); const v = receipt(await rpc('my_lesson_file_report_request', args(p), n), p); if (!eq(v, prior))
            fail(); await fresh(n); if (raw)
            await o.storage.removeItem(key); guard(n); if (await stored(n) !== null)
            throw Error('report_slot_changed'); known = null; terminal = null; s.pending = null; s.receipt = null; s.text = ''; draftCase = null; s.detail = null; s.bytes = null; s.loaded = false; s.items = []; s.next = null; }); }); },
        invalidate() { if (alive) {
            wipe();
            emit();
        } }, close() { if (!alive)
            return; alive = false; wipe(); off(); identity.close(); } };
    return api;
}
