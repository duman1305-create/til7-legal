// Generated from lessonCancellationOutcomeRecoveryRuntime.ts. Do not edit independently.
import { createLessonCancellationOutcomeRecovery, createLessonCancellationOutcomeRecoveryWithRetirement } from './lessonCancellationOutcomeRecovery.mjs';
import { cancellationBackend, cancellationActor } from './lessonCancellationJournal.mjs';
import { createLessonCancellationTransport, lessonCancellationPublicKey, createLessonCancellationSession } from './lessonCancellationRecoveryRuntime.mjs';
export { lessonCancellationPublicKey, createLessonCancellationSession };
// Separate isolated composition adds only the read-only quote RPC, called after an exact rejection. SQL47 stays client-disabled.
export function createLessonCancellationOutcomeRecoveryRuntime(options = {}) {
    return createRuntime(options, createLessonCancellationOutcomeRecovery);
}
export function createLessonCancellationOutcomeRetirementRuntime(options = {}) {
    return createRuntime(options, createLessonCancellationOutcomeRecoveryWithRetirement);
}
function createRuntime(options, factory) {
    if (options.preview || options.config?.enabled !== true)
        return factory({});
    try {
        if (options.config.environment !== 'isolated' || !cancellationActor(options.actor) || cancellationBackend(options.backendOrigin) !== options.backendOrigin)
            return factory({});
    }
    catch {
        return factory({});
    }
    const { identity, config, backendOrigin, actor } = options;
    if (!identity || !['session', 'sessionCurrent', 'subscribe', 'invalidate'].every(k => typeof identity[k] === 'function'))
        return factory({});
    const active = options.active ?? (() => true), visible = options.visible ?? (() => true);
    const scopeCurrent = () => { try {
        return options.config === config && options.backendOrigin === backendOrigin && options.actor === actor && active() === true;
    }
    catch {
        return false;
    } };
    const boundCurrent = (who) => scopeCurrent() && identity.sessionCurrent(who) === true;
    let client;
    const rpc = createLessonCancellationTransport({ config, backendOrigin, actor, apiKey: options.apiKey, fetch: options.fetch, sessionCurrent: boundCurrent, allowCurrentQuote: true, onInvalidation: (reason) => { try {
            identity.invalidate();
        }
        finally {
            client?.clear(true, reason);
        } } });
    client = factory({ config, backendOrigin, actor, journal: options.journal, active: scopeCurrent, visible, onChange: options.onChange, onInvalidation: options.onInvalidation, timeoutMs: options.timeoutMs, rpc, session: identity.session, sessionCurrent: boundCurrent, subscribeInvalidation: identity.subscribe });
    return client;
}
