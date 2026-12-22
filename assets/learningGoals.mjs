// Generated from learningGoals.ts. Do not edit independently.
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { createLessonCancellationSession } from './lessonCancellationRecoveryRuntime.mjs';
import { goalID, goalClone, goalSame, goalForm, draftGoal, emptyGoalDraft, snapshotDraft, parseGoalRecord, parseGoalsContract, parseGoalsPage, parseGoalDetail, parseGoalReceipt } from './learningGoalsProtocol.mjs';
export function createLearningGoals(options = {}) {
    const { config, actor, backendOrigin } = options;
    let alive = true, flight = false, generation = 0, frame = 0, cap, identity = null, off = () => { }, unlisten = () => { }, known = null, knownResult = null, retirement = null;
    let stage = null, before = null, stack = [];
    const blank = () => ({ enabled: false, busy: flight, frame: ++frame, ready: false, page: 1, list: null, detail: null, draft: null, review: null, pending: null, receipt: null, error: '', notice: '' });
    let s = blank();
    const allowed = () => { try {
        return alive && config?.enabled === true && config.environment === 'isolated' && goalID(actor) && cancellationBackend(backendOrigin) === backendOrigin && options.config === config && options.actor === actor && options.backendOrigin === backendOrigin && (options.active?.() ?? true) === true && (options.visible?.() ?? true) === true;
    }
    catch {
        return false;
    } };
    const wipe = () => { generation++; stage = null; before = null; stack = []; s = blank(); }, emit = () => { try {
        options.onChange?.(api.state);
    }
    catch { } }, invalidate = () => { wipe(); emit(); };
    const sync = async (io, check) => { const raw = await io.get(); check(); const r = raw === null ? null : parseGoalRecord(raw, actor, backendOrigin); if (known && !goalSame(known, r))
        throw Error('goal_storage_changed'); known = r; return r; };
    const original = async (r, call) => { const value = parseGoalReceipt(await call('my_learning_goal_request', args(r)), r); if (knownResult && (!value.found || !goalSame(value, knownResult)))
        throw Error('invalid_goal_response'); if (value.found)
        knownResult = goalClone(value); return value; };
    const args = (r) => ({ p_user: actor, p_request: r.request, p_goal: r.goal, p_action: r.action, p_expected: r.expected });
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
            const patch = await cap.journal.run(async (io) => {
                const check = () => { if (!allowed() || g !== generation)
                    throw Error('inactive'); };
                check();
                const who = await identity.session();
                check();
                if (who.actor !== actor || !identity.sessionCurrent(who))
                    throw Error('forbidden');
                const checkSession = () => { check(); if (!identity.sessionCurrent(who))
                    throw Error('forbidden'); };
                const call = async (name, a) => { checkSession(); const v = await cap.send(name, a, { actor: who.actor, token: who.token }); checkSession(); return v; };
                parseGoalsContract(await call('learning_goals_contract', {}));
                checkSession();
                const patch = await fn(io, call, checkSession, who);
                checkSession();
                return patch;
            });
            if (allowed() && g === generation)
                s = { ...s, ...patch, pending: goalClone(known), error: patch.error ?? '' };
        }
        catch (e) {
            if (allowed() && g === generation) {
                s.error = ['goal_storage_changed', 'goal_storage_invalid', 'goal_busy_elsewhere', 'goal_changed', 'goal_state_changed', 'invalid_goal_form', 'save_edits_first', 'goal_review_expired', 'invalid_goal_response'].includes(e.message) ? e.message : known ? 'goal_request_unknown' : 'goal_unavailable';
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
        async load(direction = 'refresh', expected = frame) {
            if (!guard(expected) || !['refresh', 'next', 'back'].includes(direction))
                return;
            let cursor = null;
            if (direction === 'next') {
                if (!s.list?.next)
                    return;
                cursor = goalClone(s.list.next);
            }
            else if (direction === 'back') {
                if (!stack.length)
                    return;
                cursor = stack.at(-1);
            }
            const old = before;
            await work(async (io, call, check) => { await sync(io, check); const list = parseGoalsPage(await call('my_learning_goals', { p_user: actor, p_before_time: cursor?.created_at ?? null, p_before_id: cursor?.id ?? null }), actor, cursor); check(); if (direction === 'next')
                stack.push(old);
            else if (direction === 'back')
                stack.pop();
            else
                stack = []; before = cursor; return { list, page: stack.length + 1, ready: true, draft: s.draft ?? emptyGoalDraft(), notice: '列表是当前观察；原请求结果请单独核对。' }; });
        },
        async open(id, expected = frame) { if (!guard(expected) || !s.list?.items.some(r => r.id === id))
            return; await work(async (io, call, check) => { await sync(io, check); const detail = parseGoalDetail(await call('my_learning_goal', { p_user: actor, p_goal: id, p_anchor: null, p_before: null }), actor, id, null, null); return { detail, draft: snapshotDraft(detail.current), ready: true, notice: '已明确读取目标，替换当前页面草稿。' }; }); },
        async older(expected = frame) { const d = s.detail; if (!guard(expected) || !d?.next)
            return; await work(async (_io, call) => { const detail = parseGoalDetail(await call('my_learning_goal', { p_user: actor, p_goal: d.goal, p_anchor: d.anchor, p_before: d.next }), actor, d.goal, d.anchor, d.next); return { detail: { ...detail, current: d.current }, notice: detail.current.version !== d.current.version ? '目标已更新，草稿保留；请明确重新读取后再修改。' : '原历史按初始版本上界读取，不修改草稿。' }; }); },
        newDraft(expected = frame) { if (!guard(expected) || !s.ready || known)
            return; stage = null; s = { ...s, detail: null, draft: emptyGoalDraft(), review: null, error: '', notice: '新建空白草稿；尚未保存。' }; frame++; emit(); },
        edit(field, value, expected = frame) { if (!guard(expected) || !s.ready || known || !s.draft || s.detail && s.detail.current.status !== 'active' || !['language', 'level', 'goal', 'weekly_minutes'].includes(field) || typeof value !== 'string' || value.length > 1100)
            return; stage = null; s.draft = { ...s.draft, [field]: value }; s.review = null; s.error = ''; frame++; emit(); },
        async review(action, expected = frame) {
            if (!guard(expected) || !s.ready || known || !s.draft || !['create', 'edit', 'complete', 'archive'].includes(action))
                return;
            const current = s.detail?.current ?? null;
            if ((action === 'create') !== (current === null))
                return;
            let form = null;
            try {
                if (action === 'create' || action === 'edit') {
                    form = draftGoal(s.draft);
                    if (!s.list?.languages.includes(form.language))
                        throw Error('invalid_goal_form');
                }
                else if (!goalSame(draftGoal(s.draft), goalForm({ language: current.language, level: current.level, goal: current.goal, weekly_minutes: current.weekly_minutes })))
                    throw Error('save_edits_first');
            }
            catch (e) {
                s.error = e.message;
                frame++;
                emit();
                return;
            }
            const originalDraft = goalClone(s.draft);
            await work(async (io, call, check, who) => {
                await sync(io, check);
                if (known)
                    throw Error('goal_storage_changed');
                if (current) {
                    const latest = parseGoalDetail(await call('my_learning_goal', { p_user: actor, p_goal: current.id, p_anchor: null, p_before: null }), actor, current.id, null, null).current;
                    if (latest.version !== current.version)
                        throw Error('goal_changed');
                    if (latest.status === 'archived' || action !== 'archive' && latest.status !== 'active')
                        throw Error('goal_state_changed');
                }
                stage = { action, goal: current?.id ?? null, expected: current?.version ?? 0, form: goalClone(form), current: goalClone(current), token: who.token, expires: performance.now() + 45000 };
                return { draft: originalDraft, review: { action, goal: stage.goal, expected: stage.expected, form: goalClone(form) }, notice: '仅核对，尚未生成编号或提交；45秒内明确确认。' };
            });
        },
        cancelReview(expected = frame) { if (!guard(expected))
            return; stage = null; s.review = null; frame++; emit(); },
        async confirm(expected = frame) {
            if (!guard(expected) || !stage)
                return;
            const reviewed = stage;
            stage = null;
            await work(async (io, call, check, who) => {
                if (who.token !== reviewed.token || performance.now() >= reviewed.expires)
                    throw Error('goal_review_expired');
                await sync(io, check);
                if (known)
                    throw Error('goal_storage_changed');
                if (reviewed.current) {
                    const latest = parseGoalDetail(await call('my_learning_goal', { p_user: actor, p_goal: reviewed.current.id, p_anchor: null, p_before: null }), actor, reviewed.current.id, null, null).current;
                    if (latest.version !== reviewed.expected)
                        throw Error('goal_changed');
                }
                check();
                if (performance.now() >= reviewed.expires)
                    throw Error('goal_review_expired');
                const goal = reviewed.goal ?? cap.uuid(), request = cap.uuid();
                if (goal === request)
                    throw Error('goal_storage_invalid');
                known = parseGoalRecord({ version: 1, actor, backend: backendOrigin, goal, request, action: reviewed.action, expected: reviewed.expected }, actor, backendOrigin);
                await io.put(known);
                check();
                const back = await io.get();
                check();
                if (!goalSame(back, known))
                    throw Error('goal_storage_changed');
                if (performance.now() >= reviewed.expires)
                    throw Error('goal_review_expired');
                const last = await io.get();
                check();
                if (!goalSame(last, known))
                    throw Error('goal_storage_changed');
                const result = parseGoalReceipt(await call('change_learning_goal', { ...args(known), p_form: reviewed.form }), known);
                if (!result.found)
                    throw Error('invalid_goal_response');
                const data = result.receipt.data;
                if (data) {
                    const expectedForm = reviewed.form ?? { language: reviewed.current.language, level: reviewed.current.level, goal: reviewed.current.goal, weekly_minutes: reviewed.current.weekly_minutes };
                    if (!goalSame(goalForm({ language: data.language, level: data.level, goal: data.goal, weekly_minutes: data.weekly_minutes }), expectedForm))
                        throw Error('invalid_goal_response');
                }
                knownResult = goalClone(result);
                return { receipt: result, review: null, notice: '这是原请求结果，可能不是目标当前状态。核实并清理本机记录后可继续；当前目标请另行读取。' };
            });
        },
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
            const found = await original(known, call);
            if (!goalSame(found, retirement.receipt))
                throw Error('invalid_goal_response');
            known = null;
            knownResult = null;
            retirement = null;
            return { pending: null, receipt: null, ready: false, notice: '已核实原结果及本机空槽；本机清理完成。' };
        } if (known && (unreadable || !goalSame(slot, known)))
            return { receipt: await original(known, call), error: 'goal_storage_changed', notice: '已只读核对已知原请求；本机记录缺失或不匹配，未重建、覆盖或清理记录，不能继续新操作。' }; known = slot === null ? null : parseGoalRecord(slot, actor, backendOrigin); if (!known)
            return { receipt: null, notice: '没有本机请求记录；这不代表任何历史请求成功或失败。' }; return { receipt: await original(known, call), notice: '仅查询原请求。未找到不代表没有执行，不会自动重发。' }; }); },
        async closeMissing(expected = frame) { if (!guard(expected) || !known || s.receipt?.found !== false)
            return; await work(async (io, call, check) => { await sync(io, check); if (!known)
            throw Error('goal_storage_changed'); let receipt = await original(known, call); if (!receipt.found)
            receipt = parseGoalReceipt(await call('close_learning_goal_request', args(known)), known); if (!receipt.found)
            throw Error('invalid_goal_response'); knownResult = goalClone(receipt); return { receipt, notice: receipt.receipt.outcome === 'cancelled' ? '未登记请求已关闭，迟到原请求不会再执行。' : '原请求已登记，展示其原结果；没有撤销已保存目标。' }; }); },
        async clearRecord(expected = frame) { if (!guard(expected) || !known || !s.receipt?.found)
            return; await work(async (io, call, check) => { await sync(io, check); if (!known)
            throw Error('goal_storage_changed'); const receipt = await original(known, call); if (!receipt.found)
            throw Error('invalid_goal_response'); const slot = await io.get(); check(); if (!goalSame(slot, known))
            throw Error('goal_storage_changed'); retirement = { record: goalClone(known), receipt: goalClone(receipt) }; check(); await io.remove(); check(); if (await io.get() !== null)
            throw Error('goal_storage_changed'); check(); known = null; knownResult = null; retirement = null; return { pending: null, receipt: null, ready: false, review: null, notice: '本机请求已清理，服务端目标与原请求证据保留。请刷新后继续。' }; }); },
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
