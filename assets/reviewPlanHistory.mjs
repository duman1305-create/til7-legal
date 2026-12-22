// Generated from reviewPlanHistory.ts. Do not edit independently.
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { createLessonCancellationSession } from './lessonCancellationRecoveryRuntime.mjs';
import { validPlanDay } from './review-plan.mjs';
import { validNoteBody, noteChars } from './lesson-review-validation.mjs';
const uuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const exact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join('|') === [...keys].sort().join('|');
const integer = (v) => Number.isInteger(v) && v >= 1 && v <= 2147483647;
const fail = () => { throw Error('plan_history_response_invalid'); };
const clone = (v) => JSON.parse(JSON.stringify(v));
export function planHistoryStamp(v) { if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|\+00:00)$/.test(v))
    return fail(); const n = Date.parse(v); if (!Number.isFinite(n) || new Date(n).toISOString().slice(0, 19) !== v.slice(0, 19))
    return fail(); return v.slice(0, 19) + '.' + (v.match(/\.(\d+)/)?.[1] ?? '').padEnd(6, '0'); }
const scope = (v, actor, booking) => { if (v.actor !== actor || v.booking_id !== booking || !uuid(v.student_id) || !uuid(v.teacher_id) || v.student_id === v.teacher_id || !['student', 'teacher'].includes(v.role) || v[v.role + '_id'] !== actor)
    fail(); return v.student_id + ':' + v.teacher_id + ':' + v.role; };
const metadata = (v) => { if (!integer(v.version) || !integer(v.source_version) || !validPlanDay(v.planned_on) || !['pending', 'done'].includes(v.state))
    fail(); planHistoryStamp(v.updated_at); if (v.state === 'done')
    planHistoryStamp(v.completed_at);
else if (v.completed_at !== null)
    fail(); };
const row = (v) => { if (!exact(v, ['version', 'source_version', 'planned_on', 'state', 'updated_at', 'completed_at']))
    fail(); metadata(v); return { ...v }; };
const text = (v, max, nonempty = false) => typeof v === 'string' && validNoteBody(v) && noteChars(v) <= max && (!nonempty || v.trim().length > 0);
export function parsePlanHistoryContract(v) { if (!exact(v, ['version', 'page_size', 'list', 'detail', 'readonly', 'source']) || v.version !== 1 || v.page_size !== 20 || v.list !== 'my_review_plan_history' || v.detail !== 'my_review_plan_history_detail' || v.readonly !== true || v.source !== 'exact_archived_publication')
    fail(); }
export function parsePlanHistoryPage(v, actor, booking, anchor, before) {
    if (!exact(v, ['actor', 'booking_id', 'student_id', 'teacher_id', 'role', 'anchor', 'before', 'items', 'next']) || v.before !== before || anchor !== null && v.anchor !== anchor || v.anchor !== null && !integer(v.anchor) || !Array.isArray(v.items) || v.items.length > 20)
        fail();
    const participants = scope(v, actor, booking), items = v.items.map(row);
    for (let i = 0; i < items.length; i++)
        if (items[i].version > v.anchor || before !== null && items[i].version >= before || i > 0 && items[i - 1].version <= items[i].version)
            fail();
    if (items.length && v.anchor === null || anchor === null && !items.length && v.anchor !== null || anchor === null && items.length && v.anchor !== items[0].version || v.anchor === null && items.length || v.next !== null && (items.length !== 20 || v.next !== items[19].version))
        fail();
    return { participants, items, anchor: v.anchor, before, next: v.next };
}
export function parsePlanHistoryDetail(v, actor, booking, version) {
    if (!exact(v, ['actor', 'booking_id', 'student_id', 'teacher_id', 'role', 'version', 'found', 'data']) || v.version !== version || typeof v.found !== 'boolean')
        fail();
    scope(v, actor, booking);
    if (!v.found) {
        if (v.data !== null)
            fail();
        return clone(v);
    }
    const d = v.data;
    if (!exact(d, ['plan', 'source']) || !exact(d.plan, ['version', 'source_version', 'body', 'planned_on', 'state', 'reflection', 'updated_at', 'completed_at']) || !exact(d.source, ['version', 'summary', 'homework', 'next_focus', 'updated_at']))
        fail();
    const p = d.plan, r = d.source;
    metadata(p);
    if (p.version !== version || r.version !== p.source_version || !text(p.body, 2000, true) || !text(p.reflection, 2000, p.state === 'done') || !text(r.summary, 3000, true) || !text(r.homework, 3000) || !text(r.next_focus, 1000))
        fail();
    planHistoryStamp(r.updated_at);
    return clone(v);
}
export function createReviewPlanHistory(options = {}) {
    let alive = true, flight = false, generation = 0, frame = 0, identity = null, client, off = () => { }, unlisten = () => { }, participants = null, stack = [];
    const blank = () => ({ enabled: false, busy: flight, frame: ++frame, page: 1, loaded: false, anchor: null, before: null, next: null, items: [], detail: null, error: '' });
    let state = blank();
    const { config, actor, booking, backendOrigin } = options;
    const allowed = () => { try {
        return alive && config?.enabled === true && config.environment === 'isolated' && uuid(actor) && uuid(booking) && cancellationBackend(backendOrigin) === backendOrigin && options.config === config && options.actor === actor && options.booking === booking && options.backendOrigin === backendOrigin && (options.active?.() ?? true) === true && (options.visible?.() ?? true) === true;
    }
    catch {
        return false;
    } };
    const wipe = () => { generation++; stack = []; participants = null; state = blank(); };
    const emit = () => { try {
        options.onChange?.(api.state);
    }
    catch { } };
    const invalidate = () => { wipe(); emit(); };
    const api = { get state() { if (!allowed())
            wipe(); return clone({ ...state, enabled: allowed() && !!identity, busy: flight, frame }); }, invalidate,
        async load(direction = 'refresh', expected = frame) {
            if (!allowed() || !identity || flight || expected !== frame || !['refresh', 'next', 'back'].includes(direction))
                return;
            let anchor = null, before = null;
            if (direction === 'next') {
                if (state.next === null)
                    return;
                anchor = state.anchor;
                before = state.next;
            }
            else if (direction === 'back') {
                if (!stack.length)
                    return;
                ({ anchor, before } = stack.at(-1));
            }
            const old = { anchor: state.anchor, before: state.before };
            await run(async (who) => parsePlanHistoryPage(await rpc('my_review_plan_history', { p_user: actor, p_booking: booking, p_anchor: anchor, p_before: before }, who), actor, booking, anchor, before), value => { if (participants !== null && participants !== value.participants)
                fail(); participants = value.participants; if (direction === 'next')
                stack.push(old);
            else if (direction === 'back')
                stack.pop();
            else
                stack = []; const { participants: ignored, ...page } = value; state = { ...state, ...page, page: stack.length + 1, loaded: true, detail: null, error: '' }; });
        },
        async detail(version, expected = frame) { if (!allowed() || !identity || flight || expected !== frame || !integer(version) || !state.items.some(r => r.version === version))
            return; await run(async (who) => parsePlanHistoryDetail(await rpc('my_review_plan_history_detail', { p_user: actor, p_booking: booking, p_version: version }, who), actor, booking, version), value => { if (participants !== scope(value, actor, booking))
            fail(); state.detail = value; state.error = ''; }); },
        homeworkVersion(expected = frame) { if (!allowed() || !identity || flight || expected !== frame || state.error || !state.detail?.found || !state.detail.data)
            return null; const version = state.detail.data.plan.source_version; frame++; emit(); return version; },
        closeDetail(expected = frame) { if (!allowed() || flight || expected !== frame)
            return; state.detail = null; frame++; emit(); },
        close() { if (!alive)
            return; alive = false; wipe(); off(); unlisten(); identity?.close(); } };
    async function rpc(name, args, who) { if (!allowed() || !identity.sessionCurrent(who))
        throw Error('forbidden'); const v = await client.rpc(name, args); if (!allowed() || !identity.sessionCurrent(who))
        throw Error('forbidden'); if (v?.error) {
        if (['forbidden', 'not_authenticated'].includes(v.error.message))
            identity.invalidate();
        throw Error('plan_history_unavailable');
    } return v?.data; }
    async function run(read, accept) { if (!allowed() || !identity || flight)
        return; const g = generation; flight = true; state.error = ''; frame++; emit(); try {
        const who = await identity.session();
        if (who.actor !== actor || !allowed() || g !== generation)
            throw Error('forbidden');
        parsePlanHistoryContract(await rpc('review_plan_history_contract', {}, who));
        if (!allowed() || g !== generation || !identity.sessionCurrent(who))
            return;
        const value = await read(who);
        if (!allowed() || g !== generation || !identity.sessionCurrent(who))
            return;
        accept(value);
    }
    catch {
        if (allowed() && g === generation)
            state.error = 'plan_history_unavailable';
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
