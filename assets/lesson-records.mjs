// Generated from App lessonRecords.ts. Do not edit independently.
import { goalClone } from './learningGoalsProtocol.mjs';
export const lessonRecordID = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const eventID = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v);
const exact = (v, k) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === k.length && k.every(x => Object.hasOwn(v, x));
const time = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|\+00:00)$/.test(v) && Number.isFinite(Date.parse(v));
export function lessonRecordsSnapshot(v, actor, booking) {
    const b = v?.booking;
    if (!exact(v, ['version', 'actor', 'observations_only', 'scope', 'booking', 'events', 'next']) || v.version !== 1 || v.actor !== actor || !lessonRecordID(actor) || !lessonRecordID(booking) || v.observations_only !== true || v.scope !== 'current_pair' || !exact(b, ['id', 'student_id', 'teacher_id', 'status', 'starts_at', 'ends_at']) || b.id !== booking || !lessonRecordID(b.student_id) || !lessonRecordID(b.teacher_id) || b.student_id === b.teacher_id || ![b.student_id, b.teacher_id].includes(actor) || !['confirmed', 'completed', 'cancelled_by_student', 'cancelled_late', 'cancelled_by_teacher', 'cancelled_by_admin'].includes(b.status) || !time(b.starts_at) || !time(b.ends_at) || Date.parse(b.ends_at) <= Date.parse(b.starts_at) || !Array.isArray(v.events) || v.events.length > 50)
        throw Error('invalid_lesson_records');
    const seen = new Set();
    for (const e of v.events) {
        const participant = e?.type?.startsWith('participant_');
        if (!exact(e, ['id', 'type', 'role', 'occurred_at', 'received_at', 'starts_at', 'ends_at']) || !eventID(e.id) || seen.has(e.id) || !['room_started', 'room_finished', 'participant_joined', 'participant_left', 'participant_connection_aborted'].includes(e.type) || !(participant ? ['student', 'teacher', 'unexpected'].includes(e.role) : e.role === null) || !['occurred_at', 'received_at', 'starts_at', 'ends_at'].every(k => time(e[k])) || Date.parse(e.ends_at) <= Date.parse(e.starts_at))
            throw Error('invalid_lesson_records');
        seen.add(e.id);
    }
    if (v.next !== null && (!exact(v.next, ['time', 'id']) || !time(v.next.time) || !eventID(v.next.id) || v.events.length !== 50 || v.next.time !== v.events.at(-1).occurred_at || v.next.id !== v.events.at(-1).id))
        throw Error('invalid_lesson_records');
    return goalClone(v);
}
export function lessonRecordLabels(zh = true) { return zh ? { confirmed: '已预约', completed: '老师/系统已记录完课', cancelled_by_student: '学生已取消', cancelled_late: '学生已迟取消', cancelled_by_teacher: '老师已取消', cancelled_by_admin: '平台已取消', room_started: '房间启动事件', room_finished: '房间结束事件', participant_joined: '参与者加入事件', participant_left: '参与者离开事件', participant_connection_aborted: '参与者连接中断事件', student: '学生身份', teacher: '老师身份', unexpected: '未识别为本课师生的身份' } : { confirmed: 'Confirmed', completed: 'Completion recorded by tutor/system', cancelled_by_student: 'Cancelled by student', cancelled_late: 'Late student cancellation', cancelled_by_teacher: 'Cancelled by tutor', cancelled_by_admin: 'Cancelled by platform', room_started: 'Room-start event', room_finished: 'Room-finish event', participant_joined: 'Participant-join event', participant_left: 'Participant-leave event', participant_connection_aborted: 'Participant connection-abort event', student: 'Student identity', teacher: 'Tutor identity', unexpected: 'Identity not recognized as this lesson pair' }; }
export function lessonRecordsLimits(zh = true) { return zh ? ['这是服务端收到的历史事件，不证明现在在线、真实到课、授课时长、缺席责任或教学质量。未收到记录不表示没有授课；断线和重复加入不能据此计算分钟数。', '当前课程安排与事件绑定的历史时段分开展示。只显示与当前原课程双方一致的记录；换成员不会继承旧双方的私有历史。', '每次读取只核对当次状态；按发生时间与事件编号倒序，每页最多50条。分页不是冻结全历史，迟到事件可能要从首页重新读取。', '完课状态不是学生确认或独立出勤证明，收入和退款需核对原流水。学生确认窗口及争议自动冻结尚未开放；此页不会自动完课、结算或退款。'] : ['These are historical events received by the server, not proof of current presence, attendance, teaching duration, absence responsibility or teaching quality. Missing records do not prove no lesson occurred; do not calculate minutes from reconnects.', 'Current booking times and historical event-bound times are shown separately. Only records matching the current lesson pair are shown; replacement members do not inherit private history.', 'Each read checks the current state. Events are ordered by occurrence time and event ID, up to 50 per page. Pages are not a frozen history; reload the first page for late events.', 'A completed status is not student confirmation or independent attendance proof. Check original income/refund records. Student confirmation windows and automatic dispute freezes are unavailable; this page never completes, settles or refunds a lesson.']; }
export function createLessonRecords(o) {
    const client = o.resolve(), auth = client.auth;
    let alive = true, serial = 0, frame = 0, busy = false, value = null, error = '', pair = null;
    const bound = () => { try {
        return alive && o.active() && o.visible() && o.resolve() === client && client.auth === auth;
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; frame++; value = null; error = ''; }, emit = () => { frame++; if (alive)
        o.onChange?.(); };
    const sub = auth?.onAuthStateChange?.(() => { wipe(); emit(); });
    const identity = async () => { const r = await auth?.getSession?.(), s = r?.data?.session; if (r?.error || s?.user?.id !== o.actor || typeof s?.access_token !== 'string' || !s.access_token || s.access_token.length > 8000)
        throw Error('records_session_unavailable'); return s.user.id + ':' + s.access_token; };
    const state = () => { if (!bound())
        wipe(); return { value: value ? goalClone(value) : null, error, busy, frame }; };
    return { get state() { return state(); }, async read(f = frame, older = false) { if (!lessonRecordID(o.actor) || !lessonRecordID(o.booking) || !bound() || busy || f !== frame)
            return; const cursor = older ? value?.next : null; if (older && !cursor)
            return; const n = serial; busy = true; value = null; error = ''; emit(); try {
            const who = await identity();
            if (!bound() || serial !== n)
                throw Error('scope_changed');
            const r = await client.rpc('my_lesson_records', { p_user: o.actor, p_booking: o.booking, p_before_time: cursor?.time ?? null, p_before_id: cursor?.id ?? null }), failure = r?.error, raw = goalClone(r?.data);
            if (!bound() || serial !== n)
                throw Error('scope_changed');
            if (failure)
                throw failure;
            const parsed = lessonRecordsSnapshot(raw, o.actor, o.booking), fresh = await identity(), observed = parsed.booking.student_id + ':' + parsed.booking.teacher_id;
            if (pair !== null && pair !== observed)
                throw Error('pair_changed');
            if (!bound() || serial !== n || fresh !== who)
                throw Error('scope_changed');
            pair = observed;
            value = parsed;
        }
        catch {
            if (serial === n) {
                value = null;
                error = 'records_unconfirmed';
            }
        }
        finally {
            busy = false;
            emit();
        } }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); try {
            sub?.data?.subscription?.unsubscribe();
        }
        catch { } } };
}
