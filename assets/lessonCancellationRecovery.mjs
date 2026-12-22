// Generated from lessonCancellationRecovery.ts. Do not edit independently.
import { lessonCancellationContract, lessonCancellationLookup, lessonCancellationLookupResult } from './lessonCancellation.mjs';
import { cancellationActor, cancellationBackend, cancellationFields, sameCancellationArgs } from './lessonCancellationJournal.mjs';
const copy = (v) => JSON.parse(JSON.stringify(v));
const blank = (enabled = true) => ({ enabled, busy: false, waiting: false, phase: 'blank', record: null, receipt: null, persisted: false, error: '' });
const finite = new Set(['not_authenticated', 'forbidden', 'invalid_cancellation_request', 'lesson_cancellation_response_invalid', 'lesson_cancellation_storage_unavailable', 'lesson_cancellation_storage_changed', 'lesson_cancellation_unavailable', 'lesson_cancellation_retire_unknown']);
// Local opt-in manual reader. No writer, UUID generator, automatic query or
// focus callback. Disk records are recovery facts, never successful cancellation.
export function createLessonCancellationRecovery(options = {}) {
    const disabled = () => ({ get state() { return blank(false); }, recover: async () => { }, retire: async () => { }, clear() { }, close() { } });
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
    let alive = true, generation = 0, inFlight = false, clearing = false, emitting = false, s = blank(), known = null, knownReceipt = null, shown = null, interrupt = null;
    const allowed = () => { try {
        return alive && config.enabled === true && config.environment === 'isolated' && options.backendOrigin === backendOrigin && options.actor === actor && active() === true && visible() === true;
    }
    catch {
        return false;
    } };
    const emit = (blankOnly = false) => { if (s.record || s.receipt) {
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
    } if (!alive || emitting || !blankOnly && !allowed() || blankOnly && (s.record || s.receipt || s.phase !== 'blank'))
        return; emitting = true; try {
        onChange(copy({ ...s, busy: inFlight }));
    }
    catch { }
    finally {
        emitting = false;
    } };
    const clear = (notify = true, reason = '') => { if (clearing)
        return; clearing = true; try {
        generation++;
        interrupt?.();
        shown = null;
        known = null;
        knownReceipt = null;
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
    const unsubscribe = subscribeInvalidation?.(() => clear());
    const current = (who) => { let ok = false; try {
        ok = sessionCurrent({ ...who }) === true;
    }
    catch { } if (!ok)
        throw Error('not_authenticated'); };
    const work = async (kind) => {
        if (clearing || emitting || !allowed() || inFlight)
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
            if (s.phase !== 'found' || !s.receipt || !s.persisted || !shown)
                return;
            try {
                current(shown);
            }
            catch {
                clear();
                return;
            }
            retirement = { record: copy(s.record), receipt: copy(s.receipt), binding: { ...shown } };
        }
        const g = ++generation, start = performance.now(), end = start + timeoutMs;
        let binding = null, stop = () => { };
        const interruption = new Promise((_, reject) => { stop = () => reject(Error('lesson_cancellation_unavailable')); });
        interrupt = stop;
        const check = () => { if (!allowed() || g !== generation)
            throw Error('lesson_cancellation_inactive'); const now = performance.now(); if (!Number.isFinite(start) || !Number.isFinite(now) || now < start || now >= end)
            throw Error('lesson_cancellation_unavailable'); if (binding)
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
            lessonCancellationContract(contract);
            const rawResult = await rpc('my_lesson_cancellation', lessonCancellationLookup(record.args), { ...binding });
            check();
            const result = lessonCancellationLookupResult(rawResult, record.args);
            if (knownReceipt && (!result.found || JSON.stringify(result.receipt) !== JSON.stringify(knownReceipt)))
                throw Error('lesson_cancellation_response_invalid');
            if (result.found)
                knownReceipt = copy(result.receipt);
            if (kind === 'retire') {
                if (!retirement || !stored || !sameCancellationArgs(retirement.record.args, stored.args) || retirement.binding.actor !== binding.actor || retirement.binding.token !== binding.token)
                    throw Error('lesson_cancellation_storage_changed');
                if (!result.found || JSON.stringify(result.receipt) !== JSON.stringify(retirement.receipt))
                    throw Error('lesson_cancellation_response_invalid');
                await io.retire(retirement.record.args, result.receipt);
                check();
                return { ...blank(), phase: 'retired' };
            }
            return { ...blank(), phase: result.found ? 'found' : 'missing', record: copy(record), receipt: result.receipt, persisted: !!stored };
        }, check));
        const actual = task.finally(() => { inFlight = false; s = { ...s, busy: false, waiting: false }; if (!allowed())
            clear();
        else
            emit(); });
        const timer = setTimeout(stop, timeoutMs);
        emit();
        try {
            const result = await Promise.race([actual, interruption]);
            check();
            if (kind === 'retire') {
                known = null;
                knownReceipt = null;
            }
            shown = binding;
            s = { ...result, busy: inFlight };
            emit();
        }
        catch (e) {
            if (alive && g === generation) {
                if (['not_authenticated', 'forbidden'].includes(e?.message)) {
                    clear(false);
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
                    s = { ...blank(), busy: inFlight, waiting: inFlight, phase: 'unknown', record: display ? copy(known) : null, receipt: display ? copy(knownReceipt) : null, error: kind === 'retire' ? 'lesson_cancellation_retire_unknown' : finite.has(e?.message) ? e.message : 'lesson_cancellation_unavailable' };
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
    return { get state() { let valid = true; if (shown)
            try {
                current(shown);
            }
            catch {
                valid = false;
            } if (!allowed() || !valid)
            clear(false); return copy({ ...s, enabled: alive, busy: inFlight }); }, recover: () => work('recover'), retire: () => work('retire'), clear, close() { if (!alive)
            return; alive = false; clear(false); try {
            unsubscribe?.();
        }
        catch { } } };
}
