// Generated from lessonCancellationSubmit.ts. Do not edit independently.
import { lessonCancellationArgs, lessonCancellationContract, lessonCancellationReceipt, lessonCancellationContractV2, lessonCancellationOutcome } from './lessonCancellation.mjs';
import { cancellationActor, cancellationBackend, cancellationFields, sameCancellationArgs } from './lessonCancellationJournal.mjs';
const copy = (v) => JSON.parse(JSON.stringify(v));
const blank = (enabled = true) => ({ enabled, sealed: false, busy: false, waiting: false, phase: 'blank', record: null, receipt: null, persisted: false, error: '' });
const finite = new Set(['not_authenticated', 'forbidden', 'invalid_cancellation_request', 'cancellation_changed', 'not_cancellable', 'cancellation_request_conflict', 'lesson_cancellation_response_invalid', 'lesson_cancellation_storage_unavailable', 'lesson_cancellation_storage_changed', 'lesson_cancellation_submit_unavailable']);
// One explicitly submitted, already confirmed original tuple per instance.
// No UUID, quote, retry, lookup, automatic deletion or platform/UI entry here.
function createSender(options, contractCodec, receiptCodec, project = value => value) {
    const disabled = () => ({ get state() { return blank(false); }, submit: async (_args) => { }, clear() { }, close() { } });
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
    let alive = true, sealed = false, generation = 0, inFlight = false, emitting = false, clearing = false, s = blank(), known = null, receipt = null, shown = null, interrupt = null;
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
        onChange(project(copy({ ...s, sealed, busy: inFlight })));
    }
    catch { }
    finally {
        emitting = false;
    } };
    const clear = (notify = true, reason = '') => { if (clearing)
        return; clearing = true; try {
        generation++;
        interrupt?.();
        known = null;
        receipt = null;
        shown = null;
        s = { ...blank(alive), sealed, busy: inFlight, waiting: inFlight, error: ['not_authenticated', 'forbidden'].includes(reason) ? reason : '' };
        try {
            onInvalidation(project(copy(s)));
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
        get state() { let valid = true; if (shown)
            try {
                current(shown);
            }
            catch {
                valid = false;
            } if (!allowed() || !valid)
            clear(false); return copy({ ...s, enabled: alive, sealed, busy: inFlight }); }, clear,
        close() { if (!alive)
            return; alive = false; clear(false); try {
            unsubscribe?.();
        }
        catch { } },
        async submit(input) {
            if (clearing || emitting || !allowed() || inFlight || sealed)
                return;
            // Set independently of display state before validation, callbacks or awaits.
            sealed = true;
            let args;
            try {
                args = Object.freeze(lessonCancellationArgs(input));
                if (args.p_actor !== actor)
                    throw Error();
            }
            catch {
                s = { ...blank(), sealed, error: 'invalid_cancellation_request' };
                emit();
                return;
            }
            const g = ++generation, start = performance.now(), end = start + timeoutMs;
            let binding = null, persisted = false, stop = () => { };
            const interruption = new Promise((_, reject) => { stop = () => reject(Error('lesson_cancellation_submit_unavailable')); });
            interrupt = stop;
            const check = () => { if (!allowed() || g !== generation)
                throw Error('lesson_cancellation_inactive'); const now = performance.now(); if (!Number.isFinite(start) || !Number.isFinite(now) || now < start || now >= end)
                throw Error('lesson_cancellation_submit_unavailable'); if (binding)
                current(binding); };
            inFlight = true;
            s = { ...blank(), sealed, busy: true };
            const task = Promise.resolve().then(() => journal.run(async (io) => {
                check();
                const existing = await io.get();
                check();
                // A pending slot is not a retry permit. No session, RPC or private IDs exposed.
                if (existing)
                    return { ...blank(), phase: 'pending' };
                const raw = await session();
                check();
                const who = cancellationFields(raw, ['actor', 'token']);
                if (who.actor !== actor || typeof who.token !== 'string' || !who.token || who.token.length > 8000 || !/^[A-Za-z0-9._~+\/-]+=*$/.test(who.token))
                    throw Error('not_authenticated');
                binding = { actor: who.actor, token: who.token };
                check();
                const contract = await rpc('lesson_cancellation_contract', {}, { ...binding });
                check();
                contractCodec(contract);
                known = { version: 1, backend: backendOrigin, owner: actor, args: copy(args) };
                await io.reserve(args);
                check();
                const saved = await io.get();
                check();
                if (!saved || !sameCancellationArgs(saved.args, args))
                    throw Error('lesson_cancellation_storage_changed');
                persisted = true;
                // Last synchronous identity check immediately precedes the sole writer.
                check();
                const rawReceipt = await rpc('cancel_lesson_for_actor', args, { ...binding });
                check();
                receipt = receiptCodec(rawReceipt, args);
                return { ...blank(), phase: 'acknowledged', record: copy(known), receipt: copy(receipt), persisted: true };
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
                shown = binding;
                s = { ...result, sealed, busy: inFlight };
                emit();
            }
            catch (e) {
                if (alive && g === generation) {
                    if (['not_authenticated', 'forbidden'].includes(e?.message)) {
                        clear(false, e.message);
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
                        s = { ...blank(), sealed, busy: inFlight, waiting: inFlight, phase: 'unknown', record: display ? copy(known) : null, receipt: display ? copy(receipt) : null, persisted: display && persisted, error: finite.has(e?.message) ? e.message : 'lesson_cancellation_submit_unavailable' };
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
export function createLessonCancellationSender(options = {}) {
    return createSender(options, lessonCancellationContract, lessonCancellationReceipt);
}
// Distinct first SQL47 cancellation. Caller supplies an explicitly confirmed
// tuple; the fixed codecs cannot be changed through options. No read or retry.
export function createLessonCancellationInitialOutcomeSender(options = {}) {
    const project = ({ receipt, phase, ...s }) => ({ ...s, phase: phase === 'acknowledged' ? 'found' : phase, outcome: receipt });
    const sender = createSender(options, lessonCancellationContractV2, lessonCancellationOutcome, project);
    return {
        get state() { return project(sender.state); },
        submit: sender.submit, clear: sender.clear, close: sender.close,
    };
}
