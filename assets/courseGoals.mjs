// Generated from courseGoals.ts. Do not edit independently.
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { goalID, goalExact, goalClone, parseGoal, parseGoalsContract, parseGoalsPage, parseGoalDetail } from './learningGoalsProtocol.mjs';
const integer = (v, min = 0) => Number.isInteger(v) && v >= min && v <= 2147483647;
const stamp = (v) => typeof v === 'string' && Number.isFinite(Date.parse(v));
const statuses = ['confirmed', 'completed', 'cancelled_late', 'cancelled_by_student', 'cancelled_by_teacher', 'cancelled_by_admin'];
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const courseGoalDisclaimer = (zh = true) => zh ? '每节课最多共享一个已保存目标的固定版本，只给本课老师。目标后续修改、归档或取消课程不会自动改变这份共享；请单独撤销。不会分享其他目标或私人阶段回顾。撤销仅阻止后续读取，不能收回对方已显示或复制的内容。目标与水平由学生自报，不是测评成绩。' : 'Share one saved, fixed goal revision with this lesson tutor. Editing, archiving or cancelling a lesson does not change this grant; revoke it separately. Other goals and private reflections are excluded. Revocation prevents future reads, but cannot retrieve content already displayed or copied. Goals and levels are self-reported, not assessment scores.';
export const courseGoalStatus = (status, zh = true) => ({ confirmed: zh ? '已确认' : 'Confirmed', completed: zh ? '已完课' : 'Completed', cancelled_late: zh ? '迟取消' : 'Late cancellation', cancelled_by_student: zh ? '学生取消' : 'Cancelled by student', cancelled_by_teacher: zh ? '老师取消' : 'Cancelled by tutor', cancelled_by_admin: zh ? '运营取消' : 'Cancelled by operations' }[status] ?? (zh ? '请重新核对' : 'Verify again'));
export function courseGoalReceiptText(r, zh = true) {
    if (r.outcome === 'applied')
        return r.action === 'share' ? (zh ? '已登记共享此固定版本' : 'Sharing of this fixed revision recorded') : (zh ? '已登记撤销共享' : 'Revocation recorded');
    if (r.outcome === 'cancelled')
        return zh ? '原请求已关闭，迟到请求不会再执行。' : 'Original request closed; late execution is blocked.';
    return { course_unavailable: zh ? '原课程暂不可用，未登记共享。' : 'Original lesson unavailable; sharing was not applied.', course_changed: zh ? '本课老师或成员已变化，请重新核对。' : 'The lesson tutor or membership changed. Verify again.', share_changed: zh ? '共享状态已变化，请重新读取后核对。' : 'Sharing state changed. Read and review again.', goal_unavailable: zh ? '目标不可用或已归档，未登记新共享。' : 'Goal unavailable or archived. No new sharing was applied.', goal_changed: zh ? '目标版本已变化，请重新预览。' : 'Goal revision changed. Preview again.' }[r.code] ?? (zh ? '原请求未应用，请重新核对。' : 'Original request was not applied. Verify again.');
}
export function parseCourseGoals(v, actor, booking) {
    if (!goalExact(v, ['actor', 'course', 'revision', 'writable', 'shared', 'goal', 'changed_at']) || v.actor !== actor || !integer(v.revision) || typeof v.writable !== 'boolean' || typeof v.shared !== 'boolean')
        throw Error('invalid_course_goal_response');
    const c = v.course;
    if (!goalExact(c, ['booking_id', 'role', 'peer_id', 'peer_name', 'starts_at', 'ends_at', 'status']) || c.booking_id !== booking || !['student', 'teacher'].includes(c.role) || !goalID(c.peer_id) || c.peer_id === actor || typeof c.peer_name !== 'string' || c.peer_name.length > 200 || !stamp(c.starts_at) || !stamp(c.ends_at) || ![25, 50].includes((Date.parse(c.ends_at) - Date.parse(c.starts_at)) / 60000) || !statuses.includes(c.status) || v.writable && c.role !== 'student' || (v.revision === 0) !== (v.changed_at === null) || v.changed_at !== null && !stamp(v.changed_at) || v.shared && (v.revision === 0 || v.goal === null) || !v.shared && v.goal !== null)
        throw Error('invalid_course_goal_response');
    return goalClone({ ...v, goal: v.goal === null ? null : parseGoal(v.goal) });
}
export function parseCourseGoalRecord(v, actor, backend, booking) {
    if (!goalExact(v, ['v', 'actor', 'backend', 'booking', 'teacher', 'request', 'action', 'goal', 'goal_version', 'expected']) || v.v !== 1 || v.actor !== actor || v.backend !== backend || v.booking !== booking || !goalID(v.teacher) || v.teacher === actor || !goalID(v.request) || !['share', 'revoke'].includes(v.action) || !integer(v.expected) || v.action === 'share' && (!goalID(v.goal) || !integer(v.goal_version, 1)) || v.action === 'revoke' && (v.goal !== null || v.goal_version !== null))
        throw Error('course_goal_storage_invalid');
    return goalClone(v);
}
export function parseCourseGoalReceipt(v, r) {
    if (!goalExact(v, ['actor', 'request', 'found', 'receipt']) || v.actor !== r.actor || v.request !== r.request || typeof v.found !== 'boolean')
        throw Error('invalid_course_goal_response');
    if (!v.found) {
        if (v.receipt !== null)
            throw Error('invalid_course_goal_response');
        return goalClone(v);
    }
    const p = v.receipt;
    if (!goalExact(p, ['booking', 'teacher', 'action', 'goal', 'goal_version', 'expected', 'outcome', 'code', 'version', 'created_at']) || p.booking !== r.booking || p.teacher !== r.teacher || p.action !== r.action || p.goal !== r.goal || p.goal_version !== r.goal_version || p.expected !== r.expected || !stamp(p.created_at) || !['applied', 'rejected', 'cancelled'].includes(p.outcome) || p.outcome === 'applied' && (p.code !== 'share_saved' || p.version !== r.expected + 1) || p.outcome !== 'applied' && p.version !== null || p.outcome === 'cancelled' && p.code !== 'request_cancelled' || p.outcome === 'rejected' && !['course_unavailable', 'course_changed', 'share_changed', 'goal_unavailable', 'goal_changed'].includes(p.code))
        throw Error('invalid_course_goal_response');
    return goalClone(v);
}
const nativeLeases = new Set();
export async function nativeCourseGoalsLease(key, fn) { if (nativeLeases.has(key))
    throw Error('course_goal_busy_elsewhere'); nativeLeases.add(key); try {
    return await fn();
}
finally {
    nativeLeases.delete(key);
} }
export function courseGoalsStorageKey(actor, backend, booking) { if (!goalID(actor) || !goalID(booking) || cancellationBackend(backend) !== backend)
    throw Error('course_goal_storage_invalid'); return 'til7.course-goal-sharing.v1:' + encodeURIComponent(backend) + ':' + actor + ':' + booking; }
const names = ['course_goal_sharing_contract', 'my_course_goal_sharing', 'my_course_goal_share_request', 'change_course_goal_sharing', 'close_course_goal_share_request', 'learning_goals_contract', 'my_learning_goals', 'my_learning_goal'];
export function createCourseGoals(o) {
    const { actor, booking, backend } = o, key = courseGoalsStorageKey(actor, backend, booking);
    let alive = true, flight = false, serial = 0, frame = 0, client, storage, lease, uuid, bridge, off = () => { }, known = null, knownResult = null, pages = [null];
    const blank = () => ({ frame, busy: flight, scope: null, goals: null, next: null, page: 1, review: null, pending: null, receipt: null, error: '' });
    let value = blank();
    const same = () => { try {
        const r = o.resolve();
        return alive && o.actor === actor && o.booking === booking && o.backend === backend && o.active() && o.visible() && r.client === client && r.storage === storage;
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
    function invalidate() { serial++; value = blank(); value.error = 'scope_changed'; emit(); }
    async function auth(n) { if (!same() || !bridge)
        throw Error('scope_changed'); const who = await bridge.session(); if (n !== serial || !same() || who.actor !== actor || !bridge.sessionCurrent(who))
        throw Error('scope_changed'); return who; }
    async function rpc(name, args, n) { if (!names.includes(name))
        throw Error('course_goal_unavailable'); try {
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
    const current = (expected) => expected === frame && same() && !flight;
    async function run(task) { if (flight || !same())
        return; const n = serial; flight = true; value.error = ''; emit(); try {
        await task(n);
    }
    catch (e) {
        if (n === serial && same()) {
            value.review = null;
            value.error = e?.message?.startsWith('course_goal_storage') ? e.message : value.pending ? 'course_goal_request_unknown' : e?.message?.startsWith('course_goal_') ? e.message : 'course_goal_unavailable';
        }
    }
    finally {
        flight = false;
        if (alive)
            emit();
    } }
    async function slot(n, fn) { await auth(n); if (!storage || !['getItem', 'setItem', 'removeItem'].every(k => typeof storage[k] === 'function') || typeof lease !== 'function')
        throw Error('course_goal_storage_invalid'); return lease(key, async () => { await auth(n); const io = { get: async () => { const raw = await storage.getItem(key); await auth(n); if (raw === null)
            return null; if (typeof raw !== 'string' || raw.length > 2000)
            throw Error('course_goal_storage_invalid'); try {
            return parseCourseGoalRecord(JSON.parse(raw), actor, backend, booking);
        }
        catch {
            throw Error('course_goal_storage_invalid');
        } }, put: async (r) => { await auth(n); await storage.setItem(key, JSON.stringify(parseCourseGoalRecord(r, actor, backend, booking))); await auth(n); }, remove: async () => { await auth(n); await storage.removeItem(key); await auth(n); } }; return fn(io); }); }
    async function pendingFromStore(n) { let stored = null, issue = ''; try {
        stored = await slot(n, (io) => io.get());
    }
    catch (e) {
        if (n !== serial || !same() || !known)
            throw e;
        issue = 'course_goal_storage_invalid';
    } if (known && (issue || !equal(stored, known))) {
        value.pending = known;
        return { record: known, issue: issue || 'course_goal_storage_changed' };
    } known = known ?? stored; value.pending = known; return { record: known, issue }; }
    function receipt(v, r) { const result = parseCourseGoalReceipt(v, r); if (knownResult && (!result.found || !equal(knownResult, result)))
        throw Error('invalid_course_goal_response'); if (result.found)
        knownResult = goalClone(result); return result; }
    const args = (r) => ({ p_user: actor, p_request: r.request, p_booking: r.booking, p_teacher: r.teacher, p_action: r.action, p_goal: r.goal, p_goal_version: r.goal_version, p_expected: r.expected });
    async function scope(n) { const s = parseCourseGoals(await rpc('my_course_goal_sharing', { p_user: actor, p_booking: booking }, n), actor, booking); if (n !== serial || !same())
        throw Error('scope_changed'); value.scope = s; return s; }
    async function goals(n, cursor, page = pages.length) { parseGoalsContract(await rpc('learning_goals_contract', {}, n)); const p = parseGoalsPage(await rpc('my_learning_goals', { p_user: actor, p_before_time: cursor?.created_at ?? null, p_before_id: cursor?.id ?? null }, n), actor, cursor); if (n !== serial || !same())
        throw Error('scope_changed'); value.goals = p.items; value.next = p.next; value.page = page; }
    async function contract(n) { const c = await rpc('course_goal_sharing_contract', {}, n); if (!goalExact(c, ['version', 'read', 'write', 'request', 'close_missing', 'one_per_course', 'fixed_revision', 'manual_revoke', 'external']) || c.version !== 1 || c.read !== 'my_course_goal_sharing' || c.write !== 'change_course_goal_sharing' || c.request !== 'my_course_goal_share_request' || c.close_missing !== 'close_course_goal_share_request' || c.one_per_course !== true || c.fixed_revision !== true || c.manual_revoke !== true || c.external !== false)
        throw Error('course_goal_unavailable'); }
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
            value.error = 'course_goal_unavailable';
            emit();
            return;
        } await run(async (n) => { await contract(n); const s = await scope(n); if (s.course.role === 'student') {
            const pending = await pendingFromStore(n);
            value.error = pending.issue;
            if (!pending.issue)
                await goals(n, null);
        } }); },
        async page(next, expected = frame) { if (!current(expected) || value.scope?.course.role !== 'student' || value.review)
            return; const cursor = next ? value.next : pages[pages.length - 2]; if (next && !cursor || !next && pages.length === 1)
            return; await run(async (n) => { const changed = next ? [...pages, cursor] : pages.slice(0, -1); await goals(n, cursor, changed.length); pages = changed; }); },
        async review(action, id, expected = frame) { if (!current(expected) || value.pending || !value.scope?.writable || action === 'share' && !value.goals?.some(g => g.id === id))
            return; value.review = null; const peer = value.scope.course.peer_id; await run(async (n) => { const s = await scope(n); if (!s.writable || s.course.peer_id !== peer)
            throw Error('course_goal_unavailable'); let selected = null; if (action === 'share') {
            const d = parseGoalDetail(await rpc('my_learning_goal', { p_user: actor, p_goal: id, p_anchor: null, p_before: null }, n), actor, id, null, null);
            selected = d.current;
            if (selected.status === 'archived')
                throw Error('course_goal_unavailable');
        }
        else if (!s.shared)
            return; if (n !== serial || !same())
            return; value.review = { action, teacher: s.course.peer_id, teacher_name: s.course.peer_name, goal: selected, expected: s.revision }; }); },
        cancelReview(expected = frame) { if (!current(expected))
            return; value.review = null; emit(); },
        async confirm(expected = frame) { if (!current(expected) || !value.review || value.pending || known || !value.scope?.writable)
            return; const selected = goalClone(value.review); await run(async (n) => { let r = null; await slot(n, async (io) => { const old = await io.get(); if (old) {
            known = old;
            value.pending = old;
            throw Error('course_goal_storage_changed');
        } r = parseCourseGoalRecord({ v: 1, actor, backend, booking, teacher: selected.teacher, request: uuid(), action: selected.action, goal: selected.goal?.id ?? null, goal_version: selected.goal?.version ?? null, expected: selected.expected }, actor, backend, booking); known = r; value.pending = r; value.scope = null; value.review = null; await io.put(r); if (!equal(await io.get(), r))
            throw Error('course_goal_storage_changed'); }); if (!r)
            throw Error('course_goal_storage_invalid'); value.pending = r; value.review = null; value.scope = null; value.receipt = receipt(await rpc('change_course_goal_sharing', args(r), n), r); }); },
        async query(expected = frame) { if (!current(expected))
            return; await run(async (n) => { await contract(n); const pending = await pendingFromStore(n), r = pending.record; value.receipt = null; if (r)
            value.receipt = receipt(await rpc('my_course_goal_share_request', args(r), n), r); value.error = pending.issue; }); },
        async closeMissing(expected = frame) { if (!current(expected) || !value.pending || value.receipt?.found !== false)
            return; const r = goalClone(value.pending); await run(async (n) => { await slot(n, async (io) => { const stored = await io.get(); if (stored !== null && !equal(stored, r))
            throw Error('course_goal_storage_changed'); }); value.scope = null; value.receipt = receipt(await rpc('close_course_goal_share_request', args(r), n), r); }); },
        async clearRecord(expected = frame) { if (!current(expected) || !value.pending || value.receipt?.found !== true)
            return; const r = goalClone(value.pending); await run(async (n) => { const proof = receipt(await rpc('my_course_goal_share_request', args(r), n), r); if (!proof.found)
            throw Error('course_goal_unavailable'); await slot(n, async (io) => { const stored = await io.get(); if (stored !== null && !equal(stored, r))
            throw Error('course_goal_storage_changed'); if (stored !== null)
            await io.remove(); if (await io.get() !== null)
            throw Error('course_goal_storage_changed'); }); known = null; knownResult = null; value.pending = null; value.receipt = null; value.scope = null; value.review = null; }); },
        close() { alive = false; serial++; off(); bridge?.close(); value = blank(); } };
    return api;
}
