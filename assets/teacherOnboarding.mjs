// Generated from teacherOnboarding.ts. Do not edit independently.
import { applicationForm, applicationReceiptTime, createTeacherApplication, readTeacherApplication } from './teacherApplication.mjs';
const UUID = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const exact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v, k));
const TAGS = ['beginner', 'daily', 'business', 'kids', 'hsk', 'exam', 'trade', 'cyrillic', 'arabic', 'latin', 'speaking'];
export const emptyTeachingDraft = () => ({ country: 'KZ', tz: 'Asia/Almaty', bio: '', video: '', tags: [], langs: {}, step: 1 });
export function teachingDraft(v) {
    if (!exact(v, ['country', 'tz', 'bio', 'video', 'tags', 'langs', 'step']) || !['country', 'tz', 'bio', 'video'].every(k => typeof v[k] === 'string') || !/^[A-Z]{2}$/.test(v.country) || v.tz.length > 100 || !v.tz || [...v.bio].length > 2000 || v.video.length > 500 || !Number.isInteger(v.step) || v.step < 1 || v.step > 3 || !Array.isArray(v.tags) || v.tags.length > 11 || new Set(v.tags).size !== v.tags.length || v.tags.some((x) => !TAGS.includes(x)) || !v.langs || typeof v.langs !== 'object' || Array.isArray(v.langs) || Object.keys(v.langs).length > 100 || Object.entries(v.langs).some(([k, x]) => !/^[a-z]{2,3}$/.test(k) || !['N', 'C2', 'C1', 'B2', 'B1'].includes(x)))
        throw Error('application_draft_invalid');
    return { ...v, tags: [...v.tags].sort(), langs: Object.fromEntries(Object.entries(v.langs).sort()) };
}
const queues = new Map();
export function createApplicationStore(storage, scope, actor, lock) {
    let u;
    try {
        u = new URL(scope);
    }
    catch {
        throw Error('application_storage_unavailable');
    }
    if (!UUID(actor) || u.protocol !== 'https:' || u.username || u.password || u.origin !== scope)
        throw Error('application_storage_unavailable');
    const key = 'til7-teacher-v1:' + encodeURIComponent(scope) + ':' + actor;
    function parse(raw, kind) {
        if (raw === null)
            return null;
        if (typeof raw !== 'string' || raw.length > 16000)
            throw Error('application_storage_invalid');
        let v;
        try {
            v = JSON.parse(raw);
        }
        catch {
            throw Error('application_storage_invalid');
        }
        if (v?.version !== 1 || v.scope !== scope || v.actor !== actor)
            throw Error('application_storage_invalid');
        if (kind === 'draft') {
            if (!exact(v, ['version', 'scope', 'actor', 'revision', 'value']) || !UUID(v.revision))
                throw Error('application_storage_invalid');
            return { ...v, value: teachingDraft(v.value) };
        }
        if (!exact(v, ['version', 'scope', 'actor', 'request_id', 'base_version', 'reservation', 'accepted_at']) || !UUID(v.request_id) || !UUID(v.reservation) || v.base_version !== null && !UUID(v.base_version))
            throw Error('application_storage_invalid');
        return { ...v, accepted_at: v.accepted_at === null ? null : applicationReceiptTime(v.accepted_at) };
    }
    const context = { draft: async () => parse(await storage.getItem(key + ':draft'), 'draft'), request: async () => parse(await storage.getItem(key + ':request'), 'request'),
        putDraft: async (v) => { parse(JSON.stringify(v), 'draft'); await storage.setItem(key + ':draft', JSON.stringify(v)); }, putRequest: async (v) => { parse(JSON.stringify(v), 'request'); await storage.setItem(key + ':request', JSON.stringify(v)); }, removeRequest: () => storage.removeItem(key + ':request') };
    return { scope, actor, run: (fn, check) => { const prior = queues.get(key) || Promise.resolve(), job = prior.catch(() => { }).then(() => { check(); return lock ? lock(key, async () => { check(); return fn(context); }) : fn(context); }); queues.set(key, job); void job.finally(() => { if (queues.get(key) === job)
            queues.delete(key); }).catch(() => { }); return job; } };
}
export function createTeacherOnboarding({ rpc, actor, store, uuid, active = () => true, onChange = () => { } }) {
    if (store.actor !== actor)
        throw Error('application_storage_invalid');
    let closed = false, initialized = false, claim = null, context = null;
    let s = { ready: false, busy: false, draft: emptyTeachingDraft(), name: '', agreed: false, publicDirty: false, saved: false, revision: null, record: null, recovered: null, application: null, error: null };
    const live = () => !closed && active(), check = () => { if (!live())
        throw Error('application_inactive'); }, copy = () => JSON.parse(JSON.stringify(s));
    const emit = (patch) => { if (live()) {
        s = { ...s, ...patch };
        onChange(copy());
    } };
    const id = () => { const v = uuid().toLowerCase(); if (!UUID(v))
        throw Error('invalid_application'); return v; };
    const same = (a, b) => a.request_id === b.request_id && a.base_version === b.base_version && a.reservation === b.reservation;
    const makeInner = () => createTeacherApplication({ rpc, actor, uuid: id, active: live, onChange: application => emit({ application }), beforeConfirm: async (p) => {
            check();
            if (!context)
                throw Error('application_storage_unavailable');
            if (!claim)
                claim = id();
            const next = { version: 1, scope: store.scope, actor, request_id: p.id, base_version: p.version, reservation: claim, accepted_at: null };
            const old = await context.request();
            check();
            if (old && !same(old, next))
                throw Error('application_request_exists');
            if (!old) {
                await context.putRequest(next);
                check();
            }
            const saved = await context.request();
            check();
            if (!saved || !same(saved, next))
                throw Error('application_storage_changed');
            emit({ record: saved });
        } });
    let inner = makeInner();
    const transaction = async (run) => { if (!live() || s.busy)
        return; emit({ busy: true, error: null }); try {
        await store.run(async (c) => { context = c; try {
            check();
            await run(c);
            check();
        }
        finally {
            context = null;
        } }, check);
    }
    catch (e) {
        emit({ error: ['application_draft_conflict', 'application_request_exists', 'application_storage_changed', 'application_storage_invalid'].includes(e.message) ? e.message : 'application_storage_unknown', ready: false });
    }
    finally {
        emit({ busy: false });
    } };
    const snapshot = () => s.recovered || s.application?.snapshot || null;
    const editable = () => s.ready && !s.busy && !s.record && !s.application?.pending && [null, 'rejected'].includes(snapshot()?.status);
    async function persistReceipt(c) { const v = s.application?.accepted ? s.application.snapshot : s.recovered; if (!v?.found || !v.receipt || !s.record)
        return; if (v.request_id !== s.record.request_id || v.receipt.request_id !== s.record.request_id)
        throw Error('application_storage_changed'); const old = await c.request(); check(); if (!old || !same(old, s.record) || old.accepted_at && old.accepted_at !== v.receipt.accepted_at)
        throw Error('application_storage_changed'); const next = { ...old, accepted_at: v.receipt.accepted_at }; await c.putRequest(next); check(); const saved = await c.request(); check(); if (!saved || !same(saved, next) || saved.accepted_at !== next.accepted_at)
        throw Error('application_storage_changed'); emit({ record: saved }); }
    return { get state() { return copy(); }, close() { closed = true; inner.close(); },
        load: () => transaction(async (c) => {
            const record = await c.request(), draft = await c.draft();
            check();
            const previous = s.record, proof = record && previous && same(record, previous) ? s.recovered : null;
            emit({ record: !record && previous ? previous : record, ready: false });
            if (!initialized) {
                if (draft)
                    emit({ draft: draft.value, revision: draft.revision, saved: true, publicDirty: false });
                initialized = true;
            }
            if (!record && previous) {
                const v = await readTeacherApplication(rpc, actor, previous.request_id, live);
                check();
                const known = previous.accepted_at || proof?.receipt?.accepted_at || s.recovered?.receipt?.accepted_at || (s.application?.accepted ? s.application.snapshot?.receipt?.accepted_at : null);
                if (!v.found || !v.receipt || known && known !== v.receipt.accepted_at)
                    throw Error('application_storage_changed');
                inner.close();
                claim = null;
                inner = makeInner();
                emit({ record: null, application: null, recovered: null, name: '', agreed: false });
            }
            if (record && (!inner.state.pending || inner.state.pending.id !== record.request_id || claim !== record.reservation || inner.state.pending.version !== record.base_version)) {
                if (!previous || !same(previous, record)) {
                    inner.close();
                    claim = null;
                    inner = makeInner();
                    emit({ application: null, recovered: null, name: '', agreed: false });
                }
                const v = await readTeacherApplication(rpc, actor, record.request_id, live);
                check();
                const known = proof?.receipt?.accepted_at || record.accepted_at;
                if (known && (!v.found || v.receipt?.accepted_at !== known || record.accepted_at && record.accepted_at !== known))
                    throw Error('application_storage_changed');
                emit({ recovered: v, ready: true });
            }
            else {
                await inner.load();
                check();
                emit({ recovered: null, ready: inner.state.ready });
                if (!draft && !s.publicDirty && !s.record && inner.state.snapshot?.profile) {
                    const p = inner.state.snapshot.profile;
                    try {
                        emit({ draft: teachingDraft({ ...p, step: 1 }) });
                    }
                    catch { /* keep empty editable fields */ }
                }
            }
        }),
        edit: (key, value) => { if (!editable())
            return; if (inner.state.review)
            inner.cancel(); if (key === 'name') {
            emit({ name: String(value).slice(0, 120), agreed: false });
            return;
        } if (key === 'agreed') {
            emit({ agreed: value === true });
            return;
        } try {
            const draft = teachingDraft({ ...s.draft, [key]: value });
            emit({ draft, publicDirty: true, saved: false, agreed: false });
        }
        catch {
            emit({ error: 'application_draft_invalid' });
        } },
        step: (step) => { if (!editable() || !Number.isInteger(step) || step < 1 || step > 3)
            return; if (inner.state.review)
            inner.cancel(); emit({ draft: { ...s.draft, step }, publicDirty: true }); },
        saveDraft: () => transaction(async (c) => { if (s.record || inner.state.pending)
            throw Error('application_request_exists'); const old = await c.draft(); check(); if ((old?.revision || null) !== s.revision)
            throw Error('application_draft_conflict'); const revision = id(), value = teachingDraft(s.draft); await c.putDraft({ version: 1, scope: store.scope, actor, revision, value }); check(); const saved = await c.draft(); check(); if (!saved || saved.revision !== revision || JSON.stringify(saved.value) !== JSON.stringify(value))
            throw Error('application_storage_changed'); emit({ revision, saved: true, publicDirty: false }); }),
        reloadDraft: () => transaction(async (c) => { if (s.record || inner.state.pending)
            throw Error('application_request_exists'); const v = await c.draft(); check(); inner.cancel(); emit({ draft: v?.value || emptyTeachingDraft(), revision: v?.revision || null, name: '', agreed: false, saved: !!v, publicDirty: false, ready: inner.state.ready }); }),
        review: () => { if (!editable())
            return; try {
            const { step, ...publicFields } = s.draft;
            inner.review(applicationForm({ ...publicFields, name: s.name, agreed: s.agreed }));
        }
        catch {
            emit({ error: 'invalid_application' });
        } },
        reviewRetry: () => { if (s.ready && !s.busy && !s.recovered)
            inner.reviewRetry(); },
        cancelReview: () => { if (!s.busy)
            inner.cancel(); },
        confirm: () => transaction(async (c) => { if (s.recovered || !s.ready || !inner.state.review)
            return; const old = await c.request(); check(); if (old && (!inner.state.pending || claim !== old.reservation || inner.state.pending.id !== old.request_id))
            throw Error('application_request_exists'); await inner.confirm(); check(); await persistReceipt(c); }),
        saveReceipt: () => transaction(persistReceipt),
        clearAccepted: () => transaction(async (c) => { if (!s.record)
            throw Error('application_storage_changed'); const expected = s.record, known = expected.accepted_at || (s.application?.accepted ? s.application.snapshot?.receipt?.accepted_at : s.recovered?.receipt?.accepted_at), old = await c.request(); check(); if (!old || !same(old, expected))
            throw Error('application_storage_changed'); const v = await readTeacherApplication(rpc, actor, old.request_id, live); check(); if (!v.found || !v.receipt || known && known !== v.receipt.accepted_at)
            throw Error('application_storage_changed'); await c.removeRequest(); check(); if (await c.request())
            throw Error('application_storage_changed'); check(); inner.close(); claim = null; inner = makeInner(); emit({ record: null, recovered: null, name: '', agreed: false, application: null, ready: false }); await inner.load(); check(); emit({ ready: inner.state.ready }); }) };
}
