// Generated from teacherMaterials.ts. Do not edit independently.
import { applicationReceiptTime } from './teacherApplication.mjs';
export const materialID = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const exact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v, k));
export function materialTuple(v) { if (!materialID(v?.application_request) || !materialID(v.application_version) || !['photo', 'qualification'].includes(v.kind) || !['image/jpeg', 'image/png', 'application/pdf'].includes(v.media_type) || !Number.isSafeInteger(v.byte_size) || v.byte_size < 1 || v.byte_size > (v.kind === 'photo' ? 5242880 : 8388608) || v.kind === 'photo' && v.media_type === 'application/pdf')
    throw Error('material_invalid'); }
export function materialView(v, actor, record) {
    materialTuple(v);
    if (!materialID(v.id) || v.actor !== actor || !materialID(v.revision) || typeof v.current !== 'boolean' || !['reserved', 'quarantined', 'ready', 'blocked', 'accepted', 'needs_changes'].includes(v.state))
        throw Error('material_invalid');
    const created = applicationReceiptTime(v.created_at), expires = applicationReceiptTime(v.expires_at), received = v.received_at === null ? null : applicationReceiptTime(v.received_at);
    if (Date.parse(expires) <= Date.parse(created) || (v.state === 'reserved') !== (received === null) || (['reserved', 'quarantined', 'ready'].includes(v.state) ? v.reason !== null : v.state === 'blocked' ? v.reason !== 'unsafe' : v.state === 'accepted' ? v.reason !== 'accepted' : !['unclear', 'wrong_material', 'expired_qualification'].includes(v.reason)))
        throw Error('material_invalid');
    if (record && (['application_request', 'application_version', 'kind', 'media_type', 'byte_size'].some(k => v[k] !== record[k]) || v.id !== record.material_id || record.received_at !== null && received !== record.received_at))
        throw Error('material_invalid');
    return { id: v.id, actor, application_request: v.application_request, application_version: v.application_version, kind: v.kind, media_type: v.media_type, byte_size: v.byte_size, revision: v.revision, state: v.state, current: v.current, reason: v.reason, created_at: created, expires_at: expires, received_at: received };
}
export function materialContext(v, actor) {
    if (!exact(v, ['actor', 'status', 'application_request', 'application_version', 'can_reserve']) || v.actor !== actor || ![null, 'pending', 'approved', 'rejected', 'suspended'].includes(v.status) || !(v.application_request === null || materialID(v.application_request)) || !(v.application_version === null || materialID(v.application_version)) || typeof v.can_reserve !== 'boolean' || v.status === null && (v.application_request !== null || v.application_version !== null) || v.status !== null && v.application_version === null || v.can_reserve !== (v.application_request !== null && ['pending', 'approved', 'rejected'].includes(v.status)))
        throw Error('material_invalid');
    return { ...v };
}
export function materialScope(config, backend) { if (config?.enabled !== true)
    return null; const origin = (v) => { let u; try {
    u = new URL(v);
}
catch {
    throw Error('material_config_invalid');
} if (u.protocol !== 'https:' || u.origin !== v || u.username || u.password)
    throw Error('material_config_invalid'); return v; }; if (config.environment !== 'isolated')
    throw Error('material_config_invalid'); return JSON.stringify(['isolated', origin(backend), origin(config.apiOrigin)]); }
const queues = new Map();
export function createMaterialStore(storage, scope, actor, lock) {
    let tuple;
    try {
        tuple = JSON.parse(scope);
    }
    catch {
        throw Error('material_storage_invalid');
    }
    if (!materialID(actor) || !Array.isArray(tuple) || tuple.length !== 3 || materialScope({ enabled: true, environment: tuple[0], apiOrigin: tuple[2] }, tuple[1]) !== scope || typeof lock !== 'function')
        throw Error('material_storage_invalid');
    const key = 'til7-material-v1:' + encodeURIComponent(scope) + ':' + actor;
    const parse = (raw) => { if (raw === null)
        return null; let v; try {
        if (typeof raw !== 'string' || raw.length > 2048)
            throw Error();
        v = JSON.parse(raw);
        materialTuple(v);
        if (!exact(v, ['version', 'scope', 'actor', 'material_id', 'application_request', 'application_version', 'kind', 'media_type', 'byte_size', 'phase', 'received_at']) || v.version !== 1 || v.scope !== scope || v.actor !== actor || !materialID(v.material_id) || !['reserve', 'upload'].includes(v.phase) || v.received_at !== null && applicationReceiptTime(v.received_at) !== v.received_at)
            throw Error();
    }
    catch {
        throw Error('material_storage_invalid');
    } return { ...v }; };
    const io = { get: async () => parse(await storage.getItem(key)), put: async (r) => { const text = JSON.stringify(r); parse(text); await storage.setItem(key, text); }, remove: () => storage.removeItem(key) };
    return { scope, actor, run: (fn, check) => { const prior = queues.get(key) || Promise.resolve(), job = prior.catch(() => { }).then(() => { check(); return lock(key, async () => { check(); return fn(io); }); }); queues.set(key, job); void job.finally(() => { if (queues.get(key) === job)
            queues.delete(key); }).catch(() => { }); return job; } };
}
export function createTeacherMaterials(options = {}) {
    let s = { enabled: options.enabled === true, ready: false, busy: false, context: null, items: [], record: null, material: null, selected: null, review: null, uploadReady: false, error: null };
    let closed = false, body = null, reviewTime = 0, known = null;
    const facts = new Map();
    const copy = () => JSON.parse(JSON.stringify(s));
    if (!s.enabled)
        return { get state() { return copy(); }, close() { }, load: async () => { }, select: () => { }, clearSelection() { }, review: async () => { }, cancel() { }, confirm: async () => { } };
    const { actor, store, api, uuid, now = Date.now, active = () => true, onChange = () => { } } = options;
    if (!materialID(actor) || store?.actor !== actor || !api || !['context', 'list', 'status', 'reserve', 'receive', 'close'].every(k => typeof api[k] === 'function') || typeof uuid !== 'function')
        throw Error('material_config_invalid');
    const live = () => !closed && active(), check = () => { if (!live())
        throw Error('material_inactive'); }, emit = (v) => { if (live()) {
        s = { ...s, ...v };
        onChange(copy());
    } };
    const same = (a, b) => ['scope', 'actor', 'material_id', 'application_request', 'application_version', 'kind', 'media_type', 'byte_size'].every(k => a[k] === b[k]);
    const drop = () => { body = null; emit({ selected: null, review: null, uploadReady: false }); };
    const work = async (run) => { if (!live() || s.busy)
        return; emit({ busy: true, error: null }); try {
        await store.run(async (c) => { check(); await run(c); check(); }, check);
    }
    catch (e) {
        drop();
        emit({ ready: false, material: null, context: null, items: [], error: ['material_changed', 'material_storage_changed'].includes(e.message) ? e.message : 'material_result_unknown' });
    }
    finally {
        emit({ busy: false });
    } };
    const fresh = async () => { const v = materialContext(await api.context(), actor); check(); return v; };
    const current = (v, r) => v.can_reserve && v.application_request === r.application_request && v.application_version === r.application_version;
    const acceptFact = (m, target = facts) => { const prior = target.get(m.id); if (prior) {
        materialView(m, actor, { ...prior, material_id: prior.id });
        if (m.created_at !== prior.created_at || m.expires_at !== prior.expires_at)
            throw Error('material_invalid');
        if (prior.received_at) {
            const transitions = { quarantined: ['quarantined', 'ready', 'blocked', 'accepted', 'needs_changes'], ready: ['ready', 'accepted', 'needs_changes'], blocked: ['blocked'], accepted: ['accepted'], needs_changes: ['needs_changes'] };
            if (m.received_at !== prior.received_at || !transitions[prior.state]?.includes(m.state))
                throw Error('material_invalid');
        }
    } if (!prior && target.size >= 128)
        throw Error('material_invalid'); target.set(m.id, m); return m; };
    const checkedStatus = async (r) => {
        const v = await api.status(r);
        check();
        if (!exact(v, ['material_id', 'application_request', 'found', 'material']) || v.material_id !== r.material_id || v.application_request !== r.application_request || typeof v.found !== 'boolean' || v.found !== (v.material !== null))
            throw Error('material_invalid');
        const m = v.found ? materialView(v.material, actor, r) : null;
        if ((known || r.received_at) && (!m || m.received_at !== (known?.received_at || r.received_at)))
            throw Error('material_invalid');
        if (known && m) {
            const transitions = { quarantined: ['quarantined', 'ready', 'blocked', 'accepted', 'needs_changes'], ready: ['ready', 'accepted', 'needs_changes'], blocked: ['blocked'], accepted: ['accepted'], needs_changes: ['needs_changes'] };
            if (!transitions[known.state]?.includes(m.state))
                throw Error('material_invalid');
        }
        if (m) {
            acceptFact(m);
            if (m.received_at)
                known = m;
        }
        return m;
    };
    const persistReceived = async (c, r, m) => { if (!m?.received_at)
        return r; const old = await c.get(); check(); if (!old || !same(old, r) || old.received_at !== null && old.received_at !== m.received_at)
        throw Error('material_storage_changed'); const next = { ...old, received_at: m.received_at }; await c.put(next); check(); const saved = await c.get(); check(); if (!saved || JSON.stringify(saved) !== JSON.stringify(next))
        throw Error('material_storage_changed'); emit({ record: saved }); return saved; };
    const receipt = (m) => { acceptFact(m); if (known && m.received_at !== known.received_at)
        throw Error('material_invalid'); if (m.received_at)
        known = m; emit({ material: m }); };
    return { get state() { return copy(); }, close() { closed = true; body = null; known = null; facts.clear(); api.close(); s = { ...s, context: null, items: [], material: null, selected: null, record: null, review: null, uploadReady: false, busy: false }; },
        load: () => work(async (c) => {
            drop();
            emit({ ready: false, material: null, context: null, items: [] });
            let r;
            try {
                r = await c.get();
            }
            catch (e) {
                if (!s.record)
                    throw e;
                r = null;
            }
            check();
            if (s.record && (!r || !same(r, s.record))) {
                const m = await checkedStatus(s.record);
                emit({ material: m, ready: false, error: 'material_storage_changed' });
                return;
            }
            emit({ record: r });
            if (r) {
                const m = await checkedStatus(r);
                await persistReceived(c, r, m);
                emit({ ready: true, material: m });
                return;
            }
            const v = await fresh(), rows = v.application_request ? await api.list(v.application_request) : [];
            check();
            if (!Array.isArray(rows) || rows.length > 10)
                throw Error('material_invalid');
            const ids = new Set(), staged = new Map(facts);
            const items = rows.map(x => { const m = materialView(x, actor); if (m.application_request !== v.application_request || ids.has(m.id))
                throw Error('material_invalid'); ids.add(m.id); return acceptFact(m, staged); });
            if ([...facts.values()].some(m => m.received_at && m.application_request === v.application_request && !ids.has(m.id)))
                throw Error('material_invalid');
            facts.clear();
            for (const [id, m] of staged)
                facts.set(id, m);
            emit({ ready: true, context: v, items });
        }),
        select: (value) => { if (!live() || s.busy || !s.ready || s.record || !s.context?.can_reserve)
            return; try {
            materialTuple({ ...value, application_request: s.context.application_request, application_version: s.context.application_version });
            if (!value.body || typeof value.body !== 'object')
                throw Error();
            body = value.body;
            emit({ selected: { kind: value.kind, media_type: value.media_type, byte_size: value.byte_size }, review: null, uploadReady: false, error: null });
        }
        catch {
            drop();
            emit({ error: 'material_invalid_file' });
        } },
        clearSelection: () => { if (live() && !s.busy && !s.record)
            drop(); },
        cancel: () => { if (live() && !s.busy) {
            if (s.record && !(body && s.uploadReady && s.record.phase === 'reserve' && s.record.received_at === null))
                drop();
            else
                emit({ review: null });
        } },
        review: (kind) => work(async (c) => {
            emit({ review: null });
            const observed = now();
            if (!Number.isFinite(observed))
                throw Error('material_changed');
            if (kind === 'reserve') {
                if (!body || !s.selected || s.record || !s.ready || !s.context)
                    throw Error('material_changed');
                const v = await fresh();
                if (!current(v, { ...s.selected, application_request: s.context.application_request, application_version: s.context.application_version }))
                    throw Error('material_changed');
                emit({ context: v });
            }
            else {
                const r = s.record, old = await c.get();
                check();
                if (!r || !old || !same(old, r))
                    throw Error('material_storage_changed');
                const m = await checkedStatus(r);
                if (!m)
                    throw Error('material_changed');
                receipt(m);
                if (kind === 'clear') {
                    if (!m.received_at)
                        throw Error('material_changed');
                    await persistReceived(c, r, m);
                }
                else if (kind === 'upload') {
                    if (!s.uploadReady || !body || old.phase !== 'reserve' || old.received_at !== null || m.state !== 'reserved' || !m.current || Date.parse(m.expires_at) <= observed || !current(await fresh(), r))
                        throw Error('material_changed');
                }
                else
                    throw Error('material_changed');
            }
            check();
            reviewTime = now();
            if (!Number.isFinite(reviewTime) || reviewTime < observed)
                throw Error('material_changed');
            emit({ review: kind });
        }),
        confirm: () => work(async (c) => {
            const kind = s.review, time = now();
            if (!kind || !Number.isFinite(time) || time < reviewTime || time - reviewTime > 60000)
                throw Error('material_changed');
            emit({ review: null });
            if (kind === 'reserve') {
                if (s.record || !s.selected || !body || !s.context || await c.get())
                    throw Error('material_storage_changed');
                check();
                const tuple = { ...s.selected, application_request: s.context.application_request, application_version: s.context.application_version };
                if (!current(await fresh(), tuple))
                    throw Error('material_changed');
                if (await c.get())
                    throw Error('material_storage_changed');
                check();
                const id = uuid();
                if (!materialID(id))
                    throw Error('material_invalid');
                const r = { ...tuple, version: 1, scope: store.scope, actor, material_id: id, phase: 'reserve', received_at: null };
                emit({ record: r });
                await c.put(r);
                check();
                const saved = await c.get();
                check();
                if (!saved || JSON.stringify(saved) !== JSON.stringify(r))
                    throw Error('material_storage_changed');
                const existing = await checkedStatus(r);
                if (existing) {
                    receipt(existing);
                    await persistReceived(c, r, existing);
                    drop();
                    return;
                }
                if (!current(await fresh(), r))
                    throw Error('material_changed');
                const m = materialView(await api.reserve(r), actor, r);
                check();
                if (m.state !== 'reserved' || !m.current || Date.parse(m.expires_at) <= now())
                    throw Error('material_invalid');
                receipt(m);
                emit({ ready: true, uploadReady: true });
            }
            else {
                const r = s.record, old = await c.get();
                check();
                if (!r || !old || !same(old, r))
                    throw Error('material_storage_changed');
                const m = await checkedStatus(r);
                if (!m)
                    throw Error('material_changed');
                receipt(m);
                if (kind === 'clear') {
                    if (!m.received_at)
                        throw Error('material_changed');
                    await persistReceived(c, r, m);
                    await c.remove();
                    check();
                    if (await c.get())
                        throw Error('material_storage_changed');
                    check();
                    known = null;
                    body = null;
                    emit({ record: null, material: null, selected: null, uploadReady: false, ready: false, context: null, items: [] });
                    return;
                }
                if (!s.uploadReady || !body || old.phase !== 'reserve' || old.received_at !== null || m.state !== 'reserved' || !m.current || Date.parse(m.expires_at) <= now() || !current(await fresh(), r))
                    throw Error('material_changed');
                const next = { ...old, phase: 'upload' };
                await c.put(next);
                check();
                const saved = await c.get();
                check();
                if (!saved || JSON.stringify(saved) !== JSON.stringify(next))
                    throw Error('material_storage_changed');
                emit({ record: next, uploadReady: false });
                const uploaded = materialView(await api.receive(next, body), actor, next);
                check();
                if (!uploaded.received_at)
                    throw Error('material_invalid');
                receipt(uploaded);
                await persistReceived(c, next, uploaded);
                drop();
                emit({ ready: true });
            }
        })
    };
}
