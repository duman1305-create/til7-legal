// Generated from teacherUnsettled.ts. Do not edit independently.
import { goalClone, goalExact, goalID, goalSame } from './learningGoalsProtocol.mjs';
import { historyStamp } from './accountHistory.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
export const unsettledFilters = ['all', 'pending', 'held'];
const fail = () => { throw Error('invalid_unsettled_source'); }, statuses = ['confirmed', 'completed', 'cancelled_by_student', 'cancelled_late', 'cancelled_by_teacher', 'cancelled_by_admin'];
const cursor = (v) => { if (!goalExact(v, ['created_at', 'id']) || !goalID(v.id))
    fail(); historyStamp(v.created_at); return v; };
const older = (a, b) => historyStamp(a.created_at) < historyStamp(b.created_at) || historyStamp(a.created_at) === historyStamp(b.created_at) && a.id < b.id;
export function parseUnsettledCourse(v, observed) {
    if (!goalExact(v, ['id', 'student_name', 'created_at', 'starts_at', 'ends_at', 'duration_min', 'status', 'pay_mode', 'settled_at', 'teacher_price', 'held', 'phase', 'category']) || !goalID(v.id) || typeof v.student_name !== 'string' || Array.from(v.student_name).length > 200 || ![25, 50].includes(v.duration_min) || !statuses.includes(v.status) || !['wallet', 'credits'].includes(v.pay_mode) || typeof v.teacher_price !== 'string' || !/^\d{1,10}\.\d{2}$/.test(v.teacher_price) || typeof v.held !== 'boolean')
        fail();
    historyStamp(v.created_at);
    const start = historyStamp(v.starts_at), end = historyStamp(v.ends_at), now = historyStamp(observed);
    if (end <= start)
        fail();
    if (v.settled_at !== null)
        historyStamp(v.settled_at);
    const phase = end <= now ? 'ended' : 'not_ended', category = v.status === 'confirmed' && v.settled_at === null ? (v.held ? 'held' : phase === 'ended' ? 'pending' : 'other') : 'other';
    if (v.phase !== phase || v.category !== category)
        fail();
    return goalClone(v);
}
export function parseUnsettledPage(v, actor, filter, before) {
    if (!goalExact(v, ['version', 'actor', 'filter', 'observed_at', 'before', 'items', 'next']) || v.version !== 1 || v.actor !== actor || v.filter !== filter || !goalSame(v.before, before) || !Array.isArray(v.items) || v.items.length > 20)
        fail();
    historyStamp(v.observed_at);
    if (before)
        cursor(before);
    const items = v.items.map((r) => parseUnsettledCourse(r, v.observed_at));
    let prior = before;
    const seen = new Set();
    for (const r of items) {
        if (r.category === 'other' || filter !== 'all' && r.category !== filter || seen.has(r.id) || prior && !older(r, prior))
            fail();
        seen.add(r.id);
        prior = r;
    }
    if (v.next !== null) {
        cursor(v.next);
        const last = items[19];
        if (!last || v.next.id !== last.id || historyStamp(v.next.created_at) !== historyStamp(last.created_at))
            fail();
    }
    return goalClone({ ...v, items });
}
export function parseUnsettledDetail(v, actor, id) { if (!goalExact(v, ['version', 'actor', 'booking', 'observed_at', 'course']) || v.version !== 1 || v.actor !== actor || v.booking !== id)
    fail(); historyStamp(v.observed_at); const course = v.course === null ? null : parseUnsettledCourse(v.course, v.observed_at); if (course && course.id !== id)
    fail(); return goalClone({ ...v, course }); }
export function parseUnsettledContract(v) { if (!goalExact(v, ['version', 'page_size', 'list', 'detail', 'filters', 'readonly', 'withdrawal_enabled', 'projection']) || v.version !== 1 || v.page_size !== 20 || v.list !== 'my_teacher_unsettled' || v.detail !== 'my_teacher_unsettled_course' || !goalSame(v.filters, unsettledFilters) || v.readonly !== true || v.withdrawal_enabled !== false || v.projection !== 'current_teacher')
    fail(); }
export function parseUnsettledExportTarget(v, actor) { if (!goalExact(v, ['page', 'value']) || !Number.isInteger(v.page) || v.page < 1 || v.page > 99999 || !unsettledFilters.includes(v.value?.filter) || (v.page === 1) !== (v.value?.before === null))
    fail(); return { page: v.page, value: parseUnsettledPage(v.value, actor, v.value.filter, v.value.before) }; }
export function unsettledCSV(t) {
    const { page, value: v } = parseUnsettledExportTarget(t, t.value.actor), q = (s, force = false) => '"' + ((force || /^[\s\u0000-\u001f]*[=+@-]/.test(s) ? "'" : '') + s).replace(/"/g, '""') + '"';
    const cols = ['scope', 'page_number', 'page_has_more', 'observed_utc', 'filter', 'original_course_id_text', 'student_display_name_current', 'category', 'phase', 'status', 'pay_mode', 'starts_utc', 'ends_utc', 'original_teacher_quote_cny_text', 'not_recorded_earnings'];
    const text = '\ufeff' + [cols.join(','), ...v.items.map(r => [q('current_page_only'), q(String(page)), q(String(v.next !== null)), q(v.observed_at), q(v.filter), q(r.id, true), q(r.student_name, true), q(r.category), q(r.phase), q(r.status), q(r.pay_mode), q(r.starts_at), q(r.ends_at), q(r.teacher_price, true), q('true')].join(','))].join('\r\n') + '\r\n';
    unsettledCSVBytes(text);
    return { filename: 'til7-teacher-unsettled-' + v.filter + '-page-' + page + '.csv', text };
}
// Bounded scalar UTF8 shared by the Native file and browser download, without TextEncoder.
export function unsettledCSVBytes(s) { if (typeof s !== 'string' || s.length > 100000 || !s.startsWith('\ufeffscope,page_number,page_has_more,observed_utc,filter,') || !s.endsWith('\r\n'))
    fail(); const a = []; for (const c of s) {
    const n = c.codePointAt(0);
    if (n === 0 || n >= 0xd800 && n <= 0xdfff)
        fail();
    if (n < 128)
        a.push(n);
    else if (n < 2048)
        a.push(192 | n >> 6, 128 | n & 63);
    else if (n < 65536)
        a.push(224 | n >> 12, 128 | n >> 6 & 63, 128 | n & 63);
    else
        a.push(240 | n >> 18, 128 | n >> 12 & 63, 128 | n >> 6 & 63, 128 | n & 63);
} return new Uint8Array(a); }
export const unsettledExportLimits = '保存范围仅当前筛选的这一页，最多20条；其他页须分别读取并保存，不是全部明细或历史冻结快照。保留原页观察UTC；保存前重新核对同一筛选与原分页边界，页内内容或后续页标记变化即停止。原约定课酬未入账，不与课酬账本、付款记录或已结算课程相加。私人副本由本人保管，账户撤销访问不能收回已保存文件。';
export function createTeacherUnsettled(o) {
    const actor = o.actor, booking = o.booking, client = o.resolve(), auth = client.auth, getSession = auth?.getSession, onAuthStateChange = auth?.onAuthStateChange;
    let grant = null;
    let alive = true, serial = 0, frame = 0, busy = false, page = null, detail = null, filter = 'all', error = '', history = [];
    const bound = () => { try {
        return alive && o.actor === actor && o.booking === booking && goalID(actor) && (booking === undefined || goalID(booking)) && o.active() && o.visible() && o.resolve() === client && client.auth === auth && auth.getSession === getSession && auth.onAuthStateChange === onAuthStateChange && typeof auth?.getSession === 'function' && typeof auth?.onAuthStateChange === 'function';
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; frame++; page = null; detail = null; history = []; error = ''; grant = null; }, emit = () => { frame++; if (alive)
        o.onChange?.(); }, identitySource = typeof auth?.getSession === 'function' && typeof auth?.onAuthStateChange === 'function' ? createProfileProposalSession(auth, bound) : null, off = identitySource?.subscribe(() => { wipe(); emit(); }) ?? (() => { });
    const identity = async () => { if (!bound())
        throw Error('inactive'); const who = await identitySource.session(); if (!bound() || who.actor !== actor || !identitySource?.sessionCurrent(who))
        throw Error('identity'); return who; };
    const state = () => { if (!bound())
        wipe(); return { page: page ? goalClone(page) : null, detail: detail ? goalClone(detail) : null, filter, busy, frame, error, pageNumber: history.length + 1 }; };
    async function run(f, name, args, apply) { if (!bound() || busy || f !== frame)
        return; const n = serial; busy = true; page = null; detail = null; grant = null; error = ''; emit(); let who = null; const guard = () => bound() && serial === n && (!who || identitySource?.sessionCurrent(who)); try {
        who = await identity();
        if (!guard())
            throw Error();
        const cr = await client.rpc('teacher_unsettled_contract', {}), ce = cr?.error, contract = goalClone(cr?.data);
        if (!guard() || ce)
            throw Error();
        parseUnsettledContract(contract);
        const middle = await identity();
        if (!guard() || !goalSame(middle, who))
            throw Error();
        const r = await client.rpc(name, args), failure = r?.error, raw = goalClone(r?.data);
        if (!guard() || failure)
            throw Error();
        const fresh = await identity();
        if (!guard() || !goalSame(fresh, who))
            throw Error();
        apply(raw, who);
        if (!guard())
            throw Error();
    }
    catch {
        if (n === serial) {
            page = null;
            detail = null;
            history = [];
            error = 'unsettled_unconfirmed';
        }
    }
    finally {
        busy = false;
        emit();
        o.onSettled?.();
    } }
    return { get state() { return state(); }, async read(nextFilter = 'all', f = frame, direction = 'refresh') { if (o.booking !== undefined || !unsettledFilters.includes(nextFilter) || !['refresh', 'next', 'back'].includes(direction) || busy || !bound() || f !== frame)
            return; let before = null; const old = page, oldHistory = [...history]; if (direction === 'next') {
            if (!old?.next || nextFilter !== filter)
                return;
            before = old.next;
        }
        else if (direction === 'back') {
            if (!history.length || nextFilter !== filter)
                return;
            before = history.at(-1);
        } filter = nextFilter; await run(f, 'my_teacher_unsettled', { p_user: o.actor, p_filter: filter, p_before: before }, raw => { const parsed = parseUnsettledPage(raw, o.actor, nextFilter, before); history = direction === 'next' ? [...oldHistory, old?.before ?? null] : direction === 'back' ? oldHistory.slice(0, -1) : []; page = parsed; }); }, async select(id, f = frame) { if (!bound() || busy || f !== frame || !goalID(id) || (o.booking === undefined ? !page?.items.some(r => r.id === id) : o.booking !== id))
            return; await run(f, 'my_teacher_unsettled_course', { p_user: o.actor, p_booking: id }, raw => { detail = parseUnsettledDetail(raw, o.actor, id); history = []; }); }, async readCourse(f = frame) { if (o.booking !== undefined)
            await this.select(o.booking, f); }, exportTarget(f = frame) { if (!bound() || busy || frame !== f || !page || booking !== undefined)
            return null; return { page: history.length + 1, value: goalClone(page) }; }, exportPage(f = frame) { const t = this.exportTarget(f); return t ? unsettledCSV(t) : null; },
        async recheckExport(target, f = frame) {
            if (!bound() || busy || f !== frame || booking !== undefined)
                return null;
            const t = parseUnsettledExportTarget(target, actor), began = serial, restore = goalSame(this.exportTarget(f), t), oldHistory = [...history];
            let result = null;
            await run(f, 'my_teacher_unsettled', { p_user: actor, p_filter: t.value.filter, p_before: t.value.before }, (raw, who) => { const v = parseUnsettledPage(raw, actor, t.value.filter, t.value.before); if (!goalSame({ ...v, observed_at: t.value.observed_at }, t.value))
                throw Error('unsettled_source_changed'); result = { data: unsettledCSV(t), who }; if (restore) {
                page = goalClone(t.value);
                filter = t.value.filter;
                history = oldHistory;
            } });
            if (!bound() || began !== serial || !result || error || busy)
                return null;
            const r = result;
            if (!identitySource?.sessionCurrent(r.who))
                return null;
            grant = { data: r.data, who: r.who, serial: began };
            return { ...r.data, frame };
        }, async openContext(f, open, allowed = () => true) {
            if (!bound() || busy || f !== frame || !detail?.course || typeof open !== 'function' || allowed() !== true)
                return;
            const expected = goalClone(detail.course), began = serial;
            let result = null;
            await run(f, 'my_teacher_unsettled_course', { p_user: actor, p_booking: expected.id }, (raw, who) => { const parsed = parseUnsettledDetail(raw, actor, expected.id); if (!parsed.course || !goalSame(parsed.course, expected))
                throw Error('unsettled_source_changed'); detail = parsed; result = { id: parsed.course.id, who }; });
            if (!result || !bound() || began !== serial || busy || error || allowed() !== true)
                return;
            const verified = result;
            if (!identitySource?.sessionCurrent(verified.who))
                return;
            alive = false;
            wipe();
            off();
            identitySource.close();
            open(verified.id);
        }, takeExport(data) { const g = grant; if (!g || !bound() || busy || data.frame !== frame || g.serial !== serial || data.text !== g.data.text || data.filename !== g.data.filename || !identitySource?.sessionCurrent(g.who))
            return false; grant = null; return true; }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); off(); identitySource?.close(); } };
}
export const unsettledLimits = '这里只读当前属于本人的原课程。已结束未结算课不等于等待学生确认；异议冻结按原课任何持久冻结记录识别，后续确认或关案不解冻。待核对/冻结类原订单约定课酬尚未记入课酬账本，不是应付承诺、可提现余额、银行到账或税务凭证；不与已入账三类来源相加。筛选和每页均读取当时状态，不是冻结历史；未列出不表示已结算。';
export const unsettledCategory = (c) => c.category === 'held' ? '争议冻结未结算' : c.category === 'pending' ? '已结束未结算，待核对' : '当前已不属于未结算筛选';
export function unsettledLines(c) { return ['原课程编号：' + c.id, '当前学生显示姓名：' + c.student_name, '本次分类：' + unsettledCategory(c), (c.category === 'other' ? '原课记录课酬（CNY，请核原收入账本）：' : '原订单约定课酬（CNY，非已入账）：') + c.teacher_price, '课程UTC时段：' + c.starts_at + ' → ' + c.ends_at + ' · ' + c.duration_min + ' min', '当前课程状态 / 支付方式：' + c.status + ' / ' + c.pay_mode, '按本次服务器观察：' + (c.phase === 'ended' ? '已结束' : '尚未结束') + '；原课持久冻结：' + c.held, '当前记账时间UTC：' + (c.settled_at ?? '未记录')]; }
