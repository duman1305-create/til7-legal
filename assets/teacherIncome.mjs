// Generated from teacherIncome.ts. Do not edit independently.
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { createLessonCancellationSession } from './lessonCancellationRecoveryRuntime.mjs';
export const incomeSources = ['earnings', 'payouts', 'lessons'];
const uuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const exact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join('|') === [...keys].sort().join('|');
const fail = () => { throw Error('income_response_invalid'); };
const source = (v) => incomeSources.includes(v);
const ident = (s, id) => typeof id === 'string' && (s !== 'lessons' ? /^[1-9]\d{0,18}$/.test(id) && BigInt(id) <= 9223372036854775807n : uuid(id));
const amount = (v) => typeof v === 'string' && /^-?(?:0|[1-9]\d{0,9})\.\d{2}$/.test(v);
const word = (v) => typeof v === 'string' && /^[a-z_]{1,80}$/.test(v);
const integer = (v) => Number.isSafeInteger(v) && v >= 0 && v <= 32767;
export function incomeStamp(v) {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|\+00:00)$/.test(v))
        return fail();
    const n = Date.parse(v);
    if (!Number.isFinite(n) || new Date(n).toISOString().slice(0, 19) !== v.slice(0, 19))
        return fail();
    return v.slice(0, 19) + '.' + (v.match(/\.(\d+)/)?.[1] ?? '').padEnd(6, '0');
}
const row = (v, s) => { if (!exact(v, ['id', 'created_at', 'amount', 'kind', 'status', 'label']) || !ident(s, v.id) || !amount(v.amount) || !word(v.kind) || !word(v.status) || typeof v.label !== 'string' || v.label.length > 200)
    fail(); incomeStamp(v.created_at); return { ...v }; };
const compare = (a, b, s) => incomeStamp(a.created_at).localeCompare(incomeStamp(b.created_at)) || (s !== 'lessons' ? (BigInt(a.id) > BigInt(b.id) ? 1 : BigInt(a.id) < BigInt(b.id) ? -1 : 0) : a.id.localeCompare(b.id));
export function parseIncomeContract(v) { if (!exact(v, ['version', 'page_size', 'list', 'detail', 'sources', 'projection', 'readonly', 'payout_evidence', 'withdrawal_enabled']) || v.version !== 1 || v.page_size !== 20 || v.list !== 'my_teacher_income' || v.detail !== 'my_teacher_income_detail' || JSON.stringify(v.sources) !== JSON.stringify(incomeSources) || v.projection !== 'teacher_owned' || v.readonly !== true || v.payout_evidence !== false || v.withdrawal_enabled !== false)
    fail(); }
export function parseIncomePage(v, actor, s, anchor, before) {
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
export function parseIncomeDetail(v, actor, s, id) {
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
    if (s !== 'lessons') {
        if (!exact(d, ['booking_id']) || d.booking_id !== null && !uuid(d.booking_id))
            fail();
    }
    else {
        if (!exact(d, ['student_name', 'starts_at', 'ends_at', 'duration_min', 'is_trial', 'settled_at', 'earnings_events']) || d.student_name !== null && (typeof d.student_name !== 'string' || d.student_name.length > 200) || ![25, 50].includes(d.duration_min) || typeof d.is_trial !== 'boolean' || !Array.isArray(d.earnings_events) || d.earnings_events.length > 100)
            fail();
        if (incomeStamp(d.starts_at) >= incomeStamp(d.ends_at))
            fail();
        if (d.settled_at !== null)
            incomeStamp(d.settled_at);
        const seen = new Set();
        for (const e of d.earnings_events) {
            if (!exact(e, ['id', 'amount', 'kind', 'created_at']) || !ident('earnings', e.id) || seen.has(e.id) || !amount(e.amount) || !word(e.kind))
                fail();
            seen.add(e.id);
            incomeStamp(e.created_at);
        }
    }
    return JSON.parse(JSON.stringify({ ...v, record: r }));
}
export const incomeLinks = (d) => !d?.found ? [] : d.source !== 'lessons' && d.data.booking_id ? [{ source: 'lessons', id: d.data.booking_id }] : d.source === 'lessons' ? d.data.earnings_events.map((e) => ({ source: 'earnings', id: e.id })) : [];
// IDs and amounts are spreadsheet text to preserve bigint and decimal precision.
// Prefix formula-like cells; all fields are quoted and quotes doubled.
export function incomeCSV(s) {
    const cell = (v, asText = false) => '"' + ((asText || /^[\s\u0000-\u001f]*[=+@-]/.test(v) ? "'" : '') + v).replace(/"/g, '""') + '"';
    const header = ['source', 'record_id_text', 'created_at_utc', 'recorded_amount_cny_text', 'kind', 'status', 'label'];
    return { filename: 'til7-teacher-' + s.source + '-page-' + s.page + '.csv', text: '\ufeff' + [header.join(','), ...s.items.map(r => [cell(s.source), cell(r.id, true), cell(r.created_at), cell(r.amount, true), cell(r.kind), cell(r.status), cell(r.label)])].map(r => Array.isArray(r) ? r.join(',') : r).join('\r\n') + '\r\n' };
}
export function createTeacherIncome(options = {}) {
    let alive = true, flight = false, generation = 0, frame = 0, identity = null, off = () => { }, unlisten = () => { }, history = [];
    const blank = () => ({ enabled: false, busy: flight, frame: ++frame, source: 'earnings', page: 1, loaded: false, items: [], anchor: null, before: null, next: null, detail: null, error: '' });
    let state = blank();
    const { config, actor, backendOrigin, lessonId } = options;
    let client;
    const allowed = () => { try {
        return alive && config?.enabled === true && config.environment === 'isolated' && uuid(actor) && (lessonId === undefined || uuid(lessonId)) && options.lessonId === lessonId && (!client || options.resolve() === client) && cancellationBackend(backendOrigin) === backendOrigin && options.config === config && options.actor === actor && options.backendOrigin === backendOrigin && (options.active?.() ?? true) === true && (options.visible?.() ?? true) === true;
    }
    catch {
        return false;
    } };
    const emit = () => { try {
        options.onChange?.(api.state);
    }
    catch { } };
    const invalidate = () => { generation++; history = []; state = blank(); emit(); };
    const api = { get state() { if (!allowed()) {
            generation++;
            history = [];
            state = blank();
            return JSON.parse(JSON.stringify(state));
        } return JSON.parse(JSON.stringify({ ...state, enabled: !!identity, busy: flight, frame })); }, invalidate,
        async load(s = state.source, direction = 'refresh', expected = frame) {
            if (lessonId !== undefined || !allowed() || !identity || flight || expected !== frame || !source(s) || direction !== 'refresh' && s !== state.source)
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
            await run(async (who) => { const page = parseIncomePage(await rpc('my_teacher_income', { p_user: actor, p_source: s, p_anchor: anchor, p_before: before }, who), actor, s, anchor, before); if (oldRow && page.items.length && compare(oldRow, page.items[0], s) <= 0)
                fail(); return page; }, page => { if (direction === 'next')
                history.push(old);
            else if (direction === 'back')
                history.pop();
            else
                history = []; state = { ...state, ...page, source: s, page: history.length + 1, loaded: true, detail: null, error: '' }; });
        },
        async openLesson(id, expected = frame) { if (!uuid(id) || lessonId !== undefined && id !== lessonId)
            return; await detail('lessons', id, expected); },
        async detail(id, expected = frame) { if (!state.items.some(r => r.id === id))
            return; await detail(state.source, id, expected); },
        async follow(s, id, expected = frame) { if (!incomeLinks(state.detail).some(l => l.source === s && l.id === id))
            return; await detail(s, id, expected, state.detail?.source === 'lessons' ? state.detail.id : undefined); },
        exportTarget(expected = frame) { if (!api.exportPage(expected))
            return null; return { source: state.source, page: state.page, anchor: state.anchor, before: state.before, next: state.next }; },
        async recheckExport(target, expected = frame) {
            if (lessonId !== undefined || !allowed() || !identity || flight || expected !== frame || !exact(target, ['source', 'page', 'anchor', 'before', 'next']) || !source(target.source) || !integer(target.page) || target.page < 1 || [target.anchor, target.before, target.next].some(v => v !== null && !ident(target.source, v)))
                return null;
            const frozen = { ...target };
            let output = null;
            await run(async (who) => { const page = parseIncomePage(await rpc('my_teacher_income', { p_user: actor, p_source: frozen.source, p_anchor: frozen.anchor, p_before: frozen.before }, who), actor, frozen.source, frozen.anchor, frozen.before); if (page.next !== frozen.next)
                fail(); const final = await identity.session(); if (final.actor !== who.actor || final.token !== who.token || !identity.sessionCurrent(final))
                fail(); return incomeCSV({ source: frozen.source, page: frozen.page, items: page.items }); }, value => { output = value; });
            return output;
        },
        exportPage(expected = frame) { if (lessonId !== undefined || !allowed() || !identity || flight || expected !== frame || !state.loaded || state.detail)
            return null; return incomeCSV(state); },
        closeDetail(expected = frame) { if (!allowed() || flight || expected !== frame)
            return; state.detail = null; frame++; emit(); },
        close() { if (!alive)
            return; alive = false; generation++; history = []; off(); unlisten(); identity?.close(); state = blank(); } };
    async function rpc(name, args, who) {
        if (!allowed() || !identity.sessionCurrent(who))
            throw Error('forbidden');
        try {
            const v = await client.rpc(name, args);
            if (!allowed() || !identity.sessionCurrent(who))
                throw Error('forbidden');
            if (v?.error)
                throw v.error;
            return v?.data;
        }
        catch (e) {
            if (['forbidden', 'not_authenticated'].includes(e?.message) || ['PGRST301', 'PGRST303', '42501'].includes(e?.code) || [401, 403].includes(e?.status))
                identity.invalidate();
            throw Error('income_unavailable');
        }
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
            parseIncomeContract(await rpc('teacher_income_contract', {}, who));
            if (!allowed() || g !== generation || !identity.sessionCurrent(who))
                return;
            const result = await read(who);
            if (!allowed() || g !== generation || !identity.sessionCurrent(who))
                return;
            accept(result);
        }
        catch {
            if (allowed() && g === generation)
                state.error = 'income_unavailable';
        }
        finally {
            flight = false;
            frame++;
            if (alive)
                emit();
            try {
                options.onSettled?.();
            }
            catch { }
        }
    }
    async function detail(s, id, expected, expectedLesson) { if (!allowed() || !identity || flight || expected !== frame || !ident(s, id) || lessonId !== undefined && (s === 'payouts' || s === 'lessons' && id !== lessonId))
        return; await run(async (who) => { const d = parseIncomeDetail(await rpc('my_teacher_income_detail', { p_user: actor, p_source: s, p_id: id }, who), actor, s, id); if (d.found && s !== 'lessons' && (expectedLesson || lessonId) && d.data.booking_id !== (expectedLesson || lessonId))
        fail(); return d; }, value => { state.detail = value; state.error = ''; }); }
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
