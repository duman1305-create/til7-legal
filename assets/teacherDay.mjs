// Generated from teacherDay.ts. Do not edit independently.
import { goalClone, goalExact, goalID } from './learningGoalsProtocol.mjs';
import { historyStamp } from './accountHistory.mjs';
import { validAccountZone, dateKey, accountStamp } from './accountTimezone.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
const fail = () => { throw Error('invalid_teacher_day'); }, integer = (v) => Number.isInteger(v) && v >= 0 && v <= 2147483647;
export function teacherDayDate(v) { try {
    return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && v >= '0001-01-01' && v <= '9999-12-30' && new Date(v + 'T12:00:00Z').toISOString().slice(0, 10) === v;
}
catch {
    return false;
} }
const cursor = (v) => { if (!goalExact(v, ['at', 'id']) || !goalID(v.id))
    fail(); historyStamp(v.at); return v; };
const same = (a, b) => a === null && b === null || a !== null && b !== null && goalExact(a, ['at', 'id']) && a.id === b.id && historyStamp(a.at) === historyStamp(b.at);
const compare = (a, b) => historyStamp(a.at).localeCompare(historyStamp(b.at)) || a.id.localeCompare(b.id);
export function parseTeacherDay(v, actor, day, observation, before) {
    if (!goalID(actor) || !goalExact(v, ['version', 'actor', 'timezone', 'settings_version', 'day', 'observed_at', 'observation', 'before', 'total', 'items', 'next']) || v.version !== 1 || v.actor !== actor || !validAccountZone(v.timezone) || v.settings_version !== null && !goalID(v.settings_version) || !teacherDayDate(v.day) || day !== null && v.day !== day || !integer(v.total) || typeof v.observation !== 'string' || !(/^[a-f0-9]{32}$/).test(v.observation) || observation !== null && v.observation !== observation || !same(v.before, before) || !Array.isArray(v.items) || v.items.length > 20 || v.items.length > v.total)
        fail();
    historyStamp(v.observed_at);
    if (day === null && dateKey(v.observed_at, v.timezone) !== v.day)
        fail();
    if (before)
        cursor(before);
    let prior = before;
    const ids = new Set();
    for (const r of v.items) {
        if (!goalExact(r, ['id', 'student_name', 'starts_at', 'ends_at', 'duration_min', 'status', 'phase', 'held', 'unsettled', 'pending_feedback']) || !goalID(r.id) || ids.has(r.id) || typeof r.student_name !== 'string' || Array.from(r.student_name).length > 200 || ![25, 50].includes(r.duration_min) || !['confirmed', 'completed', 'cancelled_by_student', 'cancelled_late', 'cancelled_by_teacher', 'cancelled_by_admin'].includes(r.status) || typeof r.held !== 'boolean' || typeof r.unsettled !== 'boolean' || !integer(r.pending_feedback))
            fail();
        historyStamp(r.starts_at);
        historyStamp(r.ends_at);
        if (Date.parse(r.ends_at) - Date.parse(r.starts_at) !== r.duration_min * 60000 || dateKey(r.starts_at, v.timezone) !== v.day)
            fail();
        const phase = r.status.startsWith('cancelled') ? 'cancelled' : r.status === 'completed' ? 'completed' : historyStamp(r.ends_at) <= historyStamp(v.observed_at) ? 'ended' : historyStamp(r.starts_at) > historyStamp(v.observed_at) ? 'upcoming' : 'live';
        if (r.phase !== phase || r.unsettled && (r.status !== 'confirmed' || !r.held && phase !== 'ended') || r.pending_feedback > 0 && (!['confirmed', 'completed'].includes(r.status) || historyStamp(r.ends_at) > historyStamp(v.observed_at)))
            fail();
        const next = { at: r.starts_at, id: r.id };
        if (prior && compare(next, prior) <= 0)
            fail();
        ids.add(r.id);
        prior = next;
    }
    if (before === null && (v.items.length !== Math.min(v.total, 20) || (v.next !== null) !== (v.total > 20)))
        fail();
    if (before !== null && !v.items.length)
        fail();
    if (v.next !== null) {
        cursor(v.next);
        const last = v.items[19];
        if (!last || !same(v.next, { at: last.starts_at, id: last.id }) || v.total <= v.items.length)
            fail();
    }
    return goalClone(v);
}
const contract = { version: 1, read: 'my_teacher_day', readonly: true, page_size: 20, scope: 'approved_teacher_account_day', membership: 'local_start_date', feedback: 'original65', hold: 'original85' };
export function createTeacherDay(o) {
    const actor = o.actor, client = o.resolve(), auth = client.auth;
    let alive = true, serial = 0, frame = 0, busy = false, day = '', value = null, error = '', history = [];
    const bound = () => { try {
        return alive && o.actor === actor && goalID(actor) && o.active() === true && o.visible() === true && o.resolve() === client && client.auth === auth;
    }
    catch {
        return false;
    } }, wipe = () => { serial++; value = null; day = ''; history = []; error = ''; }, emit = () => { frame++; if (alive)
        o.onChange?.(); };
    const identity = createProfileProposalSession(auth, bound), off = identity.subscribe(() => { wipe(); emit(); });
    const guard = (n) => { if (!bound() || serial !== n)
        throw Error('teacher_day_revoked'); };
    async function fresh(n, prior) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who) || prior && who.token !== prior.token)
        throw Error('teacher_day_revoked'); return who; }
    async function rpc(name, args, n, initial) { const who = await fresh(n, initial); guard(n); const r = await client.rpc(name, args), e = r?.error; guard(n); if (e) {
        if (['forbidden', 'not_authenticated'].includes(e.message) || ['PGRST301', 'PGRST303', '42501'].includes(e.code) || [401, 403].includes(e.status))
            identity.invalidate();
        throw e;
    } const raw = goalClone(r?.data); guard(n); await fresh(n, who); guard(n); return raw; }
    const current = (f) => bound() && !busy && f === frame;
    return { get state() { if (!bound())
            wipe(); return { value: value ? goalClone(value) : null, busy, day, error, frame, page: history.length + 1 }; }, edit(text, f = frame) { if (!current(f) || typeof text !== 'string' || text.length > 10)
            return; serial++; value = null; history = []; day = text; error = ''; emit(); }, async read(f = frame, direction = 'refresh') { if (!current(f) || !['refresh', 'next', 'back'].includes(direction) || day !== '' && !teacherDayDate(day))
            return; const old = value, oldHistory = [...history], prior = old?.before ?? null; let targetDay = day || null, observation = null, before = null; if (direction === 'next') {
            if (!old?.next)
                return;
            targetDay = old.day;
            observation = old.observation;
            before = old.next;
        }
        else if (direction === 'back') {
            if (!old || !history.length)
                return;
            targetDay = old.day;
            observation = old.observation;
            before = history.at(-1);
        } const n = serial; busy = true; value = null; error = ''; emit(); try {
            const initial = await fresh(n);
            const c = await rpc('teacher_day_contract', {}, n, initial);
            if (!goalExact(c, Object.keys(contract)) || Object.keys(contract).some(k => c[k] !== contract[k]))
                fail();
            const v = parseTeacherDay(await rpc('my_teacher_day', { p_user: actor, p_day: targetDay, p_observation: observation, p_after: before }, n, initial), actor, targetDay, observation, before);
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
                error = e?.message === 'teacher_day_changed' ? 'teacher_day_changed' : 'teacher_day_unconfirmed';
            }
        }
        finally {
            busy = false;
            emit();
            o.onSettled?.();
        } }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); off(); identity.close(); } };
}
export const teacherDayLimits = '按本人账户时区的课程开始日期列出当前所属课程；跨午夜仍归开始日，可明确切换前一日查看。每页最多20节，可继续分页；当前集合、时区或待办变化须从头刷新，不是持久日程快照。待反馈数不证明学生学会、授课完成或收入到账，争议冻结不能在此解除。本页不预约、改约、发布、反馈、入房、完课或结算；后续进入原课原入口重新核验，课堂只打开准备页，不自动连接音视频。';
export const teacherDayLines = (v) => ['账户时区：' + v.timezone + (v.settings_version === null ? '（默认，尚未保存账户设置）' : '（已保存账户设置）'), '所选开始日期：' + v.day, '本次观察UTC：' + v.observed_at, '此日当前课程：' + v.total + '节 · 每页最多20节'];
export const teacherDayRowLines = (r, z) => ['原课程：' + r.id, '学生：' + (r.student_name || '未提供显示名'), '账户时区开始：' + accountStamp(r.starts_at, z), '账户时区结束：' + accountStamp(r.ends_at, z), '开始UTC：' + r.starts_at, '结束UTC：' + r.ends_at, r.duration_min + '分钟 · 课程状态：' + ({ confirmed: '已预约', completed: '已标记完成', cancelled_by_student: '学生已取消', cancelled_late: '学生临近开课取消', cancelled_by_teacher: '教师已取消', cancelled_by_admin: '平台已取消' }[r.status] ?? '未确认') + ' · ' + ({ cancelled: '已取消', completed: '已标记完成', ended: '已到计划结束时间，仍需原课核对', upcoming: '尚未开始', live: '处于计划授课时段' }[r.phase]), '同原课待反馈：' + r.pending_feedback, ...(r.held ? ['此课存在持久争议冻结；本页不能完课、结算或解冻'] : []), ...(r.unsettled ? ['未结算上下文待原课重新核对；不是可提现余额'] : [])];
