// Generated from lessonCancellationRecoveryRuntime.ts. Do not edit independently.
import { createLessonCancellationRecovery } from './lessonCancellationRecovery.mjs';
import { cancellationBackend, cancellationActor, cancellationFields } from './lessonCancellationJournal.mjs';
import { profileProposalPublicKey as lessonCancellationPublicKey, createProfileProposalSession as createLessonCancellationSession } from './teacherProfileProposalRuntime.mjs';
export { lessonCancellationPublicKey, createLessonCancellationSession };
export const lessonCancellationActor = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const primitive = (v) => {
    const actor = v?.actor, token = v?.token;
    return typeof actor === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(actor) && typeof token === 'string' && token.length > 0 && token.length <= 8000 && /^[A-Za-z0-9._~+\/-]+=*$/.test(token) ? { actor, token } : null;
};
const finite = new Set(['not_authenticated', 'forbidden', 'invalid_cancellation_request']);
function argumentsFor(name, args, actor, allowCurrentQuote = false) {
    if (name === 'lesson_cancellation_contract') {
        if (args !== undefined)
            cancellationFields(args, []);
        return {};
    }
    if (name === 'cancellation_quote' && allowCurrentQuote) {
        const a = cancellationFields(args, ['p_booking']);
        if (!cancellationActor(a.p_booking))
            throw Error();
        a.p_booking = a.p_booking.toLowerCase();
        return a;
    }
    if (name !== 'my_lesson_cancellation')
        throw Error();
    const a = cancellationFields(args, ['p_actor', 'p_request', 'p_booking']);
    if (a.p_actor !== actor || !cancellationActor(a.p_request) || !cancellationActor(a.p_booking))
        throw Error();
    return a;
}
// Fixed canonical HTTPS origin and read-only cancellation endpoints. The current
// quote RPC is opt-in for the separate SQL47 outcome flow; legacy recovery stays
// restricted to its original contract + owner-bound receipt pair.
export function createLessonCancellationTransport(options = {}) {
    const denied = async (_name, _args, _binding) => { throw Error('lesson_cancellation_client_unavailable'); };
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
    if (!lessonCancellationPublicKey(apiKey))
        return denied;
    if (typeof options.onInvalidation !== 'function')
        return denied;
    const { fetch: fetcher, sessionCurrent } = options;
    if (typeof fetcher !== 'function' || typeof sessionCurrent !== 'function')
        return denied;
    return async (name, args, binding) => {
        let who = null, body;
        try {
            who = primitive(cancellationFields(binding, ['actor', 'token']));
            if (!who || who.actor !== actor)
                throw Error();
            body = JSON.stringify(argumentsFor(name, args, actor, options.allowCurrentQuote === true));
        }
        catch {
            throw Error('lesson_cancellation_client_unavailable');
        }
        const bound = who;
        const check = () => { let ok = false; try {
            ok = options.config.enabled === true && options.config.environment === 'isolated' && options.backendOrigin === backendOrigin && options.actor === actor && sessionCurrent({ ...bound }) === true;
        }
        catch { } if (!ok)
            throw Error('not_authenticated'); };
        check();
        let response;
        try {
            response = await fetcher(backendOrigin + '/rest/v1/rpc/' + name, { method: 'POST', headers: { apikey: apiKey, Authorization: 'Bearer ' + bound.token, 'Content-Type': 'application/json', Accept: 'application/json' }, body, credentials: 'omit', redirect: 'error', cache: 'no-store' });
        }
        catch {
            check();
            throw Error('lesson_cancellation_client_unavailable');
        }
        const revoke = (reason) => { try {
            options.onInvalidation(reason);
        }
        catch { /* Privacy invalidation cannot release the actual chain. */ } };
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
            let value;
            try {
                value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
            }
            catch {
                throw Error('lesson_cancellation_client_unavailable');
            }
            check();
            if (response.status < 200 || response.status >= 300) {
                if (['not_authenticated', 'forbidden'].includes(value?.message))
                    revoke(value.message);
                throw Error(finite.has(value?.message) ? value.message : 'lesson_cancellation_client_unavailable');
            }
            return value;
        }
        catch (e) {
            throw Error(finite.has(e?.message) ? e.message : 'lesson_cancellation_client_unavailable');
        }
        finally {
            // Await actual stream cancellation, rather than racing a timer and freeing
            // the controller's lease while the body remains unresolved.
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
// The enabled composition always wires synchronous HTTP revocation to the
// controller, even while body.cancel is pending. The caller owns identity.close.
export function createLessonCancellationReadRuntime(options = {}) {
    if (options.preview || options.config?.enabled !== true)
        return createLessonCancellationRecovery({});
    try {
        if (options.config.environment !== 'isolated' || !cancellationActor(options.actor) || cancellationBackend(options.backendOrigin) !== options.backendOrigin)
            return createLessonCancellationRecovery({});
    }
    catch {
        return createLessonCancellationRecovery({});
    }
    const { identity, config, backendOrigin, actor } = options;
    if (!identity || !['session', 'sessionCurrent', 'subscribe', 'invalidate'].every(k => typeof identity[k] === 'function'))
        return createLessonCancellationRecovery({});
    const active = options.active ?? (() => true), visible = options.visible ?? (() => true);
    const scopeCurrent = () => { try {
        return options.config === config && options.backendOrigin === backendOrigin && options.actor === actor && active() === true;
    }
    catch {
        return false;
    } };
    const boundCurrent = (who) => scopeCurrent() && identity.sessionCurrent(who) === true;
    let client;
    const rpc = createLessonCancellationTransport({ config, backendOrigin, actor, apiKey: options.apiKey, fetch: options.fetch, sessionCurrent: boundCurrent, onInvalidation: (reason) => { try {
            identity.invalidate();
        }
        finally {
            client?.clear(true, reason);
        } } });
    client = createLessonCancellationRecovery({ config, backendOrigin, actor, journal: options.journal, active: scopeCurrent, visible, onChange: options.onChange, onInvalidation: options.onInvalidation, timeoutMs: options.timeoutMs, rpc, session: identity.session, sessionCurrent: boundCurrent, subscribeInvalidation: identity.subscribe });
    return client;
}
