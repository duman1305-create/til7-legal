// Generated from paymentCheckout.ts. Do not edit independently.
// Shared App/Web Alipay / WeChat Pay checkout controller (isolated; default off).
// One checkout = one request id. Any unknown result keeps that id, and "retry" sends the SAME id/amount/provider,
// so the server returns the same intent instead of creating a second one. Payment success is never inferred on
// the client: only the owner's server record (lookup) says credited / closed / failed / expired.
import { paymentUUID, parsePaymentIntent } from './paymentRecovery.mjs';
import { paymentScope } from './paymentTransport.mjs';
export const CHECKOUT_PROVIDERS = ['alipay', 'wechatpay'];
const exact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v, k));
// Accepts only the payment-code shapes the two providers issue (Alipay production/sandbox QR hosts, WeChat Native code_url).
export function checkoutCodeValid(provider, code) {
    if (typeof code !== 'string' || code.length > 200)
        return false;
    return provider === 'alipay' ? /^https:\/\/qr\.alipay(dev)?\.com\/[A-Za-z0-9]{1,120}$/.test(code) : provider === 'wechatpay' ? /^weixin:\/\/wxpay\/bizpayurl\?pr=[A-Za-z0-9]{1,120}$/.test(code) : false;
}
// Shared on/off rule: PAYMENT_CHECKOUT on, isolated, providers listed, and a valid isolated PAYMENTS api origin.
export function paymentCheckoutEnabled(config) { const c = config?.PAYMENT_CHECKOUT; if (c?.enabled !== true || c.environment !== 'isolated' || !Array.isArray(c.providers))
    return false; try {
    return !!paymentScope(config?.PAYMENTS);
}
catch {
    return false;
} }
export function parseAmountYuan(text) { const v = String(text).trim(); if (!/^(0|[1-9]\d{0,6})(\.\d{1,2})?$/.test(v))
    return null; const [i, f = ''] = v.split('.'); const n = Number(i) * 100 + Number((f + '00').slice(0, 2)); return n > 0 ? n : null; }
export function createPaymentCheckout({ enabled = false, providers = [], actor, api, uuid, onChange = () => { }, schedule = (fn, ms) => { const t = setTimeout(fn, ms); return () => clearTimeout(t); }, pollMs = 3000 }) {
    const allowed = CHECKOUT_PROVIDERS.filter(p => providers.includes(p));
    if (enabled && (!api || !uuid || paymentUUID(actor) !== actor || !allowed.length || providers.some(p => !CHECKOUT_PROVIDERS.includes(p)) || !Number.isSafeInteger(pollMs) || pollMs < 1000))
        throw Error('invalid_payment_config');
    const blank = () => ({ phase: 'idle', provider: null, amount_minor: null, request_id: null, intent: null, code: null, expires_at: null, error: null, busy: false });
    let s = blank(), generation = 0, abort = null, cancelTimer = null, disposed = false;
    const emit = (p) => { s = { ...s, ...p }; onChange(s); };
    const stopTimer = () => { cancelTimer?.(); cancelTimer = null; };
    const terminal = (status) => ['credited', 'closed', 'failed', 'expired'].includes(status);
    function arm() { stopTimer(); if (!disposed && s.phase === 'waiting')
        cancelTimer = schedule(() => { cancelTimer = null; void refresh(); }, pollMs); }
    async function guarded(run) {
        if (s.busy || disposed)
            return;
        const mine = ++generation;
        abort = new AbortController();
        emit({ busy: true, error: null });
        try {
            await run(abort.signal);
        }
        catch (e) {
            if (mine === generation)
                emit({ phase: s.phase === 'waiting' ? 'waiting' : 'unknown', error: e?.message === 'not_authenticated' ? 'not_authenticated' : 'payment_result_unknown' });
        }
        finally {
            if (mine === generation) {
                abort = null;
                emit({ busy: false });
                arm();
            }
        }
    }
    const accept = (intent, mine) => { if (mine !== generation)
        return false; return true; };
    async function checkout(signal) {
        const mine = generation, r = await api.checkout(s.request_id, s.amount_minor, s.provider, signal);
        if (!accept(r, mine))
            return;
        if (!exact(r, ['intent', 'checkout']))
            throw Error('payment_response_invalid');
        const intent = parsePaymentIntent(r.intent, actor, s.amount_minor);
        if (r.checkout === null) {
            if (intent.status === 'pending')
                throw Error('payment_response_invalid');
            emit({ phase: 'finished', intent, code: null, expires_at: null });
            return;
        }
        if (!exact(r.checkout, ['provider', 'code', 'expires_at']) || r.checkout.provider !== s.provider || !checkoutCodeValid(s.provider, r.checkout.code) || intent.status !== 'pending' || parsePaymentIntent({ ...r.intent, expires_at: r.checkout.expires_at }, actor, s.amount_minor).expires_at !== intent.expires_at)
            throw Error('payment_response_invalid');
        emit({ phase: 'waiting', intent, code: r.checkout.code, expires_at: intent.expires_at });
    }
    async function refresh() {
        if (!enabled || !s.request_id || (s.phase !== 'waiting' && s.phase !== 'unknown'))
            return;
        await guarded(async (signal) => {
            const mine = generation, r = await api.lookup(s.request_id, signal);
            if (!accept(r, mine))
                return;
            if (!exact(r, ['actor', 'request_id', 'found', 'intent']) || paymentUUID(r.actor) !== actor || paymentUUID(r.request_id) !== s.request_id || typeof r.found !== 'boolean' || (!r.found && r.intent !== null))
                throw Error('payment_response_invalid');
            if (!r.found) {
                if (s.phase === 'waiting')
                    throw Error('payment_response_invalid');
                return;
            }
            const intent = parsePaymentIntent(r.intent, actor, s.amount_minor);
            if (s.intent && intent.id !== s.intent.id)
                throw Error('payment_response_invalid');
            if (terminal(intent.status))
                emit({ phase: 'finished', intent, code: null });
            else
                emit({ intent });
        });
    }
    return {
        providers: allowed,
        state: () => s,
        start: async (amountMinor, provider) => {
            if (!enabled)
                throw Error('payments_disabled');
            if (s.busy || s.phase !== 'idle')
                return;
            if (!allowed.includes(provider) || !Number.isSafeInteger(amountMinor) || amountMinor <= 0 || amountMinor > 2147483647) {
                emit({ error: 'payment_amount_invalid' });
                return;
            }
            const id = paymentUUID(uuid());
            if (!id)
                throw Error('invalid_payment_config');
            emit({ phase: 'starting', provider: provider, amount_minor: amountMinor, request_id: id });
            await guarded(checkout);
        },
        // Same request id, amount and provider: the server answers with the original intent.
        retry: async () => { if (!enabled || s.busy || s.phase !== 'unknown' || !s.request_id)
            return; emit({ phase: 'starting' }); await guarded(checkout); },
        refresh,
        // Leaves this checkout. The original request stays on the server and in payment history.
        reset: () => { if (s.busy)
            return false; generation++; stopTimer(); s = blank(); onChange(s); return true; },
        dispose: () => { disposed = true; generation++; stopTimer(); abort?.abort(); }
    };
}
