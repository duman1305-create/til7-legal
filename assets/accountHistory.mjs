// Generated from accountHistory.ts. Do not edit independently.
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { createLessonCancellationSession } from './lessonCancellationRecoveryRuntime.mjs';
export const historySources = ['wallet', 'payments', 'packs', 'lessons'];
const uuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const exact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join('|') === [...keys].sort().join('|');
const fail = () => { throw Error('history_response_invalid'); };
const source = (v) => historySources.includes(v);
const ident = (s, id) => typeof id === 'string' && (s === 'wallet' ? /^[1-9]\d{0,18}$/.test(id) && BigInt(id) <= 9223372036854775807n : uuid(id));
const amount = (v) => typeof v === 'string' && /^-?(?:0|[1-9]\d{0,9})\.\d{2}$/.test(v);
const word = (v) => typeof v === 'string' && /^[a-z_]{1,80}$/.test(v);
const integer = (v) => Number.isSafeInteger(v) && v >= 0 && v <= 32767;
export function historyStamp(v) {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|\+00:00)$/.test(v))
        return fail();
    const n = Date.parse(v);
    if (!Number.isFinite(n) || new Date(n).toISOString().slice(0, 19) !== v.slice(0, 19))
        return fail();
    return v.slice(0, 19) + '.' + (v.match(/\.(\d+)/)?.[1] ?? '').padEnd(6, '0');
}
const row = (v, s) => { if (!exact(v, ['id', 'created_at', 'amount', 'kind', 'status', 'label']) || !ident(s, v.id) || !amount(v.amount) || !word(v.kind) || !word(v.status) || typeof v.label !== 'string' || v.label.length > 200)
    fail(); historyStamp(v.created_at); return { ...v }; };
const compare = (a, b, s) => historyStamp(a.created_at).localeCompare(historyStamp(b.created_at)) || (s === 'wallet' ? (BigInt(a.id) > BigInt(b.id) ? 1 : BigInt(a.id) < BigInt(b.id) ? -1 : 0) : a.id.localeCompare(b.id));
export function parseHistoryContract(v) { if (!exact(v, ['version', 'page_size', 'list', 'detail', 'sources', 'projection', 'readonly', 'payment_evidence']) || v.version !== 1 || v.page_size !== 20 || v.list !== 'my_account_history' || v.detail !== 'my_account_history_detail' || JSON.stringify(v.sources) !== JSON.stringify(historySources) || v.projection !== 'student_owned' || v.readonly !== true || v.payment_evidence !== false)
    fail(); }
export function parseHistoryPage(v, actor, s, anchor, before) {
    if (!exact(v, ['actor', 'source', 'anchor', 'before', 'items', 'next']) || v.actor !== actor || v.source !== s || v.before !== before || anchor !== null && v.anchor !== anchor || v.anchor !== null && !ident(s, v.anchor) || !Array.isArray(v.items) || v.items.length > 20)
        fail();
    const items = v.items.map((r) => row(r, s));
    for (let i = 0; i < items.length; i++)
        if (i && compare(items[i - 1], items[i], s) <= 0 || items[i].id === before)
            fail();
    if (items.length && v.anchor === null || anchor === null && items.length && v.anchor !== items[0].id || v.anchor === null && items.length || v.next !== null && (items.length !== 20 || v.next !== items[19].id))
        fail();
    return { items, anchor: v.anchor, before, next: v.next };
}
export function parseHistoryDetail(v, actor, s, id) {
    if (!exact(v, ['actor', 'source', 'id', 'found', 'record', 'data']) || v.actor !== actor || v.source !== s || v.id !== id || typeof v.found !== 'boolean')
        fail();
    if (!v.found) {
        if (v.record !== null || v.data !== null)
            fail();
        return { ...v };
    }
    const r = row(v.record, s), d = v.data;
    if (r.id !== id)
        fail();
    if (s === 'wallet') {
        if (!exact(d, ['booking_id', 'payment_intent_id']) || d.booking_id !== null && !uuid(d.booking_id) || d.payment_intent_id !== null && !uuid(d.payment_intent_id))
            fail();
    }
    else if (s === 'payments') {
        if (!exact(d, ['channel', 'paid_at', 'pack_id']) || !['test', 'wechat', 'alipay'].includes(d.channel) || d.pack_id !== null && !uuid(d.pack_id))
            fail();
        if (d.paid_at !== null)
            historyStamp(d.paid_at);
    }
    else if (s === 'packs') {
        if (!exact(d, ['channel', 'credits', 'batches']) || !['test', 'redeem', 'manual', 'wechat', 'alipay', 'iap'].includes(d.channel) || !integer(d.credits) || !Array.isArray(d.batches) || d.batches.length > 100)
            fail();
        const seen = new Set();
        for (const b of d.batches) {
            if (!exact(b, ['id', 'credits_total', 'credits_left', 'expires_at', 'status']) || !uuid(b.id) || seen.has(b.id) || !integer(b.credits_total) || !integer(b.credits_left) || b.credits_left > b.credits_total || !word(b.status))
                fail();
            seen.add(b.id);
            historyStamp(b.expires_at);
        }
    }
    else {
        if (!exact(d, ['teacher_name', 'starts_at', 'ends_at', 'duration_min', 'credits_used', 'credit_uses', 'wallet_events']) || d.teacher_name !== null && (typeof d.teacher_name !== 'string' || d.teacher_name.length > 200) || ![25, 50].includes(d.duration_min) || !integer(d.credits_used) || !Array.isArray(d.credit_uses) || d.credit_uses.length > 100 || !Array.isArray(d.wallet_events) || d.wallet_events.length > 100)
            fail();
        historyStamp(d.starts_at);
        historyStamp(d.ends_at);
        for (const u of d.credit_uses) {
            if (!exact(u, ['batch_id', 'order_id', 'credits', 'unit_value', 'restored_at']) || !uuid(u.batch_id) || !uuid(u.order_id) || !integer(u.credits) || typeof u.unit_value !== 'string' || !/^\d{1,10}(?:\.\d{1,4})?$/.test(u.unit_value))
                fail();
            if (u.restored_at !== null)
                historyStamp(u.restored_at);
        }
        const seen = new Set();
        for (const e of d.wallet_events) {
            if (!exact(e, ['id', 'amount', 'kind', 'created_at']) || !ident('wallet', e.id) || seen.has(e.id) || !amount(e.amount) || !word(e.kind))
                fail();
            seen.add(e.id);
            historyStamp(e.created_at);
        }
    }
    return JSON.parse(JSON.stringify({ ...v, record: r }));
}
export const historyLinks = (d) => !d?.found ? [] : d.source === 'wallet' && d.data.booking_id ? [{ source: 'lessons', id: d.data.booking_id }] : d.source === 'lessons' ? [...[...new Set(d.data.credit_uses.map((u) => u.order_id))].map(id => ({ source: 'packs', id })), ...d.data.wallet_events.map((e) => ({ source: 'wallet', id: e.id }))] : [];
export function createAccountHistory(options = {}) {
    let alive = true, flight = false, generation = 0, frame = 0, identity = null, off = () => { }, unlisten = () => { }, history = [];
    const blank = () => ({ enabled: false, busy: flight, frame: ++frame, source: 'wallet', page: 1, loaded: false, items: [], anchor: null, before: null, next: null, detail: null, error: '' });
    let state = blank();
    const { config, actor, backendOrigin } = options;
    const allowed = () => { try {
        return alive && config?.enabled === true && config.environment === 'isolated' && uuid(actor) && cancellationBackend(backendOrigin) === backendOrigin && options.config === config && options.actor === actor && options.backendOrigin === backendOrigin && (options.active?.() ?? true) === true && (options.visible?.() ?? true) === true;
    }
    catch {
        return false;
    } };
    const emit = () => { try {
        options.onChange?.(api.state);
    }
    catch { } };
    const invalidate = () => { generation++; history = []; state = blank(); emit(); };
    let client;
    const api = { get state() { if (!allowed()) {
            generation++;
            history = [];
            state = blank();
            return JSON.parse(JSON.stringify(state));
        } return JSON.parse(JSON.stringify({ ...state, enabled: !!identity, busy: flight, frame })); }, invalidate,
        async load(s = state.source, direction = 'refresh', expected = frame) {
            if (!allowed() || !identity || flight || expected !== frame || !source(s) || direction !== 'refresh' && s !== state.source)
                return;
            let anchor = null, before = null;
            if (direction === 'next') {
                if (!state.next)
                    return;
                anchor = state.anchor;
                before = state.next;
            }
            else if (direction === 'back') {
                if (!history.length)
                    return;
                ({ anchor, before } = history.at(-1));
            }
            const old = { anchor: state.anchor, before: state.before }, oldRow = direction === 'next' ? state.items.at(-1) : null;
            await run(async (who) => { const page = parseHistoryPage(await rpc('my_account_history', { p_user: actor, p_source: s, p_anchor: anchor, p_before: before }, who), actor, s, anchor, before); if (oldRow && page.items.length && compare(oldRow, page.items[0], s) <= 0)
                fail(); return page; }, page => { if (direction === 'next')
                history.push(old);
            else if (direction === 'back')
                history.pop();
            else
                history = []; state = { ...state, ...page, source: s, page: history.length + 1, loaded: true, detail: null, error: '' }; });
        },
        async detail(id, expected = frame) { if (!state.items.some(r => r.id === id))
            return; await detail(state.source, id, expected); },
        // A course ID from a checked booking/row can open its owner-only projection
        // directly. Other arbitrary sources still require a current row or exact FK.
        async openLesson(id, expected = frame) { if (!uuid(id))
            return; await detail('lessons', id, expected); },
        async follow(s, id, expected = frame) { if (!historyLinks(state.detail).some(l => l.source === s && l.id === id))
            return; const lesson = state.detail?.source === 'lessons' && s === 'wallet' ? state.detail.id : undefined; await detail(s, id, expected, lesson); },
        closeDetail(expected = frame) { if (!allowed() || flight || expected !== frame)
            return; state.detail = null; frame++; emit(); },
        close() { if (!alive)
            return; alive = false; generation++; history = []; off(); unlisten(); identity?.close(); state = blank(); } };
    async function rpc(name, args, who) {
        if (!allowed() || !identity.sessionCurrent(who))
            throw Error('forbidden');
        const v = await client.rpc(name, args);
        if (!allowed() || !identity.sessionCurrent(who))
            throw Error('forbidden');
        if (v?.error) {
            if (['forbidden', 'not_authenticated'].includes(v.error.message))
                identity.invalidate();
            throw Error('history_unavailable');
        }
        return v?.data;
    }
    async function run(read, accept) {
        if (!allowed() || !identity || flight)
            return;
        const g = generation;
        flight = true;
        state.error = '';
        frame++;
        emit();
        try {
            const who = await identity.session();
            if (who.actor !== actor || !allowed() || g !== generation)
                throw Error('forbidden');
            parseHistoryContract(await rpc('account_history_contract', {}, who));
            if (!allowed() || g !== generation || !identity.sessionCurrent(who))
                return;
            const result = await read(who);
            if (!allowed() || g !== generation || !identity.sessionCurrent(who))
                return;
            accept(result);
        }
        catch {
            if (allowed() && g === generation)
                state.error = 'history_unavailable';
        }
        finally {
            flight = false;
            frame++;
            if (alive)
                emit();
        }
    }
    async function detail(s, id, expected, lesson) { if (!allowed() || !identity || flight || expected !== frame || !ident(s, id))
        return; await run(async (who) => { const value = parseHistoryDetail(await rpc('my_account_history_detail', { p_user: actor, p_source: s, p_id: id }, who), actor, s, id); if (lesson && value.found && value.data.booking_id !== lesson)
        fail(); return value; }, value => { state.detail = value; state.error = ''; }); }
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
