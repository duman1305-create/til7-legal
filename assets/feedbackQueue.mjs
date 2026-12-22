// Generated from feedbackQueue.ts. Do not edit independently.
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { goalID, goalExact, goalClone } from './learningGoalsProtocol.mjs';
import { planHistoryStamp } from './reviewPlanHistory.mjs';
import { validReview } from './lesson-review.mjs';
import { validHomework } from './homework.mjs';
export const feedbackQueueDisclaimer = '待办按每个发布版本的最新未反馈答案显示，新版发布不删除旧版待办。课程结束时间不证明出勤或已确认完课；反馈不是成绩或学生已读。这里只明确反馈指定原答案，不自动通知、完课或结算。';
const int = (v, min = 1) => Number.isInteger(v) && v >= min && v <= 2147483647;
const clone = goalClone, eq = (a, b) => { const sorted = (x) => Array.isArray(x) ? x.map(sorted) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, sorted(x[k])])) : x; return JSON.stringify(sorted(a)) === JSON.stringify(sorted(b)); };
const fail = () => { throw Error('feedback_invalid_response'); };
export function feedbackTarget(v) { return goalExact(v, ['booking', 'version', 'attempt']) && goalID(v.booking) && int(v.version) && int(v.attempt); }
const stamp = (v) => { try {
    planHistoryStamp(v);
    return true;
}
catch {
    return false;
} };
const after = (a, b) => planHistoryStamp(a.at) > planHistoryStamp(b.at) || planHistoryStamp(a.at) === planHistoryStamp(b.at) && (a.booking > b.booking || a.booking === b.booking && (a.version > b.version || a.version === b.version && a.attempt > b.attempt));
export function parseFeedbackPage(v, actor, cursor = null, observation = null) {
    if (!goalExact(v, ['actor', 'observation', 'observed_at', 'total', 'items', 'next']) || v.actor !== actor || !/^[a-f0-9]{32}$/.test(v.observation) || observation !== null && observation !== v.observation || !stamp(v.observed_at) || !Number.isSafeInteger(v.total) || v.total < 0 || !Array.isArray(v.items) || v.items.length > 20 || v.items.length > v.total)
        fail();
    let prior = cursor;
    const seen = new Set();
    for (const r of v.items) {
        if (!goalExact(r, ['booking', 'student', 'teacher', 'student_name', 'version', 'latest_version', 'attempt', 'submitted_at', 'starts_at', 'ends_at', 'status']) || !feedbackTarget({ booking: r.booking, version: r.version, attempt: r.attempt }) || !goalID(r.student) || r.student === actor || r.teacher !== actor || typeof r.student_name !== 'string' || r.student_name.length > 500 || !int(r.latest_version) || r.latest_version < r.version || ![r.submitted_at, r.starts_at, r.ends_at].every(stamp) || planHistoryStamp(r.starts_at) >= planHistoryStamp(r.ends_at) || planHistoryStamp(r.ends_at) > planHistoryStamp(v.observed_at) || !['confirmed', 'completed'].includes(r.status) || seen.has(r.booking + ':' + r.version))
            fail();
        const at = { at: r.submitted_at, booking: r.booking, version: r.version, attempt: r.attempt };
        if (prior && !after(at, prior))
            fail();
        prior = at;
        seen.add(r.booking + ':' + r.version);
    }
    if (v.next !== null && (!goalExact(v.next, ['at', 'booking', 'version', 'attempt']) || v.items.length !== 20 || !eq(v.next, prior)))
        fail();
    if (cursor === null && (v.items.length !== Math.min(v.total, 20) || (v.next !== null) !== (v.total > 20)))
        fail();
    return clone(v);
}
export function parseFeedbackTask(v, actor, target) {
    if (!goalExact(v, ['actor', 'target', 'observed_at', 'found', 'task']) || v.actor !== actor || !eq(v.target, target) || !stamp(v.observed_at) || typeof v.found !== 'boolean')
        fail();
    if (!v.found) {
        if (v.task !== null)
            fail();
        return clone(v);
    }
    const t = v.task;
    if (!goalExact(t, ['booking', 'student', 'teacher', 'student_name', 'version', 'attempt', 'published', 'answer', 'proof', 'feedback', 'current', 'can_feedback']) || !eq({ booking: t.booking, version: t.version, attempt: t.attempt }, target) || !goalID(t.student) || t.student === actor || t.teacher !== actor || typeof t.student_name !== 'string' || t.student_name.length > 500 || typeof t.can_feedback !== 'boolean')
        fail();
    const p = t.published, a = t.answer, c = t.current, f = t.feedback;
    if (!goalExact(p, ['version', 'summary', 'homework', 'next_focus', 'updated_at']) || p.version !== target.version || !validReview(p) || !stamp(p.updated_at) || !goalExact(a, ['attempt', 'body', 'submitted_at']) || a.attempt !== target.attempt || !validHomework(a.body) || !stamp(a.submitted_at) || !goalExact(c, ['status', 'starts_at', 'ends_at', 'latest_version', 'latest_attempt']) || !['confirmed', 'completed', 'cancelled_by_student', 'cancelled_by_teacher', 'cancelled_by_admin', 'cancelled_late'].includes(c.status) || ![c.starts_at, c.ends_at].every(stamp) || planHistoryStamp(c.starts_at) >= planHistoryStamp(c.ends_at) || !int(c.latest_version) || c.latest_version < target.version || !int(c.latest_attempt) || c.latest_attempt < target.attempt || !eq(t.proof, { booking: t.booking, student: t.student, teacher: t.teacher, published: p, answer: a }))
        fail();
    if (f !== null && (!goalExact(f, ['version', 'body', 'updated_at']) || !int(f.version) || !validHomework(f.body) || !stamp(f.updated_at)))
        fail();
    const can = ['confirmed', 'completed'].includes(c.status) && planHistoryStamp(c.ends_at) <= planHistoryStamp(v.observed_at) && c.latest_attempt === target.attempt && f === null;
    if (t.can_feedback !== can)
        fail();
    return clone(v);
}
export function feedbackDraftDirty(s) { return !!s.review || s.draft !== ''; }
export function createFeedbackQueue(o) {
    const { actor, backend, target } = o, snapshot = target ? clone(target) : undefined;
    if (!goalID(actor) || cancellationBackend(backend) !== backend || target !== undefined && !feedbackTarget(target))
        throw Error('feedback_invalid_source');
    let alive = true, flight = false, serial = 0, frame = 0, client, authSource, bridge, off = () => { }, spent = false, reviewToken = '', expires = 0, stack = [], before = null;
    const blank = () => ({ frame, busy: flight, pageNumber: 1, attempted: spent, page: null, task: null, draft: '', review: null, uncertain: false, error: '', notice: '' });
    let value = blank();
    const same = () => { try {
        return alive && o.actor === actor && o.backend === backend && o.target === target && eq(target, snapshot) && o.active() && o.visible() && o.resolve() === client && client?.auth === authSource;
    }
    catch {
        return false;
    } };
    const guard = (n) => { if (serial !== n || !same())
        throw Error('scope_changed'); };
    const state = () => { if (client !== undefined && !same()) {
        serial++;
        value = blank();
    } return clone({ ...value, frame, busy: flight, attempted: spent, pageNumber: stack.length + 1 }); };
    const emit = () => { frame++; if (alive)
        try {
            o.onChange(state());
        }
        catch { } };
    function invalidate() { serial++; value = blank(); reviewToken = ''; stack = []; before = null; emit(); }
    async function auth(n) { guard(n); const who = await bridge.session(); guard(n); if (who.actor !== actor || !bridge.sessionCurrent(who))
        throw Error('scope_changed'); return who; }
    async function rpc(name, args, n) { const who = await auth(n); guard(n); if (!bridge.sessionCurrent(who))
        throw Error('scope_changed'); try {
        const r = await client.rpc(name, args);
        guard(n);
        if (!bridge.sessionCurrent(who))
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
    async function contract(n) { const c = await rpc('feedback_queue_contract', {}, n); guard(n); if (!eq(c, { version: 1, list: 'my_feedback_queue', task: 'my_feedback_task', write: 'feedback_pending_homework', page_size: 20, consistency: 'observation_fingerprint', request_receipt: false, delegate: 'feedback_my_homework' }))
        throw Error('feedback_unavailable'); }
    async function readTask(t, n) { const v = parseFeedbackTask(await rpc('my_feedback_task', { p_user: actor, p_booking: t.booking, p_version: t.version, p_attempt: t.attempt }, n), actor, t); guard(n); return v; }
    async function run(fn) { if (flight || !same())
        return; const n = serial; flight = true; value.error = ''; emit(); try {
        await fn(n);
    }
    catch (e) {
        if (serial === n && same()) {
            value.review = null;
            value.error = value.uncertain ? 'feedback_unknown' : e?.message?.startsWith('feedback_') ? e.message : 'feedback_unavailable';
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
    const current = (f) => f === frame && !flight && same();
    async function page(n, cursor, observation) { const v = parseFeedbackPage(await rpc('my_feedback_queue', { p_user: actor, p_observation: observation, p_after_at: cursor?.at ?? null, p_after_booking: cursor?.booking ?? null, p_after_version: cursor?.version ?? null, p_after_attempt: cursor?.attempt ?? null }, n), actor, cursor, observation); guard(n); value.page = v; }
    const api = { get state() { return state(); }, invalidate,
        async load() { if (flight || !alive)
            return; const keep = client !== undefined && same() ? { draft: value.draft, uncertain: value.uncertain } : null; off(); bridge?.close(); serial++; value = blank(); if (keep)
            Object.assign(value, keep); stack = []; before = null; try {
            client = o.resolve();
            authSource = client.auth;
            bridge = createProfileProposalSession(authSource, same);
            off = bridge.subscribe(invalidate);
        }
        catch {
            value.error = 'feedback_unavailable';
            emit();
            return;
        } await run(async (n) => { await contract(n); guard(n); if (target) {
            const v = await readTask(target, n);
            guard(n);
            value.task = v;
        }
        else
            await page(n, null, null); }); },
        async page(direction, f = frame) { if (!current(f) || target || !value.page || value.error === 'feedback_queue_changed')
            return; let cursor = null; if (direction === 'next') {
            if (!value.page.next)
                return;
            cursor = clone(value.page.next);
        }
        else if (direction === 'back') {
            if (!stack.length)
                return;
            cursor = stack.at(-1);
        }
        else
            return; const old = before, observation = value.page.observation; await run(async (n) => { await contract(n); await page(n, cursor, observation); guard(n); if (direction === 'next')
            stack.push(old);
        else
            stack.pop(); before = cursor; }); },
        async open(t, f = frame) { if (!current(f) || target || value.error || !feedbackTarget(t) || !value.page?.items.some((r) => eq({ booking: r.booking, version: r.version, attempt: r.attempt }, t)))
            return null; const start = serial; let ok = false; await run(async (n) => { const v = await readTask(t, n); guard(n); if (!v.found)
            throw Error('feedback_source_changed'); ok = true; }); return same() && serial === start && ok ? { target: clone(t), frame } : null; },
        edit(body, f = frame) { if (!current(f) || !target || spent || value.review || !value.task?.found || !value.task.task.can_feedback || typeof body !== 'string' || body.length > 6001)
            return; value.draft = body; value.error = ''; value.notice = ''; emit(); },
        async review(f = frame) { if (!current(f) || !target || spent || !value.task?.found || !value.task.task.can_feedback || !validHomework(value.draft))
            return; const proof = clone(value.task.task.proof), body = value.draft; await run(async (n) => { const v = await readTask(target, n); guard(n); if (!v.found || !v.task.can_feedback || !eq(v.task.proof, proof))
            throw Error('feedback_source_changed'); const who = await auth(n); guard(n); reviewToken = who.token; expires = performance.now() + 45000; value.task = v; value.review = { proof, body }; }); },
        cancelReview(f = frame) { if (!current(f))
            return; value.review = null; reviewToken = ''; emit(); },
        async confirm(f = frame) { if (!current(f) || !target || spent || !value.review)
            return; const review = clone(value.review), token = reviewToken, limit = expires; value.review = null; reviewToken = ''; await run(async (n) => { const who = await auth(n); guard(n); if (who.token !== token || performance.now() >= limit)
            throw Error('feedback_review_expired'); const fresh = await readTask(target, n); guard(n); if (!fresh.found || !fresh.task.can_feedback || !eq(fresh.task.proof, review.proof))
            throw Error('feedback_source_changed'); if (performance.now() >= limit)
            throw Error('feedback_review_expired'); spent = true; value.uncertain = true; const result = parseFeedbackTask(await rpc('feedback_pending_homework', { p_user: actor, p_booking: target.booking, p_version: target.version, p_attempt: target.attempt, p_expected: review.proof, p_body: review.body }, n), actor, target); guard(n); if (!result.found || !eq(result.task.proof, review.proof) || result.task.feedback?.version !== 1 || result.task.feedback.body !== review.body)
            fail(); value.task = result; value.draft = ''; value.uncertain = false; value.notice = 'feedback_saved'; }); },
        discardDraft(f = frame) { if (!current(f))
            return; value.draft = ''; value.review = null; value.uncertain = false; reviewToken = ''; emit(); },
        async history(f = frame) { if (!current(f) || !target || feedbackDraftDirty(value))
            return null; const start = serial; let ok = false; await run(async (n) => { const v = await readTask(target, n); guard(n); if (!v.found)
            throw Error('feedback_source_changed'); value.task = v; ok = true; }); return same() && serial === start && ok ? { target: clone(target), frame } : null; },
        close() { alive = false; serial++; off(); bridge?.close(); value = blank(); } };
    return api;
}
