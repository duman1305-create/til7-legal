// Generated from teacherProfileOwnerFeedbackPage.ts. Do not edit independently.
export const ownerFeedbackCandidateID = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v) ? v : null;
export function ownerFeedbackError(code, zh = true) { const messages = { not_authenticated: ['登录状态已变化，请重新打开。', 'Your session changed. Reopen this page.'], forbidden: ['当前账号不能读取该候选反馈。', 'This account cannot read this candidate feedback.'], invalid_profile_owner_feedback: ['请输入完整的原候选编号。', 'Enter the complete original candidate ID.'], profile_owner_feedback_inconsistent: ['反馈记录暂不能核对，请稍后手动查询。', 'The feedback records cannot be verified. Check again manually later.'], profile_owner_feedback_response_invalid: ['反馈记录暂不能核对，请稍后手动查询。', 'The feedback records cannot be verified. Check again manually later.'] }; return messages[code]?.[zh ? 0 : 1] ?? (zh ? '查询未完成，请稍后手动查询。' : 'The check is incomplete. Check again manually later.'); }
export function ownerFeedbackLines(s, zh = true) {
    const tx = (cn, en) => zh ? cn : en, v = s.feedback;
    if (!s.ready || !v)
        return [];
    if (!v.found)
        return [tx('该原编号目前未找到本人候选记录。', 'No candidate record for this account was found for this original ID.'), tx('这不证明原提交未执行，也不能据此重新提交或清理本机记录。', 'This does not prove the original submission never ran or permit resubmission or clearing local records.')];
    const phases = { published: ['历史已发布', 'Published in the past'], unchanged: ['内容相同，未产生新审核案件', 'Unchanged; no new review case'], needs_changes: ['需要修改', 'Changes requested'], rejected: ['候选未通过', 'Candidate rejected'], superseded: ['候选已被后续变化替代', 'Candidate superseded'], inactive: ['历史候选，当前不活跃', 'Historical candidate; no longer active'], stale: ['当前待审候选的提交基础已变化', 'The pending candidate base has changed'], in_review: ['审核中', 'Under review'], submitted: ['候选已提交，尚无审核案件', 'Candidate submitted; no review case yet'] };
    const lines = [phases[s.phase ?? '']?.[zh ? 0 : 1] ?? tx('候选反馈', 'Candidate feedback'), tx('原候选编号 ', 'Original candidate ID ') + v.candidate_request, tx('候选版本 ', 'Candidate version ') + v.candidate.proposal_version, tx('提交时间（UTC） ', 'Submitted at (UTC) ') + v.candidate.submitted_at];
    if (v.review) {
        const reasons = { unclear_bio: ['简介不够清晰', 'The bio needs clarification'], invalid_video: ['请检查介绍视频', 'Check the introduction video'], unsuitable_tags: ['请调整教学标签', 'Adjust the teaching tags'], policy_violation: ['内容不符合平台规则', 'The content does not meet platform rules'], misleading_content: ['资料可能引起误解', 'The profile may be misleading'], candidate_changed: ['候选资料已变化', 'The candidate has changed'] };
        if (v.review.reason)
            lines.push(reasons[v.review.reason]?.[zh ? 0 : 1] ?? tx('审核反馈待核对', 'Review feedback needs verification'));
        if (v.review.decided_at)
            lines.push(tx('审核决定时间（UTC） ', 'Review decision at (UTC) ') + v.review.decided_at);
    }
    if (v.publication) {
        const p = v.publication;
        lines.push(tx(p.effective ? '当前生效' : '当前已失效', p.effective ? 'Currently effective' : 'No longer effective'), tx('批准版本 ', 'Approval version ') + p.approval_revision, tx('批准时间（UTC） ', 'Approved at (UTC) ') + p.approved_at, tx('发布版本 ', 'Publication version ') + p.publication_version, tx('发布时间（UTC） ', 'Published at (UTC) ') + p.published_at, tx('当前失效不会撤销这次历史发布。', 'Loss of current effectiveness does not erase this past publication.'));
    }
    else
        lines.push(tx('目前没有该候选的发布证据。', 'No publication evidence was found for this candidate.'));
    return lines;
}
let pageSerial = 0, frameSerial = 0;
// A route seed selects an input only. No automatic RPC or submission storage.
export function createTeacherProfileOwnerFeedbackPage(factory, onChange = () => { }, active = () => true, seed) {
    const pageKey = ++pageSerial;
    let frameKey = ++frameSerial, alive = true, initialized = false, wiping = false, input = ownerFeedbackCandidateID(seed) ?? '', core;
    const live = () => { try {
        return alive && active() === true;
    }
    catch {
        return false;
    } }, wipe = () => { if (wiping)
        return; wiping = true; try {
        input = '';
        frameKey = ++frameSerial;
        if (initialized)
            emit({ ...core.state, ready: false, error: '', candidate_request: null, feedback: null, phase: null });
    }
    finally {
        wiping = false;
    } };
    const project = (s) => ({ ...s, pageKey, frameKey, input, canQuery: live() && s.enabled && !s.busy && !!input });
    const emit = (s) => { if (live())
        try {
            onChange(project(s));
        }
        catch { } };
    core = factory(s => { frameKey = ++frameSerial; if (!live()) {
        wipe();
        return;
    } emit(s); }, wipe);
    if (!core.state.enabled)
        wipe();
    initialized = true;
    const state = () => { if (!live()) {
        wipe();
        core.clear(false);
    } return project(core.state); };
    const valid = (p, f) => { const s = state(); return live() && s.enabled && !s.busy && p === pageKey && f === frameKey; };
    return { get state() { return state(); }, editable: (p, f) => valid(p, f),
        edit(value, p, f) { if (!valid(p, f) || typeof value !== 'string' || value.length > 36)
            return; core.clear(false); input = value; frameKey = ++frameSerial; emit(core.state); },
        query(p, f) { if (!valid(p, f) || !input)
            return Promise.resolve(); frameKey = ++frameSerial; return core.query(input); },
        clear() { wipe(); core.clear(); }, close() { if (!alive)
            return; alive = false; wipe(); core.close(); } };
}
