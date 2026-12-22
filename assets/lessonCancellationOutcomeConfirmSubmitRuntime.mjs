// Generated from lessonCancellationOutcomeConfirmSubmitRuntime.ts. Do not edit independently.
import { createLessonCancellationOutcomeSubmitRuntime } from './lessonCancellationOutcomeSubmitRuntime.mjs';
import { createLessonCancellationOutcomeConfirmSubmitFlow } from './lessonCancellationOutcomeConfirmSubmit.mjs';
// Isolated-only composition of the recovery source, explicit confirmation,
// and SQL47 submitter. Callers still own route/UI wiring and the client gate.
export function createLessonCancellationOutcomeConfirmSubmitRuntime(options = {}) {
    if (options.preview || options.config?.enabled !== true)
        return createLessonCancellationOutcomeConfirmSubmitFlow({});
    let submitter;
    try {
        submitter = createLessonCancellationOutcomeSubmitRuntime(options);
    }
    catch {
        return createLessonCancellationOutcomeConfirmSubmitFlow({});
    }
    return createLessonCancellationOutcomeConfirmSubmitFlow({ ...options, submitter, closeSubmitter: true });
}
