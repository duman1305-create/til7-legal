// Generated from teacherProfileProposalPage.ts. Do not edit independently.
import { PROFILE_TAGS, profilePageError } from './teacherProfilePage.mjs';
export { PROFILE_TAGS };
const copy = (v) => JSON.parse(JSON.stringify(v)), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Shared by page instances in this loaded module. An old Web DOM button must
// not acquire the first review capability of a newly opened page.
let reviewSerial = 0, pageSerial = 0;
export function proposalPageError(code, zh = true) {
    const errors = { profile_review_changed: ['当前资料已变化，请重新查询并选择草稿。', 'The current profile changed. Load again and choose a draft.'], profile_review_locked: ['当前状态或待审候选不允许新提交。原编号仍可查询。', 'The current status or pending candidate prevents submission. You can still check the original ID.'], profile_proposal_result_unknown: ['原提交结果待确认，请保留本机数据并查询原编号。不要重复提交。', 'The original result is unconfirmed. Keep local data and check its ID; do not submit again.'], profile_proposal_storage_changed: ['本机记录发生变化，请保留数据并查询原编号。', 'The local record changed. Keep the data and check the original ID.'], profile_proposal_storage_invalid: ['本机记录不能核对，请保留数据并联系支持。', 'The local record cannot be verified. Keep it and contact support.'], profile_proposal_unavailable: ['查询或核对暂未完成，请稍后手动查询。', 'The check is incomplete. Load again manually later.'] };
    if (errors[code])
        return errors[code][zh ? 0 : 1];
    if (['invalid_url', 'invalid_profile_revision', 'invalid_scripts', 'not_authenticated', 'forbidden'].includes(code))
        return profilePageError(code, zh);
    return zh ? '候选结果或本机记录待确认。请查询原编号，不要重复提交或清除本机数据。' : 'The candidate result or local record is unconfirmed. Check the original ID; do not submit again or erase local data.';
}
// Raw form stays in this instance only. It never enters the original metadata
// slot or generic portal cache. Acceptance is not approval or publication.
export function createTeacherProfileProposalPage(factory, onChange = () => { }, active = () => true) {
    const pageKey = ++pageSerial;
    let alive = true, form = null, base = null, conflict = false, reviewKey = null;
    let core;
    const live = () => { try {
        return alive && active() === true;
    }
    catch {
        return false;
    } }, wipe = () => { form = null; base = null; conflict = false; reviewKey = null; };
    const editableContext = (s) => s.ready && s.context?.status === 'approved' && s.context.pending === null && s.context.profile && !s.record;
    const state = (s) => { if (!live())
        wipe(); return { ...s, pageKey, form: copy(form), dirty: !!form && !!base && !same(form, base.form), conflict, review: conflict ? null : s.review, reviewKey: s.review && !conflict ? reviewKey : null, canEdit: !!(live() && s.enabled && editableContext(s) && form && !s.busy && !s.review && !conflict) }; };
    const seed = (s) => { if (editableContext(s)) {
        form = copy(s.context.profile);
        base = { head: s.context.application_request, version: s.context.application_version, form: copy(form) };
        conflict = false;
    } };
    const receive = (s) => {
        if (!live()) {
            wipe();
            return;
        }
        if (!s.enabled || s.record || ['not_authenticated', 'forbidden'].includes(s.error) || s.context && (s.context.status !== 'approved' || s.context.pending !== null))
            wipe();
        if (s.error === 'profile_review_changed')
            conflict = true;
        if (editableContext(s)) {
            if (!form)
                seed(s);
            else if (base && (base.head !== s.context.application_request || base.version !== s.context.application_version || !same(base.form, s.context.profile)))
                conflict = true;
        }
        if (!s.review || conflict)
            reviewKey = null;
        else if (reviewKey === null)
            reviewKey = ++reviewSerial;
        try {
            onChange(state(s));
        }
        catch { /* A render observer cannot grant submission. */ }
    };
    core = factory(receive, wipe);
    return { get state() { return state(core.state); },
        ownerFeedbackTarget(expectedPage, request) { const s = state(core.state); return live() && s.enabled && !s.busy && !s.review && expectedPage === pageKey && s.record?.request_id === request ? request : null; },
        load() { const s = core.state; return s.busy || s.review ? Promise.resolve() : core.load(); },
        edit(field, value) { if (!state(core.state).canEdit || !form || !['bio', 'video'].includes(field) || typeof value !== 'string' || value.length > (field === 'bio' ? 8000 : 2000))
            return; form = { ...form, [field]: value }; core.cancel(); receive(core.state); },
        toggle(code) { if (!state(core.state).canEdit || !form || !PROFILE_TAGS.some(t => t[0] === code))
            return; let tags = form.tags.filter(t => t !== code); if (!form.tags.includes(code)) {
            if (code === 'speaking')
                tags = tags.filter(t => !['cyrillic', 'arabic', 'latin'].includes(t));
            else if (['cyrillic', 'arabic', 'latin'].includes(code))
                tags = tags.filter(t => t !== 'speaking');
            tags.push(code);
        } form = { ...form, tags: tags.sort() }; core.cancel(); receive(core.state); },
        async reviewSubmit() { if (!state(core.state).canEdit || !form)
            return; core.select(form); await core.review('submit'); if (conflict)
            core.cancel(); },
        reviewClear() { const s = core.state; return s.busy || s.review ? Promise.resolve() : core.review('clear'); },
        confirm(expected) { const s = state(core.state); if (!expected || expected !== reviewKey || s.conflict || !s.review || s.busy)
            return Promise.resolve(); reviewKey = null; return core.confirm(); },
        cancel(expected) { if (core.state.busy || expected !== undefined && expected !== reviewKey)
            return; core.cancel(); wipe(); seed(core.state); receive(core.state); },
        chooseDraft(keep = false) { const s = core.state; if (!conflict || s.busy || !editableContext(s))
            return; const draft = copy(form); core.cancel(); seed(s); if (keep && draft)
            form = draft; receive(core.state); },
        clear() { wipe(); core.clear(); }, close() { if (!alive)
            return; wipe(); alive = false; core.close(); } };
}
