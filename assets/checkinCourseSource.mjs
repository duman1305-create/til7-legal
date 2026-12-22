// Generated from checkinCourseSource.ts. Do not edit independently.
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { goalID, goalExact, goalClone } from './learningGoalsProtocol.mjs';
import { parseCheckin } from './goalCheckinProtocol.mjs';
import { validReview } from './lesson-review.mjs';
import { planHistoryStamp } from './reviewPlanHistory.mjs';
import { nativeCourseGoalsLease } from './courseGoals.mjs';
export { nativeCourseGoalsLease as nativeCheckinSourceLease };
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b), integer = (v) => Number.isInteger(v) && v >= 1 && v <= 2147483647;
const failure = () => { throw Error('invalid_checkin_source_response'); };
const stamp = (v) => { try {
    planHistoryStamp(v);
    return true;
}
catch {
    return false;
} };
const statuses = ['confirmed', 'completed', 'cancelled_late', 'cancelled_by_student', 'cancelled_by_teacher', 'cancelled_by_admin'];
export const checkinSourceDisclaimer = '仅本人保存的阶段回顾可关联一节原课的一个固定发布版本，一次确认后不可覆盖；补充或更正请另写回顾。老师新版不会替换原来源，目标共享不会公开此私人回顾。关联的是老师原发布内容，不冻结学生答案或老师反馈；打开作业历史时另行读取该版本的后续记录。不是成绩、能力认定、出勤或完课证明。';
const rowKeys = ['booking', 'teacher', 'teacher_name', 'starts_at', 'ends_at', 'status', 'version', 'updated_at'];
export function parseCheckinSourceRow(v, full = false) {
    if (!goalExact(v, full ? [...rowKeys, 'summary', 'homework', 'next_focus'] : rowKeys) || !goalID(v.booking) || !goalID(v.teacher) || typeof v.teacher_name !== 'string' || v.teacher_name.length > 200 || !integer(v.version) || !stamp(v.starts_at) || !stamp(v.ends_at) || !stamp(v.updated_at) || ![25, 50].includes((Date.parse(v.ends_at) - Date.parse(v.starts_at)) / 60000) || !statuses.includes(v.status) || full && !validReview(v))
        failure();
    return goalClone(v);
}
export function parseCheckinSourceContext(v, actor, goal, checkin) {
    if (!goalExact(v, ['actor', 'goal', 'checkin', 'writable', 'linked', 'source', 'linked_at']) || v.actor !== actor || v.goal !== goal || typeof v.writable !== 'boolean' || typeof v.linked !== 'boolean' || v.linked && v.writable || !v.linked && (v.source !== null || v.linked_at !== null) || v.linked && !stamp(v.linked_at))
        failure();
    const entry = parseCheckin(v.checkin, goal);
    if (entry.id !== checkin)
        failure();
    return { ...goalClone(v), checkin: entry, source: v.source === null ? null : parseCheckinSourceRow(v.source, true) };
}
export function parseCheckinSourcePage(v, actor, goal, checkin, before) {
    if (!goalExact(v, ['actor', 'goal', 'checkin', 'items', 'next']) || v.actor !== actor || v.goal !== goal || v.checkin !== checkin || !Array.isArray(v.items) || v.items.length > 20)
        failure();
    const items = v.items.map((x) => parseCheckinSourceRow(x));
    for (let i = 0; i < items.length; i++) {
        const r = items[i], p = i ? items[i - 1] : before;
        if (r.teacher === actor || !['confirmed', 'completed'].includes(r.status) || p && !(r.booking > p.booking || r.booking === p.booking && r.version < p.version))
            failure();
    }
    if (v.next !== null) {
        const last = items[19];
        if (!last || !goalExact(v.next, ['booking', 'version']) || v.next.booking !== last.booking || v.next.version !== last.version)
            failure();
    }
    return { items, next: goalClone(v.next) };
}
export function parseCheckinSourceOriginal(v, actor, backend, goal, checkin) {
    if (!goalExact(v, ['v', 'actor', 'backend', 'goal', 'checkin', 'request', 'booking', 'teacher', 'version', 'starts_at', 'ends_at']) || v.v !== 1 || v.actor !== actor || v.backend !== backend || v.goal !== goal || v.checkin !== checkin || !goalID(v.request) || !goalID(v.booking) || !goalID(v.teacher) || v.teacher === actor || !integer(v.version) || !stamp(v.starts_at) || !stamp(v.ends_at) || ![25, 50].includes((Date.parse(v.ends_at) - Date.parse(v.starts_at)) / 60000))
        throw Error('checkin_source_storage_invalid');
    return goalClone(v);
}
export function parseCheckinSourceReceipt(v, r) {
    if (!goalExact(v, ['actor', 'request', 'found', 'receipt']) || v.actor !== r.actor || v.request !== r.request || typeof v.found !== 'boolean')
        failure();
    if (!v.found) {
        if (v.receipt !== null)
            failure();
        return goalClone(v);
    }
    const p = v.receipt;
    if (!goalExact(p, ['goal', 'checkin', 'booking', 'teacher', 'version', 'starts_at', 'ends_at', 'outcome', 'code', 'created_at']) || ['goal', 'checkin', 'booking', 'teacher', 'version'].some(k => p[k] !== r[k]) || !stamp(p.starts_at) || !stamp(p.ends_at) || planHistoryStamp(p.starts_at) !== planHistoryStamp(r.starts_at) || planHistoryStamp(p.ends_at) !== planHistoryStamp(r.ends_at) || !stamp(p.created_at) || !['applied', 'rejected', 'cancelled'].includes(p.outcome) || p.outcome === 'applied' && p.code !== 'source_linked' || p.outcome === 'cancelled' && p.code !== 'request_cancelled' || p.outcome === 'rejected' && !['checkin_unavailable', 'source_already_linked', 'source_changed', 'source_unavailable'].includes(p.code))
        failure();
    return goalClone(v);
}
export function checkinSourceReceiptText(r) { if (r.outcome === 'applied')
    return '原回顾已关联这个固定发布版本。'; if (r.outcome === 'cancelled')
    return '原请求已关闭，迟到请求不会新增关联。'; return { checkin_unavailable: '回顾或目标已不可新增关联，请重读。', source_already_linked: '这条回顾已有来源，不能覆盖，请重读原来源。', source_changed: '课程成员、时间或状态已变化，请重新核对。', source_unavailable: '原发布记录无法核验，没有关联其他版本。' }[r.code] ?? '原请求没有新增关联，请重读核对。'; }
export function checkinSourceStorageKey(actor, backend, goal, checkin) { if (![actor, goal, checkin].every(goalID) || cancellationBackend(backend) !== backend)
    throw Error('checkin_source_storage_invalid'); return 'til7.checkin-course-source.v1:' + encodeURIComponent(backend) + ':' + actor + ':' + goal + ':' + checkin; }
const names = ['checkin_course_source_contract', 'my_checkin_course_source', 'my_checkin_course_candidates', 'preview_checkin_course_source', 'link_checkin_course_source', 'my_checkin_course_source_request', 'close_checkin_course_source_request'];
export function createCheckinSource(o) {
    const { actor, goal, checkin, backend } = o, key = checkinSourceStorageKey(actor, backend, goal, checkin);
    let alive = true, flight = false, serial = 0, frame = 0, client, storage, lease, uuid, bridge, off = () => { }, known = null, knownResult = null, pages = [null], reviewToken = '', reviewExpires = 0;
    const blank = () => ({ frame, busy: flight, context: null, rows: null, next: null, page: 1, review: null, pending: null, receipt: null, error: '' });
    let value = blank();
    const same = () => { try {
        const r = o.resolve();
        return alive && o.actor === actor && o.goal === goal && o.checkin === checkin && o.backend === backend && o.active() && o.visible() && r.client === client && r.storage === storage;
    }
    catch {
        return false;
    } };
    const apiState = () => { if (!same()) {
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
    async function auth(n) { if (!same() || !bridge)
        throw Error('scope_changed'); const who = await bridge.session(); if (n !== serial || !same() || who.actor !== actor || !bridge.sessionCurrent(who))
        throw Error('scope_changed'); return who; }
    async function rpc(name, args, n) { if (!names.includes(name))
        throw Error('checkin_source_unavailable'); try {
        const who = await auth(n), r = await client.rpc(name, args);
        if (n !== serial || !same() || !bridge.sessionCurrent(who))
            throw Error('scope_changed');
        if (r?.error)
            throw r.error;
        return r?.data;
    }
    catch (e) {
        if (!same() || ['forbidden', 'not_authenticated', 'scope_changed'].includes(e?.message) || ['42501', 'PGRST301', 'PGRST303'].includes(e?.code) || [401, 403].includes(e?.status))
            invalidate();
        throw e;
    } }
    const guardSource = (n) => { if (n !== serial || !same())
        throw Error('scope_changed'); };
    const current = (expected) => expected === frame && same() && !flight;
    async function run(task) { if (flight || !same())
        return; const n = serial; flight = true; value.error = ''; emit(); try {
        await task(n);
    }
    catch (e) {
        if (n === serial && same()) {
            value.review = null;
            value.error = e?.message?.startsWith('checkin_source_storage') ? e.message : value.pending ? 'checkin_source_request_unknown' : 'checkin_source_unavailable';
        }
    }
    finally {
        flight = false;
        if (alive)
            emit();
    } }
    async function slot(n, fn) { await auth(n); if (!storage || !['getItem', 'setItem', 'removeItem'].every(k => typeof storage[k] === 'function') || typeof lease !== 'function')
        throw Error('checkin_source_storage_invalid'); return lease(key, async () => { await auth(n); const io = { get: async () => { const raw = await storage.getItem(key); await auth(n); if (raw === null)
            return null; if (typeof raw !== 'string' || raw.length > 2000)
            throw Error('checkin_source_storage_invalid'); try {
            return parseCheckinSourceOriginal(JSON.parse(raw), actor, backend, goal, checkin);
        }
        catch {
            throw Error('checkin_source_storage_invalid');
        } }, put: async (r) => { await auth(n); await storage.setItem(key, JSON.stringify(parseCheckinSourceOriginal(r, actor, backend, goal, checkin))); await auth(n); }, remove: async () => { await auth(n); await storage.removeItem(key); await auth(n); } }; return fn(io); }); }
    async function pendingFromStore(n) { let stored = null, issue = ''; try {
        stored = await slot(n, (io) => io.get());
    }
    catch (e) {
        if (n !== serial || !same() || !known)
            throw e;
        issue = 'checkin_source_storage_invalid';
    } guardSource(n); if (known && (issue || !equal(stored, known))) {
        value.pending = known;
        return { record: known, issue: issue || 'checkin_source_storage_changed' };
    } known = known ?? stored; value.pending = known; return { record: known, issue }; }
    function receipt(v, r) { const result = parseCheckinSourceReceipt(v, r); if (knownResult && (!result.found || !equal(knownResult, result)))
        failure(); if (result.found)
        knownResult = goalClone(result); return result; }
    async function readReceipt(name, r, n) { const v = await rpc(name, args(r), n); guardSource(n); return receipt(v, r); }
    const args = (r) => ({ p_user: actor, p_request: r.request, p_goal: goal, p_checkin: checkin, p_booking: r.booking, p_teacher: r.teacher, p_version: r.version, p_starts: r.starts_at, p_ends: r.ends_at });
    const contextArgs = () => ({ p_user: actor, p_goal: goal, p_checkin: checkin });
    async function context(n) { const s = parseCheckinSourceContext(await rpc('my_checkin_course_source', contextArgs(), n), actor, goal, checkin); guardSource(n); value.context = s; return s; }
    async function candidates(n, cursor, page = pages.length) { const p = parseCheckinSourcePage(await rpc('my_checkin_course_candidates', { ...contextArgs(), p_before_booking: cursor?.booking ?? null, p_before_version: cursor?.version ?? null }, n), actor, goal, checkin, cursor); guardSource(n); value.rows = p.items; value.next = p.next; value.page = page; }
    async function preview(n, row) { const v = await rpc('preview_checkin_course_source', { ...contextArgs(), p_booking: row.booking, p_version: row.version }, n); if (!goalExact(v, ['actor', 'goal', 'checkin', 'source']) || v.actor !== actor || v.goal !== goal || v.checkin !== checkin)
        failure(); const s = parseCheckinSourceRow(v.source, true); if (s.booking !== row.booking || s.version !== row.version || s.teacher === actor || !['confirmed', 'completed'].includes(s.status))
        failure(); guardSource(n); return s; }
    async function contract(n) { const c = await rpc('checkin_course_source_contract', {}, n); if (!goalExact(c, ['version', 'read', 'list', 'preview', 'write', 'request', 'close_missing', 'page_size', 'private', 'fixed_publication', 'one_per_checkin']) || c.version !== 1 || c.read !== names[1] || c.list !== names[2] || c.preview !== names[3] || c.write !== names[4] || c.request !== names[5] || c.close_missing !== names[6] || c.page_size !== 20 || c.private !== true || c.fixed_publication !== true || c.one_per_checkin !== true)
        throw Error('checkin_source_unavailable'); }
    const api = { get state() { return apiState(); }, invalidate,
        async load() { if (flight || !alive)
            return; off(); bridge?.close(); serial++; value = blank(); pages = [null]; try {
            const r = o.resolve();
            client = r.client;
            storage = r.storage;
            lease = r.lease;
            uuid = r.uuid;
            bridge = createProfileProposalSession(client.auth, same);
            off = bridge.subscribe(invalidate);
        }
        catch {
            value.error = 'checkin_source_unavailable';
            emit();
            return;
        } await run(async (n) => { await contract(n); const s = await context(n), pending = await pendingFromStore(n); guardSource(n); value.error = pending.issue; if (s.writable && !pending.issue && !pending.record)
            await candidates(n, null); }); },
        async page(next, expected = frame) { if (!current(expected) || !value.context?.writable || value.review || known)
            return; const cursor = next ? value.next : pages[pages.length - 2]; if (next && !cursor || !next && pages.length === 1)
            return; await run(async (n) => { const changed = next ? [...pages, cursor] : pages.slice(0, -1); await candidates(n, cursor, changed.length); guardSource(n); pages = changed; }); },
        async review(booking, version, expected = frame) { if (!current(expected) || known || !value.context?.writable || !value.rows?.some(r => r.booking === booking && r.version === version))
            return; value.review = null; await run(async (n) => { if (!(await context(n)).writable)
            throw Error('source_readonly'); const source = await preview(n, { booking, version }); reviewToken = (await auth(n)).token; reviewExpires = performance.now() + 45000; guardSource(n); value.review = source; }); },
        cancelReview(expected = frame) { if (!current(expected))
            return; value.review = null; reviewToken = ''; emit(); },
        async confirm(expected = frame) { if (!current(expected) || !value.review || known || value.pending || !value.context?.writable)
            return; const selected = goalClone(value.review), token = reviewToken, expires = reviewExpires; value.review = null; reviewToken = ''; await run(async (n) => { const who = await auth(n); if (who.token !== token || performance.now() >= expires || !(await context(n)).writable || !equal(await preview(n, selected), selected))
            throw Error('source_changed'); let r = null; await slot(n, async (io) => { const old = await io.get(); guardSource(n); if (old) {
            known = old;
            value.pending = old;
            throw Error('checkin_source_storage_changed');
        } if (performance.now() >= expires)
            throw Error('source_changed'); r = parseCheckinSourceOriginal({ v: 1, actor, backend, goal, checkin, request: uuid(), booking: selected.booking, teacher: selected.teacher, version: selected.version, starts_at: selected.starts_at, ends_at: selected.ends_at }, actor, backend, goal, checkin); known = r; value.pending = r; value.context = null; await io.put(r); if (!equal(await io.get(), r))
            throw Error('checkin_source_storage_changed'); }); if (!r || performance.now() >= expires)
            throw Error('source_changed'); value.pending = r; const result = await readReceipt('link_checkin_course_source', r, n); guardSource(n); value.receipt = result; }); },
        async query(expected = frame) { if (!current(expected))
            return; await run(async (n) => { await contract(n); const pending = await pendingFromStore(n); value.receipt = null; if (pending.record) {
            const result = await readReceipt('my_checkin_course_source_request', pending.record, n);
            guardSource(n);
            value.receipt = result;
        } guardSource(n); value.error = pending.issue; }); },
        async closeMissing(expected = frame) { if (!current(expected) || !value.pending || value.receipt?.found !== false)
            return; const r = goalClone(value.pending); await run(async (n) => { await slot(n, async (io) => { const stored = await io.get(); if (stored !== null && !equal(stored, r))
            throw Error('checkin_source_storage_changed'); }); value.context = null; const result = await readReceipt('close_checkin_course_source_request', r, n); guardSource(n); value.receipt = result; }); },
        async clearRecord(expected = frame) { if (!current(expected) || !value.pending || value.receipt?.found !== true)
            return; const r = goalClone(value.pending); await run(async (n) => { const proof = await readReceipt('my_checkin_course_source_request', r, n); if (!proof.found)
            failure(); await slot(n, async (io) => { const stored = await io.get(); if (stored !== null && !equal(stored, r))
            throw Error('checkin_source_storage_changed'); if (stored !== null)
            await io.remove(); if (await io.get() !== null)
            throw Error('checkin_source_storage_changed'); }); guardSource(n); known = null; knownResult = null; value.pending = null; value.receipt = null; value.context = null; value.review = null; }); },
        async history(expected = frame) { if (!current(expected) || !value.context?.source)
            return null; const selected = goalClone(value.context.source), navigationSerial = serial; let target = null; await run(async (n) => { const now = await context(n); guardSource(n); if (now.linked && now.source && now.source.booking === selected.booking && now.source.version === selected.version && now.source.teacher === selected.teacher)
            target = { booking: selected.booking, version: selected.version }; }); return same() && serial === navigationSerial && target ? { ...target, frame } : null; },
        close() { alive = false; serial++; off(); bridge?.close(); value = blank(); } };
    return api;
}
