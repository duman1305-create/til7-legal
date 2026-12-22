// Generated from courseNotice.ts. Do not edit independently.
const uuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const date = (v) => typeof v === 'string' && Number.isFinite(Date.parse(v));
const cancelled = ['cancelled_by_student', 'cancelled_late', 'cancelled_by_teacher'];
export function isCourseNotice(n) { return !!n && uuid(n.booking_id) && n.reschedule_id === null && ['lesson_booked', 'lesson_cancelled', 'lesson_completed', 'lesson_earned'].includes(n.event); }
export function isSettlementNotice(n) { return isCourseNotice(n) && ['lesson_completed', 'lesson_earned'].includes(n.event); }
export function settlementNoticeContract(v) { return !!v && v.version === 1 && v.read === 'my_notification_settlement' && v.binding === 'owner_notice_course_member' && v.external === false && v.payout_evidence === false && Array.isArray(v.events) && v.events.length === 2 && v.events.includes('lesson_completed') && v.events.includes('lesson_earned'); }
export function courseNoticeContract(v) { return !!v && v.version === 1 && v.read === 'my_notification_course' && v.binding === 'owner_notice_course_member' && v.external === false && Array.isArray(v.events) && v.events.length === 2 && v.events.includes('lesson_booked') && v.events.includes('lesson_cancelled'); }
// Only this notice's verified current member course and immutable source ID.
// Financial records and classroom links are read by their original destination.
export function parseNotificationCourse(v, actor, notice, booking, event) {
    if (!uuid(actor) || !uuid(notice) || !uuid(booking) || !['lesson_booked', 'lesson_cancelled', 'lesson_completed', 'lesson_earned'].includes(event) || !v || v.actor !== actor || v.notice_id !== notice || typeof v.found !== 'boolean')
        throw Error('invalid_course_notice');
    if (!v.found) {
        if (v.course !== null)
            throw Error('invalid_course_notice');
        return null;
    }
    const c = v.course, b = c?.booking, s = c?.source;
    const settlement = ['lesson_completed', 'lesson_earned'].includes(event), sourceOK = !!s && uuid(s.actor) && [b?.student_id, b?.teacher_id].includes(s.actor) && (settlement ?
        s.kind === 'settlement_ledger' && s.actor === b.teacher_id && typeof s.ledger_id === 'string' && /^[1-9]\d{0,18}$/.test(s.ledger_id) && BigInt(s.ledger_id) <= 9223372036854775807n && ['completed', 'cancelled_late'].includes(s.status) && (event === 'lesson_completed' ? actor === b.student_id && s.status === 'completed' : actor === b.teacher_id) :
        uuid(s.request_id) && (event === 'lesson_booked' ? s.kind === 'booking_request' && s.actor === b.student_id && s.status === 'confirmed' : s.kind === 'cancellation_receipt' && cancelled.includes(s.status) && s.actor === (s.status === 'cancelled_by_teacher' ? b.teacher_id : b.student_id)));
    if (c?.event !== event || !b || b.id !== booking || !uuid(b.student_id) || !uuid(b.teacher_id) || b.student_id === b.teacher_id || ![b.student_id, b.teacher_id].includes(actor) || !date(b.starts_at) || !date(b.ends_at) || ![25, 50].includes(b.duration_min) || Date.parse(b.ends_at) - Date.parse(b.starts_at) !== b.duration_min * 60000 || !['confirmed', 'completed', ...cancelled, 'cancelled_by_admin'].includes(b.status) || !sourceOK)
        throw Error('invalid_course_notice');
    return { event: c.event, source: { kind: s.kind, actor: s.actor, ...(settlement ? { ledger_id: s.ledger_id } : { request_id: s.request_id }), status: s.status }, booking: { id: b.id, student_id: b.student_id, teacher_id: b.teacher_id, starts_at: b.starts_at, ends_at: b.ends_at, duration_min: b.duration_min, status: b.status } };
}
export function courseNoticeStatus(status, zh = true) { const labels = zh ? { confirmed: '已预约', completed: '已完成', cancelled_by_student: '学生已取消', cancelled_late: '学生已晚取消', cancelled_by_teacher: '老师已取消', cancelled_by_admin: '运营已取消' } : { confirmed: 'Booked', completed: 'Completed', cancelled_by_student: 'Cancelled by student', cancelled_late: 'Late cancellation by student', cancelled_by_teacher: 'Cancelled by tutor', cancelled_by_admin: 'Cancelled by operations' }; return labels[status] ?? (zh ? '请核对原课程记录' : 'Check the original lesson record'); }
