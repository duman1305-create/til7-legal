// Generated from subscriptionPriceReviewRuntime.ts. Do not edit independently.
import { profileEditorScope } from './teacherProfileEditor.mjs';
import { subscriptionPriceReviewArgs } from './subscriptionPriceReview.mjs';
import { profileProposalPublicKey as subscriptionPriceReviewPublicKey, createProfileProposalSession as createSubscriptionPriceReviewSession } from './teacherProfileProposalRuntime.mjs';
export { subscriptionPriceReviewPublicKey, createSubscriptionPriceReviewSession };
const fields = (v, keys) => {
    if (v === null || typeof v !== 'object' || Array.isArray(v) || ![Object.prototype, null].includes(Object.getPrototypeOf(v)))
        throw Error();
    const d = Object.getOwnPropertyDescriptors(v);
    if (Reflect.ownKeys(d).length !== keys.length || !keys.every(k => Object.hasOwn(d, k) && d[k].enumerable && Object.hasOwn(d[k], 'value')))
        throw Error();
    return Object.fromEntries(keys.map(k => [k, d[k].value]));
};
export const subscriptionPriceReviewActor = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const primitive = (v) => {
    const actor = v?.actor, token = v?.token;
    return typeof actor === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(actor) && typeof token === 'string' && token.length > 0 && token.length <= 8000 && /^[A-Za-z0-9._~+\/-]+=*$/.test(token) ? { actor, token } : null;
};
const finite = new Set(['not_authenticated', 'forbidden', 'invalid_subscription_price_review', 'subscription_price_review_inconsistent']);
function argumentsFor(name, args, actor) {
    if (name === 'subscription_price_review_contract') {
        if (args !== undefined)
            fields(args, []);
        return {};
    }
    if (name !== 'my_subscription_preference_price')
        throw Error();
    const input = fields(args, ['p_user', 'p_teacher']), result = subscriptionPriceReviewArgs(actor, input.p_teacher);
    if (Object.keys(result).some(k => input[k] !== result[k]))
        throw Error();
    return result;
}
// Fixed canonical HTTPS origin and exactly two SQL45 price read endpoints.
// Original controller token binds Bearer; no SDK RPC or implicit refresh.
export function createSubscriptionPriceReviewTransport(options = {}) {
    const denied = async (_name, _args, _binding) => { throw Error('subscription_price_review_client_unavailable'); };
    if (options.preview || options.config?.enabled !== true)
        return denied;
    try {
        profileEditorScope(options.config, options.backendOrigin, options.actor);
    }
    catch {
        return denied;
    }
    const { backendOrigin, actor, apiKey } = options;
    if (!subscriptionPriceReviewPublicKey(apiKey))
        return denied;
    const { fetch: fetcher, sessionCurrent } = options;
    if (typeof fetcher !== 'function' || typeof sessionCurrent !== 'function')
        return denied;
    return async (name, args, binding) => {
        let who = null, body;
        try {
            who = primitive(fields(binding, ['actor', 'token']));
            if (!who || who.actor !== actor)
                throw Error();
            body = JSON.stringify(argumentsFor(name, args, actor));
        }
        catch {
            throw Error('subscription_price_review_client_unavailable');
        }
        const bound = who;
        const check = () => { let ok = false; try {
            ok = sessionCurrent({ ...bound }) === true;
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
            throw Error('subscription_price_review_client_unavailable');
        }
        const revoke = () => { try {
            options.onInvalidation?.();
        }
        catch { /* Privacy invalidation cannot release the actual chain. */ } };
        let reader, done = false;
        try {
            check();
            if (response?.redirected || !Number.isInteger(response?.status) || response.status < 200 || response.status >= 600)
                throw Error('subscription_price_review_client_unavailable');
            if (response.status === 401) {
                revoke();
                throw Error('not_authenticated');
            }
            if (response.status === 403) {
                revoke();
                throw Error('forbidden');
            }
            if (!/^application\/json(?:\s*;|$)/i.test(response.headers?.get('content-type') || '') || typeof response.body?.getReader !== 'function')
                throw Error('subscription_price_review_client_unavailable');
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
                    throw Error('subscription_price_review_client_unavailable');
                length += part.value.byteLength;
                if (length > 65536)
                    throw Error('subscription_price_review_client_unavailable');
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
                throw Error('subscription_price_review_client_unavailable');
            }
            check();
            if (response.status < 200 || response.status >= 300) {
                if (['not_authenticated', 'forbidden'].includes(value?.message))
                    revoke();
                throw Error(finite.has(value?.message) ? value.message : 'subscription_price_review_client_unavailable');
            }
            return value;
        }
        catch (e) {
            throw Error(finite.has(e?.message) ? e.message : 'subscription_price_review_client_unavailable');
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
