// Generated from weeklyWorkspace.ts. Do not edit independently.
import { createWeeklyLessons, WeeklyStore } from './weeklyLessons.mjs';
import { validOperation, validSpec, uuid, date } from './weeklyProtocol.mjs';
import { cancellationBackend, cancellationFields } from './lessonCancellationJournal.mjs';
import { createProfileProposalSession, profileProposalPublicKey } from './teacherProfileProposalRuntime.mjs';
const refused = new Set(['series_quote_changed', 'slot_unavailable', 'price_changed', 'payment_method_changed', 'insufficient_balance', 'insufficient_credits', 'blocked', 'teacher_unavailable', 'onboarding_required']);
// Descriptor-only copying prevents getters/toJSON from producing a different wire request.
function plain(v, depth = 0) {
    if (depth > 12)
        throw Error();
    if (v === null || typeof v === 'string' || typeof v === 'boolean')
        return v;
    if (typeof v === 'number' && Number.isFinite(v))
        return v;
    if (Array.isArray(v)) {
        if (v.length > 1024)
            throw Error();
        const ds = Object.getOwnPropertyDescriptors(v);
        if (Reflect.ownKeys(ds).length !== v.length + 1)
            throw Error();
        return Array.from({ length: v.length }, (_, i) => { const d = ds[String(i)]; if (!d || !Object.hasOwn(d, 'value') || !d.enumerable)
            throw Error(); return plain(d.value, depth + 1); });
    }
    if (!v || typeof v !== 'object' || ![Object.prototype, null].includes(Object.getPrototypeOf(v)))
        throw Error();
    const ds = Object.getOwnPropertyDescriptors(v);
    return Object.fromEntries(Reflect.ownKeys(ds).map(k => { const d = ds[k]; if (typeof k !== 'string' || !d.enumerable || !Object.hasOwn(d, 'value'))
        throw Error(); return [k, plain(d.value, depth + 1)]; }));
}
export function weeklyWorkspaceArgs(name, input, actor) {
    const a = plain(input);
    let keys = [];
    if (name === 'series_contract')
        keys = [];
    else if (name === 'list_lesson_series')
        keys = ['p_actor'];
    else if (name === 'open_slots') {
        keys = ['p_teachers', 'p_from', 'p_to'];
        if (!Array.isArray(a.p_teachers) || a.p_teachers.length !== 1 || !uuid.test(a.p_teachers[0]) || a.p_teachers[0] === actor || !date(a.p_from) || !date(a.p_to) || Date.parse(a.p_to) <= Date.parse(a.p_from))
            throw Error();
    }
    else if (name === 'quote_lesson_series') {
        keys = ['p_actor', 'p_spec'];
        if (!validSpec(a.p_spec))
            throw Error();
    }
    else if (name === 'my_lesson_series') {
        keys = ['p_actor', 'p_id'];
        if (!uuid.test(a.p_id))
            throw Error();
    }
    else if (name === 'my_series_action') {
        keys = ['p_actor', 'p_request'];
        if (!uuid.test(a.p_request))
            throw Error();
    }
    else if (name === 'quote_series_cancellation') {
        keys = ['p_actor', 'p_series'];
        if (!uuid.test(a.p_series))
            throw Error();
    }
    else if (name === 'book_lesson_series' || name === 'cancel_lesson_series') {
        if (!validOperation({ name, args: a }, actor))
            throw Error();
        keys = Object.keys(a);
    }
    else
        throw Error();
    cancellationFields(a, keys);
    if (name !== 'series_contract' && name !== 'open_slots' && a.p_actor !== actor)
        throw Error();
    return a;
}
export function createWeeklyWorkspaceTransport(o = {}) {
    const deny = async () => { throw Error('weekly_unavailable'); };
    let backend;
    try {
        backend = cancellationBackend(o.backendOrigin);
        if (o.preview || o.config?.enabled !== true || o.config.environment !== 'isolated' || !uuid.test(o.actor) || !profileProposalPublicKey(o.apiKey) || typeof o.fetch !== 'function' || typeof o.sessionCurrent !== 'function' || typeof o.onInvalidation !== 'function')
            return deny;
    }
    catch {
        return deny;
    }
    const actor = o.actor, key = o.apiKey, fetcher = o.fetch, flag = o.config;
    return async (name, args, binding) => {
        let who, body;
        try {
            who = cancellationFields(binding, ['actor', 'token']);
            if (who.actor !== actor || typeof who.token !== 'string' || !who.token.length || who.token.length > 8000 || !/^[A-Za-z0-9._~+\/-]+=*$/.test(who.token))
                throw Error();
            body = JSON.stringify(weeklyWorkspaceArgs(name, args, actor));
            if (body.length > 16000)
                throw Error();
        }
        catch {
            throw Error('weekly_unavailable');
        }
        const check = () => { if (o.config !== flag || flag.enabled !== true || flag.environment !== 'isolated' || o.backendOrigin !== backend || o.apiKey !== key || o.actor !== actor || o.sessionCurrent({ ...who }) !== true)
            throw Error('weekly_revoked'); };
        check();
        let response;
        try {
            response = await fetcher(backend + '/rest/v1/rpc/' + name, { method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + who.token, 'Content-Type': 'application/json', Accept: 'application/json' }, body, credentials: 'omit', redirect: 'error', cache: 'no-store' });
        }
        catch {
            throw Error('weekly_unavailable');
        }
        let reader, done = false, definitive = '';
        try {
            check();
            if (response?.redirected || !Number.isInteger(response?.status) || response.status < 200 || response.status >= 600)
                throw Error();
            if (response.status === 401 || response.status === 403) {
                o.onInvalidation();
                throw Error();
            }
            if (!/^application\/json(?:\s*;|$)/i.test(response.headers?.get('content-type') || '') || typeof response.body?.getReader !== 'function')
                throw Error();
            reader = response.body.getReader();
            const parts = [];
            let length = 0;
            for (;;) {
                const p = await reader.read();
                check();
                if (p.done) {
                    done = true;
                    break;
                }
                if (!(p.value instanceof Uint8Array) || !p.value.length)
                    throw Error();
                length += p.value.byteLength;
                if (length > 1048576)
                    throw Error();
                parts.push(p.value);
            }
            const bytes = new Uint8Array(length);
            let at = 0;
            for (const p of parts) {
                bytes.set(p, at);
                at += p.byteLength;
            }
            const value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
            check();
            if (response.status < 200 || response.status >= 300) {
                if (response.status === 400 && value?.code === 'P0001' && refused.has(value?.message))
                    definitive = value.message;
                throw Error();
            }
            return value;
        }
        catch {
            throw Error(definitive || 'weekly_unavailable');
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
        }
    };
}
const flights = new Set(), observers = new Set();
const emit = () => { for (const f of [...observers])
    try {
        f();
    }
    catch { } };
export const weeklyWorkspaceBusy = () => flights.size > 0;
export const subscribeWeeklyWorkspace = (fn) => { observers.add(fn); return () => { observers.delete(fn); }; };
// No SDK RPC or implicit token refresh. Identity and storage are resolved only in the enabled isolated scope.
export function createWeeklyWorkspace(o = {}) {
    const disabled = () => { const c = createWeeklyLessons({ actor: o.actor || '', initialZone: o.initialZone, store: new WeeklyStore({ getItem: async () => null, setItem: async () => { }, removeItem: async () => { } }, 'disabled'), randomUUID: () => '', rpc: async () => { throw Error(); }, active: () => false }); c.state.error = 'service_unavailable'; return c; };
    const flag = o.config, backend = o.backendOrigin, key = o.apiKey, actor = o.actor;
    try {
        if (o.preview || flag?.enabled !== true || flag.environment !== 'isolated' || cancellationBackend(backend) !== backend || !uuid.test(actor) || !profileProposalPublicKey(key))
            return disabled();
    }
    catch {
        return disabled();
    }
    let ports;
    try {
        ports = o.resolve();
    }
    catch {
        return disabled();
    }
    const client = ports?.client, auth = client?.auth, get = auth?.getSession, sub = auth?.onAuthStateChange, sdkRpc = client?.rpc, fetcher = ports?.fetch, storage = ports?.storage, lease = ports?.lease, makeUUID = ports?.uuid;
    if (!client || typeof get !== 'function' || typeof sub !== 'function' || typeof fetcher !== 'function' || !storage || typeof lease !== 'function' || typeof makeUUID !== 'function')
        return disabled();
    let alive = true, who = null, c;
    const flight = {};
    const bound = () => { try {
        return alive && o.config === flag && flag.enabled === true && flag.environment === 'isolated' && o.actor === actor && o.backendOrigin === backend && o.apiKey === key && (o.active?.() ?? true) === true && (o.visible?.() ?? true) === true && o.resolve() === ports && ports.client === client && client.auth === auth && auth.getSession === get && auth.onAuthStateChange === sub && client.rpc === sdkRpc && ports.fetch === fetcher && ports.storage === storage && ports.lease === lease && ports.uuid === makeUUID;
    }
    catch {
        return false;
    } };
    const identity = createProfileProposalSession(auth, bound), off = identity.subscribe(() => { who = null; c?.invalidate(); });
    const current = (v) => bound() && identity.sessionCurrent(v);
    const transport = createWeeklyWorkspaceTransport({ config: flag, backendOrigin: backend, actor, apiKey: key, fetch: fetcher, sessionCurrent: current, onInvalidation: () => identity.invalidate() });
    const before = async () => { who = null; const v = await identity.session(); if (!bound() || v.actor !== actor || !current(v))
        throw Error('weekly_revoked'); who = v; };
    const checkpoint = async () => { const prior = who; if (!prior || !current(prior))
        throw Error('weekly_revoked'); const v = await identity.session(); if (!current(prior) || v.actor !== prior.actor || v.token !== prior.token)
        throw Error('weekly_revoked'); };
    const store = new WeeklyStore(storage, backend, { web: o.web === true, lease });
    c = createWeeklyLessons({ actor, store, randomUUID: makeUUID, initialZone: o.initialZone, active: bound, before, checkpoint, canStart: () => !weeklyWorkspaceBusy() && (o.canStart?.() ?? true), onChange: o.onChange, onStart: () => { flights.add(flight); emit(); }, onSettled: () => { flights.delete(flight); who = null; emit(); o.onSettled?.(); }, rpc: (name, args) => transport(name, args, who) });
    const close = c.close;
    c.close = () => { if (!alive)
        return; alive = false; close(); off(); identity.close(); };
    return c;
}
