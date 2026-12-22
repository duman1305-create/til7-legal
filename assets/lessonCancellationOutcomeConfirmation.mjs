// Generated from lessonCancellationOutcomeConfirmation.ts. Do not edit independently.
import { lessonCancellationArgs, lessonCancellationOutcome, lessonCancellationQuote } from './lessonCancellation.mjs';
import { cancellationActor, cancellationBackend, cancellationFields } from './lessonCancellationJournal.mjs';
const blank = (enabled = false) => ({ enabled, phase: 'hidden', busy: false, minutes: null, late: null, pay_mode: null, error: '' });
const finite = new Set(['not_authenticated', 'forbidden', 'invalid_cancellation_request', 'lesson_cancellation_client_unavailable']);
// One explicit, isolated handoff from a displayed immutable rejection plus its
// separately refreshed quote. It creates a new tuple only on confirm and never
// performs storage or network I/O itself.
export function createLessonCancellationOutcomeConfirmation(options = {}) {
    const disabled = () => ({ get state() { return blank(false); }, confirm: async () => { }, close() { } });
    if (options.preview || options.config?.enabled !== true)
        return disabled();
    const { config, actor, backendOrigin } = options;
    try {
        if (config.environment !== 'isolated' || !cancellationActor(actor) || cancellationBackend(backendOrigin) !== backendOrigin)
            return disabled();
    }
    catch {
        return disabled();
    }
    const { source, uuid, onConfirm, active = () => true, visible = () => true, onChange = () => { } } = options;
    if (typeof source !== 'function' || typeof uuid !== 'function' || typeof onConfirm !== 'function')
        return disabled();
    let alive = true, sealed = false, busy = false, emitting = false, s = blank();
    const allowed = () => { try {
        return alive && options.config === config && config.enabled === true && config.environment === 'isolated' && options.actor === actor && options.backendOrigin === backendOrigin && active() === true && visible() === true;
    }
    catch {
        return false;
    } };
    const inspect = () => {
        if (!allowed())
            throw Error('not_authenticated');
        const view = source();
        if (!view || view.enabled !== true || view.phase !== 'found' || view.busy === true || view.waiting === true)
            throw Error('invalid_cancellation_request');
        const r = cancellationFields(view.record, ['version', 'backend', 'owner', 'args']);
        if (r.version !== 1 || r.backend !== backendOrigin || r.owner !== actor)
            throw Error('invalid_cancellation_request');
        const original = lessonCancellationArgs(r.args);
        if (original.p_actor !== actor || original.p_role !== 'student')
            throw Error('invalid_cancellation_request');
        const result = lessonCancellationOutcome(view.outcome, original);
        if (result.kind !== 'rejected')
            throw Error('invalid_cancellation_request');
        const quote = lessonCancellationQuote(view.currentRules, original.p_booking);
        return { original, rejection: result.result, quote };
    };
    let captured = null;
    try {
        captured = inspect();
    }
    catch {
        return disabled();
    }
    const sameDisplayedSource = () => { try {
        return JSON.stringify(inspect()) === JSON.stringify(captured);
    }
    catch {
        return false;
    } };
    const publicState = () => {
        if (!allowed())
            return blank(false);
        if (!sameDisplayedSource())
            return blank(true);
        const { quote } = captured;
        return { ...blank(true), phase: sealed ? (s.phase === 'unknown' ? 'unknown' : 'handed_off') : 'ready', busy, minutes: quote.minutes, late: quote.late, pay_mode: quote.pay_mode, error: s.error };
    };
    const emit = () => { if (!alive || emitting)
        return; emitting = true; try {
        onChange(publicState());
    }
    catch { }
    finally {
        emitting = false;
    } };
    return {
        get state() { return publicState(); },
        async confirm() {
            if (sealed || busy || emitting || !allowed())
                return;
            // Seal synchronously before UUID creation, state callbacks, or awaits.
            sealed = true;
            busy = true;
            s = { ...blank(true), phase: 'ready', busy: true };
            emit();
            try {
                const { original, rejection, quote } = inspect();
                if (JSON.stringify({ original, rejection, quote }) !== JSON.stringify(captured))
                    throw Error('invalid_cancellation_request');
                const request = uuid();
                const next = Object.freeze(lessonCancellationArgs({ ...original, p_request: request, p_window: quote.minutes, p_expected_late: quote.late }));
                if (next.p_request === original.p_request || next.p_actor !== actor || next.p_booking !== original.p_booking || next.p_role !== 'student')
                    throw Error('invalid_cancellation_request');
                if (!allowed())
                    throw Error('not_authenticated');
                await onConfirm(Object.freeze({ ...next }));
                s = { ...blank(true), phase: 'handed_off' };
            }
            catch (e) {
                s = { ...blank(true), phase: 'unknown', error: finite.has(e?.message) ? e.message : 'lesson_cancellation_client_unavailable' };
            }
            finally {
                busy = false;
                emit();
            }
        },
        close() { if (!alive)
            return; alive = false; sealed = true; s = blank(false); emit(); }
    };
}
