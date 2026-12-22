// Generated from studentFeedback.ts. Do not edit independently.
import { goalClone, goalExact, goalID } from './learningGoalsProtocol.mjs';
import { historyStamp } from './accountHistory.mjs';
import { validAccountZone, accountStamp } from './accountTimezone.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
const fail = () => { throw Error('invalid_student_feedback'); }, int = (v, min = 1) => Number.isInteger(v) && v >= min && v <= 2147483647;
const cursor = (v) => { if (!goalExact(v, ['at', 'booking', 'version', 'attempt']) || !goalID(v.booking) || !int(v.version) || !int(v.attempt))
    fail(); historyStamp(v.at); return v; };
const same = (a, b) => a === null && b === null || a !== null && b !== null && goalExact(a, ['at', 'booking', 'version', 'attempt']) && a.booking === b.booking && a.version === b.version && a.attempt === b.attempt && historyStamp(a.at) === historyStamp(b.at);
const compare = (a, b) => historyStamp(a.at).localeCompare(historyStamp(b.at)) || a.booking.localeCompare(b.booking) || a.version - b.version || a.attempt - b.attempt;
const target = (r) => ({ at: r.submitted_at, booking: r.booking, version: r.version, attempt: r.attempt });
export function parseStudentFeedback(v, actor, student, observation, before) { if (!goalID(actor) || !goalID(student) || actor === student || !goalExact(v, ['version', 'actor', 'student', 'student_name', 'timezone', 'settings_version', 'observed_at', 'observation', 'before', 'total', 'items', 'next']) || v.version !== 1 || v.actor !== actor || v.student !== student || typeof v.student_name !== 'string' || Array.from(v.student_name).length > 200 || !validAccountZone(v.timezone) || v.settings_version !== null && !goalID(v.settings_version) || !int(v.total, 0) || typeof v.observation !== 'string' || !/^[a-f0-9]{32}$/.test(v.observation) || observation !== null && v.observation !== observation || !same(v.before, before) || !Array.isArray(v.items) || v.items.length > 20 || v.items.length > v.total)
    fail(); historyStamp(v.observed_at); if (before)
    cursor(before); let prior = before; const seen = new Set(); for (const r of v.items) {
    if (!goalExact(r, ['booking', 'version', 'attempt', 'submitted_at', 'latest_version', 'starts_at', 'ends_at', 'status']) || !goalID(r.booking) || !int(r.version) || !int(r.attempt) || !int(r.latest_version) || r.latest_version < r.version || !['confirmed', 'completed'].includes(r.status) || seen.has(r.booking + ':' + r.version))
        fail();
    historyStamp(r.submitted_at);
    historyStamp(r.starts_at);
    historyStamp(r.ends_at);
    if (historyStamp(r.starts_at) >= historyStamp(r.ends_at) || historyStamp(r.ends_at) > historyStamp(v.observed_at) || historyStamp(r.submitted_at) > historyStamp(v.observed_at) || ![1500000, 3000000].includes(Date.parse(r.ends_at) - Date.parse(r.starts_at)) || prior && compare(target(r), prior) <= 0)
        fail();
    seen.add(r.booking + ':' + r.version);
    prior = target(r);
} if (before === null && (v.items.length !== Math.min(v.total, 20) || (v.next !== null) !== (v.total > 20)))
    fail(); if (before !== null && !v.items.length)
    fail(); if (v.next !== null) {
    cursor(v.next);
    if (!v.items[19] || !same(v.next, target(v.items[19])) || v.total <= v.items.length)
        fail();
} return goalClone(v); }
const contract = { version: 1, read: 'my_student_feedback', readonly: true, page_size: 20, scope: 'current_teacher_student', feedback: 'original65' };
export function createStudentFeedback(o) {
    const actor = o.actor, student = o.student, client = o.resolve(), auth = client.auth;
    let alive = true, serial = 0, frame = 0, busy = false, value = null, error = '', history = [];
    const bound = () => { try {
        return alive && o.actor === actor && o.student === student && goalID(actor) && goalID(student) && actor !== student && o.active() === true && o.visible() === true && o.resolve() === client && client.auth === auth;
    }
    catch {
        return false;
    } }, wipe = () => { serial++; value = null; history = []; error = ''; }, emit = () => { frame++; if (alive)
        o.onChange?.(); };
    const identity = createProfileProposalSession(auth, bound), off = identity.subscribe(() => { wipe(); emit(); });
    const guard = (n) => { if (!bound() || serial !== n)
        throw Error('student_feedback_revoked'); };
    async function fresh(n, prior) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who) || prior && who.token !== prior.token)
        throw Error('student_feedback_revoked'); return who; }
    async function rpc(name, args, n, initial) { const who = await fresh(n, initial); guard(n); const r = await client.rpc(name, args), e = r?.error; guard(n); if (e) {
        if (['forbidden', 'not_authenticated'].includes(e.message) || ['PGRST301', 'PGRST303', '42501'].includes(e.code) || [401, 403].includes(e.status))
            identity.invalidate();
        throw e;
    } const raw = goalClone(r?.data); guard(n); await fresh(n, who); guard(n); return raw; }
    const current = (f) => bound() && !busy && f === frame;
    return { get state() { if (!bound())
            wipe(); return { value: value ? goalClone(value) : null, busy, error, frame, page: history.length + 1 }; }, async read(f = frame, direction = 'refresh') { if (!current(f) || !['refresh', 'next', 'back'].includes(direction))
            return; const old = value, oldHistory = [...history], prior = old?.before ?? null; let observation = null, before = null; if (direction === 'next') {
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
            const initial = await fresh(n);
            const c = await rpc('student_feedback_contract', {}, n, initial);
            if (!goalExact(c, Object.keys(contract)) || Object.keys(contract).some(k => c[k] !== contract[k]))
                fail();
            const v = parseStudentFeedback(await rpc('my_student_feedback', { p_user: actor, p_student: student, p_observation: observation, p_after: before }, n, initial), actor, student, observation, before);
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
                error = e?.message === 'student_feedback_changed' ? 'student_feedback_changed' : 'student_feedback_unconfirmed';
            }
        }
        finally {
            busy = false;
            emit();
            o.onSettled?.();
        } }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); off(); identity.close(); } };
}
export const studentFeedbackLimits = '仅列出这位学生在本人当前课程中的跨课程、跨原发布待反馈；每个原发布只取真实最新一次答案。每页最多20条，继续分页可查看其余，待办或账户显示设置变化需从头明确刷新。这里不读取答案或笔记正文，不发送反馈，也不证明学生已学会、已出勤、课程已完课或收入已结算。选择任务后仍需进入原课原发布原次答案，重新读取、核对并明确发送；不能用当前新版替换原题。';
export const studentFeedbackLines = (v) => ['学生：' + (v.student_name || '未提供显示名'), '学生编号：' + v.student, '账户时区：' + v.timezone + (v.settings_version === null ? '（默认，尚未保存）' : '（已保存）'), '本次观察UTC：' + v.observed_at, '这位学生当前待反馈：' + v.total + '条 · 每页最多20条'];
export const studentFeedbackTaskLines = (r, z) => ['原课程：' + r.booking, '原发布 v' + r.version + ' · 第' + r.attempt + '次答案 · 当前发布 v' + r.latest_version, '课程开始：' + accountStamp(r.starts_at, z), '课程结束：' + accountStamp(r.ends_at, z), '原提交UTC：' + r.submitted_at, '原课状态：' + (r.status === 'completed' ? '已标记完成' : '已预约，已到计划结束时间')];
