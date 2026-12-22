// Generated from lessonCancellationWebJournal.ts. Do not edit independently.
import { createLessonCancellationJournal, cancellationActor, cancellationBackend } from './lessonCancellationJournal.mjs';
// localStorage is synchronous but is not a compare-and-swap primitive. Every
// journal operation therefore requires the browser's origin-wide Web Lock.
// No queue-only fallback is allowed because it would not coordinate tabs.
export function createWebLessonCancellationJournal(options = {}) {
    if (options.preview || options.config?.enabled !== true)
        return null;
    try {
        const { config, actor, backendOrigin } = options;
        if (config.environment !== 'isolated' || !cancellationActor(actor) || cancellationBackend(backendOrigin) !== backendOrigin)
            return null;
        const storage = options.storage ?? globalThis.localStorage;
        const locks = options.locks ?? globalThis.navigator?.locks;
        if (!storage || !['getItem', 'setItem', 'removeItem'].every(k => typeof storage[k] === 'function') || typeof locks?.request !== 'function')
            return null;
        const active = () => { try {
            const callerActive = options.active;
            return options.config === config && config.enabled === true && config.environment === 'isolated' && options.backendOrigin === backendOrigin && options.actor === actor && (callerActive === undefined || typeof callerActive === 'function' && callerActive() === true);
        }
        catch {
            return false;
        } };
        const lease = (key, work) => {
            if (!key.startsWith('til7-lesson-cancellation-v1:') || !active())
                return Promise.reject(Error('lesson_cancellation_inactive'));
            return locks.request('til7:lesson-cancellation:' + key, { mode: 'exclusive' }, async () => { if (!active())
                throw Error('lesson_cancellation_inactive'); return work(); });
        };
        return createLessonCancellationJournal({ backendOrigin, actor, storage, lease, active });
    }
    catch {
        return null;
    }
}
