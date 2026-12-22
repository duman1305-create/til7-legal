// Generated from lessonCancellationOutcomeConfirmSubmit.ts. Do not edit independently.
import { lessonCancellationArgs, lessonCancellationOutcome, lessonCancellationQuote } from './lessonCancellation.mjs';
import { cancellationActor, cancellationBackend, cancellationFields } from './lessonCancellationJournal.mjs';
import { createLessonCancellationOutcomeConfirmation } from './lessonCancellationOutcomeConfirmation.mjs';
const blank = () => ({ enabled: false, phase: 'hidden', busy: false, minutes: null, late: null, pay_mode: null, error: '' });
const freezeProof = (view, actor, backendOrigin) => {
    const record = cancellationFields(view?.record, ['version', 'backend', 'owner', 'args']);
    if (view.enabled !== true || view.phase !== 'found' || view.busy === true || view.waiting === true || record.version !== 1 || record.backend !== backendOrigin || record.owner !== actor)
        throw Error('invalid_cancellation_request');
    const args = Object.freeze(lessonCancellationArgs(record.args));
    if (args.p_actor !== actor || args.p_role !== 'student')
        throw Error('invalid_cancellation_request');
    const outcome = lessonCancellationOutcome(view.outcome, args);
    if (outcome.kind !== 'rejected')
        throw Error('invalid_cancellation_request');
    const rejection = Object.freeze({ ...outcome.result });
    const quote = Object.freeze(lessonCancellationQuote(view.currentRules, args.p_booking));
    return Object.freeze({ args, rejection, quote });
};
// Binds only the displayed rejection and refreshed quote to the existing
// second-gesture confirmation. No submission occurs until confirm() invokes
// the confirmation's sealed callback, and that callback can hand off once.
export function createLessonCancellationOutcomeConfirmSubmitFlow(options = {}) {
    const disabled = () => ({ get state() { return blank(); }, get confirmation() { return null; }, get submission() { return null; }, async confirm() { }, close() { try {
            if (options.closeSubmitter === true)
                options.submitter?.close?.();
        }
        catch { } } });
    if (options.preview || options.config?.enabled !== true)
        return disabled();
    const { config, actor, backendOrigin, submitter, source } = options;
    try {
        if (config.environment !== 'isolated' || !cancellationActor(actor) || cancellationBackend(backendOrigin) !== backendOrigin || typeof source !== 'function' || typeof submitter?.submit !== 'function')
            return disabled();
    }
    catch {
        return disabled();
    }
    let pinned;
    try {
        pinned = freezeProof(source(), actor, backendOrigin);
    }
    catch {
        try {
            if (options.closeSubmitter === true)
                submitter.close?.();
        }
        catch { }
        return disabled();
    }
    let handedOff = false;
    const current = () => { try {
        return options.config === config && config.enabled === true && config.environment === 'isolated' && options.actor === actor && options.backendOrigin === backendOrigin && options.active?.() !== false && options.visible?.() !== false;
    }
    catch {
        return false;
    } };
    const sameProof = () => { try {
        return current() && JSON.stringify(freezeProof(source(), actor, backendOrigin)) === JSON.stringify(pinned);
    }
    catch {
        return false;
    } };
    const confirmation = createLessonCancellationOutcomeConfirmation({ ...options, onConfirm: async (next) => {
            if (handedOff || !sameProof())
                throw Error('invalid_cancellation_request');
            handedOff = true;
            await submitter.submit(next, pinned);
        } });
    if (confirmation.state.phase !== 'ready') {
        confirmation.close();
        try {
            if (options.closeSubmitter === true)
                submitter.close?.();
        }
        catch { }
        return disabled();
    }
    let alive = true;
    return {
        get state() { return alive ? confirmation.state : blank(); },
        get confirmation() { return alive ? confirmation.state : null; },
        get submission() { return alive ? submitter.state ?? null : null; },
        async confirm() { if (alive)
            await confirmation.confirm(); },
        close() { if (!alive)
            return; alive = false; confirmation.close(); try {
            if (options.closeSubmitter === true)
                submitter.close?.();
        }
        catch { } },
    };
}
