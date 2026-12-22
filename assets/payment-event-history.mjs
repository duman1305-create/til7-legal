// Generated from App paymentEventHistory.ts. Do not edit independently.
import { goalClone, goalExact, goalID } from './learningGoalsProtocol.mjs';
import { historyStamp, parseHistoryContract, parseHistoryDetail } from './accountHistory.mjs';
import { parsePaymentIntent, paymentUUID } from './paymentRecovery.mjs';
const eventID = (v) => typeof v === 'string' && /^[A-Za-z0-9_-]{1,160}$/.test(v);
const compare = (a, b) => { const x = historyStamp(a.occurred_at), y = historyStamp(b.occurred_at); return x === y ? (a.id === b.id ? 0 : a.id > b.id ? 1 : -1) : x > y ? 1 : -1; };
export function paymentEventHistorySnapshot(v, actor, intent, anchor, before) {
    if (!goalExact(v, ['version', 'actor', 'intent_id', 'request_id', 'current', 'credit', 'anchor', 'before', 'items', 'next']) || v.version !== 1 || v.actor !== actor || v.intent_id !== intent || !paymentUUID(intent) || !paymentUUID(v.request_id) || v.before !== before || anchor !== null && v.anchor !== anchor || v.anchor !== null && !eventID(v.anchor) || !Array.isArray(v.items) || v.items.length > 20)
        throw Error('invalid_payment_event_history');
    const current = parsePaymentIntent(v.current, actor, v.current?.amount_minor);
    if (current.id !== intent)
        throw Error('invalid_payment_event_history');
    const c = v.credit;
    if (c !== null) {
        if (!goalExact(c, ['id', 'amount', 'created_at']) || typeof c.id !== 'string' || !/^([1-9]\d{0,18})$/.test(c.id) || BigInt(c.id) > 9223372036854775807n || typeof c.amount !== 'string' || c.amount !== (current.amount_minor / 100).toFixed(2) || current.status !== 'credited')
            throw Error('invalid_payment_event_history');
        historyStamp(c.created_at);
    }
    else if (current.status === 'credited')
        throw Error('invalid_payment_event_history');
    let prior = null;
    const seen = new Set();
    for (const r of v.items) {
        if (!goalExact(r, ['id', 'status', 'occurred_at', 'received_at']) || !eventID(r.id) || !['paid', 'failed', 'closed'].includes(r.status) || seen.has(r.id) || prior && compare(prior, r) <= 0)
            throw Error('invalid_payment_event_history');
        historyStamp(r.occurred_at);
        historyStamp(r.received_at);
        seen.add(r.id);
        prior = r;
    }
    if (v.anchor === null && v.items.length || anchor === null && v.items.length && v.anchor !== v.items[0].id || v.next !== null && (!eventID(v.next) || v.items.length !== 20 || v.next !== v.items.at(-1).id))
        throw Error('invalid_payment_event_history');
    return goalClone({ ...v, current });
}
export function createPaymentEventHistory(o) {
    const client = o.resolve(), auth = client.auth, expected = o.expected ? { request: o.expected.request, amount: o.expected.amount } : null;
    let alive = true, serial = 0, frame = 0, busy = false, value = null, error = '', ledger = null, history = [];
    const bound = () => { try {
        return alive && o.active() && o.visible() && o.resolve() === client && client.auth === auth;
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; frame++; value = null; ledger = null; error = ''; history = []; }, emit = () => { frame++; if (alive)
        o.onChange?.(); }, sub = auth?.onAuthStateChange?.(() => { wipe(); emit(); });
    const identity = async () => { const r = await auth?.getSession?.(), s = r?.data?.session; if (r?.error || s?.user?.id !== o.actor || typeof s?.access_token !== 'string' || !s.access_token || s.access_token.length > 8000)
        throw Error('payment_event_history_session_unavailable'); return s.user.id + ':' + s.access_token; };
    const state = () => { if (!bound())
        wipe(); if (!o.creditEnabled?.())
        ledger = null; return { value: value ? goalClone(value) : null, ledger: ledger ? goalClone(ledger) : null, error, busy, frame, page: history.length + 1 }; };
    return { get state() { return state(); }, async read(f = frame, direction = 'refresh') { if (!goalID(o.actor) || !paymentUUID(o.intent) || !bound() || busy || f !== frame || !['refresh', 'next', 'back'].includes(direction))
            return; let anchor = null, before = null; if (direction === 'next') {
            if (!value?.next)
                return;
            anchor = value.anchor;
            before = value.next;
        }
        else if (direction === 'back') {
            if (!history.length)
                return;
            ({ anchor, before } = history.at(-1));
        } const edge = value?.items.at(-1), previous = { anchor: value?.anchor ?? null, before: value?.before ?? null }, n = serial; busy = true; value = null; ledger = null; error = ''; emit(); try {
            const who = await identity();
            if (!bound() || n !== serial)
                throw Error('scope_changed');
            const r = await client.rpc('my_payment_event_history', { p_user: o.actor, p_intent: o.intent, p_anchor: anchor, p_before: before }), failure = r?.error, raw = goalClone(r?.data);
            if (!bound() || n !== serial)
                throw Error('scope_changed');
            if (failure)
                throw failure;
            const parsed = paymentEventHistorySnapshot(raw, o.actor, o.intent, anchor, before);
            if (expected && (parsed.request_id !== expected.request || parsed.current.amount_minor !== expected.amount))
                throw Error('payment_source_changed');
            if (direction === 'next' && edge && parsed.items[0] && compare(parsed.items[0], edge) >= 0)
                throw Error('invalid_payment_event_history_boundary');
            const fresh = await identity();
            if (!bound() || n !== serial || fresh !== who)
                throw Error('scope_changed');
            if (direction === 'next')
                history.push(previous);
            else if (direction === 'back')
                history.pop();
            else
                history = [];
            value = parsed;
        }
        catch {
            if (n === serial) {
                value = null;
                error = 'payment_event_history_unconfirmed';
                history = [];
            }
        }
        finally {
            busy = false;
            emit();
        } }, async verifyCredit(f = frame) { if (!bound() || busy || f !== frame || !value?.credit || !o.creditEnabled?.())
            return; const original = value, n = serial; busy = true; ledger = null; error = ''; emit(); try {
            const who = await identity();
            if (!bound() || n !== serial || !o.creditEnabled?.())
                throw Error('scope_changed');
            const contract = await client.rpc('account_history_contract', {});
            if (contract?.error)
                throw contract.error;
            const contractRaw = goalClone(contract?.data);
            parseHistoryContract(contractRaw);
            if (!bound() || n !== serial || value !== original || !o.creditEnabled?.())
                throw Error('scope_changed');
            const r = await client.rpc('my_account_history_detail', { p_user: o.actor, p_source: 'wallet', p_id: original.credit.id });
            if (r?.error)
                throw r.error;
            const raw = goalClone(r?.data);
            const d = parseHistoryDetail(raw, o.actor, 'wallet', original.credit.id);
            if (!d.found || d.data.payment_intent_id !== original.intent_id || d.data.booking_id !== null || d.record?.kind !== 'topup' || d.record.amount !== original.credit.amount)
                throw Error('payment_credit_source_changed');
            const fresh = await identity();
            if (!bound() || n !== serial || value !== original || fresh !== who || !o.creditEnabled?.())
                throw Error('scope_changed');
            ledger = d;
        }
        catch (e) {
            if (n === serial) {
                if (['payment_event_history_session_unavailable', 'scope_changed', 'forbidden', 'not_authenticated'].includes(e?.message) || [401, 403].includes(e?.status) || ['42501', 'PGRST301', 'PGRST303'].includes(e?.code)) {
                    wipe();
                    error = 'payment_event_history_unconfirmed';
                }
                else {
                    ledger = null;
                    error = 'payment_credit_unconfirmed';
                }
            }
        }
        finally {
            busy = false;
            emit();
        } }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); try {
            sub?.data?.subscription?.unsubscribe();
        }
        catch { } } };
}
export const paymentEventHistoryLimits = '仅核对本人原隔离付款请求的现存 paid/failed/closed 事件。每条是历史观察，失败或关闭不等于当前结果；当前状态独立重读，内部入账只按确切原流水关联，不把每个 paid 事件重复计为入账。事件发生时间与服务端接收时间分列，按发生时间和编号分页，每页当前重读，并非冻结快照。未记录、旧支付尝试和真实渠道事件不在此补造；无事件不证明未付款。本页不创建、重试、找回、清理或替换本机支付记录，不是银行扣款、退款到账证明或正式收据。';
export function paymentEventHistoryCurrentLines(v, zh = true) { const c = v.current, l = v.credit; return [(zh ? '原付款编号：' : 'Original intent: ') + v.intent_id, (zh ? '原请求编号：' : 'Original request: ') + v.request_id, (zh ? '本次读取的当前状态：' : 'Current state in this read: ') + c.status, 'CNY ' + (c.amount_minor / 100).toFixed(2), (zh ? '当前最近事件UTC：' : 'Current latest event UTC: ') + (c.last_event_at ?? '—'), ...(l ? [(zh ? '确切原钱包入账流水：' : 'Exact original wallet credit entry: ') + l.id, 'CNY ' + l.amount, (zh ? '原内部记账UTC：' : 'Original internal credit UTC: ') + l.created_at] : [zh ? '当前无确切原入账流水；不据事件补账或判断真实扣款。' : 'No exact original credit entry; events do not create credit or prove real charges.'])]; }
export function paymentEventHistoryRowLines(r, zh = true) { return [(zh ? '原事件编号：' : 'Original event: ') + r.id, (zh ? '历史事件状态：' : 'Historical event state: ') + r.status, (zh ? '原发生UTC：' : 'Original occurrence UTC: ') + r.occurred_at, (zh ? '原接收UTC：' : 'Original receipt UTC: ') + r.received_at]; }
