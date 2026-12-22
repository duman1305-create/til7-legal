// Generated from messaging.ts. Do not edit independently.
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const same = (a, b) => a.p_sender === b.p_sender && a.p_peer === b.p_peer && a.p_body === b.p_body && a.p_request === b.p_request;
const validPending = (p, actor) => !!p && Object.keys(p).sort().join(',') === 'p_body,p_peer,p_request,p_sender' && uuid.test(actor) && p.p_sender === actor && uuid.test(p.p_peer) && p.p_peer !== actor && uuid.test(p.p_request) && typeof p.p_body === 'string' && p.p_body === p.p_body.trim() && p.p_body.length >= 1 && p.p_body.length <= 2000 && p.p_body.indexOf(String.fromCharCode(0)) === -1;
// Preserve PostgreSQL microseconds; Date.parse alone truncates cursor ordering.
export function messageTime(v) { if (typeof v !== 'string' || !Number.isFinite(Date.parse(v)) || !/^\d{4}-\d{2}-\d{2}T\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|[+-]\d\d:\d\d)$/.test(v))
    throw Error('invalid_response'); const f = v.match(/\.(\d+)(?:Z|[+-])/)?.[1] || ''; return new Date(v).toISOString().slice(0, 19) + '.' + f.padEnd(6, '0'); }
export const compareMessages = (a, b) => { const x = messageTime(a.created_at), y = messageTime(b.created_at); return x < y ? -1 : x > y ? 1 : a.id.toLowerCase() < b.id.toLowerCase() ? -1 : a.id.toLowerCase() > b.id.toLowerCase() ? 1 : 0; };
export function parseMessage(v, actor, peer) { if (!v || !uuid.test(v.id) || !uuid.test(v.sender_id) || !uuid.test(v.recipient_id) || !((v.sender_id === actor && v.recipient_id === peer) || (v.sender_id === peer && v.recipient_id === actor)) || typeof v.body !== 'string' || v.body.length < 1 || v.body.length > 4000 || (v.read_at !== null && typeof v.read_at !== 'string'))
    throw Error('invalid_response'); messageTime(v.created_at); if (v.read_at !== null)
    messageTime(v.read_at); return v; }
const merge = (old, items) => [...new Map([...old, ...items].map(m => [m.id, m])).values()].sort(compareMessages);
export class MessageStore {
    storage;
    backend;
    queue = Promise.resolve();
    constructor(storage, backend) {
        this.storage = storage;
        this.backend = backend;
    }
    key(actor) { if (!uuid.test(actor))
        throw Error('storage_failed'); return 'til7:messages:v1:' + encodeURIComponent(this.backend) + ':' + actor; }
    serial(fn) { const p = this.queue.then(fn, fn); this.queue = p.catch(() => { }); return p; }
    async read(actor) { const raw = await this.storage.getItem(this.key(actor)); if (raw === null)
        return null; let p; try {
        if (raw.length > 16000)
            throw Error();
        p = JSON.parse(raw);
    }
    catch {
        throw Error('storage_failed');
    } if (!validPending(p, actor))
        throw Error('storage_failed'); return p; }
    load(actor) { return this.serial(() => this.read(actor)); }
    reserve(p) { return this.serial(async () => { if (!validPending(p, p.p_sender))
        throw Error('storage_failed'); const old = await this.read(p.p_sender); if (old && !same(old, p))
        throw Error('pending_exists'); if (!old)
        await this.storage.setItem(this.key(p.p_sender), JSON.stringify(p)); }); }
    finish(p) { return this.serial(async () => { const old = await this.read(p.p_sender); if (old && !same(old, p))
        throw Error('pending_exists'); if (old)
        await this.storage.removeItem(this.key(p.p_sender)); }); }
}
export function createMessenger({ rpc, store, actor, peer = '', randomUUID, onChange = () => { }, active = () => true, blocked = () => false, subscribe }) {
    let alive = true, stop = null, wanted = false, initialized = false, forward = null, oldest = null;
    const live = () => alive && active();
    const state = { threads: [], items: [], readIds: [], ready: false, busy: false, draft: '', pending: null, storageBlocked: false, checked: false, resolved: false, hasOlder: false, needsSync: false, error: '', notice: '', status: 'offline' };
    const publish = () => { if (live())
        onChange({ ...state, threads: [...state.threads], items: [...state.items] }); };
    const available = () => live() && !blocked() && !state.busy;
    async function threads() { const v = await rpc('workspace_state', { p_peer: null }); if (!live())
        return; const a = v?.threads; if (!Array.isArray(a) || a.length > 100 || new Set(a.map((x) => x.peer)).size !== a.length)
        throw Error('invalid_response'); for (const x of a) {
        if (!uuid.test(x?.peer) || x.peer === actor || typeof x.name !== 'string' || typeof x.body !== 'string' || !Number.isSafeInteger(x.unread) || x.unread < 0)
            throw Error('invalid_response');
        messageTime(x.created_at);
    } state.threads = a; }
    async function page(direction, cursor) {
        const v = await rpc('workspace_message_page', { p_peer: peer, p_cursor: cursor?.created_at || null, p_cursor_id: cursor?.id || null, p_direction: direction, p_limit: 50 });
        if (!live())
            return null;
        if (!Array.isArray(v?.items) || v.items.length > 50 || typeof v.has_more !== 'boolean')
            throw Error('invalid_response');
        const items = v.items.map((x) => parseMessage(x, actor, peer));
        if (new Set(items.map((x) => x.id)).size !== items.length || (v.has_more && !items.length) || items.some((x, i) => i > 0 && compareMessages(items[i - 1], x) >= 0) || cursor && items.some((x) => direction === 'older' ? compareMessages(x, cursor) >= 0 : compareMessages(x, cursor) <= 0))
            throw Error('invalid_response');
        return { items: items, has_more: v.has_more };
    }
    async function finish(p) { try {
        await store.finish(p);
        if (live()) {
            state.pending = null;
            state.resolved = false;
        }
    }
    catch {
        if (live()) {
            state.storageBlocked = true;
            state.error = 'storage_failed';
        }
    } }
    async function accept(v, p) { const m = parseMessage(v, actor, p.p_peer); if (m.sender_id !== actor || m.body !== p.p_body || m.request_id !== p.p_request)
        throw Error('invalid_response'); if (peer === p.p_peer)
        state.items = merge(state.items, [m]); state.notice = 'message_sent'; state.resolved = true; state.draft = ''; await finish(p); }
    async function receipt() { const p = state.pending; if (!p)
        return; const m = await rpc('my_workspace_message_request', { p_request: p.p_request }); if (!live())
        return; if (m)
        await accept(m, p); state.checked = true; }
    async function history(older = false) {
        if (!peer)
            return;
        if (!initialized || !forward) {
            const v = await page('older', null);
            if (!live() || !v)
                return;
            state.items = merge(state.items, v.items);
            oldest = v.items[0] || null;
            forward = v.items.at(-1) || null;
            state.hasOlder = v.has_more;
            state.needsSync = false;
            initialized = true;
            return;
        }
        if (older) {
            const v = await page('older', oldest);
            if (!live() || !v)
                return;
            state.items = merge(state.items, v.items);
            oldest = v.items[0] || oldest;
            state.hasOlder = v.has_more;
            return;
        }
        // Realtime lookup or our own send must never move the catch-up cursor past gaps.
        for (let i = 0; i < 10; i++) {
            const v = await page('newer', forward);
            if (!live() || !v)
                return;
            state.items = merge(state.items, v.items);
            forward = v.items.at(-1) || forward;
            state.needsSync = v.has_more;
            if (!v.has_more)
                break;
        }
        if (!state.needsSync) {
            const recent = await page('older', null);
            if (!live() || !recent)
                return;
            state.items = merge(state.items, recent.items);
        }
    }
    function end() { if (!live())
        return; state.busy = false; if (state.storageBlocked)
        state.error = 'storage_failed'; publish(); if (wanted && state.ready && !blocked()) {
        wanted = false;
        void sync();
    } }
    function connect() {
        if (stop || !subscribe)
            return;
        try {
            stop = subscribe(actor, p => {
                if (!live() || blocked())
                    return;
                const x = p?.new;
                if (!uuid.test(x?.id) || ![x.sender_id, x.recipient_id].includes(actor))
                    return;
                // Never render Realtime row bodies. Read the affected row under current server permissions.
                if (peer && [x.sender_id, x.recipient_id].includes(peer))
                    void rpc('workspace_message_get', { p_id: x.id }).then(v => { if (!live() || !v)
                        return; const m = parseMessage(v, actor, peer); if (m.id !== x.id)
                        throw Error('invalid_response'); state.items = merge(state.items, [m]); publish(); }).catch(() => { if (live()) {
                        state.error = 'message_sync_failed';
                        publish();
                    } });
                if (state.busy)
                    wanted = true;
                else
                    void sync();
            }, s => { if (!live())
                return; state.status = ['connected', 'offline', 'connecting'].includes(s) ? s : 'offline'; publish(); if (s === 'connected' && !blocked()) {
                if (state.busy)
                    wanted = true;
                else
                    void sync();
            } });
        }
        catch {
            state.status = 'offline';
            publish();
        }
    }
    async function load() {
        if (!available())
            return;
        state.busy = true;
        state.ready = false;
        state.checked = false;
        state.error = '';
        publish();
        try {
            if (!uuid.test(actor) || peer && (!uuid.test(peer) || peer === actor))
                throw Error('forbidden');
            try {
                state.pending = await store.load(actor);
                if (!live())
                    return;
                state.storageBlocked = false;
                if (!state.pending)
                    state.resolved = false;
            }
            catch {
                if (!live())
                    return;
                state.storageBlocked = true;
                state.error = 'storage_failed';
            }
            const c = await rpc('workspace_contract', {});
            if (!live())
                return;
            if (c?.version !== 1 || c.messages !== true || c.message_send !== 'send_workspace_message_for_user' || c.message_lookup !== 'workspace_message_get' || c.message_request !== 'my_workspace_message_request' || c.message_page !== 'workspace_message_page')
                throw Error('service_unavailable');
            await threads();
            if (!live())
                return;
            await history();
            if (!live())
                return;
            await receipt();
            if (!live())
                return;
            state.ready = true;
            state.checked = true;
            connect();
        }
        catch (e) {
            if (live()) {
                state.ready = false;
                state.checked = false;
                state.error = e?.message || 'message_sync_failed';
            }
        }
        finally {
            end();
        }
    }
    async function sync(older = false) { if (!available()) {
        if (live() && !older)
            wanted = true;
        return;
    } if (!state.ready || (older && !state.hasOlder))
        return; state.busy = true; state.error = ''; publish(); try {
        await threads();
        if (!live())
            return;
        await history(older);
    }
    catch {
        if (live())
            state.error = 'message_sync_failed';
    }
    finally {
        end();
    } }
    async function send(retry = false) {
        if (!available() || !state.ready || !state.checked || state.storageBlocked || state.resolved)
            return;
        let p = retry ? state.pending : null;
        if (retry && !p || !retry && (state.pending || !peer))
            return;
        if (!retry) {
            try {
                p = { p_sender: actor, p_peer: peer, p_body: state.draft.trim(), p_request: randomUUID() };
                if (!validPending(p, actor))
                    throw Error();
            }
            catch {
                state.error = 'invalid_message';
                publish();
                return;
            }
        }
        if (!p)
            return;
        state.busy = true;
        state.error = '';
        publish();
        try {
            try {
                await store.reserve(p);
                if (!live())
                    return;
                state.pending = p;
            }
            catch {
                if (live()) {
                    state.storageBlocked = true;
                    state.error = 'storage_failed';
                }
                return;
            }
            const id = await rpc('send_workspace_message_for_user', p);
            if (!live())
                return;
            if (!uuid.test(id))
                throw Error('invalid_response');
            const m = await rpc('my_workspace_message_request', { p_request: p.p_request });
            if (!live())
                return;
            if (m?.id !== id)
                throw Error('invalid_response');
            await accept(m, p);
        }
        catch (e) {
            if (!live())
                return;
            const known = ['blocked', 'invalid_message', 'too_many_attempts'].find(s => String(e?.message).includes(s));
            if (known) {
                state.error = known;
                await finish(p);
            }
            else {
                state.error = 'result_unknown';
                state.checked = false;
            }
        }
        finally {
            end();
        }
    }
    async function markRead() { if (!available() || !state.ready || !peer)
        return; state.busy = true; state.error = ''; const readIds = state.items.filter(m => m.recipient_id === actor).map(m => m.id); publish(); try {
        await rpc('mark_workspace_read', { p_peer: peer });
        if (!live())
            return;
        state.notice = 'read_saved';
        state.readIds = [...new Set([...state.readIds, ...readIds])];
        await threads();
        if (!live())
            return;
        await history();
    }
    catch {
        if (live())
            state.error = 'read_unconfirmed';
    }
    finally {
        end();
    } }
    return { state, load, sync, send, markRead, edit: (v) => { if (available() && !state.pending && !state.storageBlocked && v.length <= 2000) {
            state.draft = v;
            state.notice = '';
            publish();
        } }, discard: () => { if (available()) {
            state.draft = '';
            publish();
        } }, close: () => { alive = false; wanted = false; stop?.(); } };
}
