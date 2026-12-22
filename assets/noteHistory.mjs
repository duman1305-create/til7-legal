// Generated from noteHistory.ts. Do not edit independently.
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { goalID, goalExact, goalClone } from './learningGoalsProtocol.mjs';
import { planHistoryStamp } from './reviewPlanHistory.mjs';
import { validNoteBody } from './lesson-review-validation.mjs';
export const noteHistoryDisclaimer = '这里只读本课已保留的笔记版本。初始快照是启用归档时看到的当前正文，不证明原修改时的成员；更早已覆盖的正文无法补回。后续保存版本由原保存事务留存；版本号表示保存顺序，时间不一定递增。不是自动保存或实时协作，不改变课程、资金或通知。';
const clone = goalClone, int = (v) => Number.isInteger(v) && v > 0 && v <= 2147483647, fail = () => { throw Error('note_history_invalid_response'); };
const eq = (a, b) => { const sort = (v) => Array.isArray(v) ? v.map(sort) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sort(v[k])])) : v; return JSON.stringify(sort(a)) === JSON.stringify(sort(b)); }, stamp = (v) => { try {
    planHistoryStamp(v);
    return true;
}
catch {
    return false;
} };
const keys = ['actor', 'booking_id', 'student_id', 'teacher_id', 'role'];
export function noteHistoryPair(v, actor, booking) { if (v.actor !== actor || v.booking_id !== booking || !goalID(v.student_id) || !goalID(v.teacher_id) || v.student_id === v.teacher_id || !['student', 'teacher'].includes(v.role) || v[v.role + '_id'] !== actor)
    fail(); return [v.student_id, v.teacher_id, v.role].join(':'); }
function row(v) { if (!goalExact(v, ['version', 'updated_at', 'captured_at', 'source']) || !int(v.version) || ![v.updated_at, v.captured_at].every(stamp) || !['initial_snapshot', 'saved_revision'].includes(v.source))
    fail(); return clone(v); }
export function parseNoteHistoryPage(v, actor, booking, anchor = null, before = null) { if (!goalExact(v, [...keys, 'anchor', 'before', 'items', 'next']) || v.before !== before || anchor !== null && v.anchor !== anchor || v.anchor !== null && !int(v.anchor) || !Array.isArray(v.items) || v.items.length > 20)
    fail(); const pair = noteHistoryPair(v, actor, booking), items = v.items.map(row); for (let i = 0; i < items.length; i++)
    if (v.anchor === null || items[i].version > v.anchor || before !== null && items[i].version >= before || i > 0 && items[i - 1].version <= items[i].version)
        fail(); if (anchor === null && (items.length ? v.anchor !== items[0].version : v.anchor !== null) || v.next !== null && (items.length !== 20 || v.next !== items.at(-1).version))
    fail(); return { pair, anchor: v.anchor, before, next: v.next, items }; }
export function parseNoteHistoryVersion(v, actor, booking, version) { if (!goalExact(v, [...keys, 'version', 'found', 'data']) || v.version !== version || typeof v.found !== 'boolean')
    fail(); noteHistoryPair(v, actor, booking); if (!v.found) {
    if (v.data !== null)
        fail();
    return clone(v);
} const d = v.data; if (!goalExact(d, ['version', 'body', 'updated_by', 'updated_at', 'captured_at', 'source']) || d.version !== version || !validNoteBody(d.body) || !goalID(d.updated_by) || d.source === 'saved_revision' && ![v.student_id, v.teacher_id].includes(d.updated_by))
    fail(); row({ version: d.version, updated_at: d.updated_at, captured_at: d.captured_at, source: d.source }); return clone(v); }
const contract = { version: 1, list: 'my_lesson_note_history', detail: 'my_lesson_note_history_version', page_size: 20, readonly: true, max_chars: 5000, source: 'captured_pair_versions', initial: 'observed_current_only' };
export function createNoteHistory(o) {
    const { actor, booking, backend, config } = o;
    if (!goalID(actor) || !goalID(booking) || cancellationBackend(backend) !== backend)
        throw Error('note_history_invalid_source');
    let alive = true, flight = false, serial = 0, frame = 0, client, authSource, identity, off = () => { }, pair = null, stack = [];
    const blank = () => ({ frame, busy: flight, loaded: false, page: 1, anchor: null, before: null, next: null, items: [], detail: null, error: '' });
    let s = blank();
    const same = () => { try {
        return alive && o.actor === actor && o.booking === booking && o.backend === backend && o.config === config && config?.enabled === true && config.environment === 'isolated' && o.active() && o.visible() && (client === undefined || o.resolve() === client && client.auth === authSource);
    }
    catch {
        return false;
    } };
    const guard = (n) => { if (n !== serial || !same())
        throw Error('scope_changed'); };
    const wipe = () => { serial++; stack = []; pair = null; s = blank(); }, state = () => { if (!same())
        wipe(); return clone({ ...s, frame, busy: flight }); }, emit = () => { frame++; if (alive)
        try {
            o.onChange(state());
        }
        catch { } }, invalidate = () => { wipe(); emit(); };
    async function rpc(name, args, n) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who))
        throw Error('scope_changed'); try {
        const v = await client.rpc(name, args);
        guard(n);
        if (!identity.sessionCurrent(who))
            throw Error('scope_changed');
        if (v?.error)
            throw v.error;
        return v?.data;
    }
    catch (e) {
        if (!same() || ['forbidden', 'not_authenticated', 'scope_changed'].includes(e?.message) || ['42501', 'PGRST301', 'PGRST303'].includes(e?.code) || [401, 403].includes(e?.status))
            invalidate();
        throw e;
    } }
    async function run(fn) { if (flight || !same())
        return; const n = serial; flight = true; s.error = ''; emit(); try {
        const c = await rpc('lesson_note_history_contract', {}, n);
        guard(n);
        if (!goalExact(c, Object.keys(contract)) || Object.entries(contract).some(([k, v]) => c[k] !== v))
            fail();
        await fn(n);
    }
    catch {
        if (n === serial && same()) {
            s = blank();
            stack = [];
            pair = null;
            s.error = 'note_history_unavailable';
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
    const api = { get state() { return state(); }, invalidate,
        async load(direction = 'refresh', f = frame) {
            if (!current(f) || !['refresh', 'next', 'back'].includes(direction))
                return;
            let anchor = null, before = null;
            const old = { anchor: s.anchor, before: s.before };
            if (direction === 'next') {
                if (!s.loaded || s.next === null || s.error)
                    return;
                anchor = s.anchor;
                before = s.next;
            }
            else if (direction === 'back') {
                if (!stack.length || s.error)
                    return;
                ({ anchor, before } = stack.at(-1));
            }
            else {
                off();
                identity?.close();
                wipe();
                try {
                    client = o.resolve();
                    authSource = client.auth;
                    identity = createProfileProposalSession(authSource, same);
                    off = identity.subscribe(invalidate);
                }
                catch {
                    s.error = 'note_history_unavailable';
                    emit();
                    return;
                }
            }
            await run(async (n) => { const page = parseNoteHistoryPage(await rpc('my_lesson_note_history', { p_user: actor, p_booking: booking, p_anchor: anchor, p_before: before }, n), actor, booking, anchor, before); guard(n); if (pair !== null && pair !== page.pair)
                throw Error('scope_changed'); pair = page.pair; if (direction === 'next')
                stack.push(old);
            else if (direction === 'back')
                stack.pop(); const { pair: unused, ...value } = page; s = { ...s, ...value, loaded: true, page: stack.length + 1, detail: null, error: '' }; });
        },
        async select(version, f = frame) { if (!current(f) || s.error || !int(version) || !s.items.some(v => v.version === version))
            return; const selected = clone(s.items.find(v => v.version === version)); await run(async (n) => { const value = parseNoteHistoryVersion(await rpc('my_lesson_note_history_version', { p_user: actor, p_booking: booking, p_version: version }, n), actor, booking, version); guard(n); if (noteHistoryPair(value, actor, booking) !== pair)
            throw Error('scope_changed'); if (value.found && !eq({ version: value.data.version, updated_at: value.data.updated_at, captured_at: value.data.captured_at, source: value.data.source }, selected))
            fail(); s.detail = value; }); },
        back(f = frame) { if (!current(f))
            return; s.detail = null; emit(); }, close() { if (!alive)
            return; alive = false; wipe(); off(); identity?.close(); } };
    return api;
}
