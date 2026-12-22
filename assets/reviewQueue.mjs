// Generated from reviewQueue.ts. Do not edit independently.
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { createLessonCancellationSession } from './lessonCancellationRecoveryRuntime.mjs';
import { validPlanDay } from './review-plan.mjs';
import { validNoteBody, noteChars } from './lesson-review-validation.mjs';
import { planHistoryStamp } from './reviewPlanHistory.mjs';
export const queueFilters = ['pending', 'before', 'on', 'after', 'done', 'all'];
const uuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const exact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join('|') === [...keys].sort().join('|');
const n = (v) => Number.isSafeInteger(v) && v >= 0, version = (v) => Number.isInteger(v) && v >= 1 && v <= 2147483647;
const digest = (v) => typeof v === 'string' && /^[0-9a-f]{32}$/.test(v), clone = (v) => JSON.parse(JSON.stringify(v));
const fail = () => { throw Error('invalid_review_queue_response'); };
const later = (a, b) => a.planned_on > b.planned_on || a.planned_on === b.planned_on && a.booking_id > b.booking_id;
export const localReviewDay = (d = new Date()) => String(d.getFullYear()).padStart(4, '0') + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export function parseQueueContract(v, original = false) { if (!exact(v, ['version', 'read', 'page_size', 'readonly', 'consistency', ...(original ? ['source_binding'] : [])]) || v.version !== 1 || v.read !== (original ? 'my_student_review_queue' : 'my_review_queue') || v.page_size !== 20 || v.readonly !== true || v.consistency !== 'observation_fingerprint' || original && v.source_binding !== 'current_members_original_authors')
    fail(); }
export function parseQueuePage(v, actor, role, day, filter, observation, before) {
    if (!uuid(actor) || !['student', 'teacher'].includes(role) || !validPlanDay(day) || !queueFilters.includes(filter))
        fail();
    if (!exact(v, ['actor', 'role', 'day', 'filter', 'observation', 'totals', 'selected', 'items', 'next']) || v.actor !== actor || v.role !== role || v.day !== day || v.filter !== filter || !digest(v.observation) || observation !== null && v.observation !== observation || !n(v.selected) || !Array.isArray(v.items) || v.items.length > 20)
        fail();
    const t = v.totals;
    if (!exact(t, ['all', 'pending_before', 'pending_on', 'pending_after', 'done']) || !Object.values(t).every(n) || t.all !== t.pending_before + t.pending_on + t.pending_after + t.done)
        fail();
    const expected = filter === 'all' ? t.all : filter === 'pending' ? t.all - t.done : filter === 'done' ? t.done : t['pending_' + filter];
    if (v.selected !== expected || v.items.length > v.selected || before === null && (v.items.length !== Math.min(v.selected, 20) || (v.next !== null) !== (v.selected > 20)))
        fail();
    const ids = new Set();
    for (let i = 0; i < v.items.length; i++) {
        const r = v.items[i];
        if (!exact(r, ['booking_id', 'student_id', 'teacher_id', 'peer_name', 'ends_at', 'version', 'source_version', 'published_version', 'planned_on', 'state', 'updated_at', 'completed_at', 'excerpt']) || !uuid(r.booking_id) || !uuid(r.student_id) || !uuid(r.teacher_id) || r.student_id === r.teacher_id || r[role + '_id'] !== actor || !version(r.version) || !version(r.source_version) || !n(r.published_version) || r.published_version > 2147483647 || !validPlanDay(r.planned_on) || !['pending', 'done'].includes(r.state) || typeof r.peer_name !== 'string' || typeof r.excerpt !== 'string' || !validNoteBody(r.excerpt) || noteChars(r.excerpt) > 160 || ids.has(r.booking_id) || i > 0 && !later(r, v.items[i - 1]) || before && !later(r, before))
            fail();
        planHistoryStamp(r.ends_at);
        planHistoryStamp(r.updated_at);
        if (r.state === 'done')
            planHistoryStamp(r.completed_at);
        else if (r.completed_at !== null)
            fail();
        if (filter === 'done' && r.state !== 'done' || !['all', 'done'].includes(filter) && r.state !== 'pending' || filter === 'before' && r.planned_on >= day || filter === 'on' && r.planned_on !== day || filter === 'after' && r.planned_on <= day)
            fail();
        ids.add(r.booking_id);
    }
    if (v.next !== null) {
        const last = v.items[19];
        if (v.items.length !== 20 || !exact(v.next, ['planned_on', 'booking_id', 'version']) || !last || v.next.planned_on !== last.planned_on || v.next.booking_id !== last.booking_id || v.next.version !== last.version)
            fail();
    }
    return clone(v);
}
export function createReviewQueue(options = {}) {
    const { config, actor, role, backendOrigin } = options, original = options.originalSource === true;
    let onwardUsed = false, sourceAuth, sourceRPC, sourceGet, sourceSubscribe;
    let day = options.day ?? '', filter = 'pending', alive = true, flight = false, generation = 0, frame = 0, client, identity = null, off = () => { }, unlisten = () => { }, stack = [];
    const blank = () => ({ enabled: false, busy: flight, frame: ++frame, page: 1, loaded: false, day, filter, observation: null, totals: null, selected: 0, items: [], next: null, error: '' });
    let state = blank(), before = null;
    const allowed = () => { try {
        return alive && config?.enabled === true && config.environment === 'isolated' && uuid(actor) && ['student', 'teacher'].includes(role) && cancellationBackend(backendOrigin) === backendOrigin && options.config === config && options.actor === actor && options.role === role && options.backendOrigin === backendOrigin && (options.active?.() ?? true) === true && (options.visible?.() ?? true) === true && (!original || role === 'student' && (!client || options.resolve() === client && client.auth === sourceAuth && client.rpc === sourceRPC && sourceAuth?.getSession === sourceGet && sourceAuth?.onAuthStateChange === sourceSubscribe));
    }
    catch {
        return false;
    } };
    const wipe = () => { generation++; stack = []; before = null; state = blank(); }, emit = () => { try {
        options.onChange?.(api.state);
    }
    catch { } }, invalidate = () => { wipe(); emit(); };
    const api = { get state() { if (!allowed())
            wipe(); return clone({ ...state, enabled: allowed() && !!identity, busy: flight, frame }); }, invalidate,
        select(nextDay, nextFilter, expected = frame) { if (!allowed() || flight || expected !== frame || typeof nextDay !== 'string' || nextDay.length > 10 || !queueFilters.includes(nextFilter))
            return; day = nextDay; filter = nextFilter; wipe(); if (!validPlanDay(day))
            state.error = 'invalid_day'; emit(); },
        async load(direction = 'refresh', expected = frame) {
            if (!allowed() || !identity || flight || expected !== frame || !validPlanDay(day) || !['refresh', 'next', 'back'].includes(direction))
                return;
            if (direction !== 'refresh' && state.error === 'queue_changed')
                return;
            let cursor = null, observation = null;
            if (direction === 'next') {
                if (!state.next)
                    return;
                cursor = clone(state.next);
                observation = state.observation;
            }
            else if (direction === 'back') {
                if (!stack.length)
                    return;
                cursor = stack.at(-1);
                observation = state.observation;
            }
            const old = before, queryDay = day, queryFilter = filter;
            await run(async (who) => parseQueuePage(await rpc(original ? 'my_student_review_queue' : 'my_review_queue', { p_user: actor, p_role: role, p_day: queryDay, p_filter: queryFilter, p_observation: observation, p_after_day: cursor?.planned_on ?? null, p_after_id: cursor?.booking_id ?? null, p_after_version: cursor?.version ?? null }, who), actor, role, queryDay, queryFilter, observation, cursor), page => { if (direction === 'next')
                stack.push(old);
            else if (direction === 'back')
                stack.pop();
            else
                stack = []; before = cursor; state = { ...state, ...page, page: stack.length + 1, loaded: true, error: '' }; onwardUsed = false; });
        },
        async openOriginal(booking, version, go, expected = frame) {
            if (!original || !allowed() || !identity || flight || onwardUsed || expected !== frame || !state.loaded || state.error)
                return;
            const row = state.items.find(r => r.booking_id === booking && r.version === version);
            if (!row)
                return;
            const captured = clone(row), observation = state.observation, cursor = before ? clone(before) : null, queryDay = day, queryFilter = filter;
            await run(async (who) => parseQueuePage(await rpc('my_student_review_queue', { p_user: actor, p_role: 'student', p_day: queryDay, p_filter: queryFilter, p_observation: observation, p_after_day: cursor?.planned_on ?? null, p_after_id: cursor?.booking_id ?? null, p_after_version: cursor?.version ?? null }, who), actor, 'student', queryDay, queryFilter, observation, cursor), page => { const now = page.items.find((r) => r.booking_id === booking && r.version === version); if (!now || JSON.stringify(now) !== JSON.stringify(captured))
                throw Error('queue_changed'); onwardUsed = true; if (go({ bookingId: booking, planVersion: version }) === false)
                onwardUsed = false; });
        },
        openPlan(booking, expected = frame) { return allowed() && identity && !flight && expected === frame && state.loaded && !state.error && state.items.some(r => r.booking_id === booking) ? booking : null; },
        close() { if (!alive)
            return; alive = false; wipe(); off(); unlisten(); identity?.close(); } };
    async function rpc(name, args, who) { if (!allowed() || !identity.sessionCurrent(who))
        throw Error('forbidden'); const v = await client.rpc(name, args); if (!allowed() || !identity.sessionCurrent(who))
        throw Error('forbidden'); if (v?.error) {
        if (['forbidden', 'not_authenticated'].includes(v.error.message) || original && ([401, 403].includes(Number(v.status ?? v.error.status)) || ['42501', 'PGRST301', 'PGRST303'].includes(v.error.code) || /permission denied/i.test(v.error.message ?? '')))
            identity.invalidate();
        throw Error(v.error.message === 'review_queue_observation_changed' ? 'queue_changed' : 'queue_unavailable');
    } return v?.data; }
    async function run(read, accept) { const g = generation; flight = true; state.error = ''; frame++; emit(); try {
        const who = await identity.session();
        if (who.actor !== actor || !allowed() || g !== generation)
            throw Error('forbidden');
        parseQueueContract(await rpc(original ? 'student_review_queue_contract' : 'review_queue_contract', {}, who), original);
        if (!allowed() || g !== generation || !identity.sessionCurrent(who))
            return;
        const value = await read(who);
        if (original) {
            const fresh = await identity.session();
            if (fresh.actor !== who.actor || fresh.token !== who.token)
                throw Error('forbidden');
        }
        if (!allowed() || g !== generation || !identity.sessionCurrent(who))
            return;
        accept(value);
    }
    catch (e) {
        if (allowed() && g === generation)
            state.error = e.message === 'queue_changed' ? 'queue_changed' : 'queue_unavailable';
    }
    finally {
        flight = false;
        frame++;
        if (alive)
            emit();
    } }
    if (!allowed())
        return api;
    try {
        client = options.resolve();
        sourceAuth = client.auth;
        sourceRPC = client.rpc;
        sourceGet = sourceAuth?.getSession;
        sourceSubscribe = sourceAuth?.onAuthStateChange;
        identity = createLessonCancellationSession(client.auth, allowed);
        off = identity.subscribe(invalidate);
        unlisten = options.subscribeVisibility?.(() => { identity.invalidate(); invalidate(); }) ?? (() => { });
    }
    catch {
        identity?.close();
        identity = null;
    }
    return api;
}
