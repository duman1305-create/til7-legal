// Generated from teacherProfileReviewPage.ts. Do not edit independently.
const copy = (v) => JSON.parse(JSON.stringify(v));
const same = (a, b) => a === b || !!a && !!b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => Object.hasOwn(b, k) && same(a[k], b[k]));
let pageSerial = 0, workspaceSerial = 0;
export const PROFILE_REVIEW_CHOICES = [['needs_changes', 'unclear_bio', '要求修改：简介不够清晰', 'Request changes: clarify bio'], ['needs_changes', 'invalid_video', '要求修改：视频需要调整', 'Request changes: check video'], ['needs_changes', 'unsuitable_tags', '要求修改：教学标签', 'Request changes: adjust tags'], ['rejected', 'policy_violation', '拒绝：不符合平台规则', 'Reject: platform rules'], ['rejected', 'misleading_content', '拒绝：资料可能引起误解', 'Reject: misleading content'], ['superseded', 'candidate_changed', '标记候选已被替代', 'Mark candidate superseded']];
// A historical open case is not evidence of a current review or publication.
export function profileReviewCaseStatus(value, zh = true) {
    if (value.state === 'open' && value.current === false)
        return zh ? '历史开案记录，当前不匹配待审资料' : 'Historical opening record; current pending evidence does not match';
    const states = { open: ['审核中', 'Under review'], needs_changes: ['要求修改', 'Changes requested'], rejected: ['候选被拒绝', 'Candidate rejected'], superseded: ['候选已被替代', 'Candidate superseded'] };
    return states[value.state]?.[zh ? 0 : 1] ?? '';
}
export function profileReviewPageError(code, zh = true) { const messages = { not_authenticated: ['登录状态已变化，请重新打开并查询。', 'Your session changed. Reopen and load again.'], forbidden: ['当前账号没有审核权限。原操作记录仍保留。', 'This account does not currently have review access. Original operation records remain.'], profile_review_case_changed: ['资料或案件已变化，请重新查看后再核对。', 'The candidate or case changed. Inspect again before reviewing.'], profile_review_case_closed: ['案件已终结，请刷新待审队列。', 'The case is closed. Reload the queue.'], profile_review_case_exists: ['已有审核案件，请重新查看。', 'A review case exists. Inspect again.'], profile_review_not_active: ['候选已不在当前待审队列，请刷新。', 'The candidate is no longer active. Reload.'], profile_case_client_result_unknown: ['原操作结果待确认。保留本机记录并查询原编号，不要重复操作。', 'The original result is unconfirmed. Keep local records and check the original ID; do not repeat it.'], profile_case_client_storage_changed: ['本机记录已变化，请保留数据并核对原编号。', 'The local record changed. Keep it and check the original ID.'], profile_case_client_storage_invalid: ['本机记录无法核对，请保留数据并联系支持。', 'The local record cannot be verified. Keep it and contact support.'] }; return messages[code]?.[zh ? 0 : 1] ?? (zh ? '查询未完成，请稍后手动查询。保留原操作记录。' : 'The check is incomplete. Load again manually and retain original records.'); }
// A workspace capability rotates on every published core frame, including
// busy/privacy transitions. Every UI callback is bound to its original page
// and frame; stale controls cannot inspect, cancel or act on a newer selection.
export function createTeacherProfileReviewPage(factory, onChange = () => { }, active = () => true) {
    const pageKey = ++pageSerial;
    let workspaceKey = ++workspaceSerial, alive = true, inspected = null, conflict = false, pendingInspect = null;
    let core;
    const live = () => { try {
        return alive && active() === true;
    }
    catch {
        return false;
    } }, wipe = () => { workspaceKey = ++workspaceSerial; inspected = null; conflict = false; pendingInspect = null; };
    const project = (s) => { if (!live())
        wipe(); const idle = live() && s.enabled && s.ready && !s.busy && !s.review && !s.record && !conflict, c = inspected; return { ...s, pageKey, workspaceKey, inspected: copy(inspected), conflict, review: conflict ? null : s.review, reviewKey: conflict ? null : s.reviewKey, choice: conflict ? null : s.choice, canInspect: !!(idle && s.queue), canOpen: !!(idle && c?.found && c.active && c.candidate.outcome === 'pending' && c.case === null), canDecide: !!(idle && c?.found && c.active && c.candidate.outcome === 'pending' && c.case?.state === 'open') }; };
    const receive = (s) => {
        if (!live()) {
            wipe();
            return;
        }
        workspaceKey = ++workspaceSerial;
        if (!s.enabled || s.record || s.error) {
            inspected = null;
            pendingInspect = null;
        }
        // Refuse before observer publication. A synchronous renderer cannot use a
        // fresh review capability for evidence different from the displayed choice.
        if (s.review && s.review !== 'clear' && (!inspected || !same(inspected, s.context))) {
            conflict = true;
            core.cancel();
            s = { ...core.state, review: null, reviewKey: null, choice: null };
        }
        else if (pendingInspect && !s.busy && s.ready && !s.review && s.context && s.context.teacher_id === pendingInspect.teacher && s.context.request_id === pendingInspect.request && s.context.candidate.proposal_version === pendingInspect.version) {
            inspected = copy(s.context);
            conflict = false;
        }
        try {
            onChange(project(s));
        }
        catch { /* Observers cannot grant authority. */ }
    };
    core = factory(receive, wipe);
    const valid = (p, w) => { const s = project(core.state); return live() && p === pageKey && w === workspaceKey && !s.busy; };
    const idle = (p, w) => valid(p, w) && !core.state.review;
    return { get state() { return project(core.state); },
        load(p, w) { if (!idle(p, w))
            return Promise.resolve(); inspected = null; conflict = false; pendingInspect = null; workspaceKey = ++workspaceSerial; return core.load(); },
        more(p, w) { if (!idle(p, w) || !project(core.state).canInspect || !core.state.queue?.next)
            return Promise.resolve(); inspected = null; conflict = false; pendingInspect = null; workspaceKey = ++workspaceSerial; return core.nextPage(); },
        async inspect(teacher, request, p, w) { if (!idle(p, w) || !project(core.state).canInspect)
            return; const row = core.state.queue.items.find((x) => x.actor === teacher && x.request_id === request); if (!row)
            return; inspected = null; conflict = false; const target = { teacher: row.actor, request: row.request_id, version: row.proposal_version }; pendingInspect = target; workspaceKey = ++workspaceSerial; try {
            await core.inspect(row.actor, row.request_id, row.proposal_version);
        }
        finally {
            if (pendingInspect === target)
                pendingInspect = null;
        } },
        async reviewOpen(p, w) { if (!idle(p, w) || !project(core.state).canOpen)
            return; const c = copy(inspected); await core.reviewOpen(c.teacher_id, c.request_id); },
        async reviewDecision(decision, reason, p, w) { if (!idle(p, w) || !project(core.state).canDecide || !PROFILE_REVIEW_CHOICES.some(x => x[0] === decision && x[1] === reason))
            return; const c = copy(inspected); if ((decision === 'superseded') === c.candidate.current)
            return; await core.reviewDecision(c.case.id, decision, reason); },
        publicationTarget(p, w) { const s = project(core.state), c = inspected; return valid(p, w) && s.canDecide && c?.candidate.current && c?.case.current ? c.case.id : null; },
        reviewClear(p, w) { if (!idle(p, w))
            return Promise.resolve(); return core.reviewClear(); },
        confirm(key, p, w) { const s = project(core.state); if (!valid(p, w) || conflict || !s.review || s.reviewKey !== key)
            return Promise.resolve(); workspaceKey = ++workspaceSerial; return core.confirm(key); },
        cancel(key, p, w) { const s = project(core.state); if (!valid(p, w) || !s.review || s.reviewKey !== key)
            return; inspected = null; conflict = false; pendingInspect = null; workspaceKey = ++workspaceSerial; core.cancel(); },
        clear() { wipe(); core.clear(); }, close() { if (!alive)
            return; wipe(); alive = false; core.close(); } };
}
