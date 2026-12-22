// Generated from notificationArchive.ts. Do not edit independently.
import { goalClone, goalExact, goalID, goalSame } from './learningGoalsProtocol.mjs';
import { historyStamp } from './accountHistory.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
export const archiveKinds = ['all', 'message', 'support', 'lesson', 'payment', 'payment_event', 'classroom'];
export const archiveContract = { version: 1, page_size: 20, list: 'my_notification_archive', detail: 'my_notification_archive_notice', kinds: archiveKinds, scope: 'owner', readonly: true, mark_read: false, external_notifications: false };
const fail = () => { throw Error('invalid_notification_archive'); };
const sameFields = (a, b) => a === null && b === null || a !== null && b !== null && typeof a === 'object' && typeof b === 'object' && goalExact(a, Object.keys(b)) && Object.keys(b).every(k => a[k] === b[k]);
const stamp = (v) => { historyStamp(v); if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/.test(v))
    fail(); };
const cursor = (v) => { if (!goalExact(v, ['created_at', 'id']) || !goalID(v.id))
    fail(); stamp(v.created_at); };
export function parseArchivedNotice(v) {
    if (!goalExact(v, ['id', 'kind', 'body', 'peer_id', 'created_at', 'read_at']) || !goalID(v.id) || !archiveKinds.slice(1).includes(v.kind) || typeof v.body !== 'string' || !v.body.trim() || Array.from(v.body).length > 4000 || v.peer_id !== null && !goalID(v.peer_id))
        fail();
    stamp(v.created_at);
    if (v.read_at !== null)
        stamp(v.read_at);
    return goalClone(v);
}
export function parseArchivePage(v, actor, kind, unread, before) {
    if (!goalID(actor) || !archiveKinds.includes(kind) || typeof unread !== 'boolean' || !goalExact(v, ['version', 'actor', 'kind', 'unread', 'observed_at', 'before', 'items', 'next']) || v.version !== 1 || v.actor !== actor || v.kind !== kind || v.unread !== unread || !sameFields(v.before, before) || !Array.isArray(v.items) || v.items.length > 20)
        fail();
    stamp(v.observed_at);
    if (before)
        cursor(before);
    let prior = before;
    const seen = new Set();
    const items = v.items.map((raw) => { const r = parseArchivedNotice(raw); if (seen.has(r.id) || kind !== 'all' && r.kind !== kind || unread && r.read_at !== null || prior && !(r.created_at < prior.created_at || r.created_at === prior.created_at && r.id < prior.id))
        fail(); prior = r; seen.add(r.id); return r; });
    if (v.next !== null) {
        cursor(v.next);
        const r = items[19];
        if (!r || !sameFields(v.next, { created_at: r.created_at, id: r.id }))
            fail();
    }
    return goalClone({ ...v, items });
}
export function parseArchiveDetail(v, actor, id) {
    if (!goalExact(v, ['version', 'actor', 'id', 'observed_at', 'notice']) || v.version !== 1 || v.actor !== actor || v.id !== id)
        fail();
    stamp(v.observed_at);
    const notice = v.notice === null ? null : parseArchivedNotice(v.notice);
    if (notice && notice.id !== id)
        fail();
    return notice;
}
export const archiveKindNames = { all: '全部种类', message: '课程消息', support: '客服动态', lesson: '课程动态', payment: '支付入账', payment_event: '支付事件', classroom: '课堂观测' };
export const archiveLimits = '这里读取本人全部已有站内通知，每页最多20条，可按种类或未读状态查找。每页重新核对当前记录；翻页期间新增或已读变化可能改变集合，刷新从第一页开始，不是冻结快照。读取不会标记已读。邮件、短信和系统推送未接通；通知正文不证明支付到账、退款、实际出勤或教师结算，须另核原记录。';
export function archivedTarget(r) {
    const names = { lesson: ['lessonNotice', '核对原课程通知'], payment: ['paymentNotice', '核对原支付通知'], payment_event: ['paymentEventNotice', '核对原支付事件通知'], classroom: ['classroomNotice', '核对原课堂观测通知'] };
    if (names[r.kind])
        return { name: names[r.kind][0], id: r.id, label: names[r.kind][1] };
    // Messages are the current pair conversation; support opens the owned list,
    // never a guessed message/ticket identifier extracted from the body.
    if (r.kind === 'message' && r.peer_id)
        return { name: 'messages', id: r.peer_id, label: '打开当前双方会话' };
    if (r.kind === 'support')
        return { name: 'supportTickets', id: '', label: '查看本人工单列表' };
    return null;
}
export function createNotificationArchive(o) {
    const actor = o.actor, client = o.resolve(), auth = client?.auth, getSession = auth?.getSession, onAuthStateChange = auth?.onAuthStateChange, rpcMethod = client?.rpc;
    let alive = true, serial = 0, frame = 0, busy = false, value = null, error = '', history = [];
    const bound = () => { try {
        return alive && o.actor === actor && goalID(actor) && o.active() === true && o.visible() === true && o.resolve() === client && client.auth === auth && auth?.getSession === getSession && auth?.onAuthStateChange === onAuthStateChange && client.rpc === rpcMethod && typeof getSession === 'function' && typeof onAuthStateChange === 'function' && typeof rpcMethod === 'function';
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; frame++; value = null; history = []; error = ''; }, emit = () => { frame++; if (alive)
        o.onChange?.(); };
    const session = typeof getSession === 'function' && typeof onAuthStateChange === 'function' ? createProfileProposalSession(auth, bound) : null, off = session?.subscribe(() => { wipe(); emit(); }) ?? (() => { });
    const valid = (f) => bound() && !busy && f === frame;
    async function run(f, name, args, apply) {
        if (!valid(f))
            return null;
        const n = serial;
        let who = null, result, ok = false;
        busy = true;
        value = null;
        error = '';
        emit();
        const guard = () => { if (!bound() || serial !== n || who && !session?.sessionCurrent(who))
            throw Error('archive_revoked'); };
        const identity = async () => { guard(); const next = await session.session(); guard(); if (next.actor !== actor || !session?.sessionCurrent(next) || who && !goalSame(who, next))
            throw Error('archive_identity'); return next; };
        const rpc = async (endpoint, params) => { await identity(); guard(); const r = await rpcMethod.call(client, endpoint, params); guard(); if (r?.error)
            throw Error('archive_read'); const raw = goalClone(r?.data); await identity(); guard(); return raw; };
        try {
            who = await identity();
            const c = await rpc('notification_archive_contract', {});
            if (!goalExact(c, Object.keys(archiveContract)) || Object.keys(archiveContract).some(k => !goalSame(c[k], archiveContract[k])))
                fail();
            result = apply(await rpc(name, args), who);
            guard();
            ok = true;
        }
        catch {
            if (n === serial) {
                value = null;
                history = [];
                error = 'notification_archive_unconfirmed';
            }
        }
        finally {
            busy = false;
            emit();
            o.onSettled?.();
        }
        return ok && who && bound() && n === serial && session?.sessionCurrent(who) && !busy && !error ? { result: result, who, serial: n } : null;
    }
    return {
        get state() { if (!bound())
            wipe(); return { value: value ? goalClone(value) : null, busy, error, frame, page: history.length + 1 }; },
        async read(kind = 'all', unread = false, f = frame, direction = 'refresh') {
            if (!valid(f) || !archiveKinds.includes(kind) || typeof unread !== 'boolean' || !['refresh', 'next', 'back'].includes(direction))
                return;
            const old = value, oldHistory = [...history];
            let before = null;
            if (direction !== 'refresh' && (old?.kind !== kind || old?.unread !== unread))
                return;
            if (direction === 'next') {
                if (!old?.next)
                    return;
                before = old.next;
            }
            else if (direction === 'back') {
                if (!history.length)
                    return;
                before = history.at(-1);
            }
            await run(f, 'my_notification_archive', { p_user: actor, p_kind: kind, p_unread: unread, p_before: before }, raw => { value = parseArchivePage(raw, actor, kind, unread, before); history = direction === 'next' ? [...oldHistory, old?.before ?? null] : direction === 'back' ? oldHistory.slice(0, -1) : []; });
        },
        async open(id, f, allowed, consume) {
            if (!valid(f) || !goalID(id) || typeof allowed !== 'function' || typeof consume !== 'function' || allowed() !== true)
                return;
            const old = value, row = old?.items.find(r => r.id === id), target = row && archivedTarget(row);
            if (!row || !target)
                return;
            const result = await run(f, 'my_notification_archive_notice', { p_user: actor, p_notice: id }, raw => { const fresh = parseArchiveDetail(raw, actor, id); if (!sameFields(fresh, row) || !sameFields(archivedTarget(fresh), target))
                throw Error('archive_source_changed'); return target; });
            // Real finally has ended. A repaint/close/Auth/flag change may revoke the
            // dispatch; consume once and leave destination authorization independent.
            if (!result || !bound() || result.serial !== serial || !session?.sessionCurrent(result.who) || busy || allowed() !== true)
                return;
            wipe();
            const dispatch = serial;
            emit();
            if (!bound() || serial !== dispatch || busy || !session?.sessionCurrent(result.who) || allowed() !== true)
                return;
            consume(result.result);
        }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); off(); session?.close(); }
    };
}
