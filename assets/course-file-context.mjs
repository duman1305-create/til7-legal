// Generated from courseFileContext.ts. Do not edit independently.
import { coursePeer } from './courseMessages.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { goalID } from './learningGoalsProtocol.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
// Read only the owned original lesson. No messenger, subscription, file bytes or RTC.
export function createCourseFileContext(o) {
    const { actor, booking, role, backend } = o;
    let alive = true, serial = 0, frame = 0, flight = false, revoked = false, context = null, peer = null, error = '', client, auth, identity = null, off = () => { };
    const bound = () => { try {
        return alive && o.actor === actor && o.booking === booking && o.role === role && o.backend === backend && o.active() && o.resolve() === client && client?.auth === auth;
    }
    catch {
        return false;
    } };
    const shown = () => bound() && o.visible(), allowed = () => shown() && !revoked, emit = () => { frame++; if (alive)
        try {
            o.onChange();
        }
        catch { } };
    const wipe = () => { serial++; context = null; error = 'scope_changed'; revoked = true; };
    const guard = (n) => { if (n !== serial || !allowed())
        throw Error('scope_changed'); };
    async function fresh(n, prior) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who) || prior && (who.actor !== prior.actor || who.token !== prior.token))
        throw Error('scope_changed'); return who; }
    const api = {
        get state() { if (context && !allowed())
            wipe(); return { frame, busy: flight, context: context ? { ...context } : null, error }; },
        async load(f = frame) {
            if (f !== frame || flight || !shown() || o.blocked?.())
                return;
            context = null;
            error = '';
            revoked = false;
            const n = ++serial;
            flight = true;
            emit();
            try {
                if (!goalID(actor) || !goalID(booking) || !['student', 'teacher'].includes(role) || cancellationBackend(backend) !== backend || !identity)
                    throw Error('course_unavailable');
                const who = await fresh(n);
                const result = await client.rpc('my_lessons', {});
                guard(n);
                if (!identity.sessionCurrent(who) || result?.error)
                    throw Error('course_unavailable');
                const selected = coursePeer(result?.data, booking, role);
                if (selected.peer === actor || peer !== null && selected.peer !== peer)
                    throw Error('course_source_changed');
                await fresh(n, who);
                guard(n);
                peer = selected.peer;
                context = selected;
            }
            catch {
                if (n === serial && bound()) {
                    context = null;
                    error = 'course_unavailable';
                }
            }
            finally {
                flight = false;
                emit();
                try {
                    o.onSettled?.();
                }
                catch { }
            }
        },
        invalidate() { if (!alive)
            return; wipe(); emit(); },
        close() { if (!alive)
            return; alive = false; wipe(); off(); identity?.close(); }
    };
    try {
        client = o.resolve();
        auth = client.auth;
        identity = createProfileProposalSession(auth, allowed);
        off = identity.subscribe(() => api.invalidate());
    }
    catch {
        error = 'course_unavailable';
    }
    return api;
}
