// Generated from paymentRecovery.ts. Do not edit independently.
// Shared App/Web isolated payment recovery. Credentials and retry grants stay out of storage.
export const paymentUUID = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v) ? v.toLowerCase() : null;
const object = (v) => v && typeof v === 'object' && !Array.isArray(v);
const exact = (v, keys) => object(v) && Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v, k));
const stamp = (v) => { if (typeof v !== 'string')
    return false; const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(?:Z|[+-](\d{2}):(\d{2}))$/.exec(v); if (!m || !Number.isFinite(Date.parse(v)) || +m[4] > 23 || +m[5] > 59 || +m[6] > 59 || +(m[8] || 0) > 23 || +(m[9] || 0) > 59)
    return false; return new Date(v.slice(0, 10) + 'T00:00:00Z').toISOString().slice(0, 10) === v.slice(0, 10); };
const stampKey = (v) => new Date(v).toISOString().slice(0, 19) + '.' + (/\.(\d+)/.exec(v)?.[1] || '').padEnd(6, '0') + 'Z';
const canonicalStamp = (v) => stampKey(v).replace(/000Z$/, 'Z');
export function parsePaymentIntent(v, actor, amount) {
    const keys = ['id', 'actor', 'currency', 'amount_minor', 'status', 'created_at', 'expires_at', 'paid_at', 'last_event_at'];
    // prepare v1 has no event observation; lookup always supplies it.
    if (exact(v, keys.slice(0, -1)))
        v = { ...v, last_event_at: null };
    if (!exact(v, keys) || !paymentUUID(v.id) || paymentUUID(v.actor) !== actor || v.currency !== 'CNY' || v.amount_minor !== amount || !Number.isSafeInteger(amount) || amount <= 0 || amount > 2147483647 || !['pending', 'expired', 'failed', 'closed', 'credited'].includes(v.status) || !stamp(v.created_at) || !stamp(v.expires_at) || stampKey(v.expires_at) <= stampKey(v.created_at) || (v.status === 'credited' ? !stamp(v.paid_at) : v.paid_at !== null) || !(v.last_event_at === null || stamp(v.last_event_at)))
        throw Error('payment_response_invalid');
    return { ...v, id: paymentUUID(v.id), actor, created_at: canonicalStamp(v.created_at), expires_at: canonicalStamp(v.expires_at), paid_at: v.paid_at === null ? null : canonicalStamp(v.paid_at), last_event_at: v.last_event_at === null ? null : canonicalStamp(v.last_event_at) };
}
export function parsePaymentRecord(raw, scope, actor) {
    if (raw === null)
        return null;
    if (typeof raw !== 'string' || raw.length > 4096)
        throw Error('payment_storage_invalid');
    let v;
    try {
        v = JSON.parse(raw);
    }
    catch {
        throw Error('payment_storage_invalid');
    }
    if (!exact(v, ['version', 'scope', 'actor', 'request_id', 'amount_minor', 'intent']) || v.version !== 1 || v.scope !== scope || paymentUUID(v.actor) !== actor || !paymentUUID(v.request_id) || !Number.isSafeInteger(v.amount_minor) || v.amount_minor <= 0 || v.amount_minor > 2147483647)
        throw Error('payment_storage_invalid');
    try {
        return { ...v, actor, request_id: paymentUUID(v.request_id), intent: v.intent === null ? null : parsePaymentIntent(v.intent, actor, v.amount_minor) };
    }
    catch {
        throw Error('payment_storage_invalid');
    }
}
function mergePaymentIntent(old, v) {
    if (old && !v)
        throw Error('payment_response_invalid');
    if (!old || !v)
        return v;
    if (['id', 'actor', 'currency', 'amount_minor', 'created_at', 'expires_at'].some(k => old[k] !== v[k]))
        throw Error('payment_response_invalid');
    if (old.status === 'credited') {
        if (v.status === 'credited' && old.paid_at !== v.paid_at)
            throw Error('payment_response_invalid');
        return old;
    }
    if (old.last_event_at && (!v.last_event_at || stampKey(v.last_event_at) < stampKey(old.last_event_at) || (stampKey(v.last_event_at) === stampKey(old.last_event_at) && old.status === 'closed' && v.status === 'failed')) && v.status !== 'credited')
        return old;
    return v;
}
const queues = new Map();
export function createPaymentStore(storage, scope, actor, lock) {
    if (paymentUUID(actor) !== actor || scope.length > 240 || !scope.startsWith('isolated:https://'))
        throw Error('invalid_payment_config');
    const key = 'til7-payment-v1:' + encodeURIComponent(scope) + ':' + actor;
    const serial = (run) => { const before = queues.get(key) || Promise.resolve(), p = before.catch(() => { }).then(() => lock ? lock(key, run) : run()); queues.set(key, p); void p.finally(() => { if (queues.get(key) === p)
        queues.delete(key); }).catch(() => { }); return p; };
    const read = () => storage.getItem(key).then(raw => parsePaymentRecord(raw, scope, actor));
    const same = (a, b) => a && a.request_id === b.request_id && a.amount_minor === b.amount_minor;
    const persist = async (v, check = () => { }) => { check(); const old = await read(); check(); if (!same(old, v))
        throw Error('payment_storage_changed'); const parsed = parsePaymentRecord(JSON.stringify(v), scope, actor); parsed.intent = mergePaymentIntent(old.intent, parsed.intent); check(); try {
        await storage.setItem(key, JSON.stringify(parsed));
    }
    catch {
        throw Object.assign(Error('payment_storage_write_failed'), { record: parsed });
    } return parsed; };
    return { load: () => serial(read), reserve: (v) => serial(async () => { parsePaymentRecord(JSON.stringify(v), scope, actor); if (await read())
            throw Error('payment_request_exists'); await storage.setItem(key, JSON.stringify(v)); return v; }),
        save: (v) => serial(() => persist(v)),
        // Hold the existing exclusive storage lock across the recheck and dispatch. No nested save/lock.
        retry: (v, run, check) => serial(async () => { check(); const old = await read(); check(); if (!same(old, v))
            throw Error('payment_storage_changed'); if (old.intent)
            return old; const intent = await run(old); check(); return persist({ ...old, intent }, check); }),
        restore: (v, run, check) => serial(async () => { check(); const original = parsePaymentRecord(JSON.stringify(v), scope, actor); if (!original.intent)
            throw Error('payment_response_invalid'); if (await read())
            throw Error('payment_request_exists'); check(); const response = await run(); check(); const intent = mergePaymentIntent(original.intent, parsePaymentIntent(response, actor, original.amount_minor)); const result = { ...original, intent }; if (await read())
            throw Error('payment_request_exists'); check(); try {
            await storage.setItem(key, JSON.stringify(result));
        }
        catch {
            throw Object.assign(Error('payment_restore_storage_write_failed'), { record: result });
        } return result; }),
        clear: (v) => serial(async () => { const old = await read(); if (!same(old, v) || old?.intent?.status !== 'credited' || v.intent?.status !== 'credited' || old.intent.id !== v.intent.id || old.intent.paid_at !== v.intent.paid_at)
            throw Error('payment_storage_changed'); await storage.removeItem(key); }) };
}
const intentOrder = (v) => stampKey(v.created_at) + ':' + v.id;
export function parsePaymentHistory(v, scope, actor, before) {
    if (!exact(v, ['actor', 'before', 'items', 'next']) || paymentUUID(v.actor) !== actor || v.before !== (before?.intent?.id || null) || !Array.isArray(v.items) || v.items.length > 20 || (v.next !== null && !paymentUUID(v.next)))
        throw Error('payment_response_invalid');
    const ids = new Set(), requests = new Set();
    const items = v.items.map((row) => { if (!exact(row, ['request_id', 'intent']) || !paymentUUID(row.request_id) || !object(row.intent) || !Object.hasOwn(row.intent, 'last_event_at'))
        throw Error('payment_response_invalid'); const intent = parsePaymentIntent(row.intent, actor, row.intent.amount_minor), request = paymentUUID(row.request_id); if (ids.has(intent.id) || requests.has(request) || (before && intentOrder(intent) >= intentOrder(before.intent)))
        throw Error('payment_response_invalid'); ids.add(intent.id); requests.add(request); return { version: 1, scope, actor, request_id: request, amount_minor: intent.amount_minor, intent }; });
    for (let i = 1; i < items.length; i++)
        if (intentOrder(items[i - 1].intent) <= intentOrder(items[i].intent))
            throw Error('payment_response_invalid');
    const next = v.next === null ? null : paymentUUID(v.next);
    if (next !== null && (items.length !== 20 || next !== items.at(-1).intent.id))
        throw Error('payment_response_invalid');
    return { items, next };
}
export function paymentSupportSummary(s, zh = true) {
    if (!s.enabled || !s.record)
        return '';
    const r = parsePaymentRecord(JSON.stringify(s.record), s.record.scope, s.record.actor);
    if (!r)
        return '';
    const status = r.intent?.status || (s.error ? 'unknown' : s.found === false ? 'missing' : 'unknown');
    return [zh ? '本地核对摘要，不代表真实付款凭证' : 'Local check summary; not proof of payment', 'Environment: isolated', `Request: ${r.request_id}`, `Amount: CNY ${(r.amount_minor / 100).toFixed(2)}`, `Observed status: ${status}`, r.intent ? `Intent: ${r.intent.id}` : '', `Saved locally: ${s.persisted ? 'yes' : 'no'}`, s.checkedAt !== null && Number.isFinite(s.checkedAt) ? `Last successful check: ${new Date(s.checkedAt).toISOString()}` : '', s.error ? `Current result: ${['payment_storage_pending', 'payment_storage_invalid', 'payment_storage_changed', 'payment_retry_expired', 'payment_request_exists', 'payment_result_unknown'].includes(s.error) ? s.error : 'unknown'}` : ''].filter(Boolean).join('\n');
}
export function createPaymentRecovery({ enabled = false, scope = '', actor, store, api, uuid, onChange = () => { }, active = () => true, now = Date.now }) {
    let s = { ready: false, enabled, busy: false, persisted: true, record: null, review: null, reviewKind: null, canRetry: false, checkedAt: null, support: false, found: null, error: null, history: [], historyLoaded: false, historyNext: null, historyError: null, selected: null, restorePending: false }, closed = false, abort = null, revision = 0, grant = null;
    const historyFacts = new Map(), historyIDs = new Map();
    const withKnown = (row) => { if (!row.intent)
        return row; const knownRequest = historyIDs.get(row.intent.id); if (knownRequest && knownRequest !== row.request_id)
        throw Error('payment_response_invalid'); let result = row; for (const old of [historyFacts.get(row.request_id), s.record]) {
        if (!old || old.request_id !== row.request_id && old.intent?.id !== row.intent.id)
            continue;
        if (old.request_id !== row.request_id || old.amount_minor !== row.amount_minor)
            throw Error('payment_response_invalid');
        result = { ...result, intent: mergePaymentIntent(old.intent, result.intent) };
    } return result; };
    const remember = (row) => { const result = withKnown(row); if (result.intent) {
        historyFacts.set(result.request_id, result);
        historyIDs.set(result.intent.id, result.request_id);
    } return result; };
    const live = () => !closed && active(), validGrant = (g) => { const time = now(); return !!g && live() && s.enabled && s.ready && s.persisted && !s.record?.intent && g.actor === actor && g.scope === scope && g.request === s.record?.request_id && g.amount === s.record?.amount_minor && g.revision === revision && Number.isFinite(time) && time >= g.at && time - g.at < 60000; };
    const emit = (patch) => { if (live()) {
        s = { ...s, ...patch };
        s.canRetry = !s.busy && validGrant(grant);
        onChange({ ...s });
    } }, checkpoint = () => { if (!live() || abort?.signal.aborted)
        throw Error('payment_inactive'); };
    const start = () => { if (!live() || s.busy)
        return false; revision++; grant = null; abort = new AbortController(); emit({ busy: true, error: null, review: null, reviewKind: null, support: false }); return true; };
    const fail = (e) => { grant = null; if (e?.message === 'payment_storage_write_failed' && e.record?.intent?.status === 'credited' && s.record && e.record.request_id === s.record.request_id) {
        emit({ record: remember(e.record), found: true, persisted: false, error: 'payment_storage_pending' });
        return;
    } emit({ error: ['payment_storage_invalid', 'payment_storage_changed', 'payment_request_exists', 'payment_retry_expired'].includes(e?.message) ? e.message : 'payment_result_unknown' }); };
    const parseLookup = (v, r) => { if (!exact(v, ['actor', 'request_id', 'found', 'intent']) || paymentUUID(v.actor) !== actor || paymentUUID(v.request_id) !== r.request_id || typeof v.found !== 'boolean' || (!v.found && v.intent !== null))
        throw Error('payment_response_invalid'); if (!v.found) {
        if (r.intent || historyFacts.get(r.request_id)?.intent)
            throw Error('payment_response_invalid');
        return null;
    } return remember({ ...r, intent: mergePaymentIntent(r.intent, parsePaymentIntent(v.intent, actor, r.amount_minor)) }).intent; };
    const lookup = async () => {
        const r = s.record;
        if (!r)
            return;
        checkpoint();
        const v = await api.lookup(r.request_id, abort.signal);
        checkpoint();
        const intent = parseLookup(v, r), at = now();
        if (!intent) {
            if (Number.isFinite(at))
                grant = { request: r.request_id, amount: r.amount_minor, actor, scope, revision, at };
            emit({ found: false, checkedAt: Number.isFinite(at) ? at : null });
            return;
        }
        if (s.restorePending) {
            emit({ record: { ...r, intent }, found: true, persisted: false, error: 'payment_restore_storage_pending', checkedAt: Number.isFinite(at) ? at : null });
            return;
        }
        checkpoint();
        const saved = await store.save({ ...r, intent });
        checkpoint();
        emit({ record: remember(saved), found: true, persisted: true, checkedAt: Number.isFinite(at) ? at : null });
    };
    return { get state() { return { ...s, canRetry: !s.busy && validGrant(grant) }; }, close() { grant = null; closed = true; abort?.abort(); },
        load: async () => { if (!start())
            return; try {
            if (!enabled) {
                emit({ ready: true });
                return;
            }
            if (!store || !api || !uuid || paymentUUID(actor) !== actor)
                throw Error('invalid_payment_config');
            const loaded = await store.load();
            checkpoint();
            const r = loaded ? remember(loaded) : null, durable = !r?.intent || !!loaded?.intent && Object.keys(r.intent).every(k => r.intent[k] === loaded.intent[k]);
            if (s.restorePending && s.record) {
                if (!r) {
                    emit({ ready: true, error: 'payment_restore_storage_pending' });
                    return;
                }
                if (r.request_id !== s.record.request_id || r.amount_minor !== s.record.amount_minor)
                    throw Error('payment_storage_changed');
                mergePaymentIntent(s.record.intent, r.intent);
                emit({ ready: true, restorePending: false });
            }
            else if (!s.persisted && s.record?.intent?.status === 'credited') {
                if (!r || r.request_id !== s.record.request_id)
                    throw Error('payment_storage_changed');
                emit({ ready: true });
            }
            else
                emit({ ready: true, record: r, persisted: durable });
            if (s.record)
                await lookup();
        }
        catch (e) {
            fail(e);
        }
        finally {
            emit({ busy: false });
        } },
        query: async () => { if (!enabled || !s.ready || !s.record || !start())
            return; try {
            await lookup();
        }
        catch (e) {
            fail(e);
        }
        finally {
            emit({ busy: false });
        } },
        history: async (more = false) => {
            if (!enabled || !s.ready || !api?.history || more && (!s.historyLoaded || !s.historyNext) || !start())
                return;
            const previous = s.history, before = more ? previous.at(-1) : null;
            emit({ historyError: null, selected: null });
            try {
                const raw = await api.history(before?.intent?.id || null, abort.signal);
                checkpoint();
                const page = parsePaymentHistory(raw, scope, actor, before);
                if (more && page.items.some(r => previous.some(p => p.request_id === r.request_id || p.intent.id === r.intent.id)))
                    throw Error('payment_response_invalid');
                const items = page.items.map(withKnown);
                for (const row of items) {
                    historyFacts.set(row.request_id, row);
                    historyIDs.set(row.intent.id, row.request_id);
                }
                emit({ history: more ? [...previous, ...items] : items, historyLoaded: true, historyNext: page.next });
            }
            catch {
                emit({ historyError: 'payment_history_unavailable' });
            }
            finally {
                emit({ busy: false });
            }
        },
        selectHistory: (id) => { if (!enabled || !live() || s.busy)
            return; const selected = s.history.find(r => r.intent.id === paymentUUID(id)); if (!selected)
            return; grant = null; emit({ selected, review: null, reviewKind: null, error: null }); },
        reviewRestore: () => { if (!enabled || !live() || s.busy || !s.ready || s.record && !s.restorePending)
            return; const r = s.restorePending ? s.record : s.selected; if (!r?.intent)
            return; grant = null; emit({ selected: r, review: r.amount_minor, reviewKind: 'restore', error: null }); },
        review: (text) => { if (!enabled || !live() || s.busy || !s.ready || s.record)
            return; const valid = /^(?:0|[1-9]\d{0,6})(?:\.\d{1,2})?$/.test(text); const amount = valid ? Math.round(Number(text) * 100) : 0; if (amount <= 0 || amount > 2147483647) {
            emit({ review: null, reviewKind: null, error: 'payment_amount_invalid' });
            return;
        } emit({ review: amount, reviewKind: 'create', error: null }); },
        reviewRetry: () => { if (!enabled || !live() || s.busy)
            return; if (!validGrant(grant)) {
            grant = null;
            emit({ review: null, reviewKind: null, error: 'payment_retry_expired' });
            return;
        } emit({ review: s.record.amount_minor, reviewKind: 'retry', error: null, support: false }); },
        cancelReview: () => { if (!live() || s.busy)
            return; if (s.reviewKind === 'retry')
            grant = null; emit({ review: null, reviewKind: null }); },
        showSupport: (show = true) => { if (enabled && live() && !s.busy && s.record)
            emit({ support: show }); },
        confirm: async () => {
            if (!enabled || !s.ready || s.review === null || !live() || s.busy)
                return;
            const amount = s.review, kind = s.reviewKind, original = s.record, g = grant;
            if (kind === 'retry' && !validGrant(g)) {
                grant = null;
                emit({ review: null, reviewKind: null, error: 'payment_retry_expired' });
                return;
            }
            if (kind === 'create' && original || !kind || kind === 'restore' && original && !s.restorePending)
                return;
            const selected = s.restorePending ? original : s.selected;
            if (kind === 'restore' && !selected?.intent)
                return;
            if (!start())
                return;
            const generation = revision;
            try {
                checkpoint();
                let result;
                if (kind === 'restore') {
                    result = await store.restore(selected, async () => { checkpoint(); const raw = await api.lookup(selected.request_id, abort.signal); checkpoint(); const found = parseLookup(raw, selected); if (!found)
                        throw Error('payment_response_invalid'); return found; }, checkpoint);
                }
                else if (kind === 'retry') {
                    const check = () => { checkpoint(); if (revision !== generation)
                        throw Error('payment_inactive'); };
                    const fresh = () => { check(); const time = now(); if (!g || !Number.isFinite(time) || time < g.at || time - g.at >= 60000)
                        throw Error('payment_retry_expired'); };
                    result = await store.retry(original, async (r) => { fresh(); const v = await api.lookup(r.request_id, abort.signal); check(); const found = parseLookup(v, r); if (found)
                        return found; fresh(); const response = await api.prepare(r.request_id, r.amount_minor, abort.signal); check(); return remember({ ...r, intent: parsePaymentIntent(response, actor, r.amount_minor) }).intent; }, check);
                }
                else {
                    const request = paymentUUID(uuid());
                    if (!request)
                        throw Error('invalid_payment_request');
                    const r = { version: 1, scope, actor, request_id: request, amount_minor: amount, intent: null };
                    const saved = await store.reserve(r);
                    checkpoint();
                    emit({ record: saved });
                    const response = await api.prepare(request, amount, abort.signal);
                    checkpoint();
                    const intent = remember({ ...saved, intent: parsePaymentIntent(response, actor, amount) }).intent;
                    result = await store.save({ ...saved, intent });
                }
                checkpoint();
                const at = now();
                emit({ record: remember(result), found: true, persisted: true, restorePending: false, checkedAt: Number.isFinite(at) ? at : null });
            }
            catch (e) {
                if (kind === 'restore' && e?.message === 'payment_restore_storage_write_failed') {
                    const verified = remember(e.record);
                    emit({ record: verified, selected: verified, found: true, persisted: false, restorePending: true, error: 'payment_restore_storage_pending' });
                }
                else
                    fail(e);
            }
            finally {
                emit({ busy: false });
            }
        },
        clear: async () => { if (!enabled || s.record?.intent?.status !== 'credited' || !s.persisted || !start())
            return; try {
            const r = s.record;
            await store.clear(r);
            checkpoint();
            emit({ record: null, found: null, checkedAt: null });
        }
        catch (e) {
            fail(e);
        }
        finally {
            emit({ busy: false });
        } }
    };
}
