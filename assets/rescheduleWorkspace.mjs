// Derived from Native rescheduleWorkspace.ts; regenerate, do not edit.
import { createRescheduler } from './rescheduleCore.mjs';
import { RescheduleStore, nativeRescheduleLease } from './rescheduleStore.mjs';
import { uuid, date, validOperation, reschedulePlain } from './rescheduleProtocol.mjs';
import { cancellationBackend, cancellationFields } from './lessonCancellationJournal.mjs';
import { createProfileProposalSession, profileProposalPublicKey } from './teacherProfileProposalRuntime.mjs';
const refused = new Set(['slot_unavailable', 'reschedule_pending', 'reschedule_changed', 'reschedule_cutoff', 'not_reschedulable', 'invalid_decision', 'no_teacher_overlap', 'no_student_overlap']);
export function rescheduleArgs(name, input, actor, booking) {
    const a = reschedulePlain(input);
    if (['request_reschedule', 'respond_reschedule'].includes(name)) {
        if (!validOperation({ name, args: a }, actor, booking))
            throw Error();
    }
    else if (name === 'my_reschedules')
        cancellationFields(a, ['p_booking', 'p_actor']);
    else if (name === 'reschedule_slots') {
        cancellationFields(a, ['p_booking', 'p_actor', 'p_from', 'p_to']);
        if (!date(a.p_from) || !date(a.p_to) || Date.parse(a.p_to) <= Date.parse(a.p_from) || Date.parse(a.p_to) - Date.parse(a.p_from) > 7 * 86400000)
            throw Error();
    }
    else
        throw Error();
    if (a.p_actor !== actor || a.p_booking !== booking)
        throw Error();
    return a;
}
export function createRescheduleTransport(o = {}) {
    let backend;
    const deny = async () => { throw Error('reschedule_unavailable'); };
    try {
        backend = cancellationBackend(o.backendOrigin);
        if (o.preview || o.config?.enabled !== true || o.config.environment !== 'isolated' || !uuid.test(o.actor) || !uuid.test(o.booking) || !profileProposalPublicKey(o.apiKey) || typeof o.fetch !== 'function' || typeof o.current !== 'function')
            return deny;
    }
    catch {
        return deny;
    }
    const actor = o.actor, booking = o.booking, key = o.apiKey, fetcher = o.fetch, flag = o.config;
    return async (name, args, who) => {
        let body;
        try {
            cancellationFields(who, ['actor', 'token']);
            if (who.actor !== actor || typeof who.token !== 'string' || who.token.length > 8000 || !/^[A-Za-z0-9._~+\/-]+=*$/.test(who.token))
                throw Error();
            body = JSON.stringify(rescheduleArgs(name, args, actor, booking));
            if (body.length > 32000)
                throw Error();
        }
        catch {
            throw Error('reschedule_unavailable');
        }
        const check = () => {
            if (o.config !== flag || flag.enabled !== true || flag.environment !== 'isolated' || o.backendOrigin !== backend || o.apiKey !== key || o.current(who) !== true)
                throw Error('reschedule_revoked');
        };
        check();
        let response;
        try {
            response = await fetcher(backend + '/rest/v1/rpc/' + name, { method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + who.token, 'Content-Type': 'application/json', Accept: 'application/json' }, body, credentials: 'omit', redirect: 'error', cache: 'no-store' });
        }
        catch {
            throw Error('reschedule_unavailable');
        }
        let reader, done = false, known = '';
        try {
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
            throw Error(known || 'reschedule_unavailable');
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
const flights = new Set(), listeners = new Set(), emit = () => {
    for (const f of [...listeners])
        try {
            f();
        }
        catch { }
};
export const rescheduleWorkspaceBusy = () => flights.size > 0;
export const rescheduleWorkspaceRetired = () => [...flights].some(f => f.retired);
export const subscribeRescheduleWorkspace = (f) => { listeners.add(f); return () => { listeners.delete(f); }; };
export function createRescheduleWorkspace(o = {}) {
    const disabled = () => { const c = createRescheduler({ actor: o.actor || '', booking: o.booking || '', store: null, randomUUID: () => '', rpc: async () => { throw Error(); }, active: () => false }); c.state.error = 'reschedule_unavailable'; return c; };
    const flag = o.config, backend = o.backendOrigin, key = o.apiKey, actor = o.actor, booking = o.booking;
    try {
        if (o.preview || flag?.enabled !== true || flag.environment !== 'isolated' || cancellationBackend(backend) !== backend || !uuid.test(actor) || !uuid.test(booking) || !profileProposalPublicKey(key))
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
    const client = ports?.client, auth = client?.auth, get = auth?.getSession, sub = auth?.onAuthStateChange, sdk = client?.rpc, fetcher = ports?.fetch, storage = ports?.storage, read = storage?.getItem, write = storage?.setItem, remove = storage?.removeItem, lease = ports?.lease, random = ports?.uuid;
    if (!client || typeof get !== 'function' || typeof sub !== 'function' || typeof fetcher !== 'function' || typeof read !== 'function' || typeof write !== 'function' || typeof remove !== 'function' || typeof random !== 'function' || o.web && typeof lease !== 'function')
        return disabled();
    let alive = true, who = null, c;
    const flight = { retired: false };
    const active = () => {
        try {
            return alive && o.config === flag && flag.enabled === true && flag.environment === 'isolated' && o.backendOrigin === backend && o.apiKey === key && (o.active?.() ?? true) === true && (o.visible?.() ?? true) === true && o.resolve() === ports && ports.client === client && client.auth === auth && auth.getSession === get && auth.onAuthStateChange === sub && client.rpc === sdk && ports.fetch === fetcher && ports.storage === storage && storage.getItem === read && storage.setItem === write && storage.removeItem === remove && ports.lease === lease && ports.uuid === random;
        }
        catch {
            return false;
        }
    };
    const identity = createProfileProposalSession(auth, active), off = identity.subscribe(() => { who = null; c?.invalidate(); });
    const transport = createRescheduleTransport({ config: flag, backendOrigin: backend, apiKey: key, actor, booking, fetch: fetcher, current: (v) => active() && identity.sessionCurrent(v), invalidate: () => identity.invalidate() });
    const store = new RescheduleStore(storage, backend, { web: !!o.web, lease: lease || nativeRescheduleLease });
    c = createRescheduler({ actor, booking, store, randomUUID: random, web: !!o.web, active, onChange: o.onChange,
        canStart: () => !rescheduleWorkspaceBusy() && (o.canStart?.() ?? true) === true,
        before: async () => {
            who = null;
            const s = await identity.session();
            if (!active() || s.actor !== actor || !identity.sessionCurrent(s))
                throw Error('reschedule_revoked');
            who = s;
        },
        checkpoint: async () => {
            const prev = who;
            if (!prev || !active() || !identity.sessionCurrent(prev))
                throw Error('reschedule_revoked');
            const s = await identity.session();
            if (!active() || !identity.sessionCurrent(prev) || s.actor !== prev.actor || s.token !== prev.token)
                throw Error('reschedule_revoked');
        },
        rpc: (n, a) => transport(n, a, who), onStart: () => { flights.add(flight); emit(); }, onSettled: () => { flights.delete(flight); who = null; emit(); o.onSettled?.(); } });
    const close = c.close;
    c.close = () => {
        if (!alive)
            return;
        alive = false;
        if (flights.has(flight)) {
            flight.retired = true;
            emit();
        }
        close();
        off();
        identity.close();
    };
    return c;
}
