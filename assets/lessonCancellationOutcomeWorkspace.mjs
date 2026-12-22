// Generated from lessonCancellationOutcomeWorkspace.ts. Do not edit independently.
import { cancellationActor, cancellationBackend, cancellationFields, sameCancellationArgs } from './lessonCancellationJournal.mjs';
import { lessonCancellationArgs, lessonCancellationContractV2, lessonCancellationOutcome, lessonCancellationQuote } from './lessonCancellation.mjs';
import { createLessonCancellationOutcomeRetirementRuntime } from './lessonCancellationOutcomeRecoveryRuntime.mjs';
import { createLessonCancellationOutcomeSubmitRuntime } from './lessonCancellationOutcomeSubmitRuntime.mjs';
import { createLessonCancellationOutcomeConfirmSubmitFlow } from './lessonCancellationOutcomeConfirmSubmit.mjs';
import { createLessonCancellationInitialOutcomeSubmitRuntime } from './lessonCancellationSubmitRuntime.mjs';
import { createLessonCancellationTransport } from './lessonCancellationRecoveryRuntime.mjs';
// Isolated workbench only. Mounting never reads storage or sends RPC. Each
// displayed action carries a frame, so old controls cannot act on a new review.
export function createLessonCancellationOutcomeWorkspace(options = {}) {
    const disabled = () => ({ get state() { return { enabled: false, frame: 0, busy: false, error: '', recovery: null, confirmation: null, submission: null, initialConfirmation: null, canLoadInitialRules: false, canConfirmInitial: false, canRecover: false, canRetire: false, canRefresh: false, canReview: false, canConfirm: false, canBack: false }; }, async loadInitialRules(_frame) { }, async confirmInitial(_frame) { }, async backInitial(_frame) { }, async recover(_frame) { }, async retire(_frame) { }, async refreshCurrentRules(_frame) { }, async review(_frame) { }, async confirm(_frame) { }, async back(_frame) { }, close() { } });
    if (options.preview || options.config?.enabled !== true || options.config.environment !== 'isolated')
        return disabled();
    const { config, actor, backendOrigin, active = () => true, visible = () => true, onChange = () => { } } = options;
    let enabled = false;
    try {
        enabled = !options.preview && config?.enabled === true && config.environment === 'isolated' && cancellationActor(actor) && cancellationBackend(backendOrigin) === backendOrigin;
    }
    catch { }
    if (!enabled)
        return disabled();
    const identity = options.identity, initialLesson = options.initialLesson;
    let initial = null;
    const initialKeys = initialLesson && Object.hasOwn(initialLesson, 'role') ? ['bookingId', 'payMode', 'role'] : ['bookingId', 'payMode'];
    try {
        if (initialLesson) {
            const v = cancellationFields(initialLesson, initialKeys), role = initialKeys.includes('role') ? v.role : 'student';
            if (!cancellationActor(v.bookingId) || !['wallet', 'credits'].includes(v.payMode) || !['student', 'teacher'].includes(role))
                throw Error();
            initial = Object.freeze({ ...v, role });
        }
    }
    catch { }
    let alive = enabled, frame = 0, working = false, emitting = false, reading = false, error = '', quoteBusy = false, quoteGeneration = 0, quoteStop = null;
    let reader = null, flow = null, submitter = null;
    let initialSender = null, initialQuote = null, initialBinding = null, firstArgs = null, initialHandOff = false, initialMismatch = false;
    let priorArgs = null, nextArgs = null, handoffStarted = false, retirementTerminal = false;
    const initialScopeCurrent = () => { if (!initial)
        return true; const v = cancellationFields(options.initialLesson, initialKeys); return options.initialLesson === initialLesson && v.bookingId === initial.bookingId && v.payMode === initial.payMode && (!initialKeys.includes('role') || v.role === initial.role); };
    const allowed = () => { try {
        return alive && options.config === config && options.identity === identity && config.enabled === true && config.environment === 'isolated' && options.actor === actor && options.backendOrigin === backendOrigin && initialScopeCurrent() && active() === true && visible() === true;
    }
    catch {
        return false;
    } };
    const initialCurrent = () => { try {
        return !!initialBinding && allowed() && identity.sessionCurrent({ ...initialBinding }) === true;
    }
    catch {
        return false;
    } };
    const states = () => {
        reading = true;
        try {
            const first = initialSender?.state ?? null, rawReader = reader?.state ?? null;
            return { recovery: initialMismatch && first?.outcome ? { ...first, phase: 'unknown', currentRules: null } : rawReader, readingOperation: rawReader, confirmation: flow?.state ?? null, submission: submitter?.state ?? (initialMismatch ? null : first), initial: first };
        }
        finally {
            reading = false;
        }
    };
    const held = (s) => working || quoteBusy || s.readingOperation?.busy === true || s.readingOperation?.waiting === true || s.recovery?.busy === true || s.recovery?.waiting === true || s.confirmation?.busy === true || s.submission?.busy === true || s.submission?.waiting === true || s.initial?.busy === true || s.initial?.waiting === true;
    const rejected = (s) => {
        try {
            return s?.enabled === true && s.phase === 'found' && s.record?.args?.p_role === 'student' && lessonCancellationOutcome(s.outcome, s.record.args).kind === 'rejected';
        }
        catch {
            return false;
        }
    };
    const retirable = (s) => { try {
        return s?.enabled === true && s.phase === 'found' && s.persisted === true && lessonCancellationOutcome(s.outcome, s.record.args).kind === 'cancelled';
    }
    catch {
        return false;
    } };
    const snapshot = () => {
        const s = states(), busy = held(s), ok = allowed();
        if (s.recovery?.phase === 'retired')
            retirementTerminal = true;
        if (initialQuote && !initialCurrent()) {
            initialQuote = null;
            initialBinding = null;
        }
        const canStart = ok && !busy && !retirementTerminal && !!initial && !initialHandOff && !flow && !submitter && !initialSender && (!s.recovery || s.recovery.phase === 'empty');
        let currentRules = false;
        if (ok && rejected(s.recovery))
            try {
                lessonCancellationQuote(s.recovery.currentRules, s.recovery.record.args.p_booking);
                currentRules = true;
            }
            catch { }
        return { enabled: ok, frame, busy, error: ok ? error : '', recovery: ok ? s.recovery : null, confirmation: ok ? s.confirmation : null, submission: ok ? s.submission : null,
            initialConfirmation: ok && initialQuote ? { enabled: true, initial: true, teacher: initial.role === 'teacher', phase: 'ready', busy, minutes: initialQuote.minutes, late: initialQuote.late, pay_mode: initialQuote.pay_mode } : null,
            canLoadInitialRules: canStart, canConfirmInitial: canStart && !!initialQuote && initialCurrent(),
            canRecover: ok && !busy && !retirementTerminal, canRetire: ok && !busy && !retirementTerminal && !flow && !submitter && !initialSender && retirable(s.recovery), canRefresh: ok && !busy && !retirementTerminal && !flow && rejected(s.recovery), canReview: ok && !busy && !retirementTerminal && !flow && currentRules,
            canConfirm: ok && !busy && !retirementTerminal && s.confirmation?.phase === 'ready', canBack: ok && !busy && !retirementTerminal && s.confirmation?.phase === 'ready' };
    };
    const emit = () => {
        if (!alive || emitting || reading)
            return;
        emitting = true;
        try {
            onChange(snapshot());
        }
        catch { }
        finally {
            emitting = false;
        }
    };
    const dispose = () => { flow?.close(); submitter?.close(); reader?.close(); flow = null; submitter = null; reader = null; };
    const runtimeOptions = () => ({ ...options, active: allowed, visible: allowed, onChange: emit, onInvalidation: emit });
    const action = async (expectedFrame, work) => {
        if (!Number.isSafeInteger(expectedFrame) || expectedFrame !== frame || working || emitting || reading || retirementTerminal || !allowed() || held(states()))
            return;
        working = true;
        frame++;
        error = '';
        emit();
        try {
            await work();
        }
        catch (e) {
            if (allowed())
                error = e?.message === 'lesson_cancellation_storage_changed' ? 'lesson_cancellation_saved_record' : 'lesson_cancellation_client_unavailable';
        }
        finally {
            working = false;
            frame++;
            emit();
        }
    };
    // Every Auth event revokes reviewed initial terms, including logout followed
    // by the same actor/token while an earlier quote is still in flight.
    let offInitial = () => { };
    if (initial)
        try {
            offInitial = identity.subscribe(() => { if (!alive)
                return; quoteGeneration++; quoteStop?.(); initialQuote = null; initialBinding = null; frame++; emit(); });
        }
        catch {
            return disabled();
        }
    return {
        get state() { return snapshot(); },
        loadInitialRules(expectedFrame) {
            return action(expectedFrame, async () => {
                if (!initial || initialHandOff || flow || submitter || initialSender || reader && reader.state.phase !== 'empty')
                    return;
                initialQuote = null;
                initialBinding = null;
                const timeoutMs = options.timeoutMs ?? 15000;
                if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 15000)
                    throw Error('lesson_cancellation_client_unavailable');
                const generation = ++quoteGeneration, start = performance.now(), end = start + timeoutMs;
                const check = () => { const now = performance.now(); if (!allowed() || generation !== quoteGeneration)
                    throw Error('lesson_cancellation_inactive'); if (!Number.isFinite(start) || !Number.isFinite(now) || now < start || now >= end)
                    throw Error('lesson_cancellation_client_unavailable'); if (initialBinding && !initialCurrent())
                    throw Error('not_authenticated'); };
                quoteBusy = true;
                const task = Promise.resolve().then(() => options.journal.run(async (io) => {
                    check();
                    if (await io.get())
                        throw Error('lesson_cancellation_storage_changed');
                    check();
                    const who = cancellationFields(await identity.session(), ['actor', 'token']);
                    if (who.actor !== actor)
                        throw Error('not_authenticated');
                    initialBinding = Object.freeze(who);
                    check();
                    const rpc = createLessonCancellationTransport({ ...runtimeOptions(), sessionCurrent: () => initialCurrent(), allowCurrentQuote: true, onInvalidation: () => { identity.invalidate(); initialQuote = null; initialBinding = null; emit(); } });
                    lessonCancellationContractV2(await rpc('lesson_cancellation_contract', {}, initialBinding));
                    check();
                    if (initial.role === 'teacher') {
                        initialQuote = Object.freeze({ minutes: null, late: null, pay_mode: initial.payMode });
                        return;
                    }
                    const quote = lessonCancellationQuote(await rpc('cancellation_quote', { p_booking: initial.bookingId }, initialBinding), initial.bookingId);
                    check();
                    if (quote.pay_mode !== initial.payMode)
                        throw Error('lesson_cancellation_response_invalid');
                    initialQuote = Object.freeze(quote);
                }, check));
                const actual = task.finally(() => { quoteBusy = false; emit(); });
                let stop = () => { };
                const interruption = new Promise((_, reject) => { stop = () => { quoteGeneration++; reject(Error('lesson_cancellation_client_unavailable')); }; });
                quoteStop = stop;
                const timer = setTimeout(stop, timeoutMs);
                try {
                    await Promise.race([actual, interruption]);
                    check();
                }
                catch (e) {
                    initialQuote = null;
                    initialBinding = null;
                    throw e;
                }
                finally {
                    clearTimeout(timer);
                    if (quoteStop === stop)
                        quoteStop = null;
                }
            });
        },
        confirmInitial(expectedFrame) {
            return action(expectedFrame, async () => {
                if (!initial || !initialQuote || !initialCurrent() || initialHandOff || flow || submitter || initialSender)
                    return;
                initialHandOff = true;
                const quote = initialQuote;
                initialQuote = null;
                firstArgs = Object.freeze(lessonCancellationArgs({ p_actor: actor, p_request: options.uuid(), p_booking: initial.bookingId, p_role: initial.role, p_window: quote.minutes, p_expected_late: quote.late }));
                if (!initialCurrent())
                    throw Error('not_authenticated');
                initialSender = createLessonCancellationInitialOutcomeSubmitRuntime(runtimeOptions());
                await initialSender.submit(firstArgs);
            });
        },
        backInitial(expectedFrame) { return action(expectedFrame, () => { if (!initialHandOff) {
            initialQuote = null;
            initialBinding = null;
        } }); },
        recover(expectedFrame) {
            return action(expectedFrame, async () => {
                initialQuote = null;
                if (initialSender && firstArgs) {
                    if (initialMismatch && reader) {
                        reader.close();
                        reader = null;
                    }
                    const current = await options.journal.run(async (io) => io.get(), () => { if (!allowed())
                        throw Error('lesson_cancellation_inactive'); });
                    if (!allowed())
                        return;
                    if (!current || !sameCancellationArgs(current.args, firstArgs))
                        throw Error('lesson_cancellation_storage_changed');
                    if (!reader)
                        reader = createLessonCancellationOutcomeRetirementRuntime(runtimeOptions());
                    await reader.recover();
                    const fact = initialSender.state, read = reader.state;
                    if (fact.phase === 'found' && fact.outcome && (read.phase !== 'found' || JSON.stringify(read.outcome) !== JSON.stringify(fact.outcome))) {
                        initialMismatch = true;
                        error = 'lesson_cancellation_response_invalid';
                        if (!read.busy && !read.waiting) {
                            reader.close();
                            reader = null;
                        }
                        return;
                    }
                    initialMismatch = false;
                    initialSender.close();
                    initialSender = null;
                    return;
                }
                // Preserve immutable found evidence on ordinary repeat reads. Rebind only
                // when an explicit confirmation may have replaced the exact journal tuple.
                let replacement = false;
                if (reader && handoffStarted && priorArgs) {
                    const current = await options.journal.run(async (io) => io.get(), () => { if (!allowed())
                        throw Error('lesson_cancellation_inactive'); });
                    if (!allowed())
                        return;
                    if (!current)
                        throw Error('lesson_cancellation_storage_changed');
                    replacement = !sameCancellationArgs(current.args, priorArgs);
                    if (replacement && (!nextArgs || !sameCancellationArgs(current.args, nextArgs)))
                        throw Error('lesson_cancellation_storage_changed');
                }
                if (replacement) {
                    dispose();
                    priorArgs = null;
                    nextArgs = null;
                    handoffStarted = false;
                }
                else {
                    flow?.close();
                    submitter?.close();
                    flow = null;
                    submitter = null;
                }
                if (!reader)
                    reader = createLessonCancellationOutcomeRetirementRuntime(runtimeOptions());
                if (reader.state.enabled !== true) {
                    error = 'lesson_cancellation_client_unavailable';
                    return;
                }
                await reader.recover();
            });
        },
        retire(expectedFrame) { return action(expectedFrame, async () => { if (flow || submitter || initialSender || !retirable(reader?.state))
            return; initialHandOff = true; await reader.retire(); if (reader.state.phase === 'retired')
            retirementTerminal = true; }); },
        refreshCurrentRules(expectedFrame) {
            return action(expectedFrame, async () => {
                if (flow || !rejected(reader?.state))
                    return;
                await reader.refreshCurrentRules();
            });
        },
        review(expectedFrame) {
            return action(expectedFrame, () => {
                if (flow || !rejected(reader?.state) || !reader.state.currentRules)
                    return;
                submitter = createLessonCancellationOutcomeSubmitRuntime(runtimeOptions());
                const original = reader.state.record.args, quote = lessonCancellationQuote(reader.state.currentRules, original.p_booking);
                nextArgs = null;
                flow = createLessonCancellationOutcomeConfirmSubmitFlow({ ...runtimeOptions(), submitter, source: () => reader.state, closeSubmitter: false, uuid: () => {
                        const id = options.uuid(), next = lessonCancellationArgs({ ...original, p_request: id, p_window: quote.minutes, p_expected_late: quote.late });
                        if (next.p_request === original.p_request)
                            throw Error('invalid_cancellation_request');
                        nextArgs = next;
                        return id;
                    } });
                if (flow.state.phase !== 'ready') {
                    flow.close();
                    submitter.close();
                    flow = null;
                    submitter = null;
                    error = 'lesson_cancellation_client_unavailable';
                }
            });
        },
        confirm(expectedFrame) {
            return action(expectedFrame, async () => {
                if (flow?.state.phase === 'ready') {
                    priorArgs = reader.state.record?.args ?? null;
                    handoffStarted = true;
                    await flow.confirm();
                }
            });
        },
        back(expectedFrame) {
            return action(expectedFrame, () => {
                if (flow?.state.phase !== 'ready')
                    return;
                flow.close();
                submitter.close();
                flow = null;
                submitter = null;
            });
        },
        close() {
            if (!alive)
                return;
            alive = false;
            frame++;
            quoteGeneration++;
            quoteStop?.();
            offInitial();
            initialQuote = null;
            initialBinding = null;
            initialSender?.close();
            flow?.close();
            submitter?.close();
            reader?.close();
            // Keep controller references to report actual busy/lease state after close.
            // Closing or a timeout does not mean that an already-dispatched call ended.
        }
    };
}
