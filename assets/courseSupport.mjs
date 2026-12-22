// Generated from courseSupport.ts. Do not edit independently.
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { planHistoryStamp } from './reviewPlanHistory.mjs';
import { courseGoalStatus } from './courseGoals.mjs';
import { goalID, goalExact, goalClone } from './learningGoalsProtocol.mjs';
export const supportStatuses = { open: '已收到', waiting: '跟进中', resolved: '已处理', escalated: '待人工升级复核' };
export const supportTemplates = { custom: '自行填写', details: '请补充问题', classroom: '站内课堂准备', refund_review: '取消退款核查' };
export const supportReasons = { none: '不升级', lesson: '课程问题', refund: '退款核查', safety: '安全问题', other: '其他' };
export const supportTemplateText = { custom: '', details: '请补充问题发生时间、具体操作及页面提示。请勿发送密码、验证码、支付卡号或身份证件。', classroom: '请从这节课的原订单进入站内课堂准备页，核对当前状态和设备。课堂准备信息不证明已授课；若仍有问题，请补充具体提示。', refund_review: '已记录取消退款核查问题。请保留原订单，按当前页面核对取消规则和实际结果；本回复不表示已退款或保证退款，需人工核查。' };
export const supportDisclaimer = '平台求助只建立服务记录。不会自动取消、改课、退款、结算或发送外部通知。请勿填写密码、验证码、卡号、证件等敏感信息。升级标记进入人工复核队列，不代表已分派、承诺时限或退款结果。';
const sorted = (v) => Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])])) : v;
const eq = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const integer = (v, min = 0) => Number.isInteger(v) && v >= min && v < 2147483647;
const stamp = (v) => typeof v === 'string' && v.length <= 40 && Number.isFinite(Date.parse(v));
const text = (v, max) => typeof v === 'string' && [...v].length >= 1 && [...v].length <= max && v.trim() === v && /[^\s\u200b\u200c\u200d\ufeff]/u.test(v);
const fail = () => { throw Error('support_invalid_response'); };
const status = (v) => Object.hasOwn(supportStatuses, v);
export function supportOrder(v) { if (!goalExact(v, ['id', 'owner', 'teacher', 'teacher_name', 'starts_at', 'ends_at', 'minutes', 'status', 'pay_mode', 'paid', 'created_at']) || ![v.id, v.owner, v.teacher].every(goalID) || typeof v.teacher_name !== 'string' || v.teacher_name.length > 500 || ![v.starts_at, v.ends_at, v.created_at].every(stamp) || Date.parse(v.ends_at) <= Date.parse(v.starts_at) || ![25, 50].includes(v.minutes) || !['confirmed', 'completed', 'cancelled_by_student', 'cancelled_by_teacher', 'cancelled_late', 'cancelled_by_admin'].includes(v.status) || !['wallet', 'credits'].includes(v.pay_mode) || typeof v.paid !== 'string' || !/^\d+(\.\d{1,2})?$/.test(v.paid))
    fail(); return goalClone(v); }
export function supportOrderLines(v) { return ['原课程：' + v.id, '老师：' + v.teacher_name, '原UTC时段：' + v.starts_at + ' → ' + v.ends_at, '课长：' + v.minutes + '分钟；状态：' + courseGoalStatus(v.status), '原扣款记录：' + v.paid + ' CNY；支付方式：' + v.pay_mode + '（不是银行付款凭证）']; }
function caseRow(v, full = false) { const keys = ['id', 'owner', 'booking', 'subject', 'status', 'version', 'created_at']; if (full)
    keys.push('original', 'changed_at'); if (!goalExact(v, keys) || ![v.id, v.owner, v.booking].every(goalID) || !text(v.subject, 120) || !status(v.status) || !integer(v.version, 1) || !stamp(v.created_at) || full && !stamp(v.changed_at))
    fail(); if (full) {
    const source = supportOrder(v.original);
    if (source.id !== v.booking || source.owner !== v.owner)
        fail();
} return goalClone(v); }
export function parseSupportList(v, actor, operator, filter) { if (!goalExact(v, ['actor', 'operator', 'status', 'items', 'next']) || v.actor !== actor || v.operator !== operator || v.status !== filter || !Array.isArray(v.items) || v.items.length > 20)
    fail(); const seen = new Set(); for (const row of v.items) {
    caseRow(row);
    if (!operator && row.owner !== actor || filter !== 'all' && row.status !== filter || seen.has(row.id))
        fail();
    seen.add(row.id);
} if (v.next !== null && (!goalExact(v.next, ['at', 'id']) || !stamp(v.next.at) || !goalID(v.next.id) || v.items.length !== 20 || v.next.at !== v.items.at(-1).created_at || v.next.id !== v.items.at(-1).id))
    fail(); for (let i = 1; i < v.items.length; i++) {
    const a = v.items[i - 1], b = v.items[i];
    if (planHistoryStamp(a.created_at) < planHistoryStamp(b.created_at) || planHistoryStamp(a.created_at) === planHistoryStamp(b.created_at) && a.id <= b.id)
        fail();
} return goalClone(v); }
export function parseSupportDetail(v, actor, operator, id) { if (!goalExact(v, ['actor', 'operator', 'found', 'case', 'current_order', 'anchor', 'events', 'next']) || v.actor !== actor || v.operator !== operator || typeof v.found !== 'boolean' || !Array.isArray(v.events) || v.events.length > 20)
    fail(); if (!v.found) {
    if (v.case !== null || v.current_order !== null || v.anchor !== null || v.next !== null || v.events.length)
        fail();
    return goalClone(v);
} const c = caseRow(v.case, true); if (c.id !== id || !operator && c.owner !== actor || !integer(v.anchor, 1) || v.anchor > c.version)
    fail(); if (v.current_order !== null) {
    const o = supportOrder(v.current_order);
    if (o.id !== c.booking || o.owner !== c.owner)
        fail();
} let last = v.anchor + 1; for (const e of v.events) {
    if (!goalExact(e, ['version', 'actor', 'role', 'action', 'body', 'status', 'template', 'reason', 'created_at']) || !integer(e.version, 1) || e.version >= last || e.version > v.anchor || !goalID(e.actor) || !['student', 'operator'].includes(e.role) || !['create', 'message', 'reply'].includes(e.action) || !text(e.body, 2000) || !status(e.status) || !Object.hasOwn(supportTemplates, e.template) || !Object.hasOwn(supportReasons, e.reason) || !stamp(e.created_at) || e.role === 'student' && e.actor !== c.owner || e.role === 'operator' && e.action !== 'reply' || e.role === 'student' && e.action === 'reply')
        fail();
    last = e.version;
} if (v.next !== null && (!integer(v.next, 1) || v.events.length !== 20 || v.next !== v.events.at(-1).version))
    fail(); return goalClone(v); }
export function supportStorageKey(actor, backend) { if (!goalID(actor) || cancellationBackend(backend) !== backend)
    throw Error('support_storage_invalid'); return 'til7.course-support.v1:' + encodeURIComponent(backend) + ':' + actor; }
function original(v, actor, backend) { if (!goalExact(v, ['v', 'actor', 'backend', 'request', 'case', 'booking', 'action', 'expected']) || v.v !== 1 || v.actor !== actor || v.backend !== backend || ![v.request, v.case, v.booking].every(goalID) || !['create', 'message', 'reply'].includes(v.action) || !integer(v.expected) || (v.action === 'create') !== (v.expected === 0))
    throw Error('support_storage_invalid'); return goalClone(v); }
export function parseSupportReceipt(v, r) { if (!goalExact(v, ['actor', 'request', 'found', 'receipt']) || v.actor !== r.actor || v.request !== r.request || typeof v.found !== 'boolean')
    fail(); if (!v.found) {
    if (v.receipt !== null)
        fail();
    return goalClone(v);
} const p = v.receipt; if (!goalExact(p, ['case', 'booking', 'action', 'expected', 'outcome', 'code', 'data', 'created_at']) || p.case !== r.case || p.booking !== r.booking || p.action !== r.action || p.expected !== r.expected || !stamp(p.created_at) || !['applied', 'rejected', 'cancelled'].includes(p.outcome))
    fail(); if (p.outcome === 'applied') {
    const d = p.data;
    if (p.code !== 'case_saved' || !goalExact(d, ['case', 'booking', 'version', 'status', 'event_at']) || d.case !== r.case || d.booking !== r.booking || d.version !== r.expected + 1 || !status(d.status) || !stamp(d.event_at))
        fail();
}
else if (p.data !== null || p.outcome === 'cancelled' && p.code !== 'request_cancelled' || p.outcome === 'rejected' && !['case_changed', 'source_changed', 'case_unavailable', 'invalid_case', 'too_many', 'case_exists'].includes(p.code))
    fail(); return goalClone(v); }
export function supportDirty(s) { return !!s.review || !!s.draft && (s.draft.subject !== '' || s.draft.text !== ''); }
const names = ['course_support_contract', 'preview_course_support', 'my_course_support_cases', 'my_course_support_case', 'my_course_support_request', 'change_course_support', 'close_course_support_request'];
export function createCourseSupport(o) {
    const { actor, backend, operator } = o, key = supportStorageKey(actor, backend);
    if (typeof operator !== 'boolean' || o.booking !== undefined && !goalID(o.booking) || o.caseId !== undefined && !goalID(o.caseId) || operator && o.booking)
        throw Error('support_invalid_source');
    let alive = true, flight = false, serial = 0, frame = 0, client, authSource, storage, lease, uuid, bridge, off = () => { }, known = null, knownResult = null, reviewToken = '', expires = 0;
    const blank = () => ({ frame, busy: flight, order: null, list: null, detail: null, draft: null, review: null, pending: null, receipt: null, error: '' });
    let value = blank();
    const same = () => { try {
        const r = o.resolve();
        return alive && o.actor === actor && o.backend === backend && o.operator === operator && o.active() && o.visible() && r.client === client && r.client?.auth === authSource && r.storage === storage && r.lease === lease;
    }
    catch {
        return false;
    } };
    const guard = (n) => { if (n !== serial || !same())
        throw Error('scope_changed'); };
    const apiState = () => { if (client !== undefined && !same()) {
        serial++;
        value = blank();
        value.error = 'scope_changed';
    } return goalClone({ ...value, frame, busy: flight }); };
    const emit = () => { frame++; if (alive)
        try {
            o.onChange(apiState());
        }
        catch { } };
    function invalidate() { serial++; reviewToken = ''; value = blank(); value.error = 'scope_changed'; emit(); }
    async function auth(n) { guard(n); if (!bridge)
        throw Error('scope_changed'); const who = await bridge.session(); guard(n); if (who.actor !== actor || !bridge.sessionCurrent(who))
        throw Error('scope_changed'); return who; }
    async function rpc(name, args, n) { if (!names.includes(name))
        throw Error('support_unavailable'); try {
        const who = await auth(n);
        guard(n);
        if (!bridge.sessionCurrent(who))
            throw Error('scope_changed');
        const r = await client.rpc(name, args);
        guard(n);
        if (!bridge.sessionCurrent(who))
            throw Error('scope_changed');
        if (r?.error)
            throw r.error;
        const data = r?.data;
        guard(n);
        return data;
    }
    catch (e) {
        if (!same() || ['forbidden', 'not_authenticated', 'scope_changed'].includes(e?.message) || ['42501', 'PGRST301', 'PGRST303'].includes(e?.code) || [401, 403].includes(e?.status))
            invalidate();
        throw e;
    } }
    const current = (f) => f === frame && same() && !flight;
    async function run(task) { if (flight || !same())
        return; const n = serial; flight = true; value.error = ''; emit(); try {
        await task(n);
    }
    catch (e) {
        if (n === serial && same()) {
            value.review = null;
            value.error = value.pending ? 'support_request_unknown' : e?.message?.startsWith('support_') ? e.message : 'support_unavailable';
        }
    }
    finally {
        flight = false;
        if (alive)
            emit();
        try {
            o.onSettled?.();
        }
        catch { }
    } }
    async function slot(n, fn) { await auth(n); guard(n); if (!storage || !['getItem', 'setItem', 'removeItem'].every(k => typeof storage[k] === 'function') || typeof lease !== 'function')
        throw Error('support_storage_invalid'); return lease(key, async () => { await auth(n); guard(n); const io = { get: async () => { guard(n); const raw = await storage.getItem(key); guard(n); await auth(n); guard(n); if (raw === null)
            return null; if (typeof raw !== 'string' || raw.length > 2000)
            throw Error('support_storage_invalid'); try {
            return original(JSON.parse(raw), actor, backend);
        }
        catch {
            throw Error('support_storage_invalid');
        } }, put: async (r) => { await auth(n); guard(n); await storage.setItem(key, JSON.stringify(original(r, actor, backend))); guard(n); await auth(n); guard(n); }, remove: async () => { await auth(n); guard(n); await storage.removeItem(key); guard(n); await auth(n); guard(n); } }; return fn(io); }); }
    async function sync(n) { let stored = null, issue = ''; try {
        stored = await slot(n, (io) => io.get());
    }
    catch (e) {
        guard(n);
        if (!known)
            throw e;
        issue = 'support_storage_invalid';
    } guard(n); if (known && (issue || !eq(stored, known))) {
        value.pending = known;
        return { record: known, issue: issue || 'support_storage_changed' };
    } known = known ?? stored; value.pending = known; return { record: known, issue }; }
    const args = (r) => ({ p_user: actor, p_request: r.request, p_case: r.case, p_booking: r.booking, p_action: r.action, p_expected: r.expected });
    async function receipt(name, r, n, form) { const result = parseSupportReceipt(await rpc(name, { ...args(r), ...(form ? { p_form: form } : {}) }, n), r); guard(n); if (knownResult && (!result.found || !eq(knownResult, result)))
        fail(); if (result.found)
        knownResult = goalClone(result); return result; }
    async function contract(n) { const c = await rpc(names[0], {}, n); if (!eq(c, { version: 1, read: names[3], list: names[2], preview: names[1], write: names[5], request: names[4], close_missing: names[6], page_size: 20, templates: 1, automatic_refund: false, external_notification: false }))
        throw Error('support_unavailable'); }
    async function preview(id, n) { const v = await rpc(names[1], { p_user: actor, p_booking: id }, n); if (!goalExact(v, ['actor', 'order']) || v.actor !== actor)
        fail(); const order = v.order === null ? null : supportOrder(v.order); if (order && (order.owner !== actor || order.id !== id))
        fail(); guard(n); return order; }
    async function detail(id, n, anchor = null, before = null) { const v = parseSupportDetail(await rpc(names[3], { p_user: actor, p_case: id, p_operator: operator, p_anchor: anchor, p_before: before }, n), actor, operator, id); if (anchor !== null && v.found && v.anchor !== anchor || before !== null && v.events.some((e) => e.version >= before))
        fail(); guard(n); return v; }
    async function list(n, filter = 'all', cursor = null) { const v = parseSupportList(await rpc(names[2], { p_user: actor, p_operator: operator, p_status: filter, p_before: cursor?.at ?? null, p_id: cursor?.id ?? null }, n), actor, operator, filter); if (cursor && v.items.some((r) => planHistoryStamp(r.created_at) > planHistoryStamp(cursor.at) || planHistoryStamp(r.created_at) === planHistoryStamp(cursor.at) && r.id >= cursor.id))
        fail(); guard(n); return v; }
    const draft = () => ({ subject: '', text: '', status: 'waiting', template: 'custom', reason: 'none' });
    const api = { get state() { return apiState(); }, invalidate,
        async load() { if (flight || !alive)
            return; off(); bridge?.close(); serial++; value = blank(); try {
            const r = o.resolve();
            client = r.client;
            authSource = client.auth;
            storage = r.storage;
            lease = r.lease;
            uuid = r.uuid;
            bridge = createProfileProposalSession(authSource, same);
            off = bridge.subscribe(invalidate);
        }
        catch {
            value.error = 'support_unavailable';
            emit();
            return;
        } await run(async (n) => { await contract(n); guard(n); const p = await sync(n); guard(n); if (o.caseId) {
            const v = await detail(o.caseId, n);
            guard(n);
            value.detail = v;
        }
        else if (o.booking && !operator) {
            const v = await preview(o.booking, n);
            guard(n);
            value.order = v;
        }
        else {
            const v = await list(n);
            guard(n);
            value.list = v;
        } guard(n); value.draft = draft(); value.error = p.issue; }); },
        edit(field, textValue, f = frame) { if (!current(f) || known || value.review || !value.draft || !['subject', 'text', 'status', 'template', 'reason'].includes(field) || typeof textValue !== 'string' || textValue.length > 4001 || !operator && ['status', 'template', 'reason'].includes(field))
            return; if (field === 'template') {
            if (!Object.hasOwn(supportTemplates, textValue))
                return;
            value.draft.text = supportTemplateText[textValue];
        } value.draft = { ...value.draft, [field]: textValue }; emit(); },
        async appendAdvice(advice, orderScope, f = frame) { if (!current(f) || !operator || known || value.review || !value.draft || !value.detail?.found)
            return; const old = goalClone(value.detail), d = goalClone(value.draft); await run(async (n) => { if (typeof advice !== 'string' || !text(advice, 2000) || !['case', 'current', 'confirmed'].includes(orderScope))
            throw Error('support_advice_invalid'); if (d.text.includes(advice))
            throw Error('support_advice_duplicate'); const next = d.text + (d.text ? '\n\n' : '') + advice; if ([...next].length > 2000)
            throw Error('support_advice_too_long'); const v = await detail(old.case.id, n); guard(n); if (!v.found || v.case.version !== old.case.version || !eq(value.draft, d))
            throw Error('support_source_changed'); if (orderScope !== 'case' && (!v.current_order || orderScope === 'confirmed' && v.current_order.status !== 'confirmed'))
            throw Error('support_advice_source'); guard(n); value.detail = v; value.draft = { ...d, text: next }; }); },
        async open(id, f = frame) { if (!current(f) || supportDirty(value) || !goalID(id))
            return; await run(async (n) => { const v = await detail(id, n); guard(n); value.detail = v; value.order = null; value.draft = draft(); }); },
        async page(filter, cursor = null, f = frame) { if (!current(f) || supportDirty(value) || !['all', ...Object.keys(supportStatuses)].includes(filter) || cursor !== null && !eq(cursor, value.list?.next))
            return; await run(async (n) => { const v = await list(n, filter, cursor); guard(n); value.list = v; value.detail = null; value.order = null; value.draft = draft(); }); },
        async older(f = frame) { if (!current(f) || !value.detail?.found || value.detail.next === null)
            return; const d = goalClone(value.detail); await run(async (n) => { const v = await detail(d.case.id, n, d.anchor, d.next); guard(n); if (!v.found)
            throw Error('support_source_changed'); value.detail = v; }); },
        async review(f = frame) { if (!current(f) || known || !value.draft)
            return; const d = goalClone(value.draft), old = goalClone(value.detail), oldOrder = goalClone(value.order); await run(async (n) => { let form, action, booking, id, expected; if (!text(d.text.trim(), 2000))
            throw Error('support_invalid_form'); if (old?.found) {
            const v = await detail(old.case.id, n);
            guard(n);
            if (!v.found || v.case.version !== old.case.version)
                throw Error('support_source_changed');
            id = old.case.id;
            booking = old.case.booking;
            expected = old.case.version;
            action = operator ? 'reply' : 'message';
            const next = operator ? d.status : old.case.status === 'resolved' ? 'open' : old.case.status;
            if (!status(next) || operator && (!['waiting', 'resolved', 'escalated'].includes(next) || !Object.hasOwn(supportTemplates, d.template) || !Object.hasOwn(supportReasons, d.reason) || (next === 'escalated') !== (d.reason !== 'none')))
                throw Error('support_invalid_form');
            form = { text: d.text.trim(), status: next, template: operator ? d.template : 'custom', reason: operator ? d.reason : 'none' };
            value.detail = v;
        }
        else {
            if (operator || !oldOrder || !text(d.subject.trim(), 120))
                throw Error('support_invalid_form');
            const v = await preview(oldOrder.id, n);
            guard(n);
            if (!v || !eq(v, oldOrder))
                throw Error('support_source_changed');
            booking = v.id;
            expected = 0;
            action = 'create';
            form = { source: v, subject: d.subject.trim(), text: d.text.trim() };
            value.order = v;
        } const who = await auth(n); guard(n); reviewToken = who.token; expires = performance.now() + 45000; guard(n); value.review = { form, action, booking, case: id ?? null, expected }; }); },
        cancelReview(f = frame) { if (!current(f))
            return; value.review = null; reviewToken = ''; emit(); },
        async confirm(f = frame) { if (!current(f) || known || !value.review)
            return; const r = goalClone(value.review), token = reviewToken, limit = expires; value.review = null; reviewToken = ''; await run(async (n) => { const who = await auth(n); guard(n); if (who.token !== token || performance.now() >= limit)
            throw Error('support_review_expired'); if (r.action === 'create') {
            const order = await preview(r.booking, n);
            guard(n);
            if (!eq(order, r.form.source))
                throw Error('support_source_changed');
        }
        else {
            const d = await detail(r.case, n);
            guard(n);
            if (!d.found || d.case.booking !== r.booking || d.case.version !== r.expected)
                throw Error('support_source_changed');
        } let p = null; await slot(n, async (io) => { const old = await io.get(); guard(n); if (old) {
            known = old;
            value.pending = old;
            throw Error('support_storage_changed');
        } if (performance.now() >= limit)
            throw Error('support_review_expired'); p = original({ v: 1, actor, backend, request: uuid(), case: r.case ?? uuid(), booking: r.booking, action: r.action, expected: r.expected }, actor, backend); guard(n); known = p; value.pending = p; await io.put(p); guard(n); const stored = await io.get(); guard(n); if (!eq(stored, p))
            throw Error('support_storage_changed'); }); guard(n); if (!p || performance.now() >= limit)
            throw Error('support_review_expired'); const result = await receipt(names[5], p, n, r.form); guard(n); value.receipt = result; value.draft = null; value.order = null; value.detail = null; value.list = null; }); },
        async query(f = frame) { if (!current(f))
            return; await run(async (n) => { await contract(n); guard(n); const p = await sync(n); guard(n); guard(n); value.receipt = null; if (p.record) {
            const result = await receipt(names[4], p.record, n);
            guard(n);
            value.receipt = result;
        } guard(n); value.error = p.issue; }); },
        async closeMissing(f = frame) { if (!current(f) || !value.pending || value.receipt?.found !== false)
            return; const p = goalClone(value.pending); await run(async (n) => { await slot(n, async (io) => { const old = await io.get(); guard(n); if (old !== null && !eq(old, p))
            throw Error('support_storage_changed'); }); guard(n); const result = await receipt(names[6], p, n); guard(n); value.receipt = result; }); },
        async clearRecord(f = frame) { if (!current(f) || !value.pending || !value.receipt?.found)
            return; const p = goalClone(value.pending); await run(async (n) => { const proof = await receipt(names[4], p, n); guard(n); if (!proof.found)
            fail(); await slot(n, async (io) => { const old = await io.get(); guard(n); if (old !== null && !eq(old, p))
            throw Error('support_storage_changed'); if (old !== null) {
            await io.remove();
            guard(n);
        } const stored = await io.get(); guard(n); if (stored !== null)
            throw Error('support_storage_changed'); }); guard(n); known = null; knownResult = null; value.pending = null; value.receipt = null; value.draft = null; value.order = null; value.detail = null; value.list = null; }); },
        async order(f = frame) { if (!current(f) || operator || !value.detail?.found || known)
            return null; const id = value.detail.case.booking, start = serial; let allowed = false; await run(async (n) => { const order = await preview(id, n); guard(n); if (!order)
            throw Error('support_source_changed'); allowed = true; }); return same() && serial === start && allowed ? { id, frame } : null; },
        close() { alive = false; serial++; off(); bridge?.close(); value = blank(); } };
    return api;
}
