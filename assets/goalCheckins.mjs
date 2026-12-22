// Generated from goalCheckins.ts. Do not edit independently.
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { createLessonCancellationSession } from './lessonCancellationRecoveryRuntime.mjs';
import { goalID, goalClone, goalSame } from './learningGoalsProtocol.mjs';
import { blankCheckin, checkinForm, parseCheckinRecord, parseCheckinContract, parseCheckinPage, parseCheckinReceipt } from './goalCheckinProtocol.mjs';
export function createGoalCheckins(options = {}) {
    const { config, actor, backendOrigin, goal } = options;
    let alive = true, flight = false, generation = 0, frame = 0, cap, identity = null, off = () => { }, unlisten = () => { }, known = null, knownResult = null, retirement = null;
    let stage = null, before = null, stack = [];
    const blank = () => ({ enabled: false, busy: flight, frame: ++frame, ready: false, page: 1, list: null, draft: null, review: null, pending: null, receipt: null, error: '', notice: '' });
    let s = blank();
    const allowed = () => { try {
        return alive && config?.enabled === true && config.environment === 'isolated' && goalID(actor) && goalID(goal) && options.actor === actor && options.goal === goal && options.config === config && options.backendOrigin === backendOrigin && cancellationBackend(backendOrigin) === backendOrigin && (options.active?.() ?? true) === true && (options.visible?.() ?? true) === true;
    }
    catch {
        return false;
    } };
    const wipe = () => { generation++; stage = null; before = null; stack = []; s = blank(); }, emit = () => { try {
        options.onChange?.(api.state);
    }
    catch { } }, invalidate = () => { wipe(); emit(); };
    const sync = async (io, check) => { const raw = await io.get(); check(); const r = raw === null ? null : parseCheckinRecord(raw, actor, backendOrigin); if (known && !goalSame(known, r))
        throw Error('checkin_storage_changed'); known = r; return r; };
    const args = (r) => ({ p_user: actor, p_request: r.request, p_goal: r.goal, p_source_version: r.source_version });
    const original = async (r, call) => { const value = parseCheckinReceipt(await call('my_goal_checkin_request', args(r)), r); if (knownResult && (!value.found || !goalSame(value, knownResult)))
        throw Error('invalid_checkin_response'); if (value.found)
        knownResult = goalClone(value); return value; };
    const current = async (call) => parseCheckinPage(await call('my_goal_checkins', { p_user: actor, p_goal: goal, p_before_time: null, p_before_id: null }), actor, goal, null).current;
    async function work(fn) {
        if (!allowed() || !identity || flight)
            return;
        const g = generation;
        flight = true;
        stage = null;
        s.review = null;
        s.error = '';
        frame++;
        emit();
        try {
            const patch = await cap.journal.run(async (io) => { const check = () => { if (!allowed() || g !== generation)
                throw Error('inactive'); }; check(); const who = await identity.session(); check(); if (who.actor !== actor || !identity.sessionCurrent(who))
                throw Error('forbidden'); const checkSession = () => { check(); if (!identity.sessionCurrent(who))
                throw Error('forbidden'); }; const call = async (name, a) => { checkSession(); const v = await cap.send(name, a, { actor: who.actor, token: who.token }); checkSession(); return v; }; parseCheckinContract(await call('goal_checkins_contract', {})); checkSession(); const patch = await fn(io, call, checkSession, who); checkSession(); return patch; });
            if (allowed() && g === generation)
                s = { ...s, ...patch, pending: goalClone(known), error: patch.error ?? '' };
        }
        catch (e) {
            if (allowed() && g === generation) {
                s.error = ['checkin_storage_changed', 'checkin_storage_invalid', 'goal_busy_elsewhere', 'checkin_changed', 'goal_archived', 'invalid_checkin_form', 'checkin_review_expired', 'invalid_checkin_response'].includes(e.message) ? e.message : known ? 'checkin_request_unknown' : 'checkin_unavailable';
                s.pending = goalClone(known);
                s.review = null;
            }
        }
        finally {
            flight = false;
            frame++;
            if (alive)
                emit();
        }
    }
    const guard = (expected) => allowed() && !!identity && !flight && expected === frame;
    const api = { get state() { if (!allowed())
            wipe(); return goalClone({ ...s, enabled: allowed() && !!identity, busy: flight, frame }); }, invalidate,
        async load(direction = 'refresh', expected = frame) { if (!guard(expected) || !['refresh', 'next', 'back'].includes(direction))
            return; let cursor = null; if (direction === 'next') {
            if (!s.list?.next)
                return;
            cursor = goalClone(s.list.next);
        }
        else if (direction === 'back') {
            if (!stack.length)
                return;
            cursor = stack.at(-1);
        } const old = before; await work(async (io, call, check) => { await sync(io, check); const list = parseCheckinPage(await call('my_goal_checkins', { p_user: actor, p_goal: goal, p_before_time: cursor?.created_at ?? null, p_before_id: cursor?.id ?? null }), actor, goal, cursor); check(); if (direction === 'next')
            stack.push(old);
        else if (direction === 'back')
            stack.pop();
        else
            stack = []; before = cursor; return { list, page: stack.length + 1, ready: true, draft: s.draft ?? blankCheckin(), notice: '列表为当前观察；每条回顾引用当时原目标版本，不替换草稿。' }; }); },
        edit(field, value, expected = frame) { if (!guard(expected) || !s.ready || known || !s.draft || s.list?.current.status === 'archived' || !['on_day', 'achieved', 'challenge', 'next_step'].includes(field) || typeof value !== 'string' || value.length > 1100)
            return; stage = null; s.draft = { ...s.draft, [field]: value }; s.review = null; s.error = ''; frame++; emit(); },
        newDraft(expected = frame) { if (!guard(expected) || !s.ready || known)
            return; stage = null; s.draft = blankCheckin(); s.review = null; s.error = ''; s.notice = '已明确清空页面草稿；原回顾记录保留。'; frame++; emit(); },
        async review(expected = frame) { if (!guard(expected) || !s.ready || known || !s.draft || !s.list)
            return; let form; try {
            form = checkinForm(s.draft);
        }
        catch {
            s.error = 'invalid_checkin_form';
            frame++;
            emit();
            return;
        } const source = goalClone(s.list.current); await work(async (io, call, check, who) => { await sync(io, check); if (known)
            throw Error('checkin_storage_changed'); const latest = await current(call); if (!goalSame(latest, source))
            throw Error('checkin_changed'); if (source.status === 'archived')
            throw Error('goal_archived'); stage = { form, source, token: who.token, expires: performance.now() + 45000 }; return { review: goalClone(form), notice: '仅核对，尚未生成编号或保存；45秒内明确确认。' }; }); },
        cancelReview(expected = frame) { if (!guard(expected))
            return; stage = null; s.review = null; frame++; emit(); },
        async confirm(expected = frame) { if (!guard(expected) || !stage)
            return; const reviewed = stage; stage = null; await work(async (io, call, check, who) => { if (who.token !== reviewed.token || performance.now() >= reviewed.expires)
            throw Error('checkin_review_expired'); await sync(io, check); if (known)
            throw Error('checkin_storage_changed'); if (!goalSame(await current(call), reviewed.source))
            throw Error('checkin_changed'); check(); if (performance.now() >= reviewed.expires)
            throw Error('checkin_review_expired'); known = parseCheckinRecord({ version: 1, actor, backend: backendOrigin, goal, request: cap.uuid(), source_version: reviewed.source.version }, actor, backendOrigin); await io.put(known); check(); if (!goalSame(await io.get(), known))
            throw Error('checkin_storage_changed'); check(); if (performance.now() >= reviewed.expires)
            throw Error('checkin_review_expired'); if (!goalSame(await io.get(), known))
            throw Error('checkin_storage_changed'); check(); if (performance.now() >= reviewed.expires)
            throw Error('checkin_review_expired'); const result = parseCheckinReceipt(await call('add_goal_checkin', { ...args(known), p_form: reviewed.form }), known); if (!result.found)
            throw Error('invalid_checkin_response'); const data = result.receipt.data; if (data && (!goalSame(checkinForm({ on_day: data.on_day, achieved: data.achieved, challenge: data.challenge, next_step: data.next_step }), reviewed.form) || !goalSame(data.source, reviewed.source)))
            throw Error('invalid_checkin_response'); knownResult = goalClone(result); return { receipt: result, notice: '原请求结果已登记；不改变目标状态。核实清理本机记录后，可明确新建空白回顾。' }; }); },
        async query(expected = frame) { if (!guard(expected))
            return; await work(async (io, call, check) => { let slot, unreadable = false; try {
            slot = await io.get();
        }
        catch (e) {
            check();
            if (!known)
                throw e;
            unreadable = true;
        } check(); if (!unreadable && slot === null && retirement && known && goalSame(known, retirement.record)) {
            const receipt = await original(known, call);
            if (!goalSame(receipt, retirement.receipt))
                throw Error('invalid_checkin_response');
            known = null;
            knownResult = null;
            retirement = null;
            return { receipt: null, ready: false, notice: '已核实原结果及空槽，本机清理完成。' };
        } if (known && (unreadable || !goalSame(slot, known)))
            return { receipt: await original(known, call), error: 'checkin_storage_changed', notice: '仅只读核对已知原请求；本机槽异常，未重建/覆盖/清理，不能新写。' }; known = slot === null ? null : parseCheckinRecord(slot, actor, backendOrigin); if (!known)
            return { receipt: null, notice: '没有本机请求记录，不代表任何历史请求成功或失败。' }; return { receipt: await original(known, call), notice: '仅核对原请求；暂未找到不代表未执行，不自动重发。' }; }); },
        async closeMissing(expected = frame) { if (!guard(expected) || !known || s.receipt?.found !== false)
            return; await work(async (io, call, check) => { await sync(io, check); if (!known)
            throw Error('checkin_storage_changed'); let receipt = await original(known, call); if (!receipt.found)
            receipt = parseCheckinReceipt(await call('close_goal_checkin_request', args(known)), known); if (!receipt.found)
            throw Error('invalid_checkin_response'); knownResult = goalClone(receipt); return { receipt, notice: receipt.receipt.outcome === 'cancelled' ? '未登记原请求已关闭，迟到原请求不会执行。' : '原请求已经登记，返回原结果；没有撤销回顾。' }; }); },
        async clearRecord(expected = frame) { if (!guard(expected) || !known || !s.receipt?.found)
            return; await work(async (io, call, check) => { await sync(io, check); if (!known)
            throw Error('checkin_storage_changed'); const receipt = await original(known, call); if (!receipt.found)
            throw Error('invalid_checkin_response'); if (!goalSame(await io.get(), known))
            throw Error('checkin_storage_changed'); check(); retirement = { record: goalClone(known), receipt: goalClone(receipt) }; await io.remove(); check(); if (await io.get() !== null)
            throw Error('checkin_storage_changed'); check(); known = null; knownResult = null; retirement = null; return { receipt: null, ready: false, notice: '只清理本机请求，原回顾和目标版本仍保留。请重读后新建空白回顾。' }; }); },
        close() { if (!alive)
            return; alive = false; wipe(); off(); unlisten(); identity?.close(); } };
    if (!allowed())
        return api;
    try {
        cap = options.resolve();
        if (!cap?.journal || typeof cap.send !== 'function' || typeof cap.uuid !== 'function')
            throw Error();
        identity = createLessonCancellationSession(cap.auth, allowed);
        cap.bindInvalidation?.(() => identity.invalidate());
        cap.bindSessionCurrent?.((who) => allowed() && identity.sessionCurrent(who));
        off = identity.subscribe(invalidate);
        unlisten = options.subscribeVisibility?.(() => { identity.invalidate(); invalidate(); }) ?? (() => { });
    }
    catch {
        identity?.close();
        identity = null;
    }
    return api;
}
export const checkinDirty = (s) => !!s.review || !!s.draft && !goalSame(s.draft, blankCheckin());
export const checkinDisclaimer = '阶段回顾仅本人填写，日期为本人选择，登记时间另列。不是测评、标准化成绩、能力等级或教师评价；不更改目标状态、课程、出勤、资金或发送提醒。每次追加保留原记录，补充或更正请另写一条。草稿仅当前页面，本机请求仅保存编号。';
export const checkinLines = (r) => ['本人阶段回顾 · ' + r.on_day, '练习与收获：' + r.achieved, '仍有困难：' + (r.challenge || '未填写'), '下一步：' + (r.next_step || '未填写'), '登记时间（UTC）：' + r.created_at, '当时目标 v' + r.source_version + ' · ' + r.source.language + ' · ' + r.source.level + '（自报）', r.source.goal];
export const checkinError = (e) => ({ invalid_checkin_form: '请选择2000—2100年有效日期，填写1—500字练习与收获，困难与下一步各最多500字。', goal_changed: '目标已变化；草稿保留，请重新读取后再次核对。', request_unavailable: '原请求编号不可用；请保留原编号并手动核对。', checkin_changed: '目标已变化；草稿保留，请重新读取后再次核对。', goal_archived: '目标已归档，仅可查看原阶段回顾。', checkin_review_expired: '核对已过期，请重新核对；尚未提交。', checkin_request_unknown: '原请求结果尚未核实，请手动核对，不会自动重发。', checkin_storage_changed: '本机请求已变化，停止新操作，请核对原请求。', checkin_storage_invalid: '本机请求无法核验，保存不可用。', goal_busy_elsewhere: '同账户仍有阶段回顾请求在执行，请稍后手动核对。', invalid_checkin_response: '返回内容无法核验，保留原请求并手动核对。' }[e] ?? '阶段回顾服务暂不可用，请手动重读。');
