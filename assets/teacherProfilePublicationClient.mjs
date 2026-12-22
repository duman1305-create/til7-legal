// Generated from teacherProfilePublicationClient.ts. Do not edit independently.
import { profileEditorScope } from './teacherProfileEditor.mjs';
import { profileReviewQueue, profileReviewQueueArgs } from './teacherProfileReview.mjs';
import { profilePublicationContract, profilePublicationContext, profilePublicationContextArgs, profilePublicationArgs, profilePublicationReceipt, profilePublicationReceiptArgs } from './teacherProfilePublication.mjs';
const copy = (v) => JSON.parse(JSON.stringify(v));
const id = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const exact = (v, k) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === k.length && k.every(x => Object.hasOwn(v, x));
// Compare canonical JSON structurally; server JSON key order is immaterial.
const same = (a, b) => a === b || !!a && !!b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => Object.hasOwn(b, k) && same(a[k], b[k]));
const tuple = (r) => Object.fromEntries(Object.entries(r).filter(([k]) => k !== 'receipt'));
const sameTuple = (a, b) => same(tuple(a), tuple(b));
const blank = (enabled = true) => ({ enabled, ready: false, busy: false, waiting: false, error: '', context: null, queue: null, original: null, record: null, persisted: false, review: null, reviewKey: null });
const micros = (v) => { const m = typeof v === 'string' && /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(?:Z|\+00:00)$/.exec(v); if (!m || +m[2] > 23 || +m[3] > 59 || +m[4] > 59 || !Number.isFinite(Date.parse(v)) || new Date(m[1] + 'T00:00:00Z').toISOString().slice(0, 10) !== m[1])
    return null; return BigInt(Date.parse(v.slice(0, 19) + 'Z')) * 1000n + BigInt((m[5] || '').padEnd(6, '0')); };
export function profilePublicationRecord(v, scope, actor) {
    const fail = () => { throw Error('profile_publication_client_storage_invalid'); };
    if (!exact(v, ['version', 'family', 'scope', 'actor', 'teacher', 'proposal_request', 'proposal_version', 'case_id', 'expected_revision', 'request_id', 'receipt']) || v.version !== 1 || v.family !== 'teacher-profile-publication' || v.scope !== scope || v.actor !== actor || ![v.teacher, v.proposal_request, v.proposal_version, v.case_id, v.expected_revision, v.request_id].every(id))
        fail();
    if (v.receipt !== null) {
        const f = v.receipt, a = micros(f?.approved_at), p = micros(f?.published_at);
        if (!exact(f, ['approval_revision', 'approved_at', 'publication_version', 'published_at']) || !id(f.approval_revision) || f.approval_revision === v.expected_revision || !id(f.publication_version) || a === null || p === null || p < a)
            fail();
    }
    return copy(v);
}
const queues = new Map();
let reviewSerial = 0;
export function createProfilePublicationStore(storage, scope, actor, lease) {
    if (profileEditorScope({ enabled: true, environment: 'isolated' }, scope, actor) !== scope || typeof lease !== 'function')
        throw Error('profile_publication_client_storage_invalid');
    const key = 'til7-profile-publication-v1:' + encodeURIComponent(scope) + ':' + actor;
    const parse = (raw) => { if (raw === null)
        return null; try {
        if (typeof raw !== 'string' || raw.length > 2048)
            throw Error();
        return profilePublicationRecord(JSON.parse(raw), scope, actor);
    }
    catch {
        throw Error('profile_publication_client_storage_invalid');
    } };
    const io = { get: async () => parse(await storage.getItem(key)), put: async (r) => storage.setItem(key, JSON.stringify(profilePublicationRecord(r, scope, actor))), remove: () => storage.removeItem(key) };
    return { scope, actor, family: 'teacher-profile-publication', run: (fn, check) => { const prior = queues.get(key) || Promise.resolve(); const job = prior.catch(() => { }).then(() => { check(); return lease(key, async () => { check(); return fn(io); }); }); queues.set(key, job); void job.finally(() => { if (queues.get(key) === job)
            queues.delete(key); }).catch(() => { }); return job; } };
}
export function createTeacherProfilePublicationClient(options = {}) {
    const disabled = () => ({ get state() { return blank(false); }, load: async () => { }, nextPage: async () => { }, inspect: async (_case) => { }, reviewPublish: async (_case) => { }, reviewClear: async () => { }, cancel() { }, confirm: async (_key) => { }, clear() { }, close() { } });
    if (options.preview || options.config?.enabled !== true)
        return disabled();
    let scope;
    try {
        scope = profileEditorScope(options.config, options.backendOrigin, options.actor);
    }
    catch {
        return disabled();
    }
    const { actor, store, rpc: dispatch, session, sessionCurrent, uuid, active = () => true, visible = () => true, onChange = () => { }, subscribeInvalidation, timeoutMs = 15000, reviewMs = 60000 } = options;
    if (!scope || store?.scope !== scope || store?.actor !== actor || store?.family !== 'teacher-profile-publication' || typeof store.run !== 'function' || typeof dispatch !== 'function' || typeof session !== 'function' || typeof sessionCurrent !== 'function' || typeof uuid !== 'function' || !Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 15000 || !Number.isSafeInteger(reviewMs) || reviewMs < 1 || reviewMs > 60000)
        return disabled();
    let alive = true, generation = 0, inFlight = false, clearing = false, emitting = false, s = blank(), known = null, lastIdentity = null;
    let stage = null, abort = null;
    const live = () => { try {
        return alive && active() === true;
    }
    catch {
        return false;
    } }, shown = () => { try {
        return visible() === true;
    }
    catch {
        return false;
    } };
    // Enabled adapters must supply a synchronous current-session predicate and
    // dispatch RPCs using the primitive third-argument binding, never a later
    // implicit SDK session. Awaited storage cannot make an old token current.
    const isCurrent = (v) => { try {
        return sessionCurrent({ actor: v.actor, token: v.token }) === true;
    }
    catch {
        return false;
    } };
    const sameSession = (v) => { if (!isCurrent(v))
        throw Error('not_authenticated'); };
    const rpc = (name, args, binding) => { sameSession(binding); return dispatch(name, args, { actor: binding.actor, token: binding.token }); };
    const guardDisplay = () => { if (lastIdentity && !isCurrent(lastIdentity)) {
        clear(false);
        s = { ...s, error: 'not_authenticated' };
    } };
    const emit = () => { guardDisplay(); if (live() && !emitting) {
        emitting = true;
        try {
            onChange(copy(s));
        }
        catch { /* Render exceptions do not alter business permits. */ }
        finally {
            emitting = false;
        }
    } };
    const clear = (notify = true) => { if (clearing)
        return; clearing = true; try {
        generation++;
        abort?.abort();
        stage = null;
        lastIdentity = null;
        s = { ...blank(alive), busy: inFlight, waiting: inFlight };
        try {
            options.onInvalidation?.();
        }
        catch { /* Clear observers are isolated. */ }
    }
    finally {
        clearing = false;
    } if (notify)
        emit(); };
    const unsubscribe = subscribeInvalidation?.(() => clear());
    const work = async (run, limit) => {
        guardDisplay();
        if (!live() || !shown() || inFlight)
            return;
        const g = ++generation, began = performance.now(), expires = Math.min(began + timeoutMs, limit ?? Infinity);
        inFlight = true;
        abort = new AbortController();
        const signal = abort.signal;
        s = { ...s, busy: true, waiting: false, error: '', review: null, reviewKey: null };
        emit();
        const check = () => { if (!live() || !shown() || g !== generation || signal.aborted)
            throw Error('profile_publication_client_inactive'); const now = performance.now(); if (!Number.isFinite(now) || now < began || now >= expires)
            throw Error('profile_publication_client_unavailable'); };
        let boundIdentity = lastIdentity ? { ...lastIdentity } : null;
        const identity = async () => { check(); const v = await session(); check(); if (v?.actor !== actor || typeof v.token !== 'string' || !v.token || v.token.length > 8000 || !/^[A-Za-z0-9._~+\/-]+=*$/.test(v.token))
            throw Error('not_authenticated'); const snapshot = { actor, token: v.token }; if (boundIdentity && snapshot.token !== boundIdentity.token)
            throw Error('not_authenticated'); sameSession(snapshot); boundIdentity = { ...snapshot }; lastIdentity = { ...snapshot }; return snapshot; };
        const task = Promise.resolve().then(() => store.run(async (io) => { const result = await run(io, check, identity); check(); return result; }, check)).finally(() => { inFlight = false; s = { ...s, busy: false, waiting: false }; if (g !== generation)
            emit(); });
        let timer;
        const stop = new Promise((_, reject) => { signal.addEventListener('abort', () => reject(Error('profile_publication_client_inactive')), { once: true }); timer = setTimeout(() => reject(Error('profile_publication_client_unavailable')), Math.max(0, expires - began)); });
        try {
            const result = await Promise.race([task, stop]);
            check();
            if (boundIdentity)
                sameSession(boundIdentity);
            check();
            s = { ...s, ...result, busy: inFlight, waiting: false, error: result.error ?? '' };
            emit();
        }
        catch (e) {
            if (live() && g === generation) {
                generation++;
                stage = null;
                const privacy = ['not_authenticated', 'forbidden'].includes(e?.message);
                if (privacy)
                    lastIdentity = null;
                const finite = ['profile_publication_apply_failed', 'profile_publication_legacy_request', 'profile_publication_request_changed', 'profile_review_candidate_changed', 'profile_review_candidate_inactive', 'profile_review_case_changed', 'profile_review_case_not_found', 'profile_publication_changed', 'profile_publication_exists', 'profile_publication_response_invalid', 'invalid_profile_publication', 'profile_review_case_closed', 'profile_review_not_active', 'profile_review_changed', 'profile_review_locked', 'profile_review_legacy_request', 'profile_review_response_invalid', 'not_authenticated', 'forbidden', 'invalid_scripts', 'invalid_profile_revision', 'invalid_url', 'profile_publication_client_storage_changed', 'profile_publication_client_storage_invalid', 'profile_publication_client_response_invalid'];
                const error = finite.includes(e?.message) ? e.message : known?.receipt ? 'profile_publication_client_unavailable' : known ? 'profile_publication_client_result_unknown' : 'profile_publication_client_unavailable';
                s = { ...blank(), busy: inFlight, waiting: inFlight, error, record: privacy ? null : copy(known), persisted: false };
                if (privacy)
                    try {
                        options.onInvalidation?.();
                    }
                    catch { /* No display callback can release the actual chain. */ }
                emit();
            }
        }
        finally {
            clearTimeout(timer);
        }
    };
    const adopt = (r) => { if (known && (!r || !sameTuple(known, r) || known.receipt && r.receipt && !same(known.receipt, r.receipt)))
        throw Error('profile_publication_client_storage_changed'); if (!known && r)
        known = copy(r);
    else if (known && r?.receipt)
        known = copy(r); };
    const evidence = (raw, r, frozen) => {
        const v = profilePublicationReceipt(raw, actor, r.case_id, r.request_id);
        if (!v.found) {
            if (r.receipt)
                throw Error('profile_publication_client_response_invalid');
            return { original: v, fact: null };
        }
        const x = v.receipt;
        if (x.teacher_id !== r.teacher || x.candidate_request !== r.proposal_request || x.proposal_version !== r.proposal_version || x.case_revision !== r.expected_revision)
            throw Error('profile_publication_client_response_invalid');
        // Immediate ACK must match every immutable reviewed candidate fact, including
        // head, base, profile and microsecond chronology; a visible publication is
        // never adopted as this actor's original operation.
        if (frozen) {
            const after = { ...copy(frozen), case: { ...copy(frozen.case), current: false }, publication: x };
            profilePublicationContext(after, actor, r.case_id);
        }
        const fact = { approval_revision: x.approval_revision, approved_at: x.approved_at, publication_version: x.publication.version, published_at: x.publication.published_at };
        if (r.receipt && !same(r.receipt, fact))
            throw Error('profile_publication_client_response_invalid');
        return { original: v, fact };
    };
    const fresh = async (io, check, identity, expectedToken, cursor = null) => {
        const who = await identity();
        if (expectedToken && who.token !== expectedToken)
            throw Error('not_authenticated');
        let r = null, error = '';
        try {
            r = await io.get();
            check();
            adopt(r);
        }
        catch (e) {
            check();
            if (!known)
                throw e;
            error = e?.message === 'profile_publication_client_storage_invalid' ? e.message : 'profile_publication_client_storage_changed';
        }
        profilePublicationContract(await rpc('teacher_profile_publication_contract', undefined, { ...who }));
        check();
        let original = null, queue = null, persisted = known ? !error && !!r && same(r, known) : false;
        if (known) {
            const args = profilePublicationReceiptArgs(actor, known.case_id, known.request_id);
            const raw = await rpc('teacher_profile_publication_receipt', args, { ...who });
            check();
            const v = evidence(raw, known);
            original = v.original;
            await identity();
            check();
            if (v.fact) {
                known = { ...known, receipt: v.fact };
                if (!error) {
                    const last = await io.get();
                    check();
                    adopt(last);
                    if (!last || !sameTuple(last, known))
                        throw Error('profile_publication_client_storage_changed');
                    if (!same(last, known)) {
                        sameSession(who);
                        check();
                        await io.put(known);
                        check();
                    }
                    const back = await io.get();
                    check();
                    if (!back || !same(back, known))
                        throw Error('profile_publication_client_storage_changed');
                    persisted = true;
                }
            }
        }
        else {
            queue = profileReviewQueue(await rpc('teacher_profile_review_queue', profileReviewQueueArgs(actor, cursor), { ...who }), actor, cursor);
            check();
        }
        await identity();
        check();
        return { token: who.token, record: copy(known), persisted, original, queue, error };
    };
    const context = async (caseID, token, check) => { const raw = await rpc('teacher_profile_publication_context', profilePublicationContextArgs(actor, caseID), { actor, token }); check(); return profilePublicationContext(raw, actor, caseID); };
    const eligible = (c) => { if (!c.found || c.case.state !== 'open')
        throw Error('profile_review_case_closed'); if (c.publication !== null)
        throw Error('profile_publication_exists'); if (!c.case.current)
        throw Error('profile_review_not_active'); };
    const stageView = (kind, v, c) => { stage = { kind, key: ++reviewSerial, token: v.token, expires: performance.now() + reviewMs, context: copy(c), record: copy(v.record) }; const { token: _, ...view } = v; return { ...view, ready: true, context: c, review: kind, reviewKey: stage.key }; };
    return {
        get state() { if (alive && (!live() || !shown()))
            clear(false);
        else
            guardDisplay(); return copy(s); }, clear,
        close() { if (!alive)
            return; clear(false); alive = false; s = { ...blank(false), busy: inFlight, waiting: inFlight }; try {
            unsubscribe?.();
        }
        catch { /* Closing observers cannot restore private state. */ } },
        load: () => work(async (io, check, identity) => { stage = null; const { token: _, ...v } = await fresh(io, check, identity); return { ...v, ready: true, context: null, review: null, reviewKey: null }; }),
        nextPage() { guardDisplay(); if (!live() || !shown() || inFlight || stage || known || !s.ready || !s.queue?.next)
            return Promise.resolve(); const cursor = s.queue.next; return work(async (io, check, identity) => { const { token: _, ...v } = await fresh(io, check, identity, undefined, cursor); return { ...v, ready: true, context: null, review: null, reviewKey: null }; }); },
        inspect(caseID) { guardDisplay(); if (!live() || !shown() || inFlight || stage || known || !s.ready)
            return Promise.resolve(); return work(async (io, check, identity) => { const v = await fresh(io, check, identity, undefined, s.queue?.cursor ?? null); if (v.record)
            throw Error('profile_publication_client_storage_changed'); const c = await context(caseID, v.token, check); await identity(); const { token: _, ...view } = v; return { ...view, ready: true, context: c, review: null, reviewKey: null }; }); },
        cancel() { guardDisplay(); if (!live() || !shown() || inFlight)
            return; stage = null; s = { ...s, context: null, review: null, reviewKey: null }; emit(); },
        reviewPublish(caseID) { guardDisplay(); if (!live() || !shown() || inFlight || known)
            return Promise.resolve(); stage = null; return work(async (io, check, identity) => { const v = await fresh(io, check, identity, undefined, s.queue?.cursor ?? null); if (v.record)
            throw Error('profile_publication_client_storage_changed'); const c = await context(caseID, v.token, check); eligible(c); await identity(); return stageView('publish', v, c); }); },
        reviewClear() { guardDisplay(); if (!live() || !shown() || inFlight || !known)
            return Promise.resolve(); stage = null; return work(async (io, check, identity) => { const v = await fresh(io, check, identity); if (!v.persisted || !v.record?.receipt || v.original?.found !== true)
            throw Error('profile_publication_client_result_unknown'); return stageView('clear', v, null); }); },
        confirm(key) {
            guardDisplay();
            const reviewed = stage;
            if (!reviewed || key !== reviewed.key || inFlight || !live() || !shown())
                return Promise.resolve();
            stage = null;
            return work(async (io, check, identity) => {
                const v = await fresh(io, check, identity, reviewed.token, s.queue?.cursor ?? null);
                check();
                if (reviewed.kind === 'clear') {
                    if (!v.record?.receipt || v.original?.found !== true || !v.persisted || !reviewed.record || !same(v.record, reviewed.record))
                        throw Error('profile_publication_client_storage_changed');
                    const last = await io.get();
                    check();
                    if (!last || !same(last, v.record))
                        throw Error('profile_publication_client_storage_changed');
                    const who = await identity();
                    const finalSlot = await io.get();
                    check();
                    if (!finalSlot || !same(finalSlot, v.record))
                        throw Error('profile_publication_client_storage_changed');
                    sameSession(who);
                    check();
                    await io.remove();
                    check();
                    if (await io.get() !== null)
                        throw Error('profile_publication_client_storage_changed');
                    check();
                    await identity();
                    check();
                    known = null;
                    return { ...blank(), ready: false };
                }
                if (v.record)
                    throw Error('profile_publication_client_storage_changed');
                const frozen = reviewed.context, c = await context(frozen.case_id, v.token, check);
                eligible(c);
                if (!same(c, frozen))
                    throw Error('profile_publication_changed');
                await identity();
                check();
                const operation = uuid();
                check();
                const r = { version: 1, family: 'teacher-profile-publication', scope: scope, actor, teacher: c.case.teacher_id, proposal_request: c.case.request_id, proposal_version: c.case.proposal_version, case_id: c.case.id, expected_revision: c.case.revision, request_id: operation, receipt: null };
                const args = profilePublicationArgs(actor, { case_id: r.case_id, revision: r.expected_revision, proposal_version: r.proposal_version, fingerprint: c.case.fingerprint, request: r.request_id });
                profilePublicationRecord(r, scope, actor);
                const empty = await io.get();
                check();
                if (empty !== null)
                    throw Error('profile_publication_client_storage_changed');
                known = copy(r);
                await io.put(r);
                check();
                const back = await io.get();
                check();
                if (!back || !same(back, r))
                    throw Error('profile_publication_client_storage_changed');
                const who = await identity();
                const finalSlot = await io.get();
                check();
                if (!finalSlot || !same(finalSlot, r))
                    throw Error('profile_publication_client_storage_changed');
                sameSession(who);
                check();
                const raw = await rpc('publish_teacher_profile_review_case', args, { ...who });
                check();
                const accepted = evidence(raw, r, c);
                if (!accepted.fact)
                    throw Error('profile_publication_client_response_invalid');
                await identity();
                check();
                known = { ...r, receipt: accepted.fact };
                const old = await io.get();
                check();
                adopt(old);
                if (!old || !sameTuple(old, known))
                    throw Error('profile_publication_client_storage_changed');
                sameSession(who);
                check();
                await io.put(known);
                check();
                const saved = await io.get();
                check();
                if (!saved || !same(saved, known))
                    throw Error('profile_publication_client_storage_changed');
                await identity();
                check();
                return { ready: false, context: null, queue: null, original: accepted.original, record: copy(known), persisted: true, review: null, reviewKey: null };
            }, reviewed.expires);
        }
    };
}
