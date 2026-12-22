// Generated from teacherStudentDirectory.ts. Do not edit independently.
import { goalClone, goalExact, goalID, goalSame } from './learningGoalsProtocol.mjs';
import { historyStamp } from './accountHistory.mjs';
import { validAccountZone, accountStamp } from './accountTimezone.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
export const directoryFilters = ['all', 'upcoming'];
const fail = () => { throw Error('invalid_teacher_student_directory'); }, int = (n, min = 0) => Number.isInteger(n) && n >= min && n <= 2147483647;
export const directoryQuery = (v) => typeof v === 'string' && Array.from(v).length <= 80 && !/[\u0000-\u001f\u007f-\u009f\ud800-\udfff]/u.test(v);
const cursor = (v) => { if (!goalExact(v, ['at', 'student']) || !goalID(v.student))
    fail(); historyStamp(v.at); return v; };
const same = (a, b) => a === null && b === null || a !== null && b !== null && goalExact(a, ['at', 'student']) && a.student === b.student && historyStamp(a.at) === historyStamp(b.at);
const compare = (a, b) => historyStamp(a.at).localeCompare(historyStamp(b.at)) || a.student.localeCompare(b.student);
const target = (r) => ({ at: r.latest_starts_at, student: r.student });
export function parseTeacherStudentDirectory(v, actor, query, filter, observation, before) {
    if (!goalID(actor) || !directoryQuery(query) || !directoryFilters.includes(filter) || !goalExact(v, ['version', 'actor', 'query', 'filter', 'timezone', 'settings_version', 'observed_at', 'observation', 'before', 'total', 'items', 'next']) || v.version !== 1 || v.actor !== actor || v.query !== query || v.filter !== filter || !validAccountZone(v.timezone) || v.settings_version !== null && !goalID(v.settings_version) || !int(v.total) || typeof v.observation !== 'string' || !/^[a-f0-9]{32}$/.test(v.observation) || observation !== null && v.observation !== observation || !same(v.before, before) || !Array.isArray(v.items) || v.items.length > 20 || v.items.length > v.total)
        fail();
    historyStamp(v.observed_at);
    if (before)
        cursor(before);
    let prior = before;
    const seen = new Set();
    for (const r of v.items) {
        if (!goalExact(r, ['student', 'student_name', 'lesson_count', 'completed_count', 'upcoming_count', 'latest_booking', 'latest_starts_at', 'latest_ends_at', 'latest_status', 'next_booking', 'next_starts_at', 'next_ends_at']) || !goalID(r.student) || r.student === actor || seen.has(r.student) || typeof r.student_name !== 'string' || Array.from(r.student_name).length > 200 || !int(r.lesson_count, 1) || !int(r.completed_count) || !int(r.upcoming_count) || r.completed_count + r.upcoming_count > r.lesson_count || !goalID(r.latest_booking) || !['confirmed', 'completed', 'cancelled_late', 'cancelled_by_student', 'cancelled_by_teacher', 'cancelled_by_admin'].includes(r.latest_status) || filter === 'upcoming' && !r.upcoming_count)
            fail();
        historyStamp(r.latest_starts_at);
        historyStamp(r.latest_ends_at);
        if (![1500000, 3000000].includes(Date.parse(r.latest_ends_at) - Date.parse(r.latest_starts_at)))
            fail();
        if (r.upcoming_count === 0) {
            if (r.next_booking !== null || r.next_starts_at !== null || r.next_ends_at !== null)
                fail();
        }
        else {
            if (!goalID(r.next_booking))
                fail();
            historyStamp(r.next_starts_at);
            historyStamp(r.next_ends_at);
            if (historyStamp(r.next_starts_at) < historyStamp(v.observed_at) || historyStamp(r.next_starts_at) > historyStamp(r.latest_starts_at) || ![1500000, 3000000].includes(Date.parse(r.next_ends_at) - Date.parse(r.next_starts_at)) || r.next_booking === r.latest_booking && (r.latest_status !== 'confirmed' || r.latest_starts_at !== r.next_starts_at || r.latest_ends_at !== r.next_ends_at))
                fail();
        }
        if (prior && compare(target(r), prior) >= 0)
            fail();
        prior = target(r);
        seen.add(r.student);
    }
    if (before === null && (v.items.length !== Math.min(v.total, 20) || (v.next !== null) !== (v.total > 20)))
        fail();
    if (before !== null && !v.items.length)
        fail();
    if (v.next !== null) {
        cursor(v.next);
        if (!v.items[19] || !same(v.next, target(v.items[19])) || v.total <= v.items.length)
            fail();
    }
    return goalClone(v);
}
const contract = { version: 1, read: 'my_teacher_student_directory', readonly: true, page_size: 20, scope: 'current_teacher_students', filters: directoryFilters, query_mode: 'literal_display_name', max_query_chars: 80 };
export function createTeacherStudentDirectory(o) {
    const actor = o.actor, client = o.resolve(), auth = client.auth;
    let alive = true, serial = 0, frame = 0, busy = false, value = null, error = '', history = [];
    const bound = () => { try {
        return alive && o.actor === actor && goalID(actor) && o.active() === true && o.visible() === true && o.resolve() === client && client.auth === auth && typeof auth?.getSession === 'function' && typeof auth?.onAuthStateChange === 'function';
    }
    catch {
        return false;
    } }, wipe = () => { serial++; value = null; history = []; error = ''; }, emit = () => { frame++; if (alive)
        o.onChange?.(); };
    const identity = typeof auth?.getSession === 'function' && typeof auth?.onAuthStateChange === 'function' ? createProfileProposalSession(auth, bound) : null, off = identity?.subscribe(() => { wipe(); o.onRevoke?.(); emit(); }) ?? (() => { });
    const guard = (n) => { if (!bound()) {
        wipe();
        o.onRevoke?.();
        throw Error('teacher_student_directory_revoked');
    } if (serial !== n)
        throw Error('teacher_student_directory_revoked'); };
    async function fresh(n, prior) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity?.sessionCurrent(who) || prior && who.token !== prior.token)
        throw Error('teacher_student_directory_revoked'); return who; }
    async function rpc(name, args, n, initial) { const who = await fresh(n, initial); guard(n); const r = await client.rpc(name, args), e = r?.error; guard(n); if (e) {
        if (['forbidden', 'not_authenticated'].includes(e.message) || ['PGRST301', 'PGRST303', '42501'].includes(e.code) || [401, 403].includes(e.status))
            identity?.invalidate();
        throw e;
    } const raw = goalClone(r?.data); guard(n); await fresh(n, who); guard(n); return raw; }
    const current = (f) => bound() && !busy && f === frame;
    return { get state() { if (!bound()) {
            wipe();
            o.onRevoke?.();
        } return { value: value ? goalClone(value) : null, busy, error, frame, page: history.length + 1 }; }, async read(query = '', filter = 'all', f = frame, direction = 'refresh') { if (!current(f) || !directoryQuery(query) || !directoryFilters.includes(filter) || !['refresh', 'next', 'back'].includes(direction))
            return; const old = value, oldHistory = [...history], prior = old?.before ?? null; if (direction !== 'refresh' && (!old || old.query !== query || old.filter !== filter))
            return; let observation = null, before = null; if (direction === 'next') {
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
        } const n = serial; busy = true; value = null; error = ''; emit(); try {
            const initial = await fresh(n), c = await rpc('teacher_student_directory_contract', {}, n, initial);
            if (!goalExact(c, Object.keys(contract)) || Object.keys(contract).some(k => !goalSame(c[k], contract[k])))
                fail();
            const v = parseTeacherStudentDirectory(await rpc('my_teacher_student_directory', { p_user: actor, p_query: query, p_filter: filter, p_observation: observation, p_after: before }, n, initial), actor, query, filter, observation, before);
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
                error = e?.message === 'teacher_student_directory_changed' ? 'teacher_student_directory_changed' : 'teacher_student_directory_unconfirmed';
            }
        }
        finally {
            busy = false;
            emit();
            o.onSettled?.();
        } }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); off(); identity?.close(); } };
}
export const directoryLimits = '仅检索本人当前课程关系中的学生显示名；按原文字面子串匹配，不把%或_当通配符。全部保留取消课建立的关系；未来课程仅指开始时间未到的已确认预约，不含正在进行的课程。每页最多20位，按最近课程计划开始时间/学生编号排序。统计只表示本次原课程记录及状态，不证明出勤、学会或银行结算。目录不读取私人目标、笔记、答案、联系方式或金额；进入原档案后仍须核对当前关系。姓名可重复，以学生编号区分。';
export const directoryStudentLines = (r, z) => ['学生：' + (r.student_name || '未提供显示名'), '学生编号：' + r.student, '课程记录：' + r.lesson_count + ' · 已标记完成：' + r.completed_count + ' · 未来已确认：' + r.upcoming_count, '最近课程计划开始：' + accountStamp(r.latest_starts_at, z), ...(r.next_booking ? ['下一次未来预约：' + accountStamp(r.next_starts_at, z)] : [])];
