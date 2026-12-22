// Generated from lessonCancellationOutcomeSubmitRuntime.ts. Do not edit independently.
import { createLessonCancellationOutcomeSubmitter } from './lessonCancellationOutcomeSubmit.mjs';
import { lessonCancellationArgs } from './lessonCancellation.mjs';
import { cancellationActor, cancellationBackend, cancellationFields } from './lessonCancellationJournal.mjs';
import { lessonCancellationPublicKey, createLessonCancellationSession } from './lessonCancellationRecoveryRuntime.mjs';
export { lessonCancellationPublicKey, createLessonCancellationSession };
const primitive = (v) => { const actor = v?.actor, token = v?.token; return typeof actor === 'string' && cancellationActor(actor) && typeof token === 'string' && token.length > 0 && token.length <= 8000 && /^[A-Za-z0-9._~+\/-]+=*$/.test(token) ? { actor, token } : null; };
function argumentsFor(name, value, actor) {
    if (name === 'lesson_cancellation_contract') {
        if (value !== undefined)
            cancellationFields(value, []);
        return {};
    }
    if (name === 'my_lesson_cancellation') {
        const a = cancellationFields(value, ['p_actor', 'p_request', 'p_booking']);
        if (a.p_actor !== actor || !cancellationActor(a.p_request) || !cancellationActor(a.p_booking))
            throw Error();
        return a;
    }
    if (name === 'cancellation_quote') {
        const a = cancellationFields(value, ['p_booking']);
        if (!cancellationActor(a.p_booking))
            throw Error();
        return { p_booking: a.p_booking };
    }
    if (name !== 'cancel_lesson_for_actor')
        throw Error();
    const a = lessonCancellationArgs(value);
    if (a.p_actor !== actor || a.p_role !== 'student')
        throw Error();
    return a;
}
// A distinct SQL47 transport. The prior recovery transport stays read-only.
// Only the exact contract, owner lookup, quote, and one cancellation writer RPC
// are available, and only in explicit isolated config.
export function createLessonCancellationOutcomeSubmitTransport(options = {}) {
    const denied = async () => { throw Error('lesson_cancellation_client_unavailable'); };
    if (options.preview || options.config?.enabled !== true)
        return denied;
    try {
        if (options.config.environment !== 'isolated' || !cancellationActor(options.actor) || cancellationBackend(options.backendOrigin) !== options.backendOrigin)
            return denied;
    }
    catch {
        return denied;
    }
    const { backendOrigin, actor, apiKey } = options;
    if (!lessonCancellationPublicKey(apiKey) || typeof options.fetch !== 'function' || typeof options.sessionCurrent !== 'function' || typeof options.onInvalidation !== 'function')
        return denied;
    return async (name, args, binding) => {
        let who = null, body;
        try {
            who = primitive(cancellationFields(binding, ['actor', 'token']));
            if (!who || who.actor !== actor)
                throw Error();
            body = JSON.stringify(argumentsFor(name, args, actor));
        }
        catch {
            throw Error('lesson_cancellation_client_unavailable');
        }
        const bound = who, check = () => { let ok = false; try {
            ok = options.config.enabled === true && options.config.environment === 'isolated' && options.backendOrigin === backendOrigin && options.actor === actor && options.sessionCurrent({ ...bound }) === true;
        }
        catch { } if (!ok)
            throw Error('not_authenticated'); };
        check();
        let response;
        try {
            response = await options.fetch(backendOrigin + '/rest/v1/rpc/' + name, { method: 'POST', headers: { apikey: apiKey, Authorization: 'Bearer ' + bound.token, 'Content-Type': 'application/json', Accept: 'application/json' }, body, credentials: 'omit', redirect: 'error', cache: 'no-store' });
        }
        catch {
            check();
            throw Error('lesson_cancellation_client_unavailable');
        }
        const revoke = (reason) => { try {
            options.onInvalidation(reason);
        }
        catch { } };
        let reader, done = false;
        try {
            check();
            if (response?.redirected || !Number.isInteger(response?.status) || response.status < 200 || response.status >= 600)
                throw Error('lesson_cancellation_client_unavailable');
            if (response.status === 401) {
                revoke('not_authenticated');
                throw Error('not_authenticated');
            }
            if (response.status === 403) {
                revoke('forbidden');
                throw Error('forbidden');
            }
            if (!/^application\/json(?:\s*;|$)/i.test(response.headers?.get('content-type') || '') || typeof response.body?.getReader !== 'function')
                throw Error('lesson_cancellation_client_unavailable');
            reader = response.body.getReader();
            const chunks = [];
            let length = 0;
            for (;;) {
                const part = await reader.read();
                check();
                if (part.done) {
                    done = true;
                    break;
                }
                if (!(part.value instanceof Uint8Array) || !part.value.length)
                    throw Error('lesson_cancellation_client_unavailable');
                length += part.value.byteLength;
                if (length > 65536)
                    throw Error('lesson_cancellation_client_unavailable');
                chunks.push(part.value);
            }
            const bytes = new Uint8Array(length);
            let at = 0;
            for (const chunk of chunks) {
                bytes.set(chunk, at);
                at += chunk.byteLength;
            }
            let out;
            try {
                out = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
            }
            catch {
                throw Error('lesson_cancellation_client_unavailable');
            }
            check();
            if (response.status < 200 || response.status >= 300) {
                if (['not_authenticated', 'forbidden'].includes(out?.message))
                    revoke(out.message);
                throw Error('lesson_cancellation_client_unavailable');
            }
            return out;
        }
        catch (e) {
            throw Error(['not_authenticated', 'forbidden'].includes(e?.message) ? e.message : 'lesson_cancellation_client_unavailable');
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
export function createLessonCancellationOutcomeSubmitRuntime(options = {}) {
    if (options.preview || options.config?.enabled !== true)
        return createLessonCancellationOutcomeSubmitter({});
    try {
        if (options.config.environment !== 'isolated' || !cancellationActor(options.actor) || cancellationBackend(options.backendOrigin) !== options.backendOrigin)
            return createLessonCancellationOutcomeSubmitter({});
    }
    catch {
        return createLessonCancellationOutcomeSubmitter({});
    }
    const { identity, config, backendOrigin, actor } = options;
    if (!identity || !['session', 'sessionCurrent', 'subscribe', 'invalidate'].every(k => typeof identity[k] === 'function'))
        return createLessonCancellationOutcomeSubmitter({});
    const active = options.active ?? (() => true), visible = options.visible ?? (() => true), scopeCurrent = () => { try {
        return options.config === config && options.backendOrigin === backendOrigin && options.actor === actor && active() === true;
    }
    catch {
        return false;
    } }, boundCurrent = (who) => scopeCurrent() && identity.sessionCurrent(who) === true;
    let client;
    const rpc = createLessonCancellationOutcomeSubmitTransport({ config, backendOrigin, actor, apiKey: options.apiKey, fetch: options.fetch, sessionCurrent: boundCurrent, onInvalidation: (reason) => { try {
            identity.invalidate();
        }
        finally {
            client?.clear(reason);
        } } });
    client = createLessonCancellationOutcomeSubmitter({ config, backendOrigin, actor, journal: options.journal, active: scopeCurrent, visible, onChange: options.onChange, timeoutMs: options.timeoutMs, rpc, session: identity.session, sessionCurrent: boundCurrent, subscribeInvalidation: identity.subscribe });
    return client;
}
