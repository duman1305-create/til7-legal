// Generated from App lessonDocuments.ts. Do not edit independently.
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { goalID, goalExact, goalClone } from './learningGoalsProtocol.mjs';
import { validNoteBody, noteChars } from './lesson-review-validation.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { planHistoryStamp } from './reviewPlanHistory.mjs';
export const lessonDocumentsContract = { version: 1, read: 'my_lesson_document', list: 'my_lesson_document_versions', detail: 'my_lesson_document_version', write: 'publish_lesson_document', request: 'my_lesson_document_request', close_missing: 'close_lesson_document_request', title_chars: 120, body_chars: 5000, page_size: 20, draft: 'page_memory_only', hash: 'separate_sha256_utf8' };
const clone = goalClone, integer = (v) => Number.isInteger(v) && v >= 1 && v <= 2147483647, fail = () => { throw Error('invalid_document_response'); };
const same = (a, b) => { const sort = (v) => Array.isArray(v) ? v.map(sort) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sort(v[k])])) : v; return JSON.stringify(sort(a)) === JSON.stringify(sort(b)); };
export const validDocumentText = (v) => goalExact(v, ['title', 'body']) && validNoteBody(v.title) && noteChars(v.title) >= 1 && noteChars(v.title) <= 120 && !v.title.includes('\0') && v.title.replace(/[ \t\r\n\f\v]/g, '').length > 0 && validNoteBody(v.body) && !v.body.includes('\0') && noteChars(v.body) >= 1;
const contextKeys = ['actor', 'booking_id', 'student_id', 'teacher_id', 'role', 'can_publish'];
function pair(v, actor, booking) { if (v?.actor !== actor || v.booking_id !== booking || ![v.student_id, v.teacher_id].every(goalID) || v.student_id === v.teacher_id || !['teacher', 'student'].includes(v.role) || v[v.role + '_id'] !== actor || typeof v.can_publish !== 'boolean' || v.role === 'student' && v.can_publish)
    fail(); return [v.student_id, v.teacher_id, v.role].join(':'); }
function document(v, teacher) { if (!goalExact(v, ['version', 'title', 'body', 'published_by', 'published_at']) || !integer(v.version) || v.published_by !== teacher || !validDocumentText({ title: v.title, body: v.body }))
    fail(); planHistoryStamp(v.published_at); return clone(v); }
export function parseDocumentContext(v, actor, booking) { if (!goalExact(v, [...contextKeys, 'document']))
    fail(); pair(v, actor, booking); return { ...clone(v), document: v.document === null ? null : document(v.document, v.teacher_id) }; }
export function parseDocumentPage(v, actor, booking, anchor = null, before = null) { if (!goalExact(v, [...contextKeys, 'anchor', 'before', 'items', 'next']) || v.before !== before || anchor !== null && v.anchor !== anchor || v.anchor !== null && !integer(v.anchor) || !Array.isArray(v.items) || v.items.length > 20)
    fail(); pair(v, actor, booking); const items = v.items.map((r) => { if (!goalExact(r, ['version', 'published_at']) || !integer(r.version))
    fail(); planHistoryStamp(r.published_at); return clone(r); }); let prior = before ?? 2147483648; for (const r of items) {
    if (v.anchor === null || r.version > v.anchor || r.version >= prior)
        fail();
    prior = r.version;
} if (before === null && v.anchor !== null && items[0]?.version !== v.anchor)
    fail(); if (v.anchor === null && (items.length || v.next !== null) || v.next !== null && (!integer(v.next) || items.length !== 20 || v.next !== items.at(-1)?.version))
    fail(); return { anchor: v.anchor, before, items, next: v.next }; }
export function parseDocumentDetail(v, actor, booking, version) { if (!goalExact(v, [...contextKeys, 'version', 'found', 'document']) || v.version !== version || !integer(version) || typeof v.found !== 'boolean')
    fail(); pair(v, actor, booking); if (!v.found) {
    if (v.document !== null)
        fail();
    return { version, found: false, document: null };
} const d = document(v.document, v.teacher_id); if (d.version !== version)
    fail(); return { version, found: true, document: d }; }
export function parseDocumentOriginal(v, actor, backend) { if (!goalExact(v, ['format', 'actor', 'backend', 'request', 'booking', 'student', 'teacher', 'expected', 'title_hash', 'body_hash']) || v.format !== 1 || v.actor !== actor || v.backend !== backend || ![v.request, v.booking, v.student, v.teacher].every(goalID) || v.student === v.teacher || v.teacher !== actor || !Number.isInteger(v.expected) || v.expected < 0 || v.expected >= 2147483647 || ![v.title_hash, v.body_hash].every(h => typeof h === 'string' && /^[0-9a-f]{64}$/.test(h)))
    fail(); return clone(v); }
export function parseDocumentReceipt(v, r) { if (!goalExact(v, ['actor', 'request', 'found', 'receipt']) || v.actor !== r.actor || v.request !== r.request || typeof v.found !== 'boolean')
    fail(); if (!v.found) {
    if (v.receipt !== null)
        fail();
    return clone(v);
} const p = v.receipt; if (!goalExact(p, ['booking_id', 'student_id', 'teacher_id', 'expected', 'title_hash', 'body_hash', 'outcome', 'code', 'version', 'recorded_at']) || p.booking_id !== r.booking || p.student_id !== r.student || p.teacher_id !== r.teacher || p.expected !== r.expected || p.title_hash !== r.title_hash || p.body_hash !== r.body_hash)
    fail(); planHistoryStamp(p.recorded_at); if (p.outcome === 'applied') {
    if (p.code !== 'document_published' || p.version !== r.expected + 1)
        fail();
}
else if (p.version !== null || !(p.outcome === 'closed' && p.code === 'request_closed' || p.outcome === 'rejected' && ['document_conflict', 'document_source_changed', 'document_unavailable'].includes(p.code)))
    fail(); return clone(v); }
const args = (r) => ({ p_user: r.actor, p_request: r.request, p_booking: r.booking, p_student: r.student, p_teacher: r.teacher, p_expected: r.expected, p_title_hash: r.title_hash, p_body_hash: r.body_hash });
export function createLessonDocuments(o) {
    const { actor, booking, backend, config, storage, lease, uuid, digest } = o;
    if (!goalID(actor) || !goalID(booking) || cancellationBackend(backend) !== backend || ![lease, uuid, digest].every(v => typeof v === 'function') || !['getItem', 'setItem', 'removeItem'].every(k => typeof storage?.[k] === 'function'))
        fail();
    const { expectedPeer, expectedRole } = o;
    if (expectedPeer !== undefined && !goalID(expectedPeer) || expectedRole !== undefined && !['teacher', 'student'].includes(expectedRole))
        fail();
    const blocked = () => o.blocked?.() === true;
    const key = 'til7.lesson-documents.v1:' + encodeURIComponent(backend) + ':' + actor;
    let alive = true, flight = false, serial = 0, frame = 0, client, auth, identity, off = () => { }, known = null, terminal = null, pages = [], provenance = null;
    const blank = () => ({ frame, busy: flight, loaded: false, snapshot: null, draft: { title: '', body: '' }, remote: null, review: null, composing: [], pending: null, receipt: null, page: null, pageIndex: 0, detail: null, error: '', notice: '' });
    let s = blank();
    const allowed = () => { try {
        return alive && o.actor === actor && o.booking === booking && o.backend === backend && o.config === config && o.storage === storage && o.lease === lease && o.uuid === uuid && o.digest === digest && o.expectedPeer === expectedPeer && o.expectedRole === expectedRole && config?.enabled === true && config.environment === 'isolated' && o.active() === true && o.visible() === true && (client === undefined || o.resolve() === client && client.auth === auth);
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; pages = []; provenance = null; s = blank(); };
    const state = () => { if (!allowed())
        wipe(); return clone({ ...s, frame, busy: flight }); }, emit = () => { frame++; if (alive)
        try {
            o.onChange?.(state());
        }
        catch { } }, invalidate = () => { wipe(); emit(); };
    const guard = (n) => { if (n !== serial || !allowed())
        throw Error('scope_changed'); }, usable = (f) => f === frame && !flight && allowed() && !blocked() && s.composing.length === 0, dirty = () => s.snapshot !== null && !same(s.draft, s.snapshot.document ? { title: s.snapshot.document.title, body: s.snapshot.document.body } : { title: '', body: '' });
    function bind() { if (client && o.resolve() === client && client.auth === auth && identity)
        return; off(); identity?.close(); client = o.resolve(); auth = client.auth; identity = createProfileProposalSession(auth, allowed); off = identity.subscribe(invalidate); }
    async function authGuard(n) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who))
        throw Error('scope_changed'); }
    async function rpc(name, a, n) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who))
        throw Error('scope_changed'); try {
        const v = await client.rpc(name, clone(a));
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
    async function get(n) { await authGuard(n); guard(n); const raw = await storage.getItem(key); guard(n); await authGuard(n); guard(n); if (raw === null)
        return null; if (typeof raw !== 'string' || raw.length > 1700)
        fail(); return parseDocumentOriginal(JSON.parse(raw), actor, backend); }
    async function locked(n, fn) { guard(n); return lease(key, async () => { guard(n); return fn(); }); }
    async function contract(n) { const c = await rpc('lesson_documents_contract', {}, n); if (!goalExact(c, Object.keys(lessonDocumentsContract)) || Object.entries(lessonDocumentsContract).some(([k, v]) => c[k] !== v))
        fail(); }
    function accept(r, v) { const p = parseDocumentReceipt(v, r); if (terminal && same(known, r) && !same(terminal, p))
        fail(); if (p.found) {
        known = clone(r);
        terminal = clone(p);
        s.pending = clone(r);
        s.receipt = clone(p);
    } return p; }
    async function clearOriginal(r, n) { const stored = await get(n); guard(n); if (stored !== null && !same(stored, r))
        throw Error('document_slot_changed'); if (stored !== null) {
        await authGuard(n);
        guard(n);
        await storage.removeItem(key);
        guard(n);
        await authGuard(n);
        guard(n);
        if (await get(n) !== null)
            throw Error('document_slot_changed');
        guard(n);
    } known = null; terminal = null; s.pending = null; s.receipt = null; }
    function bindPair(v) { const incoming = pair(v, actor, booking); if (expectedRole !== undefined && v.role !== expectedRole || expectedPeer !== undefined && v[v.role === 'teacher' ? 'student_id' : 'teacher_id'] !== expectedPeer || provenance !== null && provenance !== incoming) {
        invalidate();
        throw Error('scope_changed');
    } provenance = incoming; if (s.snapshot && !v.can_publish) {
        s.snapshot.can_publish = false;
        s.review = null;
    } }
    async function run(fn) { if (flight || !allowed() || blocked())
        return; const n = serial; flight = true; s.error = ''; s.review = null; emit(); try {
        bind();
        await contract(n);
        guard(n);
        await fn(n);
        guard(n);
    }
    catch {
        if (n === serial && allowed()) {
            s.review = null;
            s.error = 'documents_unavailable';
            s.page = null;
            s.pageIndex = 0;
            s.detail = null;
            pages = [];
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
    } }
    const canEdit = () => allowed() && !flight && !blocked() && s.loaded && !!s.snapshot?.can_publish && !s.pending && !s.remote && (!s.error || s.error === 'invalid_document_text');
    const api = { get state() { return state(); }, get key() { return key; }, invalidate,
        async load(f = frame) { if (!usable(f))
            return; await run(async (n) => { await locked(n, async () => { const stored = await get(n); guard(n); if (known && stored !== null && !same(known, stored))
            throw Error('document_slot_changed'); if (stored && !known)
            known = stored; s.pending = known && clone(known); s.receipt = terminal && clone(terminal); }); guard(n); if (s.pending) {
            s.notice = 'inspect_original';
            return;
        } const v = parseDocumentContext(await rpc('my_lesson_document', { p_user: actor, p_booking: booking }, n), actor, booking); guard(n); bindPair(v); if (s.snapshot) {
            const before = s.snapshot.document, after = v.document;
            if ((after?.version ?? 0) < (before?.version ?? 0) || after?.version === before?.version && !same(after, before))
                fail();
        } if (dirty()) {
            s.remote = v;
            s.notice = 'compare_latest';
        }
        else {
            s.snapshot = v;
            s.draft = v.document ? { title: v.document.title, body: v.document.body } : { title: '', body: '' };
            s.remote = null;
            s.notice = 'loaded';
        } s.loaded = true; }); },
        edit(field, value) { if (!canEdit() || !['title', 'body'].includes(field) || typeof value !== 'string')
            return false; s.draft[field] = value; s.review = null; s.error = ''; s.notice = ''; emit(); return true; },
        focus(field) { if (!canEdit() || !['title', 'body'].includes(field))
            return; if (!s.composing.includes(field))
            s.composing.push(field); s.review = null; emit(); },
        finish(field, value) { if (!allowed() || !s.composing.includes(field) || typeof value !== 'string')
            return; s.draft[field] = value; s.composing = s.composing.filter(v => v !== field); s.review = null; s.error = ''; emit(); },
        review(f = frame) { if (!usable(f) || !canEdit() || !dirty() || !s.snapshot || (s.snapshot.document?.version ?? 0) >= 2147483647)
            return; if (!validDocumentText(s.draft)) {
            s.error = 'invalid_document_text';
            emit();
            return;
        } s.review = { context: clone(s.snapshot), text: clone(s.draft) }; s.error = ''; emit(); },
        cancelReview(f = frame) { if (!usable(f))
            return; s.review = null; emit(); },
        resolve(keep, f = frame) { if (!usable(f) || !s.remote || s.pending)
            return; s.snapshot = s.remote; s.remote = null; if (!keep)
            s.draft = s.snapshot.document ? { title: s.snapshot.document.title, body: s.snapshot.document.body } : { title: '', body: '' }; s.review = null; s.error = ''; s.notice = 'compared'; emit(); },
        async publish(f = frame) { if (!usable(f) || !s.review || !canEdit() || !dirty() || !same(s.review.text, s.draft) || !validDocumentText(s.draft))
            return; const review = clone(s.review); s.review = null; await run(async (n) => { await locked(n, async () => { const prior = await get(n); guard(n); if (prior) {
            known = prior;
            s.pending = clone(prior);
            s.notice = 'inspect_original';
            return;
        } const title_hash = await digest(review.text.title); guard(n); const body_hash = await digest(review.text.body); guard(n); const r = parseDocumentOriginal({ format: 1, actor, backend, request: uuid(), booking, student: review.context.student_id, teacher: review.context.teacher_id, expected: review.context.document?.version ?? 0, title_hash, body_hash }, actor, backend); known = clone(r); terminal = null; s.pending = clone(r); await authGuard(n); guard(n); await storage.setItem(key, JSON.stringify(r)); guard(n); await authGuard(n); guard(n); if (!same(await get(n), r))
            throw Error('document_slot_changed'); guard(n); const raw = await rpc('publish_lesson_document', { ...args(r), p_title: review.text.title, p_body: review.text.body }, n); guard(n); const p = accept(r, raw); if (!p.found)
            fail(); const result = p.receipt; s.notice = result.code; if (result.outcome !== 'applied') {
            if (result.code !== 'document_conflict') {
                s.snapshot = null;
                s.remote = null;
                s.draft = { title: '', body: '' };
                s.loaded = false;
                s.page = null;
                s.detail = null;
                pages = [];
            }
            return;
        } s.snapshot = { ...review.context, document: { ...review.text, version: result.version, published_by: actor, published_at: result.recorded_at } }; await clearOriginal(r, n); guard(n); s.notice = 'published'; }); }); },
        async inspect(closeMissing = false, f = frame) { if (!usable(f) || !s.pending)
            return; const r = clone(s.pending); await run(async (n) => { await locked(n, async () => { const stored = await get(n); guard(n); if (stored !== null && !same(stored, r))
            throw Error('document_slot_changed'); const raw = await rpc(closeMissing ? 'close_lesson_document_request' : 'my_lesson_document_request', args(r), n); guard(n); const p = accept(r, raw); if (!p.found) {
            if (terminal)
                fail();
            s.receipt = null;
            s.notice = 'missing_not_safe_to_retry';
        }
        else
            s.notice = 'original_terminal'; }); }); },
        async clear(f = frame) { if (!usable(f) || !s.pending || !s.receipt?.found)
            return; const r = clone(s.pending); await run(async (n) => { await locked(n, async () => { const raw = await rpc('my_lesson_document_request', args(r), n); guard(n); const p = accept(r, raw); if (!p.found)
            fail(); await clearOriginal(r, n); guard(n); s.loaded = false; s.notice = 'cleared_read_latest'; }); }); },
        async history(direction = 'first', f = frame) { if (!usable(f) || s.pending || !['first', 'next', 'previous'].includes(direction))
            return; if (direction === 'previous') {
            if (!s.page || s.pageIndex < 1 || !pages[s.pageIndex - 1])
                return;
            s.pageIndex--;
            s.page = clone(pages[s.pageIndex]);
            s.detail = null;
            s.review = null;
            emit();
            return;
        } if (direction === 'next' && !s.page?.next)
            return; const anchor = direction === 'first' ? null : s.page.anchor, before = direction === 'first' ? null : s.page.next; await run(async (n) => { const raw = await rpc('my_lesson_document_versions', { p_user: actor, p_booking: booking, p_anchor: anchor, p_before: before }, n); guard(n); bindPair(raw); const v = parseDocumentPage(raw, actor, booking, anchor, before); if (direction === 'first') {
            pages = [v];
            s.pageIndex = 0;
        }
        else {
            pages = pages.slice(0, s.pageIndex + 1);
            pages.push(v);
            s.pageIndex++;
        } s.page = v; s.detail = null; }); },
        async version(version, f = frame) { if (!usable(f) || s.pending || !s.page?.items.some(v => v.version === version))
            return; await run(async (n) => { const raw = await rpc('my_lesson_document_version', { p_user: actor, p_booking: booking, p_version: version }, n); guard(n); bindPair(raw); const d = parseDocumentDetail(raw, actor, booking, version); if (d.found && d.document?.published_at !== s.page?.items.find(v => v.version === version)?.published_at)
            fail(); s.detail = d; }); },
        backToHistory(f = frame) { if (!usable(f))
            return; s.detail = null; emit(); },
        allowLeave() { s.review = null; emit(); if (flight || s.composing.length)
            return false; if (dirty() || s.pending)
            return o.confirmLeave?.() === true; return true; }, shouldWarnLeave() { return flight || s.composing.length > 0 || dirty() || !!s.pending; },
        close() { if (!alive)
            return; alive = false; wipe(); off(); identity?.close(); } };
    return api;
}
