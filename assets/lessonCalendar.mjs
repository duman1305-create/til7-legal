// Generated from lessonCalendar.ts. Do not edit independently.
import { goalExact, goalClone } from './learningGoalsProtocol.mjs';
import { historyStamp } from './accountHistory.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
export const calendarID = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v);
const fields = ['version', 'actor', 'booking', 'role', 'student', 'teacher', 'starts_at', 'ends_at', 'duration_min', 'status', 'calendar_status', 'sequence', 'uid', 'changed_at', 'revision_kind', 'observed_at'];
const statuses = ['confirmed', 'completed', 'cancelled_by_student', 'cancelled_late', 'cancelled_by_teacher', 'cancelled_by_admin'];
const fail = () => { throw Error('lesson_calendar_invalid'); };
export function parseLessonCalendar(v, actor, booking, role) { if (!goalExact(v, fields) || v.version !== 1 || !calendarID(actor) || !calendarID(booking) || v.actor !== actor || v.booking !== booking || v.role !== role || !['student', 'teacher'].includes(role) || ![v.student, v.teacher].every(calendarID) || v.student === v.teacher || v[role] !== actor || ![25, 50].includes(v.duration_min) || Date.parse(v.ends_at) - Date.parse(v.starts_at) !== v.duration_min * 60000 || !statuses.includes(v.status) || v.calendar_status !== (v.status.startsWith('cancelled') ? 'CANCELLED' : 'CONFIRMED') || typeof v.sequence !== 'string' || !/^(0|[1-9]\d{0,9})$/.test(v.sequence) || Number(v.sequence) > 2147483647 || v.uid !== booking + '@til7' || !['created', 'initial_snapshot', 'booking_change'].includes(v.revision_kind))
    fail(); for (const k of ['starts_at', 'ends_at', 'changed_at', 'observed_at'])
    historyStamp(v[k]); return goalClone(v); }
export function calendarSame(a, b) { return fields.filter(k => k !== 'observed_at').every(k => a[k] === b[k]); }
// Scalar UTF-8, shared with the verified local copy; no Buffer/TextEncoder requirement on Native.
export function calendarBytes(s) { if (typeof s !== 'string' || s.length > 8192 || !s.startsWith('BEGIN:VCALENDAR\r\n') || !s.endsWith('END:VCALENDAR\r\n'))
    fail(); const out = []; for (const c of s) {
    const n = c.codePointAt(0);
    if (n === 0 || n >= 0xd800 && n <= 0xdfff)
        fail();
    if (n < 128)
        out.push(n);
    else if (n < 2048)
        out.push(192 | n >> 6, 128 | n & 63);
    else if (n < 65536)
        out.push(224 | n >> 12, 128 | n >> 6 & 63, 128 | n & 63);
    else
        out.push(240 | n >> 18, 128 | n >> 12 & 63, 128 | n >> 6 & 63, 128 | n & 63);
} return new Uint8Array(out); }
const utc = (s) => new Date(s).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
const text = (s) => s.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
function fold(s) { const lines = []; let part = '', count = 0; for (const c of s) {
    const n = c.codePointAt(0), bytes = n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
    if (count + bytes > 75) {
        lines.push(part);
        part = ' ';
        count = 1;
    }
    part += c;
    count += bytes;
} lines.push(part); return lines.join('\r\n'); }
export function lessonCalendarFile(raw) { const v = parseLessonCalendar(raw, raw.actor, raw.booking, raw.role); const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//til7//Lessons//EN', 'BEGIN:VEVENT', 'UID:' + v.uid, 'SEQUENCE:' + v.sequence, 'DTSTAMP:' + utc(v.changed_at), 'LAST-MODIFIED:' + utc(v.changed_at), 'DTSTART:' + utc(v.starts_at), 'DTEND:' + utc(v.ends_at), 'STATUS:' + v.calendar_status, 'SUMMARY:' + text('til7 lesson (' + v.duration_min + ' minutes)'), 'DESCRIPTION:' + text('Course record: ' + v.status + '. Check til7 for current time and status; this file does not prove attendance or payment.'), 'END:VEVENT', 'END:VCALENDAR']; const value = lines.map(fold).join('\r\n') + '\r\n'; calendarBytes(value); return { text: value, filename: 'til7-lesson-' + v.booking + '-v' + v.sequence + '.ics' }; }
export const calendarDisclaimer = '这是本课当前安排的单次ICS副本。请自行导入个人日历；改约或取消后须重新读取并导入更新，沿用同一UID。日历软件如何合并由其决定，必要时手动删除旧事件；不会自动同步、发邀请或检查外部忙闲。成员变化后旧成员不能读新安排，旧副本仍需本人移除。只含原课号、UTC时间、记录状态和版本，不含双方姓名、课堂链接、令牌、笔记或资金。已完课仍标CONFIRMED仅保留原安排，不证明出勤/完课/到账。';
export const calendarLines = (v) => ['原课程：' + v.booking, '本人角色：' + v.role, '开始UTC：' + v.starts_at, '结束UTC：' + v.ends_at, '时长：' + v.duration_min + '分钟', '原记录状态：' + v.status + ' · 日历状态：' + v.calendar_status, '日历序号：' + v.sequence + ' · ' + v.revision_kind, '此版本观察UTC：' + v.changed_at, '本次读取UTC：' + v.observed_at, '固定UID：' + v.uid];
const contract = { version: 1, read: 'my_lesson_calendar', readonly: true, scope: 'current_course_pair', uid: 'booking@til7', format: 'RFC5545', automatic_sync: false };
export function createLessonCalendar(o) {
    const client = o.resolve(), auth = client.auth;
    let alive = true, serial = 0, frame = 0, busy = false, value = null, error = '', grant = null;
    const bound = () => { try {
        return alive && o.active() && o.visible() && calendarID(o.actor) && calendarID(o.booking) && o.resolve() === client && client.auth === auth;
    }
    catch {
        return false;
    } }, wipe = () => { serial++; value = null; error = ''; grant = null; }, emit = () => { frame++; if (alive)
        o.onChange?.(); };
    const identity = createProfileProposalSession(auth, bound), off = identity.subscribe(() => { wipe(); emit(); });
    const guard = (n) => { if (n !== serial || !bound())
        throw Error('calendar_scope_changed'); };
    async function fresh(n, prior) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== o.actor || !identity.sessionCurrent(who) || prior && who.token !== prior.token)
        throw Error('calendar_scope_changed'); return who; }
    async function rpc(name, args, n) { const who = await fresh(n); guard(n); const r = await client.rpc(name, args), e = r?.error, raw = goalClone(r?.data); guard(n); if (e)
        throw e; await fresh(n, who); guard(n); return raw; }
    async function source(n) { const c = await rpc('lesson_calendar_contract', {}, n); if (!goalExact(c, Object.keys(contract)) || Object.keys(contract).some(k => c[k] !== contract[k]))
        fail(); const v = parseLessonCalendar(await rpc('my_lesson_calendar', { p_user: o.actor, p_booking: o.booking }, n), o.actor, o.booking, o.role); guard(n); return v; }
    const current = (f) => bound() && !busy && f === frame;
    async function run(fn) { const n = serial; busy = true; value = null; grant = null; error = ''; emit(); try {
        await fn(n);
        guard(n);
    }
    catch (e) {
        if (n === serial) {
            value = null;
            grant = null;
            error = e?.message === 'calendar_source_changed' ? 'calendar_source_changed' : 'calendar_unconfirmed';
        }
    }
    finally {
        busy = false;
        emit();
        o.onSettled?.();
    } }
    return { get state() { if (!bound())
            wipe(); return { value: value ? goalClone(value) : null, busy, error, frame }; }, target(f = frame) { return current(f) && value ? goalClone(value) : null; }, async read(f = frame) { if (!current(f))
            return; await run(async (n) => { const v = await source(n); guard(n); value = v; }); }, async verify(target, f = frame) { if (!current(f))
            return null; const expected = parseLessonCalendar(target, o.actor, o.booking, o.role); let data = null, who; await run(async (n) => { const v = await source(n); guard(n); if (!calendarSame(v, expected))
            throw Error('calendar_source_changed'); who = await fresh(n); guard(n); value = v; data = lessonCalendarFile(v); grant = { data, who, serial: n }; }); if (!bound() || !data || !grant || grant.data !== data)
            return null; return { ...data, frame }; }, take(data) { const g = grant; if (!g || !current(data.frame) || g.serial !== serial || g.data.text !== data.text || g.data.filename !== data.filename || !identity.sessionCurrent(g.who))
            return false; grant = null; return true; }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); off(); identity.close(); } };
}
