// Generated from classroomNotice.ts. Do not edit independently.
import { parseClassroom } from './classroom.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
const uuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v), date = (v) => typeof v === 'string' && Number.isFinite(Date.parse(v));
export const classroomNoticePhase = (p, zh = true) => ({ early: zh ? '尚未到可入课时间' : 'Not yet open', lobby: zh ? '核对时已到可入课时间' : 'Open at verification time', finished: zh ? '当前课堂已结束' : 'Current classroom finished', cancelled: zh ? '当前课程已取消' : 'Current lesson cancelled' }[p] ?? (zh ? '请重新核对' : 'Verify again'));
export function classroomNoticeContract(c) { return c?.version === 1 && c.read === 'my_classroom_notification' && c.binding === 'owner_notice_session_current_member' && c.observations_only === true && c.external === false && c.admission === false; }
export function parseClassroomNotice(v, actor, id) {
    if (!uuid(actor) || !uuid(id) || !v || v.actor !== actor || v.notice_id !== id || typeof v.found !== 'boolean')
        throw Error('invalid_classroom_notice');
    if (!v.found) {
        if (v.notice !== null)
            throw Error('invalid_classroom_notice');
        return null;
    }
    const n = v.notice, e = n?.observation;
    if (!n || n.id !== id || typeof n.body !== 'string' || !n.body.trim() || n.body.length > 4000 || !date(n.created_at) || !(n.read_at === null || date(n.read_at)) || !uuid(n.booking_id) || !uuid(n.peer_id) || n.peer_id === actor || !['student', 'teacher'].includes(n.role) || !e || !uuid(e.id) || e.type !== 'room_started' || ![e.occurred_at, e.received_at, e.starts_at, e.ends_at].every(date) || ![25, 50].includes((Date.parse(e.ends_at) - Date.parse(e.starts_at)) / 60000))
        throw Error('invalid_classroom_notice');
    return { id: n.id, body: n.body, created_at: n.created_at, read_at: n.read_at, booking_id: n.booking_id, peer_id: n.peer_id, role: n.role, observation: { id: e.id, type: e.type, occurred_at: e.occurred_at, received_at: e.received_at, starts_at: e.starts_at, ends_at: e.ends_at } };
}
// Historical observation is never an admission, presence or attendance proof.
// Only fixed owned reads and an explicit same-booking destination; no storage/writers/RTC.
export function createClassroomNotice(o) {
    const { actor, noticeId, backend } = o;
    let alive = true, flight = false, serial = 0, frame = 0, client, bridge, off = () => { };
    const blank = () => ({ frame, busy: flight, found: null, notice: null, current: null, error: '' });
    let value = blank();
    const same = () => { try {
        return alive && o.actor === actor && o.noticeId === noticeId && o.backend === backend && o.active() && o.visible() && uuid(actor) && uuid(noticeId) && cancellationBackend(backend) === backend && o.resolve() === client;
    }
    catch {
        return false;
    } };
    const emit = () => { value.frame = ++frame; value.busy = flight; try {
        o.onChange(api.state);
    }
    catch { } };
    function invalidate() { serial++; value = { ...blank(), error: 'scope_changed' }; emit(); }
    function valid() { if (!same()) {
        if (value.notice || value.current)
            invalidate();
        return false;
    } return true; }
    async function authorize(n) { const local = bridge; if (!valid() || !local)
        throw Error('scope_changed'); const who = await local.session(); if (n !== serial || !valid() || bridge !== local || who.actor !== actor || !local.sessionCurrent(who))
        throw Error('scope_changed'); return { local, who }; }
    async function rpc(name, args, n) { try {
        const { local, who } = await authorize(n);
        if (n !== serial || !valid() || !local.sessionCurrent(who))
            throw Error('scope_changed');
        const r = await client.rpc(name, args);
        if (n !== serial || !valid() || local !== bridge || !local.sessionCurrent(who))
            throw Error('scope_changed');
        if (r?.error)
            throw r.error;
        return r?.data;
    }
    catch (e) {
        if (!same() || ['forbidden', 'scope_changed', 'not_authenticated'].includes(e?.message) || [401, 403].includes(e?.status) || ['42501', 'PGRST301', 'PGRST303'].includes(e?.code))
            invalidate();
        throw e;
    } }
    async function run(fn) { if (flight || !valid())
        return; const n = serial; flight = true; value.error = ''; emit(); try {
        await fn(n);
    }
    catch {
        if (n === serial && same()) {
            value.current = null;
            value.error = 'unavailable';
        }
    }
    finally {
        flight = false;
        if (alive)
            emit();
    } }
    const api = { get state() { if (!same() && (value.notice || value.current)) {
            serial++;
            value = { ...blank(), error: 'scope_changed' };
        } return JSON.parse(JSON.stringify({ ...value, frame, busy: flight })); }, invalidate,
        async load() { if (flight || !alive)
            return; off(); bridge?.close(); serial++; value = blank(); try {
            client = o.resolve();
            bridge = createProfileProposalSession(client.auth, same);
            off = bridge.subscribe(invalidate);
        }
        catch {
            value.error = 'unavailable';
            emit();
            return;
        } await run(async (n) => { if (!classroomNoticeContract(await rpc('classroom_notification_contract', {}, n)))
            throw Error('unavailable'); const r = await rpc('my_classroom_notification', { p_user: actor, p_notice: noticeId }, n); if (n === serial && valid()) {
            value.notice = parseClassroomNotice(r, actor, noticeId);
            value.found = r.found;
        } }); },
        async inspect(expected = frame) { if (expected !== frame || !value.notice)
            return; const selected = value.notice; await run(async (n) => { value.current = null; const c = await rpc('classroom_contract', {}, n); if (c?.version !== 1 || c.context !== 'my_classroom_context' || c.early_minutes !== 10 || c.grace_minutes !== 10 || c.fresh_seconds !== 60 || c.rtc !== false)
            throw Error('unavailable'); const r = await rpc('my_classroom_context', { p_booking: selected.booking_id }, n); if (n !== serial || !valid() || value.notice !== selected)
            return; const current = parseClassroom(r, selected.booking_id, actor); if (current.peer_id !== selected.peer_id || current.role !== selected.role)
            throw Error('unavailable'); value.current = current; }); },
        async destination(expected = frame) { if (expected !== frame || !value.notice || !value.current || flight)
            return null; const selected = value.notice, current = value.current, n = serial; let verified = false; await run(async (k) => { await authorize(k); verified = k === serial && valid() && value.notice === selected && value.current === current; }); return verified && n === serial && valid() ? { bookingId: selected.booking_id, frame } : null; },
        close() { alive = false; serial++; off(); bridge?.close(); value.notice = null; value.current = null; } };
    return api;
}
