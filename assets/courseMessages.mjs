// Generated from courseMessages.ts. Do not edit independently.
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { createMessenger } from './messaging.mjs';
const uuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const statuses = ['confirmed', 'completed', 'cancelled_late', 'cancelled_by_student', 'cancelled_by_teacher', 'cancelled_by_admin'];
export function coursePeer(rows, bookingId, mode) {
    if (!Array.isArray(rows))
        throw Error('course_unavailable');
    const found = rows.filter(r => r?.booking_id === bookingId);
    if (found.length !== 1)
        throw Error('course_unavailable');
    const b = found[0];
    if (b.my_role !== mode || !['student', 'teacher'].includes(b.my_role) || !uuid(b.other_id) || !(b.other_name === null || typeof b.other_name === 'string' && b.other_name.length <= 500) || typeof b.starts_at !== 'string' || typeof b.ends_at !== 'string' || !Number.isFinite(Date.parse(b.starts_at)) || !Number.isFinite(Date.parse(b.ends_at)) || Date.parse(b.ends_at) <= Date.parse(b.starts_at) || ![25, 50].includes(b.duration_min) || !statuses.includes(b.status))
        throw Error('course_unavailable');
    return { bookingId, peer: b.other_id, name: b.other_name || '', role: b.my_role, starts_at: b.starts_at, duration_min: b.duration_min, status: b.status };
}
// The message thread is shared by both people across their lessons, not filtered by booking.
// Only an owned lesson selects the recipient. No class URL, wallet or private goals are retained.
export function createCourseMessages(options) {
    const { actor, bookingId, mode, backend, expectedPeer } = options;
    let actualIO = 0, auth;
    let alive = true, revoked = false, pending = false, sending = false, sequence = 0, frame = 0, context = null, message = null, error = '', client, identity = null, off = () => { }, messenger = null;
    const bound = () => { try {
        return alive && options.actor === actor && options.bookingId === bookingId && options.mode === mode && options.backend === backend && options.expectedPeer === expectedPeer && options.active() === true && options.resolve() === client && client?.auth === auth;
    }
    catch {
        return false;
    } };
    const allowed = () => bound() && !revoked && options.visible() === true;
    const snapshot = () => ({ frame, busy: actualIO > 0 || pending || sending || !!message?.busy, sending, context: context ? { ...context } : null, message: message ? { ...message, threads: message.threads.map(t => ({ ...t })), items: message.items.map(m => ({ ...m })), readIds: [...message.readIds], pending: message.pending ? { ...message.pending } : null } : null, error });
    const emit = () => { frame++; if (alive)
        options.onChange(snapshot()); };
    const blocked = () => options.blocked?.() === true;
    async function io(run) { actualIO++; emit(); try {
        return await run();
    }
    finally {
        actualIO--;
        emit();
        options.onSettled?.();
    } }
    const store = { load: (a) => io(() => options.store.load(a)), reserve: (p) => io(() => options.store.reserve(p)), finish: (p) => io(() => options.store.finish(p)) };
    function clear() { messenger?.close(); messenger = null; context = null; message = null; }
    function invalidate() { if (!alive || revoked)
        return; revoked = true; sequence++; clear(); error = 'scope_changed'; emit(); }
    const rpc = (name, args = {}) => io(() => readRPC(name, args));
    async function readRPC(name, args = {}) {
        if (!['my_lessons', 'workspace_contract', 'workspace_state', 'workspace_message_page', 'workspace_message_get', 'my_workspace_message_request', 'send_workspace_message_for_user', 'mark_workspace_read'].includes(name))
            throw Error('forbidden');
        const n = sequence, bridge = identity;
        if (!allowed() || !bridge)
            throw Error('scope_changed');
        if (['workspace_message_page', 'send_workspace_message_for_user', 'mark_workspace_read'].includes(name) && args.p_peer !== context?.peer)
            throw Error('forbidden');
        if (name === 'send_workspace_message_for_user' && args.p_sender !== actor)
            throw Error('forbidden');
        try {
            const who = await bridge.session();
            if (n !== sequence || !allowed() || who.actor !== actor || !bridge.sessionCurrent(who))
                throw Error('scope_changed');
            const v = await client.rpc(name, args);
            if (n !== sequence || !allowed() || !bridge.sessionCurrent(who))
                throw Error('scope_changed');
            if (v?.error)
                throw v.error;
            if (name === 'workspace_state') {
                if (!Array.isArray(v?.data?.threads))
                    throw Error('invalid_response');
                return { threads: v.data.threads.filter((t) => t.peer === context?.peer) };
            }
            return v?.data;
        }
        catch (e) {
            if (n === sequence && bound() && (['forbidden', 'not_authenticated', 'scope_changed'].includes(e?.message) || ['PGRST301', 'PGRST303', '42501'].includes(e?.code) || [401, 403].includes(e?.status)))
                invalidate();
            throw e;
        }
    }
    async function load(expected = frame) {
        if (!bound() || blocked() || !options.visible() || actualIO > 0 || pending || sending || message?.busy || expected !== frame)
            return;
        if (!uuid(actor) || !uuid(bookingId) || !['student', 'teacher'].includes(mode) || cancellationBackend(backend) !== backend) {
            clear();
            error = 'course_unavailable';
            emit();
            return;
        }
        if (!revoked && context && messenger) {
            await messenger.load();
            return;
        }
        revoked = false;
        clear();
        pending = true;
        error = '';
        const n = ++sequence;
        emit();
        try {
            const c = coursePeer(await rpc('my_lessons'), bookingId, mode);
            if (c.peer === actor || expectedPeer !== undefined && c.peer !== expectedPeer)
                throw Error('course_unavailable');
            if (n !== sequence || !allowed())
                return;
            context = c;
            const selected = context;
            messenger = createMessenger({ actor, peer: c.peer, store, randomUUID: options.randomUUID, subscribe: options.subscribe, rpc, active: () => allowed() && context === selected, blocked, onChange: s => { if (allowed() && context === selected) {
                    message = s;
                    emit();
                } } });
            await messenger.load();
        }
        catch {
            if (n === sequence && bound()) {
                clear();
                error = 'course_unavailable';
            }
        }
        finally {
            pending = false;
            emit();
            options.onSettled?.();
        }
    }
    async function action(kind, expected, value) {
        if (kind === 'load')
            return load(expected);
        if (!allowed() || blocked() || actualIO > 0 || pending || !messenger || expected !== frame || message?.busy)
            return;
        if (kind === 'edit')
            messenger.edit(value || '');
        else if (kind === 'send' || kind === 'retry') {
            if (message?.pending && message.pending.p_peer !== context?.peer)
                return;
            sending = true;
            emit();
            try {
                await messenger.send(kind === 'retry');
            }
            finally {
                sending = false;
                emit();
                options.onSettled?.();
            }
        }
        else if (kind === 'read')
            await messenger.markRead();
        else if (kind === 'older' || kind === 'sync')
            await messenger.sync(kind === 'older');
        else if (kind === 'discard')
            messenger.discard();
    }
    try {
        if (!uuid(actor) || !uuid(bookingId) || !['student', 'teacher'].includes(mode) || cancellationBackend(backend) !== backend || expectedPeer !== undefined && (!uuid(expectedPeer) || expectedPeer === actor))
            throw Error('course_unavailable');
        client = options.resolve();
        auth = client.auth;
        identity = createProfileProposalSession(auth, allowed);
        off = identity.subscribe(invalidate);
    }
    catch {
        error = 'course_unavailable';
    }
    return { get state() { if (context && !allowed()) {
            revoked = true;
            sequence++;
            clear();
            error = 'scope_changed';
            frame++;
        } return snapshot(); }, load, action, invalidate, close() { if (!alive)
            return; alive = false; sequence++; clear(); off(); identity?.close(); identity = null; } };
}
