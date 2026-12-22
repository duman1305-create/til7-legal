// Generated from teacherProfileEditor.ts. Do not edit independently.
import { profileRevisionContract, profileRevisionForm, profileRevisionReadArgs, profileRevisionSaveArgs, profileRevisionSnapshot } from './teacherProfileRevision.mjs';
const copy = (v) => JSON.parse(JSON.stringify(v));
const id = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const exact = (v, keys) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v, k));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const tuple = (r) => [r.scope, r.actor, r.request_id, r.head, r.base_version];
const sameTuple = (a, b) => same(tuple(a), tuple(b));
const blank = (enabled = true) => ({ enabled, ready: false, busy: false, waiting: false, error: '', data: null, record: null, persisted: false, draft: null, review: null });
export function profileEditorScope(config, origin, actor) {
    if (config?.enabled !== true)
        return null;
    try {
        const u = new URL(origin);
        if (config.environment !== 'isolated' || u.protocol !== 'https:' || u.origin !== origin || u.username || u.password || !id(actor))
            throw Error();
        return origin;
    }
    catch {
        throw Error('profile_revision_config_invalid');
    }
}
function recordValue(v, scope, actor) {
    if (!exact(v, ['version', 'scope', 'actor', 'request_id', 'head', 'base_version', 'receipt']) || v.version !== 1 || v.scope !== scope || v.actor !== actor || !id(v.request_id) || !(v.head === null || id(v.head)) || !id(v.base_version))
        throw Error('profile_revision_storage_invalid');
    if (v.receipt !== null) {
        if (!exact(v.receipt, ['result_version', 'changed', 'accepted_at']))
            throw Error('profile_revision_storage_invalid');
        try {
            profileRevisionSnapshot({ actor, status: 'approved', application_request: v.head, application_version: v.base_version, profile: { bio: '', video: '', tags: [] }, request_id: v.request_id, found: true, receipt: { request_id: v.request_id, application_request: v.head, base_version: v.base_version, ...v.receipt, matches: null } }, actor, v.request_id);
        }
        catch {
            throw Error('profile_revision_storage_invalid');
        }
    }
    return { version: 1, scope, actor, request_id: v.request_id, head: v.head, base_version: v.base_version, receipt: v.receipt === null ? null : { result_version: v.receipt.result_version, changed: v.receipt.changed, accepted_at: v.receipt.accepted_at } };
}
// Queue covers the entire actual dependency chain. The injected lease supplies
// Web Locks across cooperating tabs; a native same-process lease is not a CAS
// across operating-system processes. Do not shorten either lease on UI timeout.
const queues = new Map();
export function createProfileRevisionStore(storage, scope, actor, lease) {
    if (profileEditorScope({ enabled: true, environment: 'isolated' }, scope, actor) !== scope || typeof lease !== 'function')
        throw Error('profile_revision_storage_invalid');
    const key = 'til7-profile-revision-v1:' + encodeURIComponent(scope) + ':' + actor;
    const parse = (raw) => { if (raw === null)
        return null; try {
        if (typeof raw !== 'string' || raw.length > 2048)
            throw Error();
        return recordValue(JSON.parse(raw), scope, actor);
    }
    catch {
        throw Error('profile_revision_storage_invalid');
    } };
    const io = { get: async () => parse(await storage.getItem(key)), put: async (r) => { const text = JSON.stringify(recordValue(r, scope, actor)); await storage.setItem(key, text); }, remove: () => storage.removeItem(key) };
    return { scope, actor, run: (fn, check) => { const prior = queues.get(key) || Promise.resolve(); const job = prior.catch(() => { }).then(() => { check(); return lease(key, async () => { check(); return fn(io); }); }); queues.set(key, job); void job.finally(() => { if (queues.get(key) === job)
            queues.delete(key); }).catch(() => { }); return job; } };
}
export function createTeacherProfileEditor(options = {}) {
    const disabled = () => ({ get state() { return blank(false); }, load: async () => { }, select: (_v) => { }, review: async (_kind = 'save') => { }, cancel() { }, confirm: async () => { }, clear() { }, close() { } });
    if (options.preview || options.config?.enabled !== true)
        return disabled();
    // Validate identity/scope before accessing enabled-only dependency getters.
    let scope;
    try {
        scope = profileEditorScope(options.config, options.backendOrigin, options.actor);
    }
    catch {
        return disabled();
    }
    const { actor, store, rpc, session, uuid, active = () => true, visible = () => true, onChange = () => { }, subscribeInvalidation, timeoutMs = 15000, reviewMs = 60000 } = options;
    if (!scope || store?.scope !== scope || store?.actor !== actor || typeof store.run !== 'function' || typeof rpc !== 'function' || typeof session !== 'function' || typeof uuid !== 'function' || !Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 15000 || !Number.isSafeInteger(reviewMs) || reviewMs < 1 || reviewMs > 60000)
        return disabled();
    let alive = true, generation = 0, inFlight = false, s = blank(), known = null, stage = null, abort = null;
    // A consumer's rendering failure cannot strand the actual-flight permit or
    // turn an already checked response into an uncertain business result.
    const live = () => alive && active(), emit = () => { if (live())
        try {
            onChange(copy(s));
        }
        catch { /* Consumer observer failure is isolated from the controller. */ } };
    const clear = (notify = true) => { generation++; abort?.abort(); stage = null; s = { ...blank(), busy: inFlight, waiting: inFlight }; try {
        options.onInvalidation?.();
    }
    catch { /* Consumer draft cleanup cannot strand the controller. */ } if (notify)
        emit(); };
    const unsubscribe = subscribeInvalidation?.(() => clear());
    const adopt = (r) => {
        if (known && (!r || !sameTuple(known, r) || known.receipt && r.receipt && !same(known.receipt, r.receipt)))
            throw Error('profile_revision_storage_changed');
        if (!known && r)
            known = copy(r);
        else if (known && r?.receipt)
            known = copy(r);
        return known;
    };
    const evidence = (v, r) => {
        if (!v.found) {
            if (r.receipt)
                throw Error('profile_revision_response_invalid');
            return null;
        }
        const p = v.receipt;
        if (p.application_request !== r.head || p.base_version !== r.base_version)
            throw Error('profile_revision_response_invalid');
        const fact = { result_version: p.result_version, changed: p.changed, accepted_at: p.accepted_at };
        if (r.receipt && !same(r.receipt, fact))
            throw Error('profile_revision_response_invalid');
        return fact;
    };
    const work = async (run, limit) => {
        if (!live() || !visible() || inFlight)
            return;
        const g = ++generation, began = performance.now(), expires = Math.min(began + timeoutMs, limit ?? Infinity);
        inFlight = true;
        abort = new AbortController();
        const signal = abort.signal;
        s = { ...s, busy: true, waiting: false, error: '', review: null };
        emit();
        const check = () => { if (!live() || !visible() || g !== generation || signal.aborted)
            throw Error('profile_revision_inactive'); const now = performance.now(); if (!Number.isFinite(now) || now < began || now >= expires)
            throw Error('profile_revision_unavailable'); };
        const identity = async () => { check(); const v = await session(); check(); if (v?.actor !== actor || typeof v.token !== 'string' || !v.token || v.token.length > 8000 || !/^[A-Za-z0-9._~+\/-]+=*$/.test(v.token))
            throw Error('not_authenticated'); return v; };
        const task = Promise.resolve().then(() => store.run(async (io) => { const result = await run(io, check, identity, expires); check(); return result; }, check)).finally(() => { inFlight = false; if (live()) {
            s = { ...s, busy: false, waiting: false };
            emit();
        } });
        let timer;
        const stop = new Promise((_, reject) => { signal.addEventListener('abort', () => reject(Error('profile_revision_inactive')), { once: true }); timer = setTimeout(() => reject(Error('profile_revision_unavailable')), Math.max(0, expires - began)); });
        try {
            const result = await Promise.race([task, stop]);
            check();
            s = { ...s, ...result, busy: inFlight, waiting: false, error: result.error ?? '' };
            emit();
        }
        catch (e) {
            if (live() && g === generation) {
                generation++;
                stage = null;
                const error = ['not_authenticated', 'forbidden', 'profile_revision_changed', 'profile_revision_locked', 'invalid_scripts', 'invalid_profile_revision', 'invalid_url', 'profile_revision_storage_changed', 'profile_revision_storage_invalid', 'profile_revision_response_invalid', 'profile_revision_contract_unavailable'].includes(e?.message) ? e.message : known ? 'profile_revision_result_unknown' : 'profile_revision_unavailable';
                s = { ...blank(), busy: inFlight, waiting: inFlight, error, record: copy(known), persisted: false };
                emit();
            }
        }
        finally {
            clearTimeout(timer);
        }
    };
    const fresh = async (io, check, identity, expectedToken) => {
        const before = await identity();
        if (expectedToken && before.token !== expectedToken)
            throw Error('not_authenticated');
        let r = null, storageError = '';
        try {
            r = await io.get();
            check();
            adopt(r);
        }
        catch (e) {
            check();
            if (!known)
                throw e;
            storageError = e?.message === 'profile_revision_storage_invalid' ? e.message : 'profile_revision_storage_changed';
        }
        const c = await rpc('teacher_profile_revision_contract');
        check();
        profileRevisionContract(c);
        const middle = await identity();
        if (middle.token !== before.token)
            throw Error('not_authenticated');
        const raw = await rpc('my_teacher_profile_revision', profileRevisionReadArgs(actor, known?.request_id ?? null));
        check();
        const data = profileRevisionSnapshot(raw, actor, known?.request_id ?? null);
        const after = await identity();
        if (after.token !== before.token)
            throw Error('not_authenticated');
        let persisted = known ? !storageError && !!r && same(r, known) : false;
        if (known) {
            const fact = evidence(data, known);
            if (fact) {
                known = { ...known, receipt: fact };
                // Receipt repair is local only, after a fresh original-ID read. Never
                // reconstruct a missing or foreign slot or persist the original form.
                if (!storageError) {
                    const latest = await io.get();
                    check();
                    adopt(latest);
                    if (!latest || !sameTuple(latest, known))
                        throw Error('profile_revision_storage_changed');
                    if (!same(latest, known)) {
                        await io.put(known);
                        check();
                    }
                    const back = await io.get();
                    check();
                    if (!back || !same(back, known))
                        throw Error('profile_revision_storage_changed');
                    persisted = true;
                }
            }
        }
        const final = await identity();
        if (final.token !== before.token)
            throw Error('not_authenticated');
        check();
        return { data, record: copy(known), persisted, token: before.token, error: storageError };
    };
    return {
        get state() { if (!active() || !visible())
            clear(false); return copy(s); }, clear,
        close() { clear(false); alive = false; unsubscribe?.(); s = blank(); },
        load: () => work(async (io, check, identity) => { stage = null; const v = await fresh(io, check, identity); return { ready: true, data: v.data, record: v.record, persisted: v.persisted, draft: null, review: null, error: v.error }; }),
        select(v) { if (!live() || !visible() || inFlight || known || !s.ready || s.data?.status !== 'approved')
            return; stage = null; try {
            s = { ...s, draft: profileRevisionForm(v), review: null, error: '' };
        }
        catch (e) {
            s = { ...s, draft: null, review: null, error: e.message === 'invalid_url' ? 'invalid_url' : 'invalid_profile_revision' };
        } emit(); },
        cancel() { if (!live() || inFlight)
            return; stage = null; s = { ...s, draft: null, review: null }; emit(); },
        review(kind = 'save') {
            if (kind !== 'save' && kind !== 'clear')
                return Promise.resolve();
            const form = copy(s.draft);
            stage = null;
            if (kind === 'save' && (!form || known) || kind === 'clear' && !known)
                return Promise.resolve();
            return work(async (io, check, identity) => {
                const v = await fresh(io, check, identity);
                check();
                if (kind === 'save') {
                    if (v.record || v.data.status !== 'approved' || !v.data.application_version)
                        throw Error('profile_revision_locked');
                }
                else if (!v.record?.receipt || !v.persisted)
                    throw Error('profile_revision_result_unknown');
                stage = { kind, token: v.token, expires: performance.now() + reviewMs, head: v.data.application_request, version: v.data.application_version, form, record: v.record };
                return { ready: true, data: v.data, record: v.record, persisted: v.persisted, draft: form, review: kind };
            });
        },
        confirm() {
            const reviewed = stage;
            if (!reviewed || inFlight)
                return Promise.resolve();
            stage = null;
            return work(async (io, check, identity) => {
                const v = await fresh(io, check, identity, reviewed.token);
                check();
                if (reviewed.kind === 'clear') {
                    if (!v.record?.receipt || !v.persisted || !reviewed.record || !same(v.record, reviewed.record))
                        throw Error('profile_revision_storage_changed');
                    const latest = await io.get();
                    check();
                    if (!latest || !same(latest, v.record))
                        throw Error('profile_revision_storage_changed');
                    const last = await identity();
                    if (last.token !== reviewed.token)
                        throw Error('not_authenticated');
                    check();
                    const lastSlot = await io.get();
                    check();
                    if (!lastSlot || !same(lastSlot, v.record))
                        throw Error('profile_revision_storage_changed');
                    await io.remove();
                    check();
                    if (await io.get() !== null)
                        throw Error('profile_revision_storage_changed');
                    check();
                    known = null;
                    return { ready: true, data: null, record: null, persisted: false, draft: null, review: null };
                }
                if (v.record || v.data.status !== 'approved')
                    throw Error('profile_revision_locked');
                if (v.data.application_request !== reviewed.head || v.data.application_version !== reviewed.version)
                    throw Error('profile_revision_changed');
                const request = { id: uuid(), head: reviewed.head, version: reviewed.version, form: reviewed.form };
                const args = profileRevisionSaveArgs(actor, request);
                check();
                const empty = await io.get();
                check();
                if (empty !== null)
                    throw Error('profile_revision_storage_changed');
                known = { version: 1, scope: scope, actor, request_id: request.id, head: request.head, base_version: request.version, receipt: null };
                await io.put(known);
                check();
                const back = await io.get();
                check();
                if (!back || !same(back, known))
                    throw Error('profile_revision_storage_changed');
                const beforeWrite = await identity();
                if (beforeWrite.token !== reviewed.token)
                    throw Error('not_authenticated');
                const lastSlot = await io.get();
                check();
                if (!lastSlot || !same(lastSlot, known))
                    throw Error('profile_revision_storage_changed');
                check();
                const raw = await rpc('save_teacher_profile_revision', args);
                check();
                const data = profileRevisionSnapshot(raw, actor, request.id, { head: request.head, version: request.version, form: request.form });
                if (!data.found || data.receipt?.matches !== true)
                    throw Error('profile_revision_response_invalid');
                const afterWrite = await identity();
                if (afterWrite.token !== reviewed.token)
                    throw Error('not_authenticated');
                const fact = evidence(data, known);
                known = { ...known, receipt: fact };
                const original = await io.get();
                check();
                adopt(original);
                if (!original || !sameTuple(original, known))
                    throw Error('profile_revision_storage_changed');
                await io.put(known);
                check();
                const stored = await io.get();
                check();
                if (!stored || !same(stored, known))
                    throw Error('profile_revision_storage_changed');
                const final = await identity();
                if (final.token !== reviewed.token)
                    throw Error('not_authenticated');
                check();
                return { ready: true, data, record: copy(known), persisted: true, draft: null, review: null };
            }, reviewed.expires);
        }
    };
}
