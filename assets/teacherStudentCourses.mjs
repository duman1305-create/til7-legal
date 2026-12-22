// Generated from teacherStudentCourses.ts. Do not edit independently.
import { goalClone, goalExact, goalID } from './learningGoalsProtocol.mjs';
import { historyStamp } from './accountHistory.mjs';
import { validAccountZone, accountStamp } from './accountTimezone.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
const fail = () => { throw Error('invalid_teacher_student_courses'); }, integer = (n, min = 0) => Number.isInteger(n) && n >= min && n <= 2147483647;
const cursor = (v) => { if (!goalExact(v, ['at', 'id']) || !goalID(v.id))
    fail(); historyStamp(v.at); return v; }, same = (a, b) => a === null && b === null || a !== null && b !== null && goalExact(a, ['at', 'id']) && a.id === b.id && historyStamp(a.at) === historyStamp(b.at), compare = (a, b) => historyStamp(a.at).localeCompare(historyStamp(b.at)) || a.id.localeCompare(b.id);
export function parseTeacherStudentCourses(v, actor, student, observation, before) {
    if (!goalID(actor) || !goalID(student) || student === actor || !goalExact(v, ['version', 'actor', 'student', 'student_name', 'timezone', 'settings_version', 'observed_at', 'observation', 'before', 'total', 'completed', 'items', 'next']) || v.version !== 1 || v.actor !== actor || v.student !== student || typeof v.student_name !== 'string' || Array.from(v.student_name).length > 200 || !validAccountZone(v.timezone) || v.settings_version !== null && !goalID(v.settings_version) || !integer(v.total, 1) || !integer(v.completed) || v.completed > v.total || typeof v.observation !== 'string' || !/^[a-f0-9]{32}$/.test(v.observation) || observation !== null && v.observation !== observation || !same(v.before, before) || !Array.isArray(v.items) || v.items.length > 20 || v.items.length > v.total)
        fail();
    historyStamp(v.observed_at);
    if (before)
        cursor(before);
    let prior = before;
    const seen = new Set();
    for (const r of v.items) {
        if (!goalExact(r, ['id', 'starts_at', 'ends_at', 'duration_min', 'status']) || !goalID(r.id) || seen.has(r.id) || ![25, 50].includes(r.duration_min) || !['confirmed', 'completed', 'cancelled_late', 'cancelled_by_student', 'cancelled_by_teacher', 'cancelled_by_admin'].includes(r.status))
            fail();
        historyStamp(r.starts_at);
        historyStamp(r.ends_at);
        if (Date.parse(r.ends_at) - Date.parse(r.starts_at) !== r.duration_min * 60000)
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
const contract = { version: 1, read: 'my_teacher_student_courses', readonly: true, page_size: 20, scope: 'current_teacher_student_pair' };
export function createTeacherStudentCourses(o) {
    const actor = o.actor, student = o.student, client = o.resolve(), auth = client.auth;
    let alive = true, serial = 0, frame = 0, busy = false, value = null, error = '', history = [];
    const bound = () => { try {
        return alive && o.actor === actor && o.student === student && goalID(actor) && goalID(student) && student !== actor && o.active() === true && o.visible() === true && o.resolve() === client && client.auth === auth && typeof auth?.getSession === 'function' && typeof auth?.onAuthStateChange === 'function';
    }
    catch {
        return false;
    } }, wipe = () => { serial++; value = null; history = []; error = ''; }, emit = () => { frame++; if (alive)
        o.onChange?.(); };
    const identity = typeof auth?.getSession === 'function' && typeof auth?.onAuthStateChange === 'function' ? createProfileProposalSession(auth, bound) : null, off = identity?.subscribe(() => { wipe(); emit(); }) ?? (() => { });
    const guard = (n) => { if (!bound()) {
        wipe();
        throw Error('teacher_student_courses_revoked');
    } if (serial !== n)
        throw Error('teacher_student_courses_revoked'); };
    async function fresh(n, prior) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity?.sessionCurrent(who) || prior && who.token !== prior.token)
        throw Error('teacher_student_courses_revoked'); return who; }
    async function rpc(name, args, n, initial) { const who = await fresh(n, initial); guard(n); const r = await client.rpc(name, args), e = r?.error; guard(n); if (e) {
        if (['forbidden', 'not_authenticated'].includes(e.message) || ['PGRST301', 'PGRST303', '42501'].includes(e.code) || [401, 403].includes(e.status))
            identity?.invalidate();
        throw e;
    } const raw = goalClone(r?.data); guard(n); await fresh(n, who); guard(n); return raw; }
    const current = (f) => bound() && !busy && f === frame;
    return { get state() { if (!bound())
            wipe(); return { value: value ? goalClone(value) : null, busy, error, frame, page: history.length + 1 }; }, async read(f = frame, direction = 'refresh') {
            if (!current(f) || !['refresh', 'next', 'back'].includes(direction))
                return;
            const old = value, oldHistory = [...history], prior = old?.before ?? null;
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
                const initial = await fresh(n), c = await rpc('teacher_student_courses_contract', {}, n, initial);
                if (!goalExact(c, Object.keys(contract)) || Object.keys(contract).some(k => c[k] !== contract[k]))
                    fail();
                const v = parseTeacherStudentCourses(await rpc('my_teacher_student_courses', { p_user: actor, p_student: student, p_observation: observation, p_after: before }, n, initial), actor, student, observation, before);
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
                    error = e?.message === 'teacher_student_courses_changed' ? 'teacher_student_courses_changed' : 'teacher_student_courses_unconfirmed';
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
export const studentCoursesLimits = '仅核对当前教师与指定学生的全部原课程记录，包含取消记录；每页最多20节，可继续翻页。按计划开始时间及原课程编号倒序排列。相关课程、学生显示名或账户设置变化须从头重读，不是持久历史快照。原状态与计划时间不证明实际出勤、学会或收入到账。目标、笔记、教学内容、收入和消息进入原课页面重新核验；本页不读这些正文、私人目标、联系方式、课堂链接或金额，也不执行发布、入房、完课、结算或发送通知。';
export const studentCoursesLines = (v) => ['学生：' + (v.student_name || '未提供显示名'), '学生编号：' + v.student, '当前双方课程记录：' + v.total + ' · 已标记完成：' + v.completed, '账户时区：' + v.timezone, '本次观察UTC：' + v.observed_at];
export const studentCourseLines = (r, z) => ['原课程：' + r.id, '计划开始：' + accountStamp(r.starts_at, z), '计划结束：' + accountStamp(r.ends_at, z), '开始UTC：' + r.starts_at, '结束UTC：' + r.ends_at, r.duration_min + '分钟 · 原课程状态：' + ({ confirmed: '已预约', completed: '已标记完成', cancelled_late: '临近开课取消', cancelled_by_student: '学生已取消', cancelled_by_teacher: '教师已取消', cancelled_by_admin: '平台已取消' }[r.status] ?? '未确认')];
export const studentCourseActions = [['teacherCourseWorkspace', '本课教学准备与课后待办'], ['courseGoals', '本课明确共享的目标'], ['noteHistory', '本课共享笔记与历史'], ['income', '本课课酬与流水'], ['courseMessages', '就这节课联系学生'], ['classroom', '打开本课课堂准备']];
