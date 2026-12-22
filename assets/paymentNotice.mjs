// Generated from paymentNotice.ts. Do not edit independently.
import { paymentUUID, parsePaymentIntent } from './paymentRecovery.mjs';
import { parseHistoryContract, parseHistoryDetail } from './accountHistory.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
const stamp = (v) => typeof v === 'string' && Number.isFinite(Date.parse(v));
const ledgerID = (v) => typeof v === 'string' && /^[1-9]\d{0,18}$/.test(v) && BigInt(v) <= 9223372036854775807n;
export const minorText = (n) => Math.floor(n / 100) + '.' + String(n % 100).padStart(2, '0');
export const paymentNoticeStatus = (status, zh = true) => ({ credited: zh ? '隔离学习金已记账' : 'Sandbox credit recorded', failed: zh ? '收到未成功结果' : 'Failure recorded', closed: zh ? '原记录已关闭' : 'Original record closed', pending: zh ? '等待处理' : 'Pending', expired: zh ? '原记录已过期' : 'Original record expired' }[status] ?? (zh ? '请核对原记录' : 'Verify the original record'));
export function parsePaymentNotice(v, actor, id, eventNotice = false) {
    if (!v || v.actor !== actor || v.notice_id !== id || typeof v.found !== 'boolean')
        throw Error('invalid_payment_notice');
    if (!v.found) {
        if (v.notice !== null)
            throw Error('invalid_payment_notice');
        return null;
    }
    const n = v.notice, e = n?.event;
    if (!n || n.id !== id || typeof n.body !== 'string' || !n.body.trim() || n.body.length > 4000 || !stamp(n.created_at) || !(n.read_at === null || stamp(n.read_at)) || !paymentUUID(n.intent_id) || !paymentUUID(n.request_id) || !(eventNotice ? n.ledger_id === null && e && typeof e.id === 'string' && /^[A-Za-z0-9_-]{1,160}$/.test(e.id) && ['failed', 'closed'].includes(e.status) && stamp(e.occurred_at) : ledgerID(n.ledger_id)) || !Number.isSafeInteger(n.amount_minor) || n.amount_minor <= 0 || n.amount_minor > 2147483647)
        throw Error('invalid_payment_notice');
    return { ...Object.fromEntries(['id', 'body', 'created_at', 'read_at', 'intent_id', 'request_id', 'ledger_id', 'amount_minor'].map(k => [k, n[k]])), ...(eventNotice ? { event: { id: e.id, status: e.status, occurred_at: e.occurred_at } } : {}) };
}
// Fixed original notice -> original request -> exact ledger. No storage, payment
// transport, create/retry/read-marking or replacement of another pending slot.
export function createPaymentNotice(o) {
    const eventMode = o.eventNotice === true, contract = eventMode ? 'payment_event_notification_contract' : 'payment_notification_contract', reader = eventMode ? 'my_payment_event_notification' : 'my_payment_notification';
    const capability = (c) => c?.version === 1 && c.read === reader && (!eventMode || c.current === 'my_payment_event_notification_current') && c.environment === 'isolated' && c.provider === 'sandbox' && c.online_payments === false && c.readonly === true && c.external === false;
    let alive = true, flight = false, serial = 0, frame = 0, client = null, bridge = null, off = () => { };
    let value = { frame: 0, busy: false, found: null, notice: null, payment: null, ledger: null, currentLedgerId: null, error: '' };
    const same = () => { try {
        return alive && (o.eventNotice === true) === eventMode && o.active() && o.visible() && paymentUUID(o.actor) === o.actor && !!paymentUUID(o.noticeId) && cancellationBackend(o.backend) === o.backend && o.resolve() === client;
    }
    catch {
        return false;
    } };
    const emit = () => { frame++; value.frame = frame; value.busy = flight; try {
        o.onChange(api.state);
    }
    catch { } };
    function invalidate() { serial++; value = { frame, busy: flight, found: null, notice: null, payment: null, ledger: null, currentLedgerId: null, error: 'scope_changed' }; emit(); }
    function valid() { if (!same()) {
        if (value.notice || value.payment || value.ledger)
            invalidate();
        return false;
    } return true; }
    async function rpc(name, args, n) {
        const local = bridge, api = client;
        if (!valid() || !local)
            throw Error('scope_changed');
        const who = await local.session();
        if (!valid() || n !== serial || bridge !== local || who.actor !== o.actor || !local.sessionCurrent(who))
            throw Error('scope_changed');
        try {
            const r = await api.rpc(name, args);
            if (!valid() || n !== serial || bridge !== local || !local.sessionCurrent(who))
                throw Error('scope_changed');
            if (r?.error)
                throw r.error;
            return r?.data;
        }
        catch (e) {
            if (!same() || ['forbidden', 'scope_changed', 'not_authenticated'].includes(e?.message) || [401, 403].includes(e?.status) || ['42501', 'PGRST301', 'PGRST303'].includes(e?.code))
                invalidate();
            throw e;
        }
    }
    async function run(task) { if (flight || !valid())
        return; const n = serial; flight = true; value.error = ''; emit(); try {
        await task(n);
    }
    catch {
        if (n === serial && same()) {
            value.payment = null;
            value.ledger = null;
            value.currentLedgerId = null;
            value.error = 'unavailable';
        }
    }
    finally {
        flight = false;
        if (alive)
            emit();
    } }
    const api = { get state() { if (!same() && (value.notice || value.payment || value.ledger)) {
            serial++;
            value = { frame, busy: flight, found: null, notice: null, payment: null, ledger: null, currentLedgerId: null, error: 'scope_changed' };
        } return JSON.parse(JSON.stringify({ ...value, frame, busy: flight })); }, invalidate,
        async load() {
            if (flight || !alive)
                return;
            off();
            bridge?.close();
            serial++;
            value = { frame, busy: false, found: null, notice: null, payment: null, ledger: null, currentLedgerId: null, error: '' };
            try {
                client = o.resolve();
                bridge = createProfileProposalSession(client.auth, same);
                off = bridge.subscribe(invalidate);
            }
            catch {
                value.error = 'unavailable';
                emit();
                return;
            }
            await run(async (n) => { if (!capability(await rpc(contract, {}, n)))
                throw Error('unavailable'); const r = await rpc(reader, { p_user: o.actor, p_notice: o.noticeId }, n); if (n === serial && valid()) {
                value.notice = parsePaymentNotice(r, o.actor, o.noticeId, eventMode);
                value.found = r.found;
            } });
        },
        async action(kind, expected = frame) {
            if (expected !== frame || !value.notice || kind === 'ledger' && (!value.payment || value.payment.status !== 'credited' || !ledgerID(value.currentLedgerId)))
                return;
            const selected = value.notice, ledgerId = value.currentLedgerId;
            await run(async (n) => {
                if (kind === 'payment') {
                    value.payment = null;
                    value.ledger = null;
                    value.currentLedgerId = null;
                    let r, currentLedger;
                    if (eventMode) {
                        if (!capability(await rpc(contract, {}, n)))
                            throw Error('unavailable');
                        const current = await rpc('my_payment_event_notification_current', { p_user: o.actor, p_notice: o.noticeId }, n);
                        if (current?.actor !== o.actor || current.notice_id !== o.noticeId || current.found !== true)
                            throw Error('unavailable');
                        r = current.record;
                        currentLedger = current.ledger_id;
                    }
                    else {
                        const c = await rpc('payment_lookup_contract', {}, n);
                        if (c?.version !== 1 || c.provider !== 'sandbox' || c.environment !== 'isolated' || c.online_payments !== false)
                            throw Error('unavailable');
                        r = await rpc('my_payment_request', { p_user: o.actor, p_request: selected.request_id }, n);
                        currentLedger = selected.ledger_id;
                    }
                    if (n !== serial || !valid() || value.notice !== selected)
                        return;
                    if (r?.actor !== o.actor || r.request_id !== selected.request_id || r.found !== true)
                        throw Error('unavailable');
                    const p = parsePaymentIntent(r.intent, o.actor, selected.amount_minor);
                    if (p.id !== selected.intent_id || !eventMode && p.status !== 'credited' || (p.status === 'credited' ? !ledgerID(currentLedger) : currentLedger !== null))
                        throw Error('unavailable');
                    value.payment = p;
                    value.currentLedgerId = currentLedger;
                }
                else {
                    value.ledger = null;
                    parseHistoryContract(await rpc('account_history_contract', {}, n));
                    const r = await rpc('my_account_history_detail', { p_user: o.actor, p_source: 'wallet', p_id: ledgerId }, n);
                    if (n !== serial || !valid() || value.notice !== selected)
                        return;
                    const d = parseHistoryDetail(r, o.actor, 'wallet', ledgerId);
                    if (!d.found || d.data.payment_intent_id !== selected.intent_id || d.data.booking_id !== null || d.record?.kind !== 'topup' || d.record?.amount !== minorText(selected.amount_minor))
                        throw Error('unavailable');
                    value.ledger = d;
                }
            });
        }, close() { alive = false; serial++; off(); bridge?.close(); value.notice = null; value.payment = null; value.ledger = null; value.currentLedgerId = null; } };
    return api;
}
