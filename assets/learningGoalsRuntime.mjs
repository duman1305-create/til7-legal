// Generated from learningGoalsRuntime.ts. Do not edit independently.
import { createLearningGoals } from './learningGoals.mjs';
import { lessonCancellationPublicKey } from './lessonCancellationRecoveryRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { goalID, goalExact, parseGoalRecord, goalClone } from './learningGoalsProtocol.mjs';
const leases = new Set();
export async function nativeGoalsLease(key, run) { if (leases.has(key))
    throw Error('goal_busy_elsewhere'); leases.add(key); try {
    return await run();
}
finally {
    leases.delete(key);
} }
export function createGoalsStore(storage, lease, actor, backend) {
    const key = 'til7.learning-goals.v1:' + encodeURIComponent(backend) + ':' + actor;
    if (!storage || !['getItem', 'setItem', 'removeItem'].every(n => typeof storage[n] === 'function') || typeof lease !== 'function')
        throw Error('goal_storage_invalid');
    return { run: async (fn) => lease(key, async () => fn({ get: async () => { const text = await storage.getItem(key); if (text === null)
                return null; if (typeof text !== 'string' || text.length > 1500)
                throw Error('goal_storage_invalid'); let value; try {
                value = JSON.parse(text);
            }
            catch {
                throw Error('goal_storage_invalid');
            } return parseGoalRecord(value, actor, backend); }, put: async (value) => { const r = parseGoalRecord(value, actor, backend); await storage.setItem(key, JSON.stringify(r)); }, remove: async () => storage.removeItem(key) })) };
}
const endpoints = ['learning_goals_contract', 'my_learning_goals', 'my_learning_goal', 'my_learning_goal_request', 'change_learning_goal', 'close_learning_goal_request'];
function checkArgs(name, a, actor, backend) {
    if (name === 'learning_goals_contract') {
        if (!goalExact(a, []))
            throw Error();
        return;
    }
    if (name === 'my_learning_goals') {
        if (!goalExact(a, ['p_user', 'p_before_time', 'p_before_id']) || a.p_user !== actor || (a.p_before_id === null) !== (a.p_before_time === null) || a.p_before_id !== null && !goalID(a.p_before_id))
            throw Error();
        return;
    }
    if (name === 'my_learning_goal') {
        if (!goalExact(a, ['p_user', 'p_goal', 'p_anchor', 'p_before']) || a.p_user !== actor || !goalID(a.p_goal))
            throw Error();
        return;
    }
    const keys = ['p_user', 'p_request', 'p_goal', 'p_action', 'p_expected'];
    if (name === 'change_learning_goal')
        keys.push('p_form');
    if (!goalExact(a, keys) || a.p_user !== actor)
        throw Error();
    parseGoalRecord({ version: 1, actor, backend, goal: a.p_goal, request: a.p_request, action: a.p_action, expected: a.p_expected }, actor, backend);
}
export function createGoalsTransport({ actor, backendOrigin, apiKey, fetch: fetcher, active = () => true, sessionCurrent, onInvalidation = () => { } }) {
    return async (name, args, who) => {
        if (!endpoints.includes(name) || !goalID(who?.actor) || who.actor !== actor || typeof who.token !== 'string' || !who.token || who.token.length > 8000 || !/^[A-Za-z0-9._~+\/-]+=*$/.test(who.token) || !lessonCancellationPublicKey(apiKey) || cancellationBackend(backendOrigin) !== backendOrigin || typeof sessionCurrent !== 'function')
            throw Error('goal_unavailable');
        try {
            checkArgs(name, args, actor, backendOrigin);
        }
        catch {
            throw Error('goal_unavailable');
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
                throw Error('goal_unavailable');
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
                if (length > 131072)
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
                throw Error('goal_unavailable');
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
export function createLearningGoalsRuntime(options = {}) {
    const { config, actor, backendOrigin, apiKey } = options;
    const current = () => { try {
        return options.config === config && config?.enabled === true && config.environment === 'isolated' && options.actor === actor && options.backendOrigin === backendOrigin && options.apiKey === apiKey && lessonCancellationPublicKey(apiKey) && (options.sourceCurrent?.() ?? true) === true && (options.active?.() ?? true) === true && (options.visible?.() ?? true) === true;
    }
    catch {
        return false;
    } };
    return createLearningGoals({ ...options, active: current, resolve: () => { const r = options.resolve(); if (typeof r.fetch !== 'function' || typeof r.uuid !== 'function')
            throw Error(); const journal = createGoalsStore(r.storage, r.lease, actor, backendOrigin); let invalidate = () => { }, binding = (_who) => false; return { auth: r.auth, uuid: r.uuid, journal, bindInvalidation: (fn) => invalidate = fn, bindSessionCurrent: (fn) => binding = fn, send: createGoalsTransport({ actor, backendOrigin, apiKey, fetch: r.fetch, active: current, sessionCurrent: (who) => binding(who), onInvalidation: () => invalidate() }) }; } });
}
