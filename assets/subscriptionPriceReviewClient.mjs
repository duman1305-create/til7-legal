// Generated from subscriptionPriceReviewClient.ts. Do not edit independently.
import { profileEditorScope } from './teacherProfileEditor.mjs';
import { subscriptionPriceReviewArgs, subscriptionPriceReviewContract, subscriptionPreferencePrice, compareSubscriptionPreferencePrices } from './subscriptionPriceReview.mjs';
const copy = (v) => JSON.parse(JSON.stringify(v));
const blank = (enabled = true) => ({ enabled, ready: false, busy: false, waiting: false, error: '', teacher: null, observation: null, comparison: null });
const errors = new Set(['not_authenticated', 'forbidden', 'invalid_subscription_price_review', 'subscription_price_review_inconsistent', 'subscription_price_review_response_invalid', 'subscription_price_review_stale']);
// Only this module's cooperating readers share a queue. No durable agreement,
// storage, UUID, Web Lock, billing authority or operating-system CAS is involved.
const queues = new Map();
export function createSubscriptionPriceReviewClient(options = {}) {
    const disabled = () => ({ get state() { return blank(false); }, query: async (_teacher) => { }, clear(_notify = true) { }, close() { } });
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
    const emit = (blankOnly = false) => { if (emitting || !alive || !blankOnly && !allowed())
        return; if (blankOnly && (s.ready || s.teacher !== null || s.observation !== null || s.comparison !== null))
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
            onInvalidation(copy(s));
        }
        catch { }
        if (notify)
            emit(true);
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
        async query(teacher) {
            if (clearing || emitting || !allowed() || inFlight)
                return;
            let args;
            try {
                args = subscriptionPriceReviewArgs(actor, teacher);
            }
            catch {
                clear(false);
                s.error = 'invalid_subscription_price_review';
                emit();
                return;
            }
            // The comparison is between two observations, never agreed renewal terms.
            // Keep a baseline only for this teacher and exactly the displayed identity.
            let previous = null, priorIdentity = null;
            try {
                if (shown && s.observation?.teacher === teacher && sessionCurrent({ ...shown }) === true) {
                    previous = copy(s.observation);
                    priorIdentity = { ...shown };
                }
            }
            catch { }
            const g = ++generation, began = performance.now(), expires = began + timeoutMs, key = scope + ':' + actor;
            inFlight = true;
            shown = null;
            s = { ...blank(), busy: true, teacher };
            let timer, rejectStop = () => { };
            const interruption = new Promise((_resolve, reject) => { rejectStop = reject; });
            const cancel = () => { previous = null; priorIdentity = null; rejectStop(Error('subscription_price_review_inactive')); };
            stop = cancel;
            const check = () => { if (!allowed() || generation !== g)
                throw Error('subscription_price_review_inactive'); const now = performance.now(); if (!Number.isFinite(began) || !Number.isFinite(now) || now < began || now >= expires)
                throw Error('subscription_price_review_unavailable'); };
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
                const contract = await rpc('subscription_price_review_contract', {}, { ...who });
                current(who);
                subscriptionPriceReviewContract(contract);
                current(who);
                const rawObservation = await rpc('my_subscription_preference_price', args, { ...who });
                current(who);
                const observation = subscriptionPreferencePrice(rawObservation, actor, teacher);
                const baseline = priorIdentity?.actor === who.actor && priorIdentity?.token === who.token ? previous : null;
                const comparison = compareSubscriptionPreferencePrices(baseline, observation, actor, teacher);
                current(who);
                previous = null;
                priorIdentity = null;
                return { observation, comparison, binding: { ...who } };
            });
            queues.set(key, task);
            const actual = task.finally(() => { if (queues.get(key) === task)
                queues.delete(key); previous = null; priorIdentity = null; inFlight = false; s = { ...s, busy: false, waiting: false }; if (!allowed())
                clear();
            else
                emit(); });
            // Display cancellation does not shorten the actual dependency chain.
            timer = setTimeout(() => { previous = null; priorIdentity = null; rejectStop(Error('subscription_price_review_unavailable')); }, timeoutMs);
            emit();
            try {
                const { binding, ...result } = await Promise.race([actual, interruption]);
                current(binding);
                shown = binding;
                s = { ...blank(), ready: true, teacher, ...result };
                emit();
            }
            catch (e) {
                previous = null;
                priorIdentity = null;
                if (alive && g === generation) {
                    generation++;
                    shown = null;
                    s = { ...blank(), busy: inFlight, waiting: inFlight, error: errors.has(e?.message) ? e.message : 'subscription_price_review_unavailable' };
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
