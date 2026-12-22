// Generated from lessonOrderCopy.ts. Do not edit independently.
import { goalClone, goalID } from './learningGoalsProtocol.mjs';
import { parseHistoryContract, parseHistoryDetail } from './accountHistory.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
export const orderCopyID = goalID;
const fail = () => { throw Error('order_copy_invalid'); };
export function parseOrderCopy(raw, actor, booking) { if (!goalID(actor) || !goalID(booking))
    fail(); const v = parseHistoryDetail(raw, actor, 'lessons', booking); if (!v.found || !v.record || !['wallet', 'credits'].includes(v.record.kind) || !['confirmed', 'completed', 'cancelled_by_student', 'cancelled_late', 'cancelled_by_teacher', 'cancelled_by_admin'].includes(v.record.status) || v.record.amount.startsWith('-') || Date.parse(v.data.ends_at) - Date.parse(v.data.starts_at) !== v.data.duration_min * 60000)
    fail(); return v; }
export const orderCopyDisclaimer = '这是当前本人原课程已有账户记录的JSON副本，仅用于自行核对。原课程金额、钱包流水和课次使用各自列示，不相加为消费或退款总额；课次恢复标记不保证当前余额、有效期或可预约。本次未返回本人关联记录不证明从未扣费或返还。状态及时段是当前观察，并非购买时冻结快照。不是支付商/银行到账凭证、正式收据、发票或完整操作审计，不发起退款、补账、付款或结算。超过源接口100笔上限时拒绝生成，不截断为完整记录。保存的私人副本由本人保管，账户内撤销访问不能收回已保存文件。';
export function orderCopyFile(raw) { const v = parseOrderCopy(raw, raw.actor, raw.id), r = v.record, d = v.data; const payload = { format: 'til7-student-course-account-copy', version: 1, scope: 'student_owned_current_course_projection', source_rpc: 'my_account_history_detail', actor: v.actor, booking_id: v.id, currency: 'CNY', limitations: orderCopyDisclaimer, record: { created_at: r.created_at, recorded_amount_cny: r.amount, pay_mode: r.kind, status: r.status }, course: { starts_at: d.starts_at, ends_at: d.ends_at, duration_min: d.duration_min, credits_used: d.credits_used }, wallet_events: d.wallet_events, credit_uses: d.credit_uses }; const text = JSON.stringify(payload, null, 2) + '\n'; orderCopyBytes(text); return { text, filename: 'til7-course-account-' + v.id + '.json' }; }
// Bounded scalar UTF8 for Native and the same JSON download; no TextEncoder/Buffer requirement.
export function orderCopyBytes(s) { if (typeof s !== 'string' || s.length > 131072 || !s.startsWith('{\n') || !s.endsWith('}\n'))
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
} if (out.length > 262144)
    fail(); return new Uint8Array(out); }
export const orderCopySame = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const orderCopyLines = (v) => ['原课程：' + v.id, '原记录状态：' + v.record.status, '支付模式：' + v.record.kind, '原课程记录金额（CNY，不与流水相加）：' + v.record.amount, '开始UTC：' + v.data.starts_at, '结束UTC：' + v.data.ends_at, '已记录使用课次：' + v.data.credits_used, '原钱包流水：' + v.data.wallet_events.length + '笔', '原课次使用/恢复：' + v.data.credit_uses.length + '笔', ...v.data.wallet_events.map((e) => '钱包原流水 ' + e.id + ' · ' + e.kind + ' · CNY ' + e.amount + ' · UTC ' + e.created_at), ...v.data.credit_uses.map((u) => '原课包 ' + u.order_id + ' · 原批次 ' + u.batch_id + ' · ' + u.credits + '课次 · 原单价 ' + u.unit_value + ' · 恢复UTC ' + (u.restored_at ?? '未记录恢复'))];
export function createLessonOrderCopy(o) {
    const actor = o.actor, booking = o.booking, client = o.resolve(), auth = client.auth;
    let alive = true, serial = 0, frame = 0, busy = false, value = null, error = '', grant = null;
    const bound = () => { try {
        return alive && o.actor === actor && o.booking === booking && o.active() && o.visible() && goalID(actor) && goalID(booking) && o.resolve() === client && client.auth === auth;
    }
    catch {
        return false;
    } }, wipe = () => { serial++; value = null; error = ''; grant = null; }, emit = () => { frame++; if (alive)
        o.onChange?.(); };
    const identity = createProfileProposalSession(auth, bound), off = identity.subscribe(() => { wipe(); emit(); });
    const guard = (n) => { if (n !== serial || !bound())
        throw Error('order_copy_scope_changed'); };
    async function fresh(n, prior) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who) || prior && who.token !== prior.token)
        throw Error('order_copy_scope_changed'); return who; }
    async function rpc(name, args, n) { const who = await fresh(n); guard(n); const r = await client.rpc(name, args), e = r?.error, raw = goalClone(r?.data); guard(n); if (e) {
        if (['forbidden', 'not_authenticated'].includes(e.message) || ['PGRST301', 'PGRST303', '42501'].includes(e.code) || [401, 403].includes(e.status))
            identity.invalidate();
        throw e;
    } await fresh(n, who); guard(n); return raw; }
    async function source(n) { parseHistoryContract(await rpc('account_history_contract', {}, n)); guard(n); const v = parseOrderCopy(await rpc('my_account_history_detail', { p_user: actor, p_source: 'lessons', p_id: booking }, n), actor, booking); guard(n); return v; }
    const current = (f) => bound() && !busy && f === frame;
    async function run(fn) { const n = serial; busy = true; value = null; grant = null; error = ''; emit(); try {
        await fn(n);
        guard(n);
    }
    catch (e) {
        if (n === serial) {
            value = null;
            grant = null;
            error = e?.message === 'order_copy_source_changed' ? 'order_copy_source_changed' : 'order_copy_unconfirmed';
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
            return null; const expected = parseOrderCopy(target, actor, booking); let data = null; await run(async (n) => { const v = await source(n); guard(n); if (!orderCopySame(v, expected))
            throw Error('order_copy_source_changed'); const who = await fresh(n); guard(n); value = v; data = orderCopyFile(v); grant = { data, who, serial: n }; }); if (!bound() || !data || !grant || grant.data !== data)
            return null; return { ...data, frame }; }, take(data) { const g = grant; if (!g || !current(data.frame) || g.serial !== serial || g.data.text !== data.text || g.data.filename !== data.filename || !identity.sessionCurrent(g.who))
            return false; grant = null; return true; }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); off(); identity.close(); } };
}
