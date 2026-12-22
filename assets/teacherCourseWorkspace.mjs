// Generated from teacherCourseWorkspace.ts. Do not edit independently.
import { goalClone, goalExact, goalID } from './learningGoalsProtocol.mjs';
import { historyStamp } from './accountHistory.mjs';
import { parseCourseGoals } from './courseGoals.mjs';
import { parseNote } from './lessonNotes.mjs';
import { parseReview } from './lessonReview.mjs';
import { statementSource } from './lessonStatement.mjs';
import { parseUnsettledDetail } from './teacherUnsettled.mjs';
const fail = () => { throw Error('invalid_teacher_course_workspace'); }, int = (v, min = 1) => Number.isInteger(v) && v >= min && v <= 2147483647, hash = (v) => typeof v === 'string' && /^[0-9a-f]{32}$/.test(v), stampSame = (a, b) => historyStamp(a) === historyStamp(b);
const cursor = (v) => { if (!goalExact(v, ['at', 'version', 'attempt']) || !int(v.version) || !int(v.attempt))
    fail(); historyStamp(v.at); return v; };
const sameCursor = (a, b) => a === null && b === null || a !== null && b !== null && goalExact(a, ['at', 'version', 'attempt']) && a.version === b.version && a.attempt === b.attempt && stampSame(a.at, b.at);
const compare = (a, b) => { const x = historyStamp(a.submitted_at), y = historyStamp(b.at); return x === y ? (a.version - b.version || a.attempt - b.attempt) : x > y ? 1 : -1; };
export function parseTeacherCourseWorkspace(v, actor, booking, observation, before) {
    if (!goalExact(v, ['version', 'actor', 'booking', 'observed_at', 'source', 'shared_goal', 'note', 'published', 'income', 'pending']) || v.version !== 1 || v.actor !== actor || v.booking !== booking)
        fail();
    historyStamp(v.observed_at);
    const source = statementSource(v.source, actor, booking);
    if (source.teacher !== actor)
        fail();
    const shared_goal = parseCourseGoals(v.shared_goal, actor, booking), c = shared_goal.course;
    if (c.role !== 'teacher' || c.peer_id !== source.student || shared_goal.writable || c.status !== source.status || !stampSame(c.starts_at, source.starts_at) || !stampSame(c.ends_at, source.ends_at))
        fail();
    if (v.note !== null && !goalExact(v.note, ['actor', 'booking_id', 'body', 'version', 'updated_by', 'updated_at']))
        fail();
    const note = v.note === null ? null : parseNote(v.note, booking, actor);
    if (v.published !== null && !goalExact(v.published, ['actor', 'booking_id', 'role', 'can_publish', 'version', 'summary', 'homework', 'next_focus', 'updated_by', 'updated_at']))
        fail();
    const published = v.published === null ? null : parseReview(v.published, booking, actor);
    if (published && published.role !== 'teacher')
        fail();
    const income = parseUnsettledDetail(v.income, actor, booking), row = income.course;
    if (!row || row.status !== source.status || row.pay_mode !== source.pay_mode || row.held !== source.held || !stampSame(row.starts_at, source.starts_at) || !stampSame(row.ends_at, source.ends_at) || !(row.settled_at === null && source.settled_at === null || row.settled_at !== null && source.settled_at !== null && stampSame(row.settled_at, source.settled_at)))
        fail();
    const p = v.pending;
    if (!goalExact(p, ['observation', 'before', 'total', 'items', 'next']) || !hash(p.observation) || observation !== null && p.observation !== observation || !sameCursor(p.before, before) || !int(p.total, 0) || !Array.isArray(p.items) || p.items.length > 20 || p.total < p.items.length)
        fail();
    if (before)
        cursor(before);
    let prior = before;
    const seen = new Set();
    for (const t of p.items) {
        if (!goalExact(t, ['version', 'attempt', 'submitted_at', 'latest_version']) || !int(t.version) || !int(t.attempt) || !int(t.latest_version) || t.latest_version < t.version || published !== null && t.latest_version !== published.version || seen.has(t.version) || prior && compare(t, prior) <= 0 || !['confirmed', 'completed'].includes(source.status) || historyStamp(source.ends_at) > historyStamp(v.observed_at))
            fail();
        historyStamp(t.submitted_at);
        seen.add(t.version);
        prior = { at: t.submitted_at, version: t.version, attempt: t.attempt };
    }
    if (p.next !== null) {
        cursor(p.next);
        const last = p.items[19];
        if (!last || p.next.version !== last.version || p.next.attempt !== last.attempt || !stampSame(p.next.at, last.submitted_at) || p.total <= p.items.length)
            fail();
    }
    return goalClone({ ...v, source, shared_goal, note, published, income });
}
const contract = { version: 1, read: 'my_teacher_course_workspace', readonly: true, page_size: 20, scope: 'current_teacher_course', feedback: 'original65', goal: 'fixed_shared_revision', income: 'original87' };
export function createTeacherCourseWorkspace(o) {
    const client = o.resolve(), auth = client.auth;
    let alive = true, serial = 0, frame = 0, busy = false, value = null, error = '', history = [];
    const bound = () => { try {
        return alive && goalID(o.actor) && goalID(o.booking) && o.active() && o.visible() && o.resolve() === client && client.auth === auth;
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; frame++; value = null; error = ''; history = []; }, emit = () => { frame++; if (alive)
        o.onChange?.(); }, sub = auth?.onAuthStateChange?.(() => { wipe(); emit(); });
    const identity = async () => { if (!bound())
        throw Error(); const r = await auth?.getSession?.(), e = r?.error, s = r?.data?.session, id = s?.user?.id, token = s?.access_token; if (!bound() || e || id !== o.actor || typeof token !== 'string' || !token || token.length > 8000)
        throw Error(); return id + ':' + token; };
    return { get state() { if (!bound())
            wipe(); return { value: value ? goalClone(value) : null, busy, frame, error, page: history.length + 1 }; }, async read(f = frame, direction = 'refresh') { if (!bound() || busy || f !== frame || !['refresh', 'next', 'back'].includes(direction))
            return; const old = value, previous = old?.pending.before ?? null, oldHistory = [...history]; let before = null, observation = null; if (direction === 'next') {
            if (!old?.pending.next)
                return;
            before = old.pending.next;
            observation = old.pending.observation;
        }
        else if (direction === 'back') {
            if (!history.length || !old)
                return;
            before = history.at(-1);
            observation = old.pending.observation;
        } const n = serial; busy = true; value = null; error = ''; emit(); const guard = () => bound() && n === serial; try {
            const who = await identity();
            if (!guard())
                throw Error();
            const cr = await client.rpc('teacher_course_workspace_contract', {}), ce = cr?.error, cv = goalClone(cr?.data);
            if (!guard() || ce || (!goalExact(cv, Object.keys(contract)) || Object.keys(contract).some(k => cv[k] !== contract[k])))
                throw Error();
            const middle = await identity();
            if (!guard() || middle !== who)
                throw Error();
            const r = await client.rpc('my_teacher_course_workspace', { p_user: o.actor, p_booking: o.booking, p_observation: observation, p_after: before }), e = r?.error, raw = goalClone(r?.data);
            if (!guard() || e)
                throw e ?? Error();
            const parsed = parseTeacherCourseWorkspace(raw, o.actor, o.booking, observation, before), fresh = await identity();
            if (!guard() || fresh !== who)
                throw Error();
            history = direction === 'next' ? [...oldHistory, previous] : direction === 'back' ? oldHistory.slice(0, -1) : [];
            value = parsed;
        }
        catch (e) {
            if (n === serial) {
                value = null;
                history = [];
                error = e?.message === 'teacher_course_workspace_changed' ? 'workspace_changed' : 'workspace_unconfirmed';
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
export const teacherWorkspaceLimits = '只读本课当前教师已获授权的资料；学生目标只显示其明确共享的固定版本，不读取私人目标或阶段回顾。跨发布待反馈逐版选择真实最新答案，不能用当前发布或其他学生答案替换。每页重新读取，待办来源变化需从头刷新；未列出不是已完课、收入、出勤或通知证明。本页不发布、反馈、完课、结算或解冻，所有后续操作进入原课原入口重新核验。';
export function teacherWorkspaceLines(v) { const g = v.shared_goal.goal, p = v.published, r = v.income.course; return ['原课程：' + v.booking, '核对时间UTC：' + v.observed_at, '课程状态：' + v.source.status, '学生明确共享目标：' + (g ? 'v' + g.version + ' · ' + g.language + ' · ' + g.level + ' · ' + g.goal + ' · 每周' + g.weekly_minutes + '分钟' : '当前没有授权共享的目标'), v.note ? '共享笔记 v' + v.note.version + '：' + (v.note.body || '当前为空') : '共享笔记来源未确认', p ? '当前发布 v' + p.version + ' · 总结：' + (p.summary || '当前为空') : '当前发布来源未确认', ...(p ? ['当前发布作业：' + (p.homework || '当前为空'), '下次重点：' + (p.next_focus || '当前为空')] : []), '未结算上下文：' + (r.held ? '争议冻结，不能在此完课或解冻' : r.category === 'pending' ? '已结束待核对，尚未结算' : '请核原课账本'), '原约定课酬 CNY ' + r.teacher_price + '，不代表收入或可提现余额', '本次同原课跨版本待反馈：' + v.pending.total + ' · 每页最多20条']; }
