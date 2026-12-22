// Generated from studentCourses.ts. Do not edit independently.
import { goalClone, goalExact, goalID, goalSame } from './learningGoalsProtocol.mjs';
import { historyStamp } from './accountHistory.mjs';
import { validAccountZone, accountStamp } from './accountTimezone.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
export const studentCourseFilters = ['all', 'scheduled', 'ended', 'cancelled'];
const fail = () => { throw Error('invalid_student_courses'); }, integer = (n) => Number.isInteger(n) && n >= 0 && n <= 2147483647;
const cursor = (v) => { if (!goalExact(v, ['at', 'id']) || !goalID(v.id))
    fail(); historyStamp(v.at); return v; }, same = (a, b) => a === null && b === null || a !== null && b !== null && goalExact(a, ['at', 'id']) && a.id === b.id && historyStamp(a.at) === historyStamp(b.at), compare = (a, b) => historyStamp(a.at).localeCompare(historyStamp(b.at)) || a.id.localeCompare(b.id);
export function studentCourseGroup(r, observed) { return r.status.startsWith('cancelled') ? 'cancelled' : r.status === 'completed' || historyStamp(r.ends_at) <= historyStamp(observed) ? 'ended' : 'scheduled'; }
export function parseStudentCourses(v, actor, filter, observation, before) {
    if (!goalID(actor) || !studentCourseFilters.includes(filter) || !goalExact(v, ['version', 'actor', 'filter', 'timezone', 'settings_version', 'observed_at', 'observation', 'before', 'total', 'items', 'next']) || v.version !== 1 || v.actor !== actor || v.filter !== filter || !validAccountZone(v.timezone) || v.settings_version !== null && !goalID(v.settings_version) || !integer(v.total) || typeof v.observation !== 'string' || !/^[a-f0-9]{32}$/.test(v.observation) || observation !== null && v.observation !== observation || !same(v.before, before) || !Array.isArray(v.items) || v.items.length > 20 || v.items.length > v.total)
        fail();
    historyStamp(v.observed_at);
    if (before)
        cursor(before);
    let prior = before;
    const seen = new Set();
    for (const r of v.items) {
        if (!goalExact(r, ['id', 'teacher_name', 'starts_at', 'ends_at', 'duration_min', 'status']) || !goalID(r.id) || seen.has(r.id) || typeof r.teacher_name !== 'string' || Array.from(r.teacher_name).length > 200 || ![25, 50].includes(r.duration_min) || !['confirmed', 'completed', 'cancelled_late', 'cancelled_by_student', 'cancelled_by_teacher', 'cancelled_by_admin'].includes(r.status))
            fail();
        historyStamp(r.starts_at);
        historyStamp(r.ends_at);
        if (Date.parse(r.ends_at) - Date.parse(r.starts_at) !== r.duration_min * 60000 || filter !== 'all' && studentCourseGroup(r, v.observed_at) !== filter)
            fail();
        const at = { at: r.starts_at, id: r.id };
        if (prior && compare(at, prior) >= 0)
            fail();
        prior = at;
        seen.add(r.id);
    }
    if (before === null && (v.items.length !== Math.min(v.total, 20) || (v.next !== null) !== (v.total > 20)))
        fail();
    if (before !== null && !v.items.length)
        fail();
    if (v.next !== null) {
        cursor(v.next);
        const r = v.items[19];
        if (!r || !same(v.next, { at: r.starts_at, id: r.id }) || v.total <= v.items.length)
            fail();
    }
    return goalClone(v);
}
const contract = { version: 1, read: 'my_student_courses', readonly: true, page_size: 20, scope: 'current_student_courses', filters: studentCourseFilters };
export function createStudentCourses(o) {
    const actor = o.actor, client = o.resolve(), auth = client.auth;
    let alive = true, serial = 0, frame = 0, busy = false, value = null, error = '', history = [];
    const bound = () => { try {
        return alive && o.actor === actor && goalID(actor) && o.active() === true && o.visible() === true && o.resolve() === client && client.auth === auth && typeof auth?.getSession === 'function' && typeof auth?.onAuthStateChange === 'function';
    }
    catch {
        return false;
    } }, wipe = () => { serial++; value = null; history = []; error = ''; }, emit = () => { frame++; if (alive)
        o.onChange?.(); };
    const identity = typeof auth?.getSession === 'function' && typeof auth?.onAuthStateChange === 'function' ? createProfileProposalSession(auth, bound) : null, off = identity?.subscribe(() => { wipe(); emit(); }) ?? (() => { });
    const guard = (n) => { if (!bound()) {
        wipe();
        throw Error('student_courses_revoked');
    } if (serial !== n)
        throw Error('student_courses_revoked'); };
    async function fresh(n, prior) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity?.sessionCurrent(who) || prior && who.token !== prior.token)
        throw Error('student_courses_revoked'); return who; }
    async function rpc(name, args, n, initial) { const who = await fresh(n, initial); guard(n); const r = await client.rpc(name, args), e = r?.error; guard(n); if (e) {
        if (['forbidden', 'not_authenticated'].includes(e.message) || ['PGRST301', 'PGRST303', '42501'].includes(e.code) || [401, 403].includes(e.status))
            identity?.invalidate();
        throw e;
    } const raw = goalClone(r?.data); guard(n); await fresh(n, who); guard(n); return raw; }
    const current = (f) => bound() && !busy && f === frame;
    return { get state() { if (!bound())
            wipe(); return { value: value ? goalClone(value) : null, busy, error, frame, page: history.length + 1 }; }, async read(filter = 'all', f = frame, direction = 'refresh') {
            if (!current(f) || !studentCourseFilters.includes(filter) || !['refresh', 'next', 'back'].includes(direction))
                return;
            const old = value, oldHistory = [...history], prior = old?.before ?? null;
            if (direction !== 'refresh' && old?.filter !== filter)
                return;
            let observation = null, before = null;
            if (direction === 'next') {
                if (!old?.next)
                    return;
                observation = old.observation;
                before = old.next;
            }
            else if (direction === 'back') {
                if (!old || !history.length)
                    return;
                observation = old.observation;
                before = history.at(-1);
            }
            const n = serial;
            busy = true;
            value = null;
            error = '';
            emit();
            try {
                const initial = await fresh(n), c = await rpc('student_courses_contract', {}, n, initial);
                if (!goalExact(c, Object.keys(contract)) || Object.keys(contract).some(k => !goalSame(c[k], contract[k])))
                    fail();
                const v = parseStudentCourses(await rpc('my_student_courses', { p_user: actor, p_filter: filter, p_observation: observation, p_after: before }, n, initial), actor, filter, observation, before);
                guard(n);
                await fresh(n, initial);
                guard(n);
                history = direction === 'next' ? [...oldHistory, prior] : direction === 'back' ? oldHistory.slice(0, -1) : [];
                value = v;
            }
            catch (e) {
                if (n === serial) {
                    value = null;
                    history = [];
                    error = e?.message === 'student_courses_changed' ? 'student_courses_changed' : 'student_courses_unconfirmed';
                }
            }
            finally {
                busy = false;
                emit();
                o.onSettled?.();
            }
        }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); off(); identity?.close(); } };
}
export const studentCoursesLimits = '核对本人作为学生的当前原课程记录，每页最多20节，按计划开始时间和原课程编号倒序继续翻页。尚未到结束时间包含进行中预约；已到计划结束或已标记完成不证明实际出勤、学会或结算。取消记录单列，原取消和退款信息请进入原请求履历及订单核对。本页不读金额、课堂链接、笔记、目标、作业或联系方式，不替代原课页面授权，也不取消、改约、退款、发送、连接音视频或完课。当前匹配集合、原老师归属/姓名或账户设置变化须从头重读，不是持久历史快照。';
export const studentCourseFilterNames = { all: '全部原课程', scheduled: '尚未到计划结束（含进行中）', ended: '已到计划结束或已标记完成', cancelled: '已取消' };
export const studentCourseReadLabels = { all: '读取全部原课程', scheduled: '读取尚未到结束的预约', ended: '读取已到结束或已标记完成', cancelled: '读取已取消课程' };
export const studentCoursesLines = (v) => ['当前筛选：' + studentCourseFilterNames[v.filter], '本次匹配原课程：' + v.total, '账户时区：' + v.timezone, '本次观察UTC：' + v.observed_at];
export const studentCourseLines = (r, z) => ['原课程：' + r.id, '原课老师当前显示名：' + (r.teacher_name || '未提供显示名'), '计划开始：' + accountStamp(r.starts_at, z), '计划结束：' + accountStamp(r.ends_at, z), '开始UTC：' + r.starts_at, '结束UTC：' + r.ends_at, r.duration_min + '分钟 · 原状态：' + ({ confirmed: '已预约', completed: '已标记完成', cancelled_late: '临近开课取消', cancelled_by_student: '学生已取消', cancelled_by_teacher: '教师已取消', cancelled_by_admin: '平台已取消' }[r.status] ?? '未确认')];
export const studentCourseActions = [['lessonRating', '核对原课评价'], ['lessonOrder', '原课订单与扣退流水'], ['studentCourseWorkspace', '本课学习工作区'], ['lessonRequests', '原课预约与取消请求履历'], ['reschedule', '核对原课改约申请'], ['classroom', '打开原课课堂准备'], ['lessonStatement', '原课课后确认与异常'], ['courseMessages', '就这节课联系老师'], ['lessonRecords', '本课授课记录'], ['lessonCalendar', '本课日历副本']];
export const studentCourseEligible = (name, r, v) => studentCourseActions.some(([n]) => n === name) && (name !== 'lessonRating' || r.status === 'completed') && (name !== 'classroom' || ['confirmed', 'completed'].includes(r.status)) && (name !== 'reschedule' || r.status === 'confirmed' && historyStamp(r.starts_at) > historyStamp(v.observed_at)) && (name !== 'lessonStatement' || ['confirmed', 'completed'].includes(r.status) && historyStamp(r.ends_at) <= historyStamp(v.observed_at));
