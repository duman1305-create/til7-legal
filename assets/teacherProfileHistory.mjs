// Generated from teacherProfileHistory.ts. Do not edit independently.
import { profileEditorScope } from './teacherProfileEditor.mjs';
const copy = (v) => JSON.parse(JSON.stringify(v));
const id = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const exact = (v, keys) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v, k));
const fail = () => { throw Error('profile_history_response_invalid'); };
function stamp(v) { const m = typeof v === 'string' && /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.(\d{1,6}))?(?:Z|\+00:00)$/.exec(v); if (!m)
    return fail(); const ms = Date.parse(m[1] + 'Z'); if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 19) !== m[1])
    return fail(); return BigInt(ms) * 1000n + BigInt((m[2] || '').padEnd(6, '0')); }
function anchor(v) { if (!exact(v, ['request_id', 'accepted_at']) || !id(v.request_id))
    return fail(); stamp(v.accepted_at); return { ...v }; }
const cmp = (a, b) => { const x = stamp(a.accepted_at), y = stamp(b.accepted_at); return x === y ? (a.request_id > b.request_id ? 1 : a.request_id < b.request_id ? -1 : 0) : x > y ? 1 : -1; };
function item(v, actor) { if (!exact(v, ['actor', 'request_id', 'application_request', 'base_version', 'result_version', 'changed', 'accepted_at']) || v.actor !== actor || !id(v.request_id) || !(v.application_request === null || id(v.application_request)) || !id(v.base_version) || !id(v.result_version) || typeof v.changed !== 'boolean' || (v.changed ? v.base_version === v.result_version : v.base_version !== v.result_version))
    return fail(); stamp(v.accepted_at); return { ...v }; }
export function profileHistoryContract(v) { if (!exact(v, ['version', 'history_enabled', 'list', 'receipt', 'page_size', 'readonly', 'projection', 'form_matching', 'changes_status']) || v.version !== 1 || v.history_enabled !== false || v.list !== 'my_teacher_profile_history' || v.receipt !== 'my_teacher_profile_history_receipt' || v.page_size !== 20 || v.readonly !== true || v.projection !== 'metadata_only' || v.form_matching !== false || v.changes_status !== false)
    fail(); }
export function profileHistoryReadArgs(actor, cursor = null) { if (!id(actor) || cursor !== null && (!exact(cursor, ['actor', 'cutoff', 'before']) || cursor.actor !== actor || !id(cursor.cutoff) || !id(cursor.before)))
    throw Error('invalid_profile_history_request'); return { p_user: actor, p_cutoff: cursor?.cutoff ?? null, p_before: cursor?.before ?? null }; }
export function profileHistoryPage(v, actor, cursor = null) {
    profileHistoryReadArgs(actor, cursor);
    if (!exact(v, ['actor', 'cutoff', 'before', 'items', 'next']) || v.actor !== actor || !Array.isArray(v.items) || v.items.length > 20)
        return fail();
    const cutoff = v.cutoff === null ? null : anchor(v.cutoff), before = v.before === null ? null : anchor(v.before);
    if (cursor ? (cutoff?.request_id !== cursor.cutoff || before?.request_id !== cursor.before) : before !== null)
        return fail();
    if (!cutoff && (before || v.items.length || v.next !== null) || before && (!cutoff || cmp(before, cutoff) > 0 || before.request_id === cutoff.request_id && cmp(before, cutoff) !== 0))
        return fail();
    let last = null;
    const seen = new Set();
    const items = v.items.map((raw) => { const row = item(raw, actor); if (!cutoff || seen.has(row.request_id) || cmp(row, cutoff) > 0 || row.request_id === cutoff.request_id && cmp(row, cutoff) !== 0 || before && (row.request_id === before.request_id || cmp(row, before) >= 0) || last && cmp(row, last) >= 0)
        return fail(); seen.add(row.request_id); last = row; return row; });
    if (!cursor && cutoff && (!items.length || items[0].request_id !== cutoff.request_id || cmp(items[0], cutoff) !== 0))
        return fail();
    let next = null;
    if (v.next !== null) {
        if (!exact(v.next, ['actor', 'cutoff', 'before']) || items.length !== 20 || v.next.actor !== actor || v.next.cutoff !== cutoff?.request_id || v.next.before !== items[19].request_id)
            return fail();
        next = { ...v.next };
    }
    return { actor, cutoff, before, items, next };
}
export function profileHistoryReceipt(v, actor, request) { if (!id(actor) || !id(request) || !exact(v, ['actor', 'request_id', 'found', 'receipt']) || v.actor !== actor || v.request_id !== request || typeof v.found !== 'boolean' || !v.found && v.receipt !== null)
    return fail(); const row = v.found ? item(v.receipt, actor) : null; if (row && row.request_id !== request)
    return fail(); return { actor, request_id: request, found: v.found, receipt: row }; }
const blank = (enabled = true) => ({ enabled, listReady: false, busy: false, waiting: false, error: '', items: [], cutoff: null, before: null, next: null, receipt: null, requestInput: '' });
const off = () => ({ get state() { return blank(false); }, load: async (_more = false) => { }, query: async (_id) => { }, edit(_v) { }, clear(_notify = true) { }, close() { } });
export function createTeacherProfileHistory(options = {}) {
    if (options.preview || options.config?.enabled !== true)
        return off();
    try {
        profileEditorScope(options.config, options.backendOrigin, options.actor);
    }
    catch {
        return off();
    }
    const { actor, rpc, session, active = () => true, visible = () => true, onChange = () => { }, subscribeInvalidation, timeoutMs = 15000 } = options;
    if (typeof rpc !== 'function' || typeof session !== 'function' || !Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 15000)
        return off();
    let alive = true, generation = 0, inFlight = false, s = blank(), abort = null;
    const live = () => alive && active(), emit = () => { if (live())
        try {
            onChange(copy(s));
        }
        catch { /* Display failure cannot strand the read permit. */ } };
    const clear = (notify = true) => { generation++; abort?.abort(); s = { ...blank(), busy: inFlight, waiting: inFlight }; if (notify)
        emit(); };
    const unsubscribe = subscribeInvalidation?.(() => clear());
    async function work(run, requestInput = '') {
        if (!live() || !visible() || inFlight)
            return;
        const g = ++generation, began = performance.now(), expires = began + timeoutMs;
        inFlight = true;
        abort = new AbortController();
        const signal = abort.signal;
        s = { ...blank(), busy: true, requestInput };
        emit();
        const check = () => { if (!live() || !visible() || g !== generation || signal.aborted)
            throw Error('profile_history_inactive'); const now = performance.now(); if (!Number.isFinite(now) || now < began || now >= expires)
            throw Error('profile_history_unavailable'); };
        const identity = async () => { check(); const v = await session(); check(); if (v?.actor !== actor || typeof v.token !== 'string' || !v.token || v.token.length > 8000 || !/^[A-Za-z0-9._~+\/-]+=*$/.test(v.token))
            throw Error('not_authenticated'); return { actor, token: v.token }; };
        const task = Promise.resolve().then(async () => { try {
            const first = await identity();
            const c = await rpc('teacher_profile_history_contract');
            check();
            profileHistoryContract(c);
            const middle = await identity();
            if (middle.token !== first.token)
                throw Error('not_authenticated');
            const result = await run();
            check();
            const after = await identity();
            if (after.token !== first.token)
                throw Error('not_authenticated');
            return result;
        }
        finally {
            inFlight = false;
            if (live()) {
                s = { ...s, busy: false, waiting: false };
                emit();
            }
        } });
        let timer;
        const stop = new Promise((_, reject) => { signal.addEventListener('abort', () => reject(Error('profile_history_inactive')), { once: true }); timer = setTimeout(() => reject(Error('profile_history_unavailable')), timeoutMs); });
        try {
            const result = await Promise.race([task, stop]);
            check();
            s = { ...blank(), ...result, requestInput };
            emit();
        }
        catch (e) {
            if (live() && g === generation) {
                generation++;
                s = { ...blank(), busy: inFlight, waiting: inFlight, error: ['forbidden', 'not_authenticated', 'profile_history_anchor_invalid', 'profile_history_response_invalid'].includes(e?.message) ? e.message : 'profile_history_unavailable', requestInput: ['forbidden', 'not_authenticated'].includes(e?.message) ? '' : requestInput };
                emit();
            }
        }
        finally {
            clearTimeout(timer);
        }
    }
    return { get state() { if (!active() || !visible())
            clear(false); return copy(s); }, clear, close() { clear(false); alive = false; unsubscribe?.(); s = blank(); },
        async load(more = false) { if (!live() || !visible() || inFlight || more && !s.next)
            return; const cursor = more ? copy(s.next) : null, cutoff = more ? copy(s.cutoff) : null, before = more ? copy(s.items.at(-1)) : null; await work(async () => { const page = profileHistoryPage(await rpc('my_teacher_profile_history', profileHistoryReadArgs(actor, cursor)), actor, cursor); if (cursor && (!cutoff || !before || !page.cutoff || !page.before || cmp(page.cutoff, cutoff) !== 0 || cmp(page.before, before) !== 0))
            fail(); const { actor: _actor, ...facts } = page; return { ...facts, listReady: true }; }); },
        async query(request = s.requestInput) { if (!live() || !visible() || inFlight)
            return; if (!id(request)) {
            clear(false);
            s.error = 'invalid_profile_history_request';
            emit();
            return;
        } await work(async () => { const value = profileHistoryReceipt(await rpc('my_teacher_profile_history_receipt', { p_user: actor, p_request: request }), actor, request); return { receipt: value }; }, request); },
        edit(value) { if (!live() || !visible() || inFlight)
            return; clear(false); s.requestInput = typeof value === 'string' ? value.slice(0, 36) : ''; emit(); }
    };
}
