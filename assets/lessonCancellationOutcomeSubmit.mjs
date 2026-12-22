// Generated from lessonCancellationOutcomeSubmit.ts. Do not edit independently.
import { lessonCancellationArgs, lessonCancellationContractV2, lessonCancellationLookupOutcomeResult, lessonCancellationOutcome, lessonCancellationQuote } from './lessonCancellation.mjs';
import { cancellationActor, cancellationBackend, cancellationFields, sameCancellationArgs } from './lessonCancellationJournal.mjs';
const copy = (v) => JSON.parse(JSON.stringify(v));
const blank = (enabled = true) => ({ enabled, busy: false, waiting: false, phase: 'blank', record: null, outcome: null, persisted: false, error: '' });
const finite = new Set(['not_authenticated', 'forbidden', 'lesson_cancellation_response_invalid', 'lesson_cancellation_storage_unavailable', 'lesson_cancellation_storage_changed', 'lesson_cancellation_client_unavailable']);
// One explicit, isolated submission of a newly confirmed SQL47 tuple. The
// prior immutable rejection is re-read before replacing the local journal.
// A writer uncertainty only reads the new tuple's outcome and never replays.
export function createLessonCancellationOutcomeSubmitter(options = {}) {
    const disabled = () => ({ get state() { return blank(false); }, submit: async () => { }, clear() { }, close() { } });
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
    const { journal, rpc, session, sessionCurrent, active = () => true, visible = () => true, onChange = () => { }, timeoutMs = 15000 } = options;
    if (journal?.scope !== backendOrigin || journal?.actor !== actor || typeof journal?.run !== 'function' || typeof journal?.replaceRejected !== 'function' || typeof rpc !== 'function' || typeof session !== 'function' || typeof sessionCurrent !== 'function' || !Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 15000)
        return disabled();
    let alive = true, sealed = false, busy = false, emitting = false, generation = 0, interrupt = null, shown = null, s = blank();
    const allowed = () => { try {
        return alive && options.config === config && config.enabled === true && config.environment === 'isolated' && options.backendOrigin === backendOrigin && options.actor === actor && active() === true && visible() === true;
    }
    catch {
        return false;
    } };
    const current = (who) => { let ok = false; try {
        ok = sessionCurrent({ ...who }) === true;
    }
    catch { } if (!ok)
        throw Error('not_authenticated'); };
    const clear = (reason = '') => { generation++; interrupt?.(); shown = null; s = { ...blank(alive), busy, waiting: busy, error: ['not_authenticated', 'forbidden'].includes(reason) ? reason : '' }; };
    const emit = () => { if (!alive || emitting || !allowed())
        return; emitting = true; try {
        onChange(copy({ ...s, busy }));
    }
    catch { }
    finally {
        emitting = false;
    } };
    const state = () => { if (shown)
        try {
            current(shown);
        }
        catch {
            clear();
        } if (!allowed())
        clear(); return copy({ ...s, enabled: alive, busy }); };
    const unsubscribe = options.subscribeInvalidation?.(() => clear());
    return {
        get state() { return state(); },
        clear() { clear(); emit(); },
        close() { if (!alive)
            return; alive = false; clear(); try {
            unsubscribe?.();
        }
        catch { } },
        async submit(nextValue, priorValue) {
            if (sealed || busy || emitting || !allowed())
                return;
            sealed = true;
            let next, old, rejection, quote;
            try {
                next = Object.freeze(lessonCancellationArgs(nextValue));
                const prior = cancellationFields(priorValue, ['args', 'rejection', 'quote']);
                old = Object.freeze(lessonCancellationArgs(prior.args));
                if (next.p_actor !== actor || old.p_actor !== actor || next.p_role !== 'student' || old.p_role !== 'student' || next.p_booking !== old.p_booking || next.p_request === old.p_request)
                    throw Error();
                rejection = lessonCancellationOutcome({ kind: 'rejected', result: prior.rejection }, old).result;
                quote = lessonCancellationQuote(prior.quote, old.p_booking);
                if (next.p_window !== quote.minutes || next.p_expected_late !== quote.late)
                    throw Error();
            }
            catch {
                s = { ...blank(), phase: 'unknown', error: 'invalid_cancellation_request' };
                emit();
                return;
            }
            const g = ++generation, start = performance.now(), end = start + timeoutMs;
            let binding = null;
            const check = () => { if (!allowed() || g !== generation)
                throw Error('lesson_cancellation_inactive'); const now = performance.now(); if (!Number.isFinite(start) || !Number.isFinite(now) || now < start || now >= end)
                throw Error('lesson_cancellation_client_unavailable'); if (binding)
                current(binding); };
            busy = true;
            s = { ...blank(), busy: true };
            const work = journal.run(async (io) => {
                check();
                const stored = await io.get();
                check();
                if (!stored || !sameCancellationArgs(stored.args, old))
                    throw Error('lesson_cancellation_storage_changed');
                const rawSession = await session();
                check();
                const who = cancellationFields(rawSession, ['actor', 'token']);
                if (who.actor !== actor || typeof who.token !== 'string' || !who.token || who.token.length > 8000 || !/^[A-Za-z0-9._~+\/-]+=*$/.test(who.token))
                    throw Error('not_authenticated');
                binding = { actor: who.actor, token: who.token };
                check();
                const contract = await rpc('lesson_cancellation_contract', {}, { ...binding });
                check();
                lessonCancellationContractV2(contract);
                const oldLookup = await rpc('my_lesson_cancellation', { p_actor: actor, p_request: old.p_request, p_booking: old.p_booking }, { ...binding });
                check();
                const oldResult = lessonCancellationLookupOutcomeResult(oldLookup, old);
                if (!oldResult.found || oldResult.receipt.kind !== 'rejected' || JSON.stringify(oldResult.receipt.result) !== JSON.stringify(rejection))
                    throw Error('lesson_cancellation_response_invalid');
                const currentQuote = lessonCancellationQuote(await rpc('cancellation_quote', { p_booking: old.p_booking }, { ...binding }), old.p_booking);
                check();
                if (currentQuote.minutes !== quote.minutes || currentQuote.late !== quote.late || currentQuote.pay_mode !== quote.pay_mode)
                    throw Error('lesson_cancellation_response_invalid');
                await io.replaceRejected(old, rejection, next, quote);
                check();
                let writeError = null;
                try {
                    const raw = await rpc('cancel_lesson_for_actor', next, { ...binding });
                    check();
                    const result = lessonCancellationOutcome(raw, next);
                    return { ...blank(), phase: 'found', record: { version: 1, backend: backendOrigin, owner: actor, args: copy(next) }, outcome: copy(result), persisted: true };
                }
                catch (e) {
                    writeError = e;
                    check();
                }
                // The writer may have committed before its response was lost. Read only
                // the new request ID; missing or malformed remains unknown and non-retryable.
                try {
                    const raw = await rpc('my_lesson_cancellation', { p_actor: actor, p_request: next.p_request, p_booking: next.p_booking }, { ...binding });
                    check();
                    const result = lessonCancellationLookupOutcomeResult(raw, next);
                    if (result.found)
                        return { ...blank(), phase: 'found', record: { version: 1, backend: backendOrigin, owner: actor, args: copy(next) }, outcome: copy(result.receipt), persisted: true };
                    return { ...blank(), phase: 'missing', record: { version: 1, backend: backendOrigin, owner: actor, args: copy(next) }, persisted: true, error: finite.has(writeError?.message) ? writeError.message : 'lesson_cancellation_client_unavailable' };
                }
                catch (e) {
                    check();
                    return { ...blank(), phase: 'unknown', record: { version: 1, backend: backendOrigin, owner: actor, args: copy(next) }, persisted: true, error: finite.has(e?.message) ? e.message : finite.has(writeError?.message) ? writeError.message : 'lesson_cancellation_client_unavailable' };
                }
            });
            let stop = () => { interrupt?.(); };
            const interruption = new Promise((_, reject) => { stop = () => reject(Error('lesson_cancellation_client_unavailable')); });
            interrupt = stop;
            const actual = work.finally(() => { busy = false; s = { ...s, busy: false, waiting: false }; if (!allowed())
                clear();
            else
                emit(); });
            const timer = setTimeout(stop, timeoutMs);
            emit();
            try {
                const result = await Promise.race([actual, interruption]);
                check();
                if (binding) {
                    current(binding);
                    shown = binding;
                }
                s = { ...result, busy, waiting: false };
                emit();
            }
            catch (e) {
                if (alive && g === generation) {
                    if (['not_authenticated', 'forbidden'].includes(e?.message)) {
                        clear(e.message);
                    }
                    else {
                        s = { ...blank(), busy, waiting: busy, phase: 'unknown', record: null, outcome: null, persisted: false, error: finite.has(e?.message) ? e.message : 'lesson_cancellation_client_unavailable' };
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
        }
    };
}
