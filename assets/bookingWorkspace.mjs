// Derived from Native bookingWorkspace.ts; regenerate, do not edit.
import { bookingAcknowledgement, recoveredBooking } from './bookingProtocol.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { createProfileProposalSession, profileProposalPublicKey } from './teacherProfileProposalRuntime.mjs';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const finite = new Set(['invalid_credits', 'student_schedule_conflict', 'slot_unavailable', 'invalid_pay_mode', 'teacher_unavailable', 'payment_method_changed', 'price_changed', 'onboarding_required', 'cannot_book_self', 'insufficient_credits', 'insufficient_balance', 'blocked']);
function fields(v, keys) { if (!v || typeof v !== 'object' || Array.isArray(v))
    throw Error('booking_unavailable'); const d = Object.getOwnPropertyDescriptors(v); if (Reflect.ownKeys(d).length !== keys.length || keys.some(k => !Object.hasOwn(d, k) || !Object.hasOwn(d[k], 'value')))
    throw Error('booking_unavailable'); return v; }
export function bookingWorkspaceArgs(v) { fields(v, ['p_request', 'p_teacher', 'p_starts', 'p_units', 'p_expected', 'p_pay_mode']); const a = { p_request: v.p_request, p_teacher: v.p_teacher, p_starts: v.p_starts, p_units: v.p_units, p_expected: v.p_expected, p_pay_mode: v.p_pay_mode }; if (typeof a.p_request !== 'string' || !uuid.test(a.p_request) || typeof a.p_teacher !== 'string' || !uuid.test(a.p_teacher) || typeof a.p_starts !== 'string' || !Number.isFinite(Date.parse(a.p_starts)) || ![1, 2].includes(a.p_units) || typeof a.p_expected !== 'number' || !Number.isFinite(a.p_expected) || a.p_expected < 0 || !['wallet', 'credits'].includes(a.p_pay_mode))
    throw Error('booking_unavailable'); return Object.freeze(a); }
const stable = (a) => JSON.stringify([a.p_request, a.p_teacher, a.p_starts, a.p_units, a.p_expected, a.p_pay_mode]);
const refusals = new WeakMap();
export function bookingWorkspaceRefusal(e, a, actor) { try {
    const r = refusals.get(e);
    return !!r && r.actor === actor && r.args === stable(a) && r.current() === true;
}
catch {
    return false;
} }
const flights = new Set(), listeners = new Set();
const emit = () => { for (const f of [...listeners])
    try {
        f();
    }
    catch { } };
export const bookingWorkspaceBusy = () => flights.size > 0, bookingWorkspaceRetired = () => [...flights].some(f => f.retired);
export const subscribeBookingWorkspace = (f) => { listeners.add(f); return () => { listeners.delete(f); }; };
const number = (v) => { if (typeof v !== 'number' && (typeof v !== 'string' || !/^\d+(?:\.\d+)?$/.test(v)))
    throw Error('booking_unavailable'); const n = Number(v); if (!Number.isFinite(n))
    throw Error('booking_unavailable'); return n; };
export function createBookingWorkspace(o = {}) {
    const deny = async (_work, _current) => { throw Error('booking_unavailable'); };
    const disabled = { run: deny, close() { }, available: () => false };
    const flag = o.config, backend = o.backendOrigin, key = o.apiKey, actor = o.actor;
    try {
        if (o.preview || flag?.enabled !== true || flag.environment !== 'isolated' || typeof actor !== 'string' || !uuid.test(actor) || cancellationBackend(backend) !== backend || !profileProposalPublicKey(key))
            return disabled;
    }
    catch {
        return disabled;
    }
    let ports;
    try {
        ports = o.resolve();
    }
    catch {
        return disabled;
    }
    const client = ports?.client, auth = client?.auth, get = auth?.getSession, sub = auth?.onAuthStateChange, sdk = client?.rpc, fetcher = ports?.fetch, storage = ports?.storage, read = storage?.getItem, write = storage?.setItem, remove = storage?.removeItem, app = ports?.appState, add = app?.addEventListener;
    if (typeof get !== 'function' || typeof sub !== 'function' || typeof fetcher !== 'function' || typeof read !== 'function' || typeof write !== 'function' || typeof remove !== 'function' || typeof add !== 'function')
        return disabled;
    let alive = true, invalid = false, invalidateSource = () => { }, epoch = 0, visible = app.currentState === 'active';
    const owned = new Set();
    const base = () => { if (!alive || invalid)
        return false; let ok = false; try {
        ok = o.config === flag && flag.enabled === true && flag.environment === 'isolated' && o.backendOrigin === backend && o.apiKey === key && o.active() === true && o.resolve() === ports && ports.client === client && client.auth === auth && auth.getSession === get && auth.onAuthStateChange === sub && client.rpc === sdk && ports.fetch === fetcher && ports.storage === storage && storage.getItem === read && storage.setItem === write && storage.removeItem === remove && ports.appState === app && app.addEventListener === add;
    }
    catch { } if (!ok) {
        invalid = true;
        invalidateSource();
    } return ok; };
    const identity = createProfileProposalSession(auth, base);
    const revoke = () => { epoch++; for (const f of owned)
        f.retired = true; try {
        o.onInvalidation?.();
    }
    catch { } emit(); };
    invalidateSource = () => { epoch++; for (const f of owned)
        f.retired = true; queueMicrotask(() => { if (!alive)
        return; try {
        o.onInvalidation?.();
    }
    catch { } emit(); }); };
    const off = identity.subscribe(revoke), hide = () => { visible = false; identity.invalidate(); }, show = () => { visible = app.currentState === 'active'; try {
        o.onVisible?.();
    }
    catch { } };
    let subscriptions = [];
    try {
        for (const [event, fn] of [['change', (v) => v === 'active' ? show() : hide()], ['blur', hide], ['focus', show]])
            subscriptions.push(add.call(app, event, fn));
    }
    catch {
        alive = false;
        for (const s of subscriptions)
            try {
                s?.remove();
            }
            catch { }
        off();
        identity.close();
        return disabled;
    }
    const available = () => base() && visible && app.currentState === 'active';
    async function run(work, source = () => true) {
        if (!available() || bookingWorkspaceBusy())
            throw Error('booking_unavailable');
        const flight = { retired: false }, began = epoch;
        owned.add(flight);
        flights.add(flight);
        emit();
        let who = null;
        const current = () => { try {
            return !flight.retired && epoch === began && available() && source() === true && !!who && identity.sessionCurrent(who);
        }
        catch {
            return false;
        } };
        const guard = () => { if (!current())
            throw Error('booking_revoked'); };
        const checkpoint = async () => { if (!current())
            throw Error('booking_revoked'); const before = who, next = await identity.session(); if (!current() || next.actor !== before.actor || next.token !== before.token)
            throw Error('booking_revoked'); };
        const io = async (fn) => { await checkpoint(); guard(); let value; try {
            value = await fn();
        }
        catch (e) {
            await checkpoint();
            guard();
            throw e;
        } await checkpoint(); guard(); return value; };
        async function request(path, args, method = 'POST', refusal) {
            await checkpoint();
            guard();
            const body = method === 'POST' ? JSON.stringify(args) : undefined;
            if (body && body.length > 16384)
                throw Error('booking_unavailable');
            let response;
            try {
                response = await fetcher(backend + path, { method, headers: { apikey: key, Authorization: 'Bearer ' + who.token, 'Content-Type': 'application/json', Accept: 'application/json' }, ...(body ? { body } : {}), credentials: 'omit', redirect: 'error', cache: 'no-store' });
            }
            catch {
                await checkpoint();
                guard();
                throw Error('booking_unavailable');
            }
            let reader, done = false, value, status = 0, failed = false;
            try {
                if (!current())
                    throw Error();
                status = response?.status;
                if (response?.redirected || !Number.isInteger(status) || status < 200 || status >= 600)
                    throw Error();
                if (status === 401 || status === 403) {
                    identity.invalidate();
                    throw Error();
                }
                if (!/^application\/json(?:\s*;|$)/i.test(response.headers?.get('content-type') || '') || typeof response.body?.getReader !== 'function')
                    throw Error();
                reader = response.body.getReader();
                const chunks = [];
                let size = 0;
                for (;;) {
                    const p = await reader.read();
                    if (!current())
                        throw Error();
                    if (p.done) {
                        done = true;
                        break;
                    }
                    if (!(p.value instanceof Uint8Array) || !p.value.length)
                        throw Error();
                    size += p.value.byteLength;
                    if (size > 1048576)
                        throw Error();
                    chunks.push(p.value);
                }
                const bytes = new Uint8Array(size);
                let at = 0;
                for (const c of chunks) {
                    bytes.set(c, at);
                    at += c.byteLength;
                }
                value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
                await checkpoint();
                guard();
            }
            catch {
                failed = true;
            }
            finally {
                if (!done)
                    try {
                        if (reader)
                            await reader.cancel();
                        else
                            await response?.body?.cancel?.();
                    }
                    catch {
                        failed = true;
                    }
                try {
                    reader?.releaseLock();
                }
                catch {
                    failed = true;
                }
            }
            await checkpoint();
            guard();
            if (failed)
                throw Error('booking_unavailable');
            if (status < 200 || status >= 300) {
                if (refusal && status === 400 && value?.code === 'P0001' && finite.has(value?.message)) {
                    if (Object.keys(value).some(k => !['code', 'message', 'details', 'hint'].includes(k)))
                        throw Error('booking_unavailable');
                    fields(value, Object.keys(value));
                    const e = Object.assign(Error(value.message), { code: 'P0001' });
                    refusals.set(e, { actor, args: stable(refusal), current });
                    throw e;
                }
                throw Error('booking_unavailable');
            }
            return value;
        }
        const rpc = (name, args = {}, refusal) => request('/rest/v1/rpc/' + name, args, 'POST', refusal);
        const bound = { current, checkpoint, io,
            async quote(teacher) { if (typeof teacher !== 'string' || !uuid.test(teacher))
                throw Error('booking_unavailable'); const contract = await rpc('web_contract'); if (contract?.version !== 1 || contract.pricing !== 'teacher_price25' || contract.booking !== 'book_lesson_checked' || contract.recovery !== 'my_booking_request' || contract.student_booking !== 'book_lesson_for_student')
                throw Error('booking_unavailable'); const credits = await rpc('my_credits'), balance = await rpc('my_balances'); if (!Array.isArray(credits?.batches) || credits.batches.length > 10000)
                throw Error('booking_unavailable'); const batches = credits.batches.map((b) => { if (typeof b?.status !== 'string' || typeof b.is_trial !== 'boolean' || !Number.isInteger(b.credits_left) || b.credits_left < 0 || typeof b.expires_at !== 'string' || !Number.isFinite(Date.parse(b.expires_at)))
                throw Error('booking_unavailable'); return { status: b.status, left: b.credits_left, expiresAt: Date.parse(b.expires_at), isTrial: b.is_trial }; }); const teachers = await request('/rest/v1/public_teachers?select=price25,trial_ok&id=eq.' + teacher, undefined, 'GET'); if (!Array.isArray(teachers) || teachers.length !== 1)
                throw Error('booking_unavailable'); const t = fields(teachers[0], ['price25', 'trial_ok']), price = number(t.price25); if (price < 0 || typeof t.trial_ok !== 'boolean')
                throw Error('booking_unavailable'); const from = new Date().toISOString(), to = new Date(Date.parse(from) + 8 * 86400000).toISOString(), rows = await rpc('open_slots', { p_teachers: [teacher], p_from: from, p_to: to }); if (!Array.isArray(rows) || rows.length > 400)
                throw Error('booking_unavailable'); const slots = rows.map((r) => { fields(r, ['teacher_id', 'slot']); if (typeof r.teacher_id !== 'string' || r.teacher_id.toLowerCase() !== teacher.toLowerCase() || typeof r.slot !== 'string' || !Number.isFinite(Date.parse(r.slot)) || Date.parse(r.slot) < Date.parse(from) || Date.parse(r.slot) > Date.parse(to))
                throw Error('booking_unavailable'); return Date.parse(r.slot); }); if (new Set(slots).size !== slots.length)
                throw Error('booking_unavailable'); await checkpoint(); guard(); return { teacher: { price25: price, trialOk: t.trial_ok }, credits: { batches }, balance: number(balance?.wallet), slots }; },
            async original(input) { const a = bookingWorkspaceArgs(input), value = await rpc('my_booking_request', { p_request: a.p_request }); const found = recoveredBooking(a, value); await checkpoint(); guard(); return found; },
            async submit(input) { const a = bookingWorkspaceArgs(input), raw = await rpc('book_lesson_for_student', { ...a, p_student: actor }, a); try {
                const ack = bookingAcknowledgement(a, actor, raw), found = await bound.original(a);
                if (!found || found.id.toLowerCase() !== ack.id.toLowerCase())
                    throw Error();
                await checkpoint();
                guard();
                return found;
            }
            catch {
                throw Error('booking_result_unknown');
            } } };
        // Drain every operation actually started, even when the consumer throws or
        // forgets to await it. Internal submit -> original stays in the same chain.
        const started = new Set();
        let accepting = true;
        const track = (fn) => (...a) => { if (!accepting)
            return Promise.reject(Error('booking_transaction_closed')); let p; try {
            p = Promise.resolve(fn(...a));
        }
        catch (e) {
            p = Promise.reject(e);
        } started.add(p); void p.finally(() => started.delete(p)).catch(() => { }); return p; };
        const exposed = { ...bound, io: track(bound.io), quote: track(bound.quote), original: track(bound.original), submit: track(bound.submit) };
        try {
            who = await identity.session();
            if (who.actor !== actor || !current())
                throw Error('booking_revoked');
            const result = await work(exposed);
            await checkpoint();
            guard();
            if (!current())
                throw Error('booking_revoked');
            return result;
        }
        finally {
            accepting = false;
            while (started.size)
                await Promise.allSettled([...started]);
            owned.delete(flight);
            flights.delete(flight);
            emit();
            try {
                o.onSettled?.();
            }
            catch { }
        }
    }
    return { run, available, close() { if (!alive)
            return; alive = false; epoch++; for (const f of owned)
            f.retired = true; off(); identity.close(); for (const s of subscriptions)
            try {
                s?.remove();
            }
            catch { } subscriptions = []; emit(); } };
}
