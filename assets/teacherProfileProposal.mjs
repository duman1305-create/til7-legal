// Generated from teacherProfileProposal.ts. Do not edit independently.
import { profileEditorScope } from './teacherProfileEditor.mjs';
import { profileRevisionForm } from './teacherProfileRevision.mjs';
import { profileReviewContract, profileReviewContext, profileReviewReadArgs, profileReviewReceipt, profileReviewReceiptArgs, profileReviewSubmitArgs } from './teacherProfileReview.mjs';
import { profileReviewCaseContract, profileReviewCaseFeedback, profileReviewCaseFeedbackArgs } from './teacherProfileReviewCase.mjs';
const copy = (v) => JSON.parse(JSON.stringify(v));
const id = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const exact = (v, k) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === k.length && k.every(x => Object.hasOwn(v, x));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const tuple = (r) => [r.version, r.family, r.scope, r.actor, r.request_id, r.head, r.base_version];
const sameTuple = (a, b) => same(tuple(a), tuple(b));
const blank = (enabled = true) => ({ enabled, ready: false, busy: false, waiting: false, error: '', context: null, original: null, feedback: null, feedbackError: '', record: null, persisted: false, draft: null, review: null });
export function profileProposalRecord(v, scope, actor) {
    if (!exact(v, ['version', 'family', 'scope', 'actor', 'request_id', 'head', 'base_version', 'receipt']) || v.version !== 1 || v.family !== 'teacher-profile-review' || v.scope !== scope || v.actor !== actor || !id(v.request_id) || !(v.head === null || id(v.head)) || !id(v.base_version))
        throw Error('profile_proposal_storage_invalid');
    if (v.receipt !== null) {
        if (!exact(v.receipt, ['proposal_version', 'changed', 'outcome', 'submitted_at']))
            throw Error('profile_proposal_storage_invalid');
        try {
            profileReviewReceipt({ actor, request_id: v.request_id, found: true, receipt: { actor, request_id: v.request_id, application_request: v.head, base_version: v.base_version, ...v.receipt, current: false, matches: null } }, actor, v.request_id);
        }
        catch {
            throw Error('profile_proposal_storage_invalid');
        }
    }
    return { version: 1, family: 'teacher-profile-review', scope, actor, request_id: v.request_id, head: v.head, base_version: v.base_version, receipt: v.receipt === null ? null : { proposal_version: v.receipt.proposal_version, changed: v.receipt.changed, outcome: v.receipt.outcome, submitted_at: v.receipt.submitted_at } };
}
// Independent family. A lease spans the actual queue/storage/session/RPC chain,
// including late completion after a display timeout or close. It is not OS CAS.
const queues = new Map();
export function createProfileProposalStore(storage, scope, actor, lease) {
    if (profileEditorScope({ enabled: true, environment: 'isolated' }, scope, actor) !== scope || typeof lease !== 'function')
        throw Error('profile_proposal_storage_invalid');
    const key = 'til7-profile-review-v1:' + encodeURIComponent(scope) + ':' + actor;
    const parse = (raw) => { if (raw === null)
        return null; try {
        if (typeof raw !== 'string' || raw.length > 2048)
            throw Error();
        return profileProposalRecord(JSON.parse(raw), scope, actor);
    }
    catch {
        throw Error('profile_proposal_storage_invalid');
    } };
    const io = { get: async () => parse(await storage.getItem(key)), put: async (r) => storage.setItem(key, JSON.stringify(profileProposalRecord(r, scope, actor))), remove: () => storage.removeItem(key) };
    return { scope, actor, family: 'teacher-profile-review', run: (fn, check) => { const prior = queues.get(key) || Promise.resolve(); const job = prior.catch(() => { }).then(() => { check(); return lease(key, async () => { check(); return fn(io); }); }); queues.set(key, job); void job.finally(() => { if (queues.get(key) === job)
            queues.delete(key); }).catch(() => { }); return job; } };
}
export function createTeacherProfileProposal(options = {}) {
    const disabled = () => ({ get state() { return blank(false); }, load: async () => { }, select: (_v) => { }, review: async (_kind = 'submit') => { }, cancel() { }, confirm: async () => { }, clear() { }, close() { } });
    if (options.preview || options.config?.enabled !== true)
        return disabled();
    let scope;
    try {
        scope = profileEditorScope(options.config, options.backendOrigin, options.actor);
    }
    catch {
        return disabled();
    }
    const { actor, store, rpc, session, sessionCurrent, uuid, active = () => true, visible = () => true, onChange = () => { }, subscribeInvalidation, timeoutMs = 15000, reviewMs = 60000 } = options;
    if (!scope || store?.scope !== scope || store?.actor !== actor || store?.family !== 'teacher-profile-review' || typeof store.run !== 'function' || typeof rpc !== 'function' || typeof session !== 'function' || typeof sessionCurrent !== 'function' || typeof uuid !== 'function' || !Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 15000 || !Number.isSafeInteger(reviewMs) || reviewMs < 1 || reviewMs > 60000)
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
        s = { ...blank(), busy: inFlight, waiting: inFlight };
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
    const adopt = (r) => { if (known && (!r || !sameTuple(known, r) || known.receipt && r.receipt && !same(known.receipt, r.receipt)))
        throw Error('profile_proposal_storage_changed'); if (!known && r)
        known = copy(r);
    else if (known && r?.receipt)
        known = copy(r); };
    const evidence = (v, r) => { if (!v.found) {
        if (r.receipt)
            throw Error('profile_proposal_response_invalid');
        return null;
    } const p = v.receipt; if (p.application_request !== r.head || p.base_version !== r.base_version)
        throw Error('profile_proposal_response_invalid'); const fact = { proposal_version: p.proposal_version, changed: p.changed, outcome: p.outcome, submitted_at: p.submitted_at }; if (r.receipt && !same(r.receipt, fact))
        throw Error('profile_proposal_response_invalid'); return fact; };
    const work = async (run, limit) => {
        guardDisplay();
        if (!live() || !shown() || inFlight)
            return;
        const g = ++generation, began = performance.now(), expires = Math.min(began + timeoutMs, limit ?? Infinity);
        inFlight = true;
        abort = new AbortController();
        const signal = abort.signal;
        s = { ...s, busy: true, waiting: false, error: '', review: null };
        emit();
        const check = () => { if (!live() || !shown() || g !== generation || signal.aborted)
            throw Error('profile_proposal_inactive'); const now = performance.now(); if (!Number.isFinite(now) || now < began || now >= expires)
            throw Error('profile_proposal_unavailable'); };
        let boundIdentity = lastIdentity ? { ...lastIdentity } : null;
        const identity = async () => { check(); const v = await session(); check(); if (v?.actor !== actor || typeof v.token !== 'string' || !v.token || v.token.length > 8000 || !/^[A-Za-z0-9._~+\/-]+=*$/.test(v.token))
            throw Error('not_authenticated'); const snapshot = { actor, token: v.token }; if (boundIdentity && snapshot.token !== boundIdentity.token)
            throw Error('not_authenticated'); sameSession(snapshot); boundIdentity = { ...snapshot }; lastIdentity = { ...snapshot }; return snapshot; };
        const task = Promise.resolve().then(() => store.run(async (io) => { const result = await run(io, check, identity); check(); return result; }, check)).finally(() => { inFlight = false; s = { ...s, busy: false, waiting: false }; if (g !== generation)
            emit(); });
        let timer;
        const stop = new Promise((_, reject) => { signal.addEventListener('abort', () => reject(Error('profile_proposal_inactive')), { once: true }); timer = setTimeout(() => reject(Error('profile_proposal_unavailable')), Math.max(0, expires - began)); });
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
                const finite = ['not_authenticated', 'forbidden', 'profile_review_changed', 'profile_review_locked', 'profile_review_pending', 'profile_review_legacy_request', 'invalid_scripts', 'invalid_profile_revision', 'invalid_url', 'profile_proposal_storage_changed', 'profile_proposal_storage_invalid', 'profile_proposal_response_invalid', 'profile_review_response_invalid'];
                const error = finite.includes(e?.message) ? e.message : known?.receipt ? 'profile_proposal_unavailable' : known ? 'profile_proposal_result_unknown' : 'profile_proposal_unavailable';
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
            storageError = e?.message === 'profile_proposal_storage_invalid' ? e.message : 'profile_proposal_storage_changed';
        }
        const contract = await rpc('teacher_profile_review_contract', undefined, { ...before });
        check();
        profileReviewContract(contract);
        const middle = await identity();
        if (middle.token !== before.token)
            throw Error('not_authenticated');
        const context = profileReviewContext(await rpc('my_teacher_profile_review', profileReviewReadArgs(actor), { ...before }), actor);
        check();
        let original = null;
        let persisted = known ? !storageError && !!r && same(r, known) : false;
        if (known) {
            const raw = await rpc('my_teacher_profile_review_receipt', profileReviewReceiptArgs(actor, known.request_id), { ...before });
            check();
            original = profileReviewReceipt(raw, actor, known.request_id);
            const after = await identity();
            if (after.token !== before.token)
                throw Error('not_authenticated');
            const fact = evidence(original, known);
            if (fact) {
                known = { ...known, receipt: fact };
                if (!storageError) {
                    const last = await io.get();
                    check();
                    adopt(last);
                    if (!last || !sameTuple(last, known))
                        throw Error('profile_proposal_storage_changed');
                    if (!same(last, known)) {
                        sameSession(before);
                        check();
                        await io.put(known);
                        check();
                    }
                    const back = await io.get();
                    check();
                    if (!back || !same(back, known))
                        throw Error('profile_proposal_storage_changed');
                    persisted = true;
                }
            }
        }
        let feedback = null, feedbackError = '';
        if (known?.receipt && original?.found) {
            try {
                profileReviewCaseContract(await rpc('teacher_profile_review_case_contract', undefined, { ...before }));
                check();
                const raw = await rpc('my_teacher_profile_review_feedback', profileReviewCaseFeedbackArgs(actor, known.request_id), { ...before });
                check();
                const f = profileReviewCaseFeedback(raw, actor, known.request_id);
                if (f.found && (known.receipt.outcome === 'unchanged' || f.case.proposal_version !== known.receipt.proposal_version))
                    throw Error('profile_proposal_feedback_invalid');
                feedback = f;
            }
            catch (e) {
                check();
                if (['not_authenticated', 'forbidden'].includes(e?.message))
                    throw e;
                feedbackError = 'profile_proposal_feedback_unavailable';
            }
        }
        const final = await identity();
        if (final.token !== before.token)
            throw Error('not_authenticated');
        check();
        return { context, original, feedback, feedbackError, record: copy(known), persisted, token: before.token, error: storageError };
    };
    return {
        get state() { if (alive && (!live() || !shown()))
            clear(false);
        else
            guardDisplay(); return copy(s); }, clear,
        close() { if (!alive)
            return; clear(false); alive = false; unsubscribe?.(); s = { ...blank(false), busy: inFlight, waiting: inFlight }; },
        load: () => work(async (io, check, identity) => { stage = null; const { token: _, ...v } = await fresh(io, check, identity); return { ...v, ready: true, draft: null, review: null }; }),
        select(v) { guardDisplay(); if (!live() || !shown() || inFlight || known || !s.ready || s.context?.status !== 'approved' || s.context.pending !== null)
            return; stage = null; try {
            s = { ...s, draft: profileRevisionForm(v), review: null, error: '' };
        }
        catch (e) {
            s = { ...s, draft: null, review: null, error: e.message === 'invalid_url' ? 'invalid_url' : 'invalid_profile_revision' };
        } emit(); },
        cancel() { if (!live() || !shown() || inFlight)
            return; stage = null; s = { ...s, draft: null, review: null }; emit(); },
        review(kind = 'submit') {
            guardDisplay();
            if (!live() || !shown() || inFlight)
                return Promise.resolve();
            if (kind !== 'submit' && kind !== 'clear')
                return Promise.resolve();
            const form = copy(s.draft);
            stage = null;
            if (kind === 'submit' && (!form || known) || kind === 'clear' && !known)
                return Promise.resolve();
            return work(async (io, check, identity) => {
                const v = await fresh(io, check, identity);
                check();
                if (kind === 'submit') {
                    if (v.record || v.context.status !== 'approved' || v.context.pending !== null || !v.context.application_version)
                        throw Error('profile_review_locked');
                }
                else if (!v.record?.receipt || !v.persisted || v.original?.found !== true)
                    throw Error('profile_proposal_result_unknown');
                stage = { kind, token: v.token, expires: performance.now() + reviewMs, head: v.context.application_request, version: v.context.application_version, profile: copy(v.context.profile), form, record: v.record };
                const { token: _, ...view } = v;
                return { ...view, ready: true, draft: form, review: kind };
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
                    if (!v.record?.receipt || v.original?.found !== true || !v.persisted || !reviewed.record || !same(v.record, reviewed.record))
                        throw Error('profile_proposal_storage_changed');
                    const last = await io.get();
                    check();
                    if (!last || !same(last, v.record))
                        throw Error('profile_proposal_storage_changed');
                    const who = await identity();
                    if (who.token !== reviewed.token)
                        throw Error('not_authenticated');
                    const finalSlot = await io.get();
                    check();
                    if (!finalSlot || !same(finalSlot, v.record))
                        throw Error('profile_proposal_storage_changed');
                    sameSession(who);
                    check();
                    await io.remove();
                    check();
                    if (await io.get() !== null)
                        throw Error('profile_proposal_storage_changed');
                    check();
                    known = null;
                    return { ...blank(), ready: false };
                }
                if (v.record || v.context.status !== 'approved' || v.context.pending !== null)
                    throw Error('profile_review_locked');
                if (v.context.application_request !== reviewed.head || v.context.application_version !== reviewed.version || !same(v.context.profile, reviewed.profile))
                    throw Error('profile_review_changed');
                const request = { id: uuid(), head: reviewed.head, version: reviewed.version, form: reviewed.form }, args = profileReviewSubmitArgs(actor, request);
                check();
                const empty = await io.get();
                check();
                if (empty !== null)
                    throw Error('profile_proposal_storage_changed');
                known = { version: 1, family: 'teacher-profile-review', scope: scope, actor, request_id: request.id, head: request.head, base_version: request.version, receipt: null };
                await io.put(known);
                check();
                const back = await io.get();
                check();
                if (!back || !same(back, known))
                    throw Error('profile_proposal_storage_changed');
                const beforeWrite = await identity();
                if (beforeWrite.token !== reviewed.token)
                    throw Error('not_authenticated');
                const lastSlot = await io.get();
                check();
                if (!lastSlot || !same(lastSlot, known))
                    throw Error('profile_proposal_storage_changed');
                sameSession(beforeWrite);
                check();
                const raw = await rpc('submit_teacher_profile_review', args, { ...beforeWrite });
                check();
                const original = profileReviewReceipt(raw, actor, request.id, { head: request.head, version: request.version, form: request.form });
                if (!original.found || original.receipt?.matches !== true)
                    throw Error('profile_proposal_response_invalid');
                const afterWrite = await identity();
                if (afterWrite.token !== reviewed.token)
                    throw Error('not_authenticated');
                const fact = evidence(original, known);
                known = { ...known, receipt: fact };
                const old = await io.get();
                check();
                adopt(old);
                if (!old || !sameTuple(old, known))
                    throw Error('profile_proposal_storage_changed');
                sameSession(afterWrite);
                check();
                await io.put(known);
                check();
                const saved = await io.get();
                check();
                if (!saved || !same(saved, known))
                    throw Error('profile_proposal_storage_changed');
                const final = await identity();
                if (final.token !== reviewed.token)
                    throw Error('not_authenticated');
                check();
                // The submit ACK proves acceptance only. Context/feedback need a new manual read.
                return { ready: false, context: null, original, feedback: null, feedbackError: '', record: copy(known), persisted: true, draft: null, review: null };
            }, reviewed.expires);
        }
    };
}
