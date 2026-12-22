// Generated from lessonCancellationJournal.ts. Do not edit independently.
import { lessonCancellationArgs, lessonCancellationReceipt, lessonCancellationRejectionReceipt, lessonCancellationQuote } from './lessonCancellation.mjs';
export function cancellationFields(value, keys) {
    if (value === null || typeof value !== 'object' || Array.isArray(value) || ![Object.prototype, null].includes(Object.getPrototypeOf(value)))
        throw Error('lesson_cancellation_storage_unavailable');
    const d = Object.getOwnPropertyDescriptors(value);
    if (Reflect.ownKeys(d).length !== keys.length || !keys.every(k => Object.hasOwn(d, k) && d[k].enumerable && Object.hasOwn(d[k], 'value')))
        throw Error('lesson_cancellation_storage_unavailable');
    return Object.fromEntries(keys.map(k => [k, d[k].value]));
}
export function cancellationBackend(v) {
    try {
        if (typeof v !== 'string')
            throw Error();
        const u = new URL(v);
        if (u.protocol !== 'https:' || u.origin !== v || u.username || u.password || u.search || u.hash)
            throw Error();
        return v;
    }
    catch {
        throw Error('lesson_cancellation_storage_unavailable');
    }
}
export function cancellationActor(v) { return typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v); }
export const sameCancellationArgs = (a, b) => Object.keys(a).every(k => a[k] === b[k]);
const queues = new Map();
// Explicit exclusive lease is required. The queue only coordinates this module's
// cooperating instances; native processes/OS atomic writes are not established here.
export function createLessonCancellationJournal(options) {
    const backend = cancellationBackend(options.backendOrigin), actor = options.actor;
    if (!cancellationActor(actor))
        throw Error('lesson_cancellation_storage_unavailable');
    const { storage, lease, active = () => true } = options;
    if (!storage || !['getItem', 'setItem', 'removeItem'].every(k => typeof storage[k] === 'function') || typeof lease !== 'function')
        throw Error('lesson_cancellation_storage_unavailable');
    const key = 'til7-lesson-cancellation-v1:' + encodeURIComponent(backend) + ':' + actor;
    const record = (v) => { const r = cancellationFields(v, ['version', 'backend', 'owner', 'args']), args = lessonCancellationArgs(r.args); if (r.version !== 1 || r.backend !== backend || r.owner !== actor || args.p_actor !== actor)
        throw Error('lesson_cancellation_storage_unavailable'); return Object.freeze({ version: 1, backend, owner: actor, args: Object.freeze(args) }); };
    const args = (v) => { const a = lessonCancellationArgs(v); if (a.p_actor !== actor)
        throw Error('lesson_cancellation_storage_unavailable'); return a; };
    const guard = (check) => { if (active() !== true)
        throw Error('lesson_cancellation_inactive'); check(); };
    const run = (fn, check = () => { }) => {
        const prior = queues.get(key) || Promise.resolve();
        const job = prior.catch(() => { }).then(() => {
            guard(check);
            return lease(key, async () => {
                guard(check);
                const get = async () => { guard(check); let text; try {
                    text = await storage.getItem(key);
                }
                catch {
                    guard(check);
                    throw Error('lesson_cancellation_storage_unavailable');
                } guard(check); if (text === null)
                    return null; try {
                    if (typeof text !== 'string' || text.length > 2048)
                        throw Error();
                    return record(JSON.parse(text));
                }
                catch {
                    throw Error('lesson_cancellation_storage_unavailable');
                } };
                const reserve = async (value) => { const a = args(value), old = await get(); if (old && !sameCancellationArgs(old.args, a))
                    throw Error('lesson_cancellation_storage_changed'); if (!old) {
                    guard(check);
                    try {
                        await storage.setItem(key, JSON.stringify(record({ version: 1, backend, owner: actor, args: a })));
                    }
                    catch {
                        guard(check);
                        throw Error('lesson_cancellation_storage_unavailable');
                    }
                    guard(check);
                } const saved = await get(); if (!saved || !sameCancellationArgs(saved.args, a))
                    throw Error('lesson_cancellation_storage_changed'); return saved; };
                const retire = async (value, receipt) => { const a = args(value); lessonCancellationReceipt(receipt, a); const old = await get(); if (!old || !sameCancellationArgs(old.args, a))
                    throw Error('lesson_cancellation_storage_changed'); guard(check); try {
                    await storage.removeItem(key);
                }
                catch {
                    guard(check);
                    throw Error('lesson_cancellation_storage_unavailable');
                } guard(check); if (await get() !== null)
                    throw Error('lesson_cancellation_storage_changed'); };
                const replaceRejected = async (oldValue, rejectionValue, nextValue, quoteValue) => {
                    const oldArgs = args(oldValue), nextArgs = args(nextValue);
                    const rejection = lessonCancellationRejectionReceipt(rejectionValue, oldArgs), quote = lessonCancellationQuote(quoteValue, oldArgs.p_booking);
                    if (oldArgs.p_role !== 'student' || nextArgs.p_role !== 'student' || nextArgs.p_actor !== oldArgs.p_actor || nextArgs.p_booking !== oldArgs.p_booking || nextArgs.p_request === oldArgs.p_request || nextArgs.p_window !== quote.minutes || nextArgs.p_expected_late !== quote.late || rejection.request_id !== oldArgs.p_request)
                        throw Error('lesson_cancellation_storage_changed');
                    const priorRecord = await get();
                    if (!priorRecord || !sameCancellationArgs(priorRecord.args, oldArgs))
                        throw Error('lesson_cancellation_storage_changed');
                    guard(check);
                    try {
                        await storage.setItem(key, JSON.stringify(record({ version: 1, backend, owner: actor, args: nextArgs })));
                    }
                    catch {
                        guard(check);
                        throw Error('lesson_cancellation_storage_unavailable');
                    }
                    guard(check);
                    const saved = await get();
                    if (!saved || !sameCancellationArgs(saved.args, nextArgs))
                        throw Error('lesson_cancellation_storage_changed');
                    return saved;
                };
                return fn(Object.freeze({ get, reserve, retire, replaceRejected }));
            });
        });
        queues.set(key, job);
        void job.finally(() => { if (queues.get(key) === job)
            queues.delete(key); }).catch(() => { });
        return job;
    };
    return Object.freeze({ scope: backend, actor, key, run, load: () => run(io => io.get()), reserve: (value) => { let a; try {
            a = Object.freeze(args(value));
        }
        catch (e) {
            return Promise.reject(e);
        } return run(io => io.reserve(a)); }, replaceRejected: (oldValue, rejection, nextValue, quote) => { let oldArgs, nextArgs; try {
            oldArgs = Object.freeze(args(oldValue));
            nextArgs = Object.freeze(args(nextValue));
        }
        catch (e) {
            return Promise.reject(e);
        } return run(io => io.replaceRejected(oldArgs, rejection, nextArgs, quote)); } });
}
