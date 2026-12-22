// Derived same-token teacher date workspace.
import { createDateSchedule, calendarDay, dayMinutes } from './dateScheduleCore.mjs';
import { createDateBatch } from './date-batch.mjs';
import { uuid, validZone } from './weeklyProtocol.mjs';
import { cancellationBackend, cancellationFields } from './lessonCancellationJournal.mjs';
import { createProfileProposalSession, profileProposalPublicKey } from './teacherProfileProposalRuntime.mjs';
const refused = new Set(['availability_conflict', 'invalid_date', 'invalid_slots', 'invalid_local_time', 'too_many_dates', 'not_a_teacher', 'forbidden', 'invalid_batch']);
function plain(v, depth = 0) { if (depth > 10)
    throw Error(); if (v === null || typeof v === 'string' || typeof v === 'boolean')
    return v; if (typeof v === 'number' && Number.isFinite(v))
    return v; if (Array.isArray(v)) {
    const ds = Object.getOwnPropertyDescriptors(v);
    if (v.length > 64 || Reflect.ownKeys(ds).length !== v.length + 1)
        throw Error();
    return Array.from({ length: v.length }, (_, i) => { const d = ds[String(i)]; if (!d || !Object.hasOwn(d, 'value') || !d.enumerable)
        throw Error(); return plain(d.value, depth + 1); });
} if (!v || typeof v !== 'object' || ![Object.prototype, null].includes(Object.getPrototypeOf(v)))
    throw Error(); return Object.fromEntries(Reflect.ownKeys(v).map(k => { const d = Object.getOwnPropertyDescriptor(v, k); if (typeof k !== 'string' || !d.enumerable || !Object.hasOwn(d, 'value'))
    throw Error(); return [k, plain(d.value, depth + 1)]; })); }
export function teacherDateArgs(name, input, actor) { const a = plain(input); if (name === 'teacher_contract')
    return cancellationFields(a, []); if (['my_date_schedule', 'my_availability'].includes(name)) {
    cancellationFields(a, ['p_teacher']);
}
else if (name === 'save_date_schedule' || name === 'save_date_schedule_batch') {
    cancellationFields(a, name === 'save_date_schedule' ? ['p_teacher', 'p_date', 'p_minutes', 'p_version', 'p_tz'] : ['p_teacher', 'p_changes', 'p_version', 'p_tz']);
    if (!uuid.test(a.p_version) || !validZone(a.p_tz))
        throw Error();
    const rows = name === 'save_date_schedule' ? [{ date: a.p_date, minutes: a.p_minutes }] : a.p_changes;
    if (!Array.isArray(rows) || !rows.length || rows.length > 31)
        throw Error();
    const seen = new Set();
    for (const row of rows) {
        cancellationFields(row, ['date', 'minutes']);
        calendarDay(row.date);
        if (seen.has(row.date))
            throw Error();
        seen.add(row.date);
        if (row.minutes !== null)
            dayMinutes(row.minutes);
    }
}
else
    throw Error(); if (a.p_teacher !== actor)
    throw Error(); return a; }
export function createTeacherDateTransport(o = {}) { let backend; const deny = async () => { throw Error('date_unavailable'); }; try {
    backend = cancellationBackend(o.backendOrigin);
    if (o.preview || o.config?.enabled !== true || o.config.environment !== 'isolated' || !uuid.test(o.actor) || !profileProposalPublicKey(o.apiKey) || typeof o.fetch !== 'function' || typeof o.current !== 'function')
        return deny;
}
catch {
    return deny;
} const actor = o.actor, key = o.apiKey, fetcher = o.fetch, flag = o.config; return async (name, args, who) => { let body; try {
    cancellationFields(who, ['actor', 'token']);
    if (who.actor !== actor || typeof who.token !== 'string' || who.token.length > 8000 || !/^[A-Za-z0-9._~+\/-]+=*$/.test(who.token))
        throw Error();
    body = JSON.stringify(teacherDateArgs(name, args, actor));
    if (body.length > 32000)
        throw Error();
}
catch {
    throw Error('date_unavailable');
} const check = () => { if (o.config !== flag || flag.enabled !== true || flag.environment !== 'isolated' || o.backendOrigin !== backend || o.apiKey !== key || o.current(who) !== true)
    throw Error('date_revoked'); }; check(); let response; try {
    response = await fetcher(backend + '/rest/v1/rpc/' + name, { method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + who.token, 'Content-Type': 'application/json', Accept: 'application/json' }, body, credentials: 'omit', redirect: 'error', cache: 'no-store' });
}
catch {
    throw Error('date_unavailable');
} let reader, done = false, known = ''; try {
    check();
    if (response?.redirected || !Number.isInteger(response?.status))
        throw Error();
    if (response.status === 401 || response.status === 403) {
        o.invalidate();
        throw Error();
    }
    if (!/^application\/json(?:\s*;|$)/i.test(response.headers?.get('content-type') || '') || typeof response.body?.getReader !== 'function')
        throw Error();
    reader = response.body.getReader();
    const chunks = [];
    let n = 0;
    for (;;) {
        const p = await reader.read();
        check();
        if (p.done) {
            done = true;
            break;
        }
        if (!(p.value instanceof Uint8Array) || !p.value.length)
            throw Error();
        n += p.value.length;
        if (n > 1048576)
            throw Error();
        chunks.push(p.value);
    }
    const bytes = new Uint8Array(n);
    let at = 0;
    for (const p of chunks) {
        bytes.set(p, at);
        at += p.length;
    }
    const value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    check();
    if (response.status < 200 || response.status >= 300) {
        if (response.status === 400 && value?.code === 'P0001' && refused.has(value?.message))
            known = value.message;
        throw Error();
    }
    return value;
}
catch {
    throw Error(known || 'date_unavailable');
}
finally {
    if (!done)
        try {
            if (reader)
                await reader.cancel();
            else
                await response?.body?.cancel?.();
        }
        catch { }
    try {
        reader?.releaseLock();
    }
    catch { }
} }; }
const flights = new Set(), listeners = new Set(), emit = () => { for (const f of [...listeners])
    try {
        f();
    }
    catch { } };
export const teacherDateBusy = () => flights.size > 0;
export const teacherDateRetired = () => [...flights].some(f => f.retired);
export const subscribeTeacherDate = (f) => { listeners.add(f); return () => { listeners.delete(f); }; };
export function createTeacherDateWorkspace(o = {}) { const factory = o.batch ? createDateBatch : createDateSchedule; const disabled = () => { const c = factory({ actor: o.actor || '', rpc: async () => { throw Error(); }, active: () => false }); c.state.error = 'teacher_contract_unavailable'; return c; }; const flag = o.config, backend = o.backendOrigin, key = o.apiKey, actor = o.actor; try {
    if (o.preview || flag?.enabled !== true || flag.environment !== 'isolated' || cancellationBackend(backend) !== backend || !uuid.test(actor) || !profileProposalPublicKey(key))
        return disabled();
}
catch {
    return disabled();
} let ports; try {
    ports = o.resolve();
}
catch {
    return disabled();
} const client = ports?.client, auth = client?.auth, get = auth?.getSession, sub = auth?.onAuthStateChange, sdk = client?.rpc, fetcher = ports?.fetch; if (!client || typeof get !== 'function' || typeof sub !== 'function' || typeof fetcher !== 'function')
    return disabled(); let alive = true, who = null, c; const flight = { retired: false }; const active = () => { try {
    return alive && o.config === flag && flag.enabled === true && flag.environment === 'isolated' && o.backendOrigin === backend && o.apiKey === key && (o.active?.() ?? true) && (o.visible?.() ?? true) && o.resolve() === ports && ports.client === client && client.auth === auth && auth.getSession === get && auth.onAuthStateChange === sub && client.rpc === sdk && ports.fetch === fetcher;
}
catch {
    return false;
} }; const identity = createProfileProposalSession(auth, active), off = identity.subscribe(() => { who = null; c?.invalidate(); }); const transport = createTeacherDateTransport({ config: flag, backendOrigin: backend, apiKey: key, actor, fetch: fetcher, current: (v) => active() && identity.sessionCurrent(v), invalidate: () => identity.invalidate() }); c = factory({ actor, active, onChange: o.onChange, canStart: () => !teacherDateBusy() && (o.canStart?.() ?? true), before: async () => { who = null; const s = await identity.session(); if (!active() || s.actor !== actor || !identity.sessionCurrent(s))
        throw Error('date_revoked'); who = s; }, checkpoint: async () => { const prev = who; if (!prev || !active() || !identity.sessionCurrent(prev))
        throw Error('date_revoked'); const s = await identity.session(); if (!active() || !identity.sessionCurrent(prev) || s.actor !== prev.actor || s.token !== prev.token)
        throw Error('date_revoked'); }, rpc: (n, a) => transport(n, a, who), onStart: () => { flights.add(flight); emit(); }, onSettled: () => { flights.delete(flight); who = null; emit(); o.onSettled?.(); } }); const close = c.close; c.close = () => { if (!alive)
    return; alive = false; if (flights.has(flight)) {
    flight.retired = true;
    emit();
} close(); off(); identity.close(); }; return c; }
