// Generated from teacherProfileOwnerFeedbackClient.ts. Do not edit independently.
import { profileEditorScope } from './teacherProfileEditor.mjs';
import { profileOwnerFeedbackArgs, profileOwnerFeedbackContract, profileOwnerFeedback, profileOwnerFeedbackPhase } from './teacherProfileOwnerFeedback.mjs';
const copy = (v) => JSON.parse(JSON.stringify(v));
const blank = (enabled = true) => ({ enabled, ready: false, busy: false, waiting: false, error: '', candidate_request: null, feedback: null, phase: null });
const errors = new Set(['not_authenticated', 'forbidden', 'invalid_profile_owner_feedback', 'profile_owner_feedback_inconsistent', 'profile_owner_feedback_response_invalid']);
// Only cooperating readers in this module share a queue. No persistent slot,
// Web Lock, submission authority or operating-system CAS is involved.
const queues = new Map();
export function createTeacherProfileOwnerFeedbackClient(options = {}) {
    const disabled = () => ({ get state() { return blank(false); }, query: async (_request) => { }, clear(_notify = true) { }, close() { } });
    if (options.preview || options.config?.enabled !== true)
        return disabled();
    let scope;
    try {
        scope = profileEditorScope(options.config, options.backendOrigin, options.actor);
    }
    catch {
        return disabled();
    }
    const { actor, rpc, session, sessionCurrent, active = () => true, visible = () => true, onChange = () => { }, onInvalidation = () => { }, subscribeInvalidation, timeoutMs = 15000 } = options;
    if (!scope || typeof rpc !== 'function' || typeof session !== 'function' || typeof sessionCurrent !== 'function' || !Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 15000)
        return disabled();
    let alive = true, generation = 0, inFlight = false, clearing = false, emitting = false, s = blank(), shown = null, stop = null;
    const allowed = () => { try {
        return alive && active() === true && visible() === true;
    }
    catch {
        return false;
    } };
    const emit = () => { if (emitting || !allowed())
        return; emitting = true; try {
        onChange(copy(s));
    }
    catch { /* Observers cannot release the read permit. */ }
    finally {
        emitting = false;
    } };
    const clear = (notify = true) => { if (clearing)
        return; clearing = true; try {
        generation++;
        stop?.();
        shown = null;
        s = { ...blank(alive), busy: inFlight, waiting: inFlight };
        try {
            onInvalidation();
        }
        catch { }
        if (notify)
            emit();
    }
    finally {
        clearing = false;
    } };
    const unsubscribe = subscribeInvalidation?.(() => clear());
    return {
        get state() { let current = true; if (shown)
            try {
                current = sessionCurrent({ ...shown }) === true;
            }
            catch {
                current = false;
            } if (!allowed() || !current)
            clear(false); return copy({ ...s, enabled: alive, busy: inFlight }); }, clear,
        close() { if (!alive)
            return; alive = false; clear(false); try {
            unsubscribe?.();
        }
        catch { } },
        async query(request) {
            if (!allowed() || inFlight)
                return;
            let args;
            try {
                args = profileOwnerFeedbackArgs(actor, request);
            }
            catch {
                clear(false);
                s.error = 'invalid_profile_owner_feedback';
                emit();
                return;
            }
            const g = ++generation, began = performance.now(), expires = began + timeoutMs, key = scope + ':' + actor;
            inFlight = true;
            shown = null;
            s = { ...blank(), busy: true, candidate_request: request };
            let timer, rejectStop = () => { };
            const interruption = new Promise((_resolve, reject) => { rejectStop = reject; });
            const cancel = () => rejectStop(Error('profile_owner_feedback_inactive'));
            stop = cancel;
            const check = () => { if (!allowed() || generation !== g)
                throw Error('profile_owner_feedback_inactive'); const now = performance.now(); if (!Number.isFinite(began) || !Number.isFinite(now) || now < began || now >= expires)
                throw Error('profile_owner_feedback_unavailable'); };
            const current = (bound) => { check(); let ok = false; try {
                ok = sessionCurrent({ ...bound }) === true;
            }
            catch { } if (!ok)
                throw Error('not_authenticated'); };
            const prior = queues.get(key) || Promise.resolve();
            const task = prior.catch(() => { }).then(async () => {
                check();
                const raw = await session();
                check();
                const who = { actor: raw?.actor, token: raw?.token };
                if (who.actor !== actor || typeof who.token !== 'string' || !who.token || who.token.length > 8000 || !/^[A-Za-z0-9._~+\/-]+=*$/.test(who.token))
                    throw Error('not_authenticated');
                current(who);
                const contract = await rpc('teacher_profile_owner_feedback_contract', {}, { ...who });
                current(who);
                profileOwnerFeedbackContract(contract);
                current(who);
                const rawFeedback = await rpc('my_teacher_profile_owner_feedback', args, { ...who });
                current(who);
                const feedback = profileOwnerFeedback(rawFeedback, actor, request), phase = profileOwnerFeedbackPhase(feedback, actor, request);
                current(who);
                return { feedback, phase, binding: { ...who } };
            });
            queues.set(key, task);
            const actual = task.finally(() => { if (queues.get(key) === task)
                queues.delete(key); inFlight = false; s = { ...s, busy: false, waiting: false }; if (!allowed())
                clear();
            else
                emit(); });
            // Display cancellation/timeout does not shorten the actual dependency chain.
            timer = setTimeout(() => rejectStop(Error('profile_owner_feedback_unavailable')), timeoutMs);
            emit();
            try {
                const { binding, ...result } = await Promise.race([actual, interruption]);
                current(binding);
                shown = binding;
                s = { ...blank(), ready: true, candidate_request: request, ...result };
                emit();
            }
            catch (e) {
                if (alive && g === generation) {
                    generation++;
                    shown = null;
                    s = { ...blank(), busy: inFlight, waiting: inFlight, error: errors.has(e?.message) ? e.message : 'profile_owner_feedback_unavailable' };
                    emit();
                }
            }
            finally {
                clearTimeout(timer);
                if (stop === cancel)
                    stop = null;
            }
        }
    };
}
