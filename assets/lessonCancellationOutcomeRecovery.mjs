// Generated from lessonCancellationOutcomeRecovery.ts. Do not edit independently.
import { lessonCancellationContractV2, lessonCancellationLookupOutcomeResult, lessonCancellationOutcome, lessonCancellationQuote } from './lessonCancellation.mjs';
import { cancellationActor, cancellationBackend, cancellationFields, sameCancellationArgs } from './lessonCancellationJournal.mjs';
const copy = (v) => JSON.parse(JSON.stringify(v));
const blank = (enabled = true) => ({ enabled, busy: false, waiting: false, refreshing: false, phase: 'blank', record: null, outcome: null, currentRules: null, persisted: false, error: '' });
const finite = new Set(['not_authenticated', 'forbidden', 'invalid_cancellation_request', 'lesson_cancellation_response_invalid', 'lesson_cancellation_storage_unavailable', 'lesson_cancellation_storage_changed', 'lesson_cancellation_client_unavailable']);
// Keep the original reader read-only. Only the separately named capability can
// retire an explicitly selected, freshly verified successful SQL47 outcome.
export function createLessonCancellationOutcomeRecovery(options = {}) {
    return createRecovery(options, false);
}
export function createLessonCancellationOutcomeRecoveryWithRetirement(options = {}) {
    return createRecovery(options, true);
}
function createRecovery(options, allowRetirement) {
    const disabled = () => ({ get state() { return blank(false); }, recover: async () => { }, ...(allowRetirement ? { retire: async () => { } } : {}), clear() { }, close() { } });
    if (options.preview || options.config?.enabled !== true)
        return disabled();
    const { actor, backendOrigin, config } = options;
    try {
        if (config.environment !== 'isolated' || !cancellationActor(actor) || cancellationBackend(backendOrigin) !== backendOrigin)
            return disabled();
    }
    catch {
        return disabled();
    }
    const { journal, rpc, session, sessionCurrent, active = () => true, visible = () => true, onChange = () => { }, onInvalidation = () => { }, subscribeInvalidation, timeoutMs = 15000 } = options;
    if (journal?.scope !== backendOrigin || journal?.actor !== actor || typeof journal?.run !== 'function' || typeof rpc !== 'function' || typeof session !== 'function' || typeof sessionCurrent !== 'function' || !Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 15000)
        return disabled();
    let alive = true, generation = 0, inFlight = false, clearing = false, emitting = false, unsubscribing = false, s = blank(), known = null, knownOutcome = null, retirementIntent = null, shown = null, interrupt = null;
    const allowed = () => { try {
        return alive && config.enabled === true && config.environment === 'isolated' && options.backendOrigin === backendOrigin && options.actor === actor && active() === true && visible() === true;
    }
    catch {
        return false;
    } };
    const current = (who) => { let ok = false; try {
        ok = sessionCurrent({ ...who }) === true;
    }
    catch { } if (!ok)
        throw Error('not_authenticated'); };
    const clear = (notify = true, reason = '') => { if (clearing)
        return; clearing = true; try {
        generation++;
        interrupt?.();
        shown = null;
        known = null;
        knownOutcome = null;
        retirementIntent = null;
        s = { ...blank(alive), busy: inFlight, waiting: inFlight, error: ['not_authenticated', 'forbidden'].includes(reason) ? reason : '' };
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
    const emit = (blankOnly = false) => { if (s.record || s.outcome) {
        let valid = false;
        try {
            if (shown) {
                current(shown);
                valid = true;
            }
        }
        catch { }
        if (!valid)
            clear(false);
    } if (!alive || emitting || !blankOnly && !allowed() || blankOnly && (s.record || s.outcome || s.phase !== 'blank'))
        return; emitting = true; try {
        onChange(copy({ ...s, busy: inFlight }));
    }
    catch { }
    finally {
        emitting = false;
    } };
    const unsubscribe = subscribeInvalidation?.(() => clear());
    const work = async (kind) => {
        if (clearing || emitting || !allowed() || inFlight || allowRetirement && s.phase === 'retired')
            return;
        if (shown)
            try {
                current(shown);
            }
            catch {
                clear(false);
            }
        let retirement = null;
        if (kind === 'retire') {
            if (!allowRetirement || s.phase !== 'found' || !s.persisted || !s.record || !known || !knownOutcome || !shown)
                return;
            try {
                current(shown);
                const outcome = lessonCancellationOutcome(s.outcome, s.record.args);
                if (outcome.kind !== 'cancelled' || JSON.stringify(s.record) !== JSON.stringify(known) || JSON.stringify(outcome) !== JSON.stringify(knownOutcome))
                    return;
                retirement = { record: copy(s.record), outcome: copy(outcome), binding: { ...shown } };
            }
            catch {
                return;
            }
        }
        const g = ++generation, start = performance.now(), end = start + timeoutMs;
        let binding = null, stop = () => { };
        const interruption = new Promise((_, reject) => { stop = () => reject(Error('lesson_cancellation_client_unavailable')); });
        interrupt = stop;
        const check = () => { if (!allowed() || g !== generation)
            throw Error('lesson_cancellation_inactive'); const now = performance.now(); if (!Number.isFinite(start) || !Number.isFinite(now) || now < start || now >= end)
            throw Error('lesson_cancellation_client_unavailable'); if (binding)
            current(binding); };
        inFlight = true;
        shown = null;
        s = { ...blank(), busy: true };
        const task = Promise.resolve().then(() => journal.run(async (io) => {
            check();
            const stored = await io.get();
            check();
            if (known && stored && !sameCancellationArgs(known.args, stored.args))
                throw Error('lesson_cancellation_storage_changed');
            const record = stored || known;
            if (!record)
                return { ...blank(), phase: 'empty' };
            if (kind === 'retire' && (!stored || !retirement || !sameCancellationArgs(retirement.record.args, stored.args)))
                throw Error('lesson_cancellation_storage_changed');
            const raw = await session();
            check();
            const who = cancellationFields(raw, ['actor', 'token']);
            if (who.actor !== actor || typeof who.token !== 'string' || !who.token || who.token.length > 8000 || !/^[A-Za-z0-9._~+\/-]+=*$/.test(who.token))
                throw Error('not_authenticated');
            binding = { actor: who.actor, token: who.token };
            check();
            if (!known)
                known = copy(record);
            const contract = await rpc('lesson_cancellation_contract', {}, { ...binding });
            check();
            lessonCancellationContractV2(contract);
            const rawResult = await rpc('my_lesson_cancellation', { p_actor: record.args.p_actor, p_request: record.args.p_request, p_booking: record.args.p_booking }, { ...binding });
            check();
            const result = lessonCancellationLookupOutcomeResult(rawResult, record.args);
            if (knownOutcome && (!result.found || JSON.stringify(result.receipt) !== JSON.stringify(knownOutcome)))
                throw Error('lesson_cancellation_response_invalid');
            if (result.found)
                knownOutcome = copy(result.receipt);
            if (kind === 'retire') {
                if (!retirement || retirement.binding.actor !== binding.actor || retirement.binding.token !== binding.token)
                    throw Error('lesson_cancellation_storage_changed');
                if (!result.found || result.receipt.kind !== 'cancelled' || JSON.stringify(result.receipt) !== JSON.stringify(retirement.outcome))
                    throw Error('lesson_cancellation_response_invalid');
                retirementIntent = { args: copy(retirement.record.args), outcome: copy(retirement.outcome), binding: { ...binding } };
                await io.retire(retirement.record.args, result.receipt.result);
                check();
                return { ...blank(), phase: 'retired', record: copy(record), outcome: copy(result.receipt) };
            }
            // A failed/timed-out remove may already have deleted the bytes. Only a
            // later explicit lookup of this intended tuple can establish completion.
            if (allowRetirement && retirementIntent && !stored && sameCancellationArgs(retirementIntent.args, record.args) && retirementIntent.binding.actor === binding.actor && retirementIntent.binding.token === binding.token && result.found && result.receipt.kind === 'cancelled' && JSON.stringify(retirementIntent.outcome) === JSON.stringify(result.receipt))
                return { ...blank(), phase: 'retired', record: copy(record), outcome: copy(result.receipt) };
            return { ...blank(), phase: result.found ? 'found' : 'missing', record: copy(record), outcome: result.receipt, persisted: !!stored };
        }, check));
        const actual = task.finally(() => { inFlight = false; s = { ...s, busy: false, waiting: false, refreshing: false }; if (!allowed())
            clear();
        else
            emit(); });
        const timer = setTimeout(stop, timeoutMs);
        emit();
        try {
            const result = await Promise.race([actual, interruption]);
            check();
            if (result.phase === 'retired') {
                known = null;
                knownOutcome = null;
                retirementIntent = null;
            }
            shown = binding;
            s = { ...result, busy: inFlight };
            emit();
        }
        catch (e) {
            if (alive && g === generation) {
                if (['not_authenticated', 'forbidden'].includes(e?.message)) {
                    clear(false, e.message);
                    s = { ...blank(), busy: inFlight, waiting: inFlight, error: e.message };
                    emit(true);
                }
                else {
                    generation++;
                    let display = false;
                    try {
                        if (binding) {
                            current(binding);
                            display = true;
                        }
                    }
                    catch { }
                    shown = display ? binding : null;
                    s = { ...blank(), busy: inFlight, waiting: inFlight, phase: 'unknown', record: display ? copy(known) : null, outcome: display ? copy(knownOutcome) : null, error: finite.has(e?.message) ? e.message : 'lesson_cancellation_client_unavailable' };
                    if (!allowed())
                        clear();
                    else
                        emit();
                }
            }
        }
        finally {
            clearTimeout(timer);
            if (interrupt === stop)
                interrupt = null;
        }
    };
    const refreshCurrentRules = async () => {
        if (clearing || emitting || !allowed() || inFlight)
            return;
        if (shown)
            try {
                current(shown);
            }
            catch {
                clear(false);
            }
        const record = s.record;
        let outcome;
        try {
            if (s.phase !== 'found' || !record || !known || !knownOutcome || JSON.stringify(record) !== JSON.stringify(known))
                return;
            outcome = lessonCancellationOutcome(s.outcome, record.args);
            if (outcome.kind !== 'rejected' || JSON.stringify(outcome.result) !== JSON.stringify(knownOutcome.result))
                return;
        }
        catch {
            return;
        }
        if (!shown)
            return;
        const binding = { ...shown };
        try {
            current(binding);
        }
        catch {
            clear(false);
            return;
        }
        const g = ++generation, start = performance.now(), end = start + timeoutMs;
        let stop = () => { };
        const interruption = new Promise((_, reject) => { stop = () => reject(Error('lesson_cancellation_client_unavailable')); });
        interrupt = stop;
        const check = () => { if (!allowed() || g !== generation)
            throw Error('lesson_cancellation_inactive'); const now = performance.now(); if (!Number.isFinite(start) || !Number.isFinite(now) || now < start || now >= end)
            throw Error('lesson_cancellation_client_unavailable'); current(binding); };
        inFlight = true;
        s = { ...s, busy: true, waiting: false, refreshing: true, currentRules: null, error: '' };
        const task = Promise.resolve().then(() => journal.run(async (io) => {
            check();
            const stored = await io.get();
            check();
            if (!stored || JSON.stringify(stored) !== JSON.stringify(record))
                throw Error('lesson_cancellation_storage_changed');
            const raw = await rpc('cancellation_quote', { p_booking: record.args.p_booking }, { ...binding });
            check();
            return lessonCancellationQuote(raw, record.args.p_booking);
        }, check));
        const actual = task.finally(() => { inFlight = false; s = { ...s, busy: false, waiting: false, refreshing: false }; if (!allowed())
            clear();
        else
            emit(); });
        const timer = setTimeout(stop, timeoutMs);
        emit();
        try {
            const rules = await Promise.race([actual, interruption]);
            check();
            shown = binding;
            s = { ...s, currentRules: rules, refreshing: false, error: '' };
            emit();
        }
        catch (e) {
            if (alive && g === generation) {
                if (['not_authenticated', 'forbidden'].includes(e?.message)) {
                    clear(false, e.message);
                    s = { ...blank(), busy: inFlight, waiting: inFlight, error: e.message };
                    emit(true);
                }
                else {
                    generation++;
                    let display = false;
                    try {
                        current(binding);
                        display = true;
                    }
                    catch { }
                    if (!display)
                        clear();
                    else {
                        shown = binding;
                        s = { ...s, phase: 'found', record: copy(known), outcome: copy(knownOutcome), currentRules: null, busy: inFlight, waiting: inFlight, refreshing: inFlight, error: finite.has(e?.message) ? e.message : 'lesson_cancellation_client_unavailable' };
                        emit();
                    }
                }
            }
        }
        finally {
            clearTimeout(timer);
            if (interrupt === stop)
                interrupt = null;
        }
    };
    return { get state() { let valid = true; if (shown)
            try {
                current(shown);
            }
            catch {
                valid = false;
            } if (!allowed() || !valid)
            clear(false); return copy({ ...s, enabled: alive, busy: inFlight }); }, recover: () => work('recover'), ...(allowRetirement ? { retire: () => work('retire') } : {}), refreshCurrentRules, clear, close() { if (!alive)
            return; alive = false; clear(false); if (!unsubscribing) {
            unsubscribing = true;
            try {
                unsubscribe?.();
            }
            catch { }
        } } };
}
