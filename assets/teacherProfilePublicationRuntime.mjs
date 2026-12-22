// Generated from teacherProfilePublicationRuntime.ts. Do not edit independently.
import { profileEditorScope } from './teacherProfileEditor.mjs';
import { profileReviewQueueArgs } from './teacherProfileReview.mjs';
import { profilePublicationContextArgs, profilePublicationReceiptArgs, profilePublicationArgs } from './teacherProfilePublication.mjs';
import { profileProposalPublicKey as profilePublicationPublicKey, createProfileProposalSession as createProfilePublicationSession } from './teacherProfileProposalRuntime.mjs';
export { profilePublicationPublicKey, createProfilePublicationSession };
const exact = (v, k) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === k.length && k.every(x => Object.hasOwn(v, x));
const primitive = (v) => {
    const actor = v?.actor, token = v?.token;
    return typeof actor === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(actor) && typeof token === 'string' && token.length > 0 && token.length <= 8000 && /^[A-Za-z0-9._~+\/-]+=*$/.test(token) ? { actor, token } : null;
};
const finite = new Set(['not_authenticated', 'forbidden', 'invalid_profile_publication', 'profile_publication_request_changed', 'profile_review_case_not_found', 'profile_publication_legacy_request', 'profile_review_case_changed', 'profile_review_candidate_inactive', 'profile_review_candidate_changed', 'invalid_scripts', 'profile_publication_apply_failed', 'invalid_profile_revision', 'invalid_url', 'invalid_tags']);
function argumentsFor(name, args, actor) {
    let result;
    if (name === 'teacher_profile_publication_contract') {
        if (args !== undefined && !exact(args, []))
            throw Error();
        return {};
    }
    if (name === 'teacher_profile_review_queue')
        result = profileReviewQueueArgs(actor, args?.p_cursor);
    else if (name === 'teacher_profile_publication_context')
        result = profilePublicationContextArgs(actor, args?.p_case);
    else if (name === 'teacher_profile_publication_receipt')
        result = profilePublicationReceiptArgs(actor, args?.p_case, args?.p_request);
    else if (name === 'publish_teacher_profile_review_case')
        result = profilePublicationArgs(actor, { case_id: args?.p_case, revision: args?.p_revision, proposal_version: args?.p_proposal_version, fingerprint: args?.p_fingerprint, request: args?.p_request });
    else
        throw Error();
    if (!exact(args, Object.keys(result)) || Object.keys(result).some(k => args[k] !== result[k]))
        throw Error();
    return result;
}
// Fixed canonical HTTPS origin and exactly five publication endpoints.
// Original controller token binds Bearer; no SDK RPC or implicit refresh.
export function createProfilePublicationTransport(options = {}) {
    const denied = async (_name, _args, _binding) => { throw Error('profile_publication_client_unavailable'); };
    if (options.preview || options.config?.enabled !== true)
        return denied;
    try {
        profileEditorScope(options.config, options.backendOrigin, options.actor);
    }
    catch {
        return denied;
    }
    const { backendOrigin, actor, apiKey } = options;
    if (!profilePublicationPublicKey(apiKey))
        return denied;
    const { fetch: fetcher, sessionCurrent } = options;
    if (typeof fetcher !== 'function' || typeof sessionCurrent !== 'function')
        return denied;
    return async (name, args, binding) => {
        let who = null, body;
        try {
            if (!exact(binding, ['actor', 'token']))
                throw Error();
            who = primitive(binding);
            if (!who || who.actor !== actor)
                throw Error();
            body = JSON.stringify(argumentsFor(name, args, actor));
        }
        catch {
            throw Error('profile_publication_client_unavailable');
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
            throw Error('profile_publication_client_unavailable');
        }
        const revoke = () => { try {
            options.onInvalidation?.();
        }
        catch { /* Privacy invalidation cannot release the actual chain. */ } };
        let reader, done = false;
        try {
            check();
            if (response?.redirected || !Number.isInteger(response?.status) || response.status < 200 || response.status >= 600)
                throw Error('profile_publication_client_unavailable');
            if (response.status === 401) {
                revoke();
                throw Error('not_authenticated');
            }
            if (response.status === 403) {
                revoke();
                throw Error('forbidden');
            }
            if (!/^application\/json(?:\s*;|$)/i.test(response.headers?.get('content-type') || '') || typeof response.body?.getReader !== 'function')
                throw Error('profile_publication_client_unavailable');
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
                    throw Error('profile_publication_client_unavailable');
                length += part.value.byteLength;
                if (length > 65536)
                    throw Error('profile_publication_client_unavailable');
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
                throw Error('profile_publication_client_unavailable');
            }
            check();
            if (response.status < 200 || response.status >= 300) {
                if (['not_authenticated', 'forbidden'].includes(value?.message))
                    revoke();
                throw Error(finite.has(value?.message) ? value.message : 'profile_publication_client_unavailable');
            }
            return value;
        }
        catch (e) {
            throw Error(finite.has(e?.message) ? e.message : 'profile_publication_client_unavailable');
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
