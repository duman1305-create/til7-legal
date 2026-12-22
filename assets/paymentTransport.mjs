// Generated from paymentTransport.ts. Do not edit independently.
import { paymentUUID } from './paymentRecovery.mjs';
export function paymentScope(config) { if (config?.enabled !== true)
    return null; let url; try {
    url = new URL(config.apiOrigin);
}
catch {
    throw Error('invalid_payment_config');
} if (config.environment !== 'isolated' || url.protocol !== 'https:' || url.origin !== config.apiOrigin || url.username || url.password)
    throw Error('invalid_payment_config'); return 'isolated:' + url.origin; }
export function createPaymentTransport({ origin, actor, session, fetcher = fetch, timeoutMs = 15000 }) {
    if (paymentScope({ enabled: true, environment: 'isolated', apiOrigin: origin }) === null || paymentUUID(actor) !== actor || !Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 15000)
        throw Error('invalid_payment_config');
    async function call(path, input, signal, limit = 8192) {
        const abort = new AbortController();
        let rejectStop = () => { };
        const stopped = new Promise((_, reject) => { rejectStop = reject; });
        void stopped.catch(() => { });
        const stop = () => { abort.abort(); rejectStop(Error('payment_result_unknown')); };
        signal.addEventListener('abort', stop, { once: true });
        if (signal.aborted)
            stop();
        const timer = setTimeout(stop, timeoutMs), wait = (p) => Promise.race([p, stopped]);
        const check = () => { if (abort.signal.aborted)
            throw Error('payment_result_unknown'); };
        try {
            const before = await wait(session());
            check();
            if (!before || paymentUUID(before.actor) !== actor || typeof before.token !== 'string' || !before.token || before.token.length > 8192 || !/^[A-Za-z0-9._~+\/-]+=*$/.test(before.token))
                throw Error('not_authenticated');
            const response = await wait(fetcher(origin + '/payments/' + path, { method: 'POST', body: JSON.stringify(input), headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + before.token }, signal: abort.signal, credentials: 'omit', cache: 'no-store', redirect: 'error' }));
            check();
            if (!response.ok || !/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type') || '') || !response.body)
                throw Error('payment_result_unknown');
            const reader = response.body.getReader(), decoder = new TextDecoder('utf-8', { fatal: true });
            let size = 0, text = '';
            try {
                for (;;) {
                    check();
                    const { done, value } = await wait(reader.read());
                    check();
                    if (done)
                        break;
                    size += value.byteLength;
                    if (size > limit)
                        throw Error('payment_response_invalid');
                    text += decoder.decode(value, { stream: true });
                }
                text += decoder.decode();
            }
            finally {
                void reader.cancel().catch(() => { });
                reader.releaseLock();
            }
            const after = await wait(session());
            check();
            if (!after || paymentUUID(after.actor) !== actor || after.token !== before.token)
                throw Error('not_authenticated');
            return JSON.parse(text);
        }
        finally {
            clearTimeout(timer);
            signal.removeEventListener('abort', stop);
        }
    }
    return { prepare: (request, amount, signal) => call('prepare', { request_id: request, amount_minor: amount }, signal), checkout: (request, amount, provider, signal) => call('checkout', { request_id: request, amount_minor: amount, provider }, signal), lookup: (request, signal) => call('lookup', { request_id: request }, signal), history: (before, signal) => call('history', { before }, signal, 16384) };
}
