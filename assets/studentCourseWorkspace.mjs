// Generated from studentCourseWorkspace.ts. Do not edit independently.
import { goalClone, goalExact, goalID, goalSame } from './learningGoalsProtocol.mjs';
import { historyStamp } from './accountHistory.mjs';
import { parseCourseGoals } from './courseGoals.mjs';
import { parseNote } from './lessonNotes.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
const fail = () => { throw Error('invalid_student_course_workspace'); }, int = (v, min = 1) => Number.isInteger(v) && v >= min && v <= 2147483647, txt = (v, max, required = false) => typeof v === 'string' && Array.from(v).length <= max && (!required || !!v.trim()) && !/[\u0000\ud800-\udfff]/u.test(v), same = (a, b) => historyStamp(a) === historyStamp(b);
function publication(v) { if (!goalExact(v, ['version', 'summary', 'homework', 'next_focus', 'updated_at']) || !int(v.version) || !txt(v.summary, 3000, true) || !txt(v.homework, 3000) || !txt(v.next_focus, 1000))
    fail(); historyStamp(v.updated_at); return v; }
export function parseStudentCourseWorkspace(v, actor, booking, observation, before) {
    if (!goalExact(v, ['version', 'actor', 'booking', 'observed_at', 'course', 'shared_goal', 'note', 'publication_state', 'published', 'plan_state', 'plan', 'history']) || v.version !== 1 || v.actor !== actor || v.booking !== booking || !goalID(actor) || !goalID(booking))
        fail();
    historyStamp(v.observed_at);
    const c = v.course;
    if (!goalExact(c, ['student', 'teacher', 'starts_at', 'ends_at', 'status']) || c.student !== actor || !goalID(c.teacher) || c.teacher === actor || !['confirmed', 'completed', 'cancelled_by_student', 'cancelled_late', 'cancelled_by_teacher', 'cancelled_by_admin'].includes(c.status) || historyStamp(c.ends_at) <= historyStamp(c.starts_at))
        fail();
    const g = parseCourseGoals(v.shared_goal, actor, booking);
    if (g.course.role !== 'student' || g.course.peer_id !== c.teacher || g.course.status !== c.status || !same(g.course.starts_at, c.starts_at) || !same(g.course.ends_at, c.ends_at))
        fail();
    if (v.note !== null && !goalExact(v.note, ['actor', 'booking_id', 'body', 'version', 'updated_by', 'updated_at']))
        fail();
    const note = v.note === null ? null : parseNote(v.note, booking, actor);
    if (note?.updated_by && ![actor, c.teacher].includes(note.updated_by))
        fail();
    for (const key of ['publication_state', 'plan_state'])
        if (!['none', 'available', 'unconfirmed'].includes(v[key]))
            fail();
    if ((v.publication_state === 'available') !== (v.published !== null) || (v.plan_state === 'available') !== (v.plan !== null))
        fail();
    const published = v.published === null ? null : publication(v.published), p = v.plan;
    if (p !== null) {
        if (!goalExact(p, ['version', 'source_version', 'body', 'planned_on', 'state', 'reflection', 'updated_at', 'completed_at', 'source']) || !int(p.version) || !int(p.source_version) || !txt(p.body, 2000, true) || !txt(p.reflection, 2000, p.state === 'done') || !['pending', 'done'].includes(p.state) || typeof p.planned_on !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(p.planned_on) || !Number.isFinite(Date.parse(p.planned_on)) || p.planned_on < '2000-01-01' || p.planned_on > '2100-12-31' || new Date(p.planned_on).toISOString().slice(0, 10) !== p.planned_on || (p.state === 'done') !== (p.completed_at !== null))
            fail();
        historyStamp(p.updated_at);
        if (p.completed_at !== null)
            historyStamp(p.completed_at);
        if (publication(p.source).version !== p.source_version)
            fail();
    }
    const h = v.history;
    if (!goalExact(h, ['observation', 'before', 'total', 'items', 'next']) || typeof h.observation !== 'string' || !/^[0-9a-f]{32}$/.test(h.observation) || observation !== null && h.observation !== observation || h.before !== before || before !== null && !int(before) || !int(h.total, 0) || !Array.isArray(h.items) || h.items.length > 20 || h.total < h.items.length)
        fail();
    let prior = before ?? 2147483648;
    for (const a of h.items) {
        if (!goalExact(a, ['version', 'summary', 'homework', 'next_focus', 'published_at', 'attempt', 'answer', 'submitted_at', 'feedback_state', 'feedback']) || !int(a.version) || a.version >= prior || !int(a.attempt) || !txt(a.answer, 3000, true) || !['none', 'available', 'unconfirmed'].includes(a.feedback_state) || (a.feedback_state === 'available') !== (a.feedback !== null))
            fail();
        publication({ version: a.version, summary: a.summary, homework: a.homework, next_focus: a.next_focus, updated_at: a.published_at });
        historyStamp(a.submitted_at);
        if (a.feedback !== null) {
            const f = a.feedback;
            if (!goalExact(f, ['version', 'body', 'updated_at']) || !int(f.version) || !txt(f.body, 3000, true))
                fail();
            historyStamp(f.updated_at);
        }
        prior = a.version;
    }
    if (h.next !== null && (!int(h.next) || h.items.length !== 20 || h.next !== h.items[19].version || h.total <= h.items.length))
        fail();
    return goalClone({ ...v, shared_goal: g, note, published });
}
const contract = { version: 1, read: 'my_student_course_workspace', readonly: true, scope: 'current_student_course', page_size: 20, history: 'own_latest_answer_per_publication', plan: 'original_source_version' };
export function createStudentCourseWorkspace(o) {
    const client = o.resolve(), auth = client.auth;
    let alive = true, serial = 0, frame = 0, busy = false, value = null, error = '', history = [];
    const bound = () => { try {
        return alive && goalID(o.actor) && goalID(o.booking) && o.active() && o.visible() && o.resolve() === client && client.auth === auth;
    }
    catch {
        return false;
    } }, wipe = () => { serial++; value = null; error = ''; history = []; }, emit = () => { frame++; if (alive)
        o.onChange?.(); }, identity = createProfileProposalSession(auth, bound), off = identity.subscribe(() => { wipe(); emit(); });
    const guard = (n) => { if (n !== serial || !bound())
        throw Error('student_workspace_scope_changed'); };
    async function fresh(n, prior) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== o.actor || !identity.sessionCurrent(who) || prior && prior.token !== who.token)
        throw Error(); return who; }
    return { get state() { if (!bound())
            wipe(); return { value: value ? goalClone(value) : null, busy, frame, error, page: history.length + 1 }; }, async read(f = frame, direction = 'refresh') { if (!bound() || busy || f !== frame || !['refresh', 'next', 'back'].includes(direction))
            return; const old = value, previous = old?.history.before ?? null, oldHistory = [...history]; let before = null, observation = null; if (direction === 'next') {
            if (!old?.history.next)
                return;
            before = old.history.next;
            observation = old.history.observation;
        } if (direction === 'back') {
            if (!history.length || !old)
                return;
            before = history.at(-1);
            observation = old.history.observation;
        } const n = serial; busy = true; value = null; error = ''; emit(); try {
            const who = await fresh(n);
            guard(n);
            const r = await client.rpc('student_course_workspace_contract', {}), e = r?.error, c = goalClone(r?.data);
            guard(n);
            if (e || !goalExact(c, Object.keys(contract)) || Object.keys(contract).some(k => c[k] !== contract[k]))
                throw Error();
            await fresh(n, who);
            guard(n);
            const result = await client.rpc('my_student_course_workspace', { p_user: o.actor, p_booking: o.booking, p_observation: observation, p_after: before }), err = result?.error;
            guard(n);
            if (err)
                throw err;
            const raw = goalClone(result?.data);
            guard(n);
            const parsed = parseStudentCourseWorkspace(raw, o.actor, o.booking, observation, before);
            await fresh(n, who);
            guard(n);
            history = direction === 'next' ? [...oldHistory, previous] : direction === 'back' ? oldHistory.slice(0, -1) : [];
            value = parsed;
        }
        catch (e) {
            if (n === serial) {
                value = null;
                history = [];
                error = e?.message === 'student_course_workspace_changed' ? 'workspace_changed' : 'workspace_unconfirmed';
            }
        }
        finally {
            busy = false;
            emit();
        } }, async openTeacher(f, open) {
            if (!bound() || busy || f !== frame || !value)
                return;
            const old = goalClone(value), n = serial;
            busy = true;
            value = null;
            error = '';
            emit();
            try {
                const who = await fresh(n);
                guard(n);
                const result = await client.rpc('my_student_course_workspace', { p_user: o.actor, p_booking: o.booking, p_observation: old.history.observation, p_after: old.history.before });
                guard(n);
                if (result?.error)
                    throw result.error;
                const raw = goalClone(result?.data);
                guard(n);
                const parsed = parseStudentCourseWorkspace(raw, o.actor, o.booking, old.history.observation, old.history.before);
                if (!goalSame(parsed.course, old.course))
                    throw Error('student_course_workspace_changed');
                await fresh(n, who);
                guard(n);
                alive = false;
                wipe();
                off();
                identity.close();
                open(parsed.course.teacher);
            }
            catch (e) {
                if (n === serial) {
                    value = null;
                    history = [];
                    error = e?.message === 'student_course_workspace_changed' ? 'workspace_changed' : 'workspace_unconfirmed';
                }
            }
            finally {
                busy = false;
                emit();
            }
        }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); off(); identity.close(); } };
}
export const studentWorkspaceLimits = '只读本课当前学生可读资料；各发布仅列真实最新本人答案，较早次数在原版本历史明确选择。老师归档只有作者记录，不证明发布时学生身份；来源不符不回退别人的旧记录。复习计划保持其原发布版本，本页不会把旧计划改绑新发布，也不完成计划、提交、评分、确认出勤或结算。目标只显示明确共享的固定版本，私人后续目标和阶段回顾不自动进入。每页是当前观察，来源变化请从头刷新；后续原页面独立读取并保留原编辑/确认规则。查看原老师资料前另核同一原课；资料页刷新当前公开老师和空位。旧课价格、时间和请求不会沿用为新预约，老师当前未公开时不可据旧记录预约。';
export function studentWorkspaceLines(v) { const g = v.shared_goal.goal, p = v.published, q = v.plan; return ['原课程：' + v.booking, '核对UTC：' + v.observed_at, '课程记录状态：' + v.course.status, '明确共享目标：' + (g ? 'v' + g.version + ' · ' + g.goal : '当前没有共享目标'), v.note ? '共享笔记 v' + v.note.version + '：' + (v.note.body || '当前为空') : '共享笔记来源未确认', p ? '当前发布 v' + p.version + ' · ' + p.summary : v.publication_state === 'none' ? '尚无已发布总结' : '当前发布来源未确认', ...(p ? ['当前练习：' + (p.homework || '未布置练习'), '下次重点：' + (p.next_focus || '当前为空')] : []), q ? '已保存计划 v' + q.version + ' · 原发布 v' + q.source_version + ' · ' + q.planned_on + ' · ' + (q.state === 'done' ? '学生自报已复习' : '待复习') : v.plan_state === 'none' ? '尚未保存复习计划' : '复习计划来源未确认', ...(q ? ['原计划内容：' + q.body, '原计划回顾：' + (q.reflection || '尚无回顾'), '计划原发布 v' + q.source_version + '：' + q.source.summary] : []), '各发布版本最新本人答案：' + v.history.total + ' · 每页20条']; }
