// Generated from goalCheckinRuntime.ts. Do not edit independently.
import { createGoalCheckins } from './goalCheckins.mjs';
import { lessonCancellationPublicKey } from './lessonCancellationRecoveryRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { nativeGoalsLease } from './learningGoalsRuntime.mjs';
import { goalID, goalExact, goalClone } from './learningGoalsProtocol.mjs';
import { parseCheckinRecord, checkinForm } from './goalCheckinProtocol.mjs';
export function createCheckinStore(storage, lease, actor, backend) {
    const key = 'til7.goal-checkins.v1:' + encodeURIComponent(backend) + ':' + actor;
    if (!storage || !['getItem', 'setItem', 'removeItem'].every(n => typeof storage[n] === 'function') || typeof lease !== 'function')
        throw Error('checkin_storage_invalid');
    return { run: async (fn) => lease(key, async () => fn({ get: async () => { const text = await storage.getItem(key); if (text === null)
                return null; if (typeof text !== 'string' || text.length > 1500)
                throw Error('checkin_storage_invalid'); let v; try {
                v = JSON.parse(text);
            }
            catch {
                throw Error('checkin_storage_invalid');
            } return parseCheckinRecord(v, actor, backend); }, put: async (v) => storage.setItem(key, JSON.stringify(parseCheckinRecord(v, actor, backend))), remove: async () => storage.removeItem(key) })) };
}
const endpoints = ['goal_checkins_contract', 'my_goal_checkins', 'my_goal_checkin_request', 'add_goal_checkin', 'close_goal_checkin_request'];
function checkinArgs(name, a, actor, backend) {
    if (name === 'goal_checkins_contract') {
        if (!goalExact(a, []))
            throw Error();
        return;
    }
    if (name === 'my_goal_checkins') {
        if (!goalExact(a, ['p_user', 'p_goal', 'p_before_time', 'p_before_id']) || a.p_user !== actor || !goalID(a.p_goal) || (a.p_before_id === null) !== (a.p_before_time === null) || a.p_before_id !== null && !goalID(a.p_before_id))
            throw Error();
        return;
    }
    const keys = ['p_user', 'p_request', 'p_goal', 'p_source_version'];
    if (name === 'add_goal_checkin')
        keys.push('p_form');
    if (!goalExact(a, keys) || a.p_user !== actor)
        throw Error();
    parseCheckinRecord({ version: 1, actor, backend, goal: a.p_goal, request: a.p_request, source_version: a.p_source_version }, actor, backend);
    if (name === 'add_goal_checkin')
        checkinForm(a.p_form);
}
export function createCheckinTransport({ actor, backendOrigin, apiKey, fetch: fetcher, active = () => true, sessionCurrent, onInvalidation = () => { } }) {
    return async (name, args, who) => {
        if (!endpoints.includes(name) || !goalID(who?.actor) || who.actor !== actor || typeof who.token !== 'string' || !who.token || who.token.length > 8000 || !/^[A-Za-z0-9._~+\/-]+=*$/.test(who.token) || !lessonCancellationPublicKey(apiKey) || cancellationBackend(backendOrigin) !== backendOrigin || typeof sessionCurrent !== 'function')
            throw Error('checkin_unavailable');
        try {
            checkinArgs(name, args, actor, backendOrigin);
        }
        catch {
            throw Error('checkin_unavailable');
        }
        const bound = { actor, token: who.token }, body = JSON.stringify(goalClone(args)), check = () => { if (active() !== true || sessionCurrent({ ...bound }) !== true)
            throw Error('forbidden'); };
        check();
        const response = await fetcher(backendOrigin + '/rest/v1/rpc/' + name, { method: 'POST', headers: { apikey: apiKey, Authorization: 'Bearer ' + bound.token, 'Content-Type': 'application/json', Accept: 'application/json' }, body, credentials: 'omit', redirect: 'error', cache: 'no-store' });
        let reader, finished = false, length = 0;
        const chunks = [];
        try {
            check();
            if (response?.status === 401 || response?.status === 403) {
                onInvalidation();
                throw Error('forbidden');
            }
            if (response?.redirected || !Number.isInteger(response?.status) || response.status < 200 || response.status >= 600 || !/^application\/json(?:\s*;|$)/i.test(response.headers?.get('content-type') ?? '') || typeof response.body?.getReader !== 'function')
                throw Error('checkin_unavailable');
            reader = response.body.getReader();
            for (;;) {
                check();
                const part = await reader.read();
                check();
                if (part.done) {
                    finished = true;
                    break;
                }
                if (!(part.value instanceof Uint8Array))
                    throw Error();
                length += part.value.length;
                if (length > 262144)
                    throw Error();
                chunks.push(part.value);
            }
            const bytes = new Uint8Array(length);
            let at = 0;
            for (const c of chunks) {
                bytes.set(c, at);
                at += c.length;
            }
            const value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
            if (response.status < 200 || response.status >= 300)
                throw Error('checkin_unavailable');
            check();
            return value;
        }
        finally {
            if (!finished)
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
export function createGoalCheckinsRuntime(options = {}) {
    const { config, actor, backendOrigin, apiKey, goal } = options;
    const current = () => { try {
        return options.config === config && config?.enabled === true && config.environment === 'isolated' && goalID(goal) && options.actor === actor && options.goal === goal && options.backendOrigin === backendOrigin && options.apiKey === apiKey && lessonCancellationPublicKey(apiKey) && (options.sourceCurrent?.() ?? true) === true && (options.active?.() ?? true) === true && (options.visible?.() ?? true) === true;
    }
    catch {
        return false;
    } };
    return createGoalCheckins({ ...options, active: current, resolve: () => { const r = options.resolve(); if (typeof r.fetch !== 'function' || typeof r.uuid !== 'function')
            throw Error(); const journal = createCheckinStore(r.storage, r.lease ?? nativeGoalsLease, actor, backendOrigin); let invalidate = () => { }, binding = (_who) => false; return { auth: r.auth, uuid: r.uuid, journal, bindInvalidation: (fn) => invalidate = fn, bindSessionCurrent: (fn) => binding = fn, send: createCheckinTransport({ actor, backendOrigin, apiKey, fetch: r.fetch, active: current, sessionCurrent: (who) => binding(who), onInvalidation: () => invalidate() }) }; } });
}
