// Generated from teacherProfileProposalRuntime.ts. Do not edit independently.
import { profileEditorScope } from './teacherProfileEditor.mjs';
import { profileReviewReadArgs, profileReviewReceiptArgs, profileReviewSubmitArgs } from './teacherProfileReview.mjs';
import { profileReviewCaseFeedbackArgs } from './teacherProfileReviewCase.mjs';
const exact = (v, k) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === k.length && k.every(x => Object.hasOwn(v, x));
const primitive = (v) => {
    const actor = v?.actor, token = v?.token;
    return typeof actor === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(actor) && typeof token === 'string' && token.length > 0 && token.length <= 8000 && /^[A-Za-z0-9._~+\/-]+=*$/.test(token) ? { actor, token } : null;
};
const snapshot = (v) => { try {
    return primitive({ actor: v?.user?.id, token: v?.access_token });
}
catch {
    return null;
} };
const equal = (a, b) => a?.actor === b?.actor && a?.token === b?.token;
export function profileProposalPublicKey(v) {
    if (typeof v !== 'string' || v.length > 8000)
        return false;
    if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(v))
        return true;
    try {
        const parts = v.split('.');
        if (parts.length !== 3 || !parts.every((x) => /^[A-Za-z0-9_-]+$/.test(x)) || parts[1].length % 4 === 1)
            return false;
        // Only the declared ASCII role is inspected, not the JWT signature. Decode
        // bounded base64url locally: Hermes need not provide a browser atob global.
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
        let bits = 0, value = 0, raw = '';
        for (const c of parts[1]) {
            value = (value << 6) | alphabet.indexOf(c);
            bits += 6;
            if (bits >= 8) {
                bits -= 8;
                raw += String.fromCharCode((value >> bits) & 255);
            }
        }
        if (bits && (value & ((1 << bits) - 1)))
            return false;
        return JSON.parse(raw).role === 'anon';
    }
    catch {
        return false;
    }
}
// The SDK only supplies identity. No SDK RPC, refresh, retry or async work in
// its event callback. Late session reads cannot overwrite a newer event.
export function createProfileProposalSession(auth, allowed = () => true) {
    if (typeof auth?.getSession !== 'function' || typeof auth?.onAuthStateChange !== 'function')
        throw Error('not_authenticated');
    let alive = true, revision = 0, notifying = false, current = null;
    const listeners = new Set();
    const usable = () => { try {
        return alive && allowed() === true;
    }
    catch {
        return false;
    } };
    const notify = () => { if (notifying)
        return; notifying = true; try {
        for (const fn of [...listeners]) {
            if (!alive)
                break;
            try {
                fn();
            }
            catch { /* One observer cannot interrupt Auth or other observers. */ }
        }
    }
    finally {
        notifying = false;
    } };
    const sub = auth.onAuthStateChange((_event, value) => { if (!alive)
        return; revision++; current = snapshot(value); notify(); });
    return {
        sessionCurrent(v) { const p = primitive(v); return usable() && p !== null && current !== null && equal(current, p); },
        async session() {
            if (!usable())
                throw Error('not_authenticated');
            const began = revision;
            let result;
            try {
                result = await auth.getSession();
            }
            catch {
                if (alive && revision === began) {
                    revision++;
                    current = null;
                    notify();
                }
                throw Error('not_authenticated');
            }
            if (!usable() || revision !== began)
                throw Error('not_authenticated');
            let next = null;
            try {
                next = result?.error ? null : snapshot(result?.data?.session);
            }
            catch { }
            if (!next) {
                revision++;
                current = null;
                notify();
                throw Error('not_authenticated');
            }
            if (current && !equal(current, next)) {
                revision++;
                current = next;
                notify();
                throw Error('not_authenticated');
            }
            if (!current) {
                revision++;
                current = next;
            }
            return { ...next };
        },
        subscribe(fn) { if (!alive)
            return () => { }; listeners.add(fn); return () => { listeners.delete(fn); }; },
        invalidate() { if (!alive)
            return; revision++; current = null; notify(); },
        close() { if (!alive)
            return; alive = false; revision++; current = null; listeners.clear(); try {
            sub?.data?.subscription?.unsubscribe();
        }
        catch { /* Identity is already revoked. */ } }
    };
}
const finite = new Set(['not_authenticated', 'forbidden', 'profile_review_changed', 'profile_review_locked', 'profile_review_pending', 'profile_review_legacy_request', 'invalid_scripts', 'invalid_profile_revision', 'invalid_url']);
function argumentsFor(name, args, actor) {
    let result;
    if (name === 'teacher_profile_review_contract' || name === 'teacher_profile_review_case_contract') {
        if (args !== undefined && !exact(args, []))
            throw Error();
        return {};
    }
    if (name === 'my_teacher_profile_review')
        result = profileReviewReadArgs(actor);
    else if (name === 'my_teacher_profile_review_feedback')
        result = profileReviewCaseFeedbackArgs(actor, args?.p_request);
    else if (name === 'my_teacher_profile_review_receipt') {
        const expected = args?.p_expected_version === null && args?.p_expected_head === null && args?.p_expected_form === null ? undefined : { head: args?.p_expected_head, version: args?.p_expected_version, form: args?.p_expected_form };
        result = profileReviewReceiptArgs(actor, args?.p_request, expected);
    }
    else if (name === 'submit_teacher_profile_review')
        result = profileReviewSubmitArgs(actor, { head: args?.p_head, version: args?.p_version, id: args?.p_request, form: args?.p_form });
    else
        throw Error();
    if (!exact(args, Object.keys(result)) || Object.keys(result).some(k => JSON.stringify(args[k]) !== JSON.stringify(result[k])))
        throw Error();
    return result;
}
// Fixed HTTPS origin, six proposal-only endpoints, and the primitive binding
// passed by the controller. It never asks a shared SDK for a replacement token.
export function createProfileProposalTransport(options = {}) {
    const denied = async (_name, _args, _binding) => { throw Error('profile_proposal_unavailable'); };
    if (options.preview || options.config?.enabled !== true)
        return denied;
    try {
        profileEditorScope(options.config, options.backendOrigin, options.actor);
    }
    catch {
        return denied;
    }
    const { backendOrigin, actor, apiKey } = options;
    if (!profileProposalPublicKey(apiKey))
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
            throw Error('profile_proposal_unavailable');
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
            throw Error('profile_proposal_unavailable');
        }
        const revoke = () => { try {
            options.onInvalidation?.();
        }
        catch { /* Privacy invalidation cannot release the actual chain. */ } };
        let reader, done = false;
        try {
            check();
            if (response?.redirected || !Number.isInteger(response?.status) || response.status < 200 || response.status >= 600)
                throw Error('profile_proposal_unavailable');
            if (response.status === 401) {
                revoke();
                throw Error('not_authenticated');
            }
            if (response.status === 403) {
                revoke();
                throw Error('forbidden');
            }
            if (!/^application\/json(?:\s*;|$)/i.test(response.headers?.get('content-type') || '') || typeof response.body?.getReader !== 'function')
                throw Error('profile_proposal_unavailable');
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
                    throw Error('profile_proposal_unavailable');
                length += part.value.byteLength;
                if (length > 65536)
                    throw Error('profile_proposal_unavailable');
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
                throw Error('profile_proposal_unavailable');
            }
            check();
            if (response.status < 200 || response.status >= 300) {
                if (['not_authenticated', 'forbidden'].includes(value?.message))
                    revoke();
                throw Error(finite.has(value?.message) ? value.message : 'profile_proposal_unavailable');
            }
            return value;
        }
        catch (e) {
            throw Error(finite.has(e?.message) ? e.message : 'profile_proposal_unavailable');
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
