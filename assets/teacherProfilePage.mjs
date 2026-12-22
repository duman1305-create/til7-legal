// Generated from teacherProfilePage.ts. Do not edit independently.
export const PROFILE_TAGS = [['beginner', '零基础', 'Beginners'], ['daily', '日常交流', 'Daily conversation'], ['business', '商务', 'Business'], ['kids', '儿童', 'Kids'], ['hsk', 'HSK', 'HSK'], ['exam', '考试', 'Exams'], ['trade', '贸易', 'Trade'], ['cyrillic', '西里尔文', 'Cyrillic'], ['arabic', '阿拉伯文', 'Arabic script'], ['latin', '拉丁文', 'Latin script'], ['speaking', '只教口语', 'Speaking only']];
export const profileStatus = (status, zh = true) => ({ approved: ['已通过审核', 'Approved'], pending: ['审核中 · 资料冻结', 'Under review · editing frozen'], rejected: ['未通过审核 · 请重新申请', 'Rejected · submit a new application'], suspended: ['账号已暂停 · 只读', 'Suspended · read only'] }[status || '']?.[zh ? 0 : 1] || (zh ? '暂无老师申请' : 'No tutor application'));
export function profilePageError(code, zh = true) { const errors = { invalid_url: ['视频链接须为有效 HTTPS 地址。', 'Use a valid HTTPS video URL.'], invalid_profile_revision: ['请填写 1–2000 字简介，并检查标签。', 'Enter a 1–2000 character bio and check the tags.'], invalid_scripts: ['哈萨克语老师请选择文字体系或只教口语。', 'Kazakh tutors must choose a script or speaking only.'], profile_revision_changed: ['公开资料已更新。查询最新版本，再选择保留草稿或使用最新资料。', 'The profile changed. Load the latest version, then choose which draft to use.'], profile_revision_locked: ['当前审核状态不可编辑。请查询最新资料。', 'The current review status does not allow editing. Load the latest profile.'], not_authenticated: ['登录状态已变化。请重新登录并查询。', 'Your session changed. Sign in again and load the profile.'], forbidden: ['当前账号无权查看。请重新登录。', 'This account cannot view the profile. Sign in again.'] }; return errors[code]?.[zh ? 0 : 1] || (zh ? '结果或本机记录待确认。请查询原编号，不要重复保存或清除本机数据。' : 'The result or local record is unconfirmed. Check the original ID; do not save again or erase local data.'); }
const clone = (v) => JSON.parse(JSON.stringify(v));
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Raw typing remains in memory, separate from the checked, frozen confirmation.
// A changed server version requires an explicit draft choice before reviewing.
export function createTeacherProfilePage(factory, onChange = () => { }, active = () => true) {
    let alive = true, form = null, base = null, conflict = false;
    let editor;
    const wipe = () => { form = null; base = null; conflict = false; };
    const state = (s) => { if (!alive || !active())
        wipe(); return { ...s, form: clone(form), dirty: !!form && !!base && !equal(form, base.form), conflict, review: conflict ? null : s.review, canEdit: !!(s.enabled && s.ready && s.data?.status === 'approved' && s.data.profile && !s.record && !s.busy && !s.review && !conflict && active() && alive) }; };
    const seed = (s) => { if (s.data?.status === 'approved' && s.data.profile) {
        form = clone(s.data.profile);
        base = { head: s.data.application_request, version: s.data.application_version, form: clone(form) };
        conflict = false;
    } };
    const receive = (s) => {
        if (!alive || !active()) {
            wipe();
            return;
        }
        if (!s.enabled || s.record || ['not_authenticated', 'forbidden'].includes(s.error) || s.data && s.data.status !== 'approved')
            wipe();
        if (s.error === 'profile_revision_changed')
            conflict = true;
        if (s.ready && s.data?.status === 'approved' && s.data.profile && !s.record) {
            if (!form)
                seed(s);
            else if (base && (base.head !== s.data.application_request || base.version !== s.data.application_version))
                conflict = true;
        }
        try {
            onChange(state(s));
        }
        catch { /* Observer failures do not alter a save. */ }
    };
    editor = factory(receive, wipe);
    return {
        get state() { const s = editor.state; if (!active())
            wipe(); return state(s); },
        load: () => editor.load(),
        edit(field, value) { const s = state(editor.state); if (!s.canEdit || !form)
            return; if ((field === 'bio' || field === 'video') && typeof value === 'string' && value.length <= (field === 'bio' ? 8000 : 2000)) {
            form = { ...form, [field]: value };
            editor.cancel();
            receive(editor.state);
        } },
        toggle(code) { if (!state(editor.state).canEdit || !form || !PROFILE_TAGS.some(t => t[0] === code))
            return; let tags = form.tags.filter(t => t !== code); if (!form.tags.includes(code)) {
            if (code === 'speaking')
                tags = tags.filter(t => !['cyrillic', 'arabic', 'latin'].includes(t));
            else if (['cyrillic', 'arabic', 'latin'].includes(code))
                tags = tags.filter(t => t !== 'speaking');
            tags.push(code);
        } form = { ...form, tags: tags.sort() }; editor.cancel(); receive(editor.state); },
        async reviewSave() { if (!state(editor.state).canEdit || !form)
            return; editor.select(form); await editor.review('save'); if (conflict)
            editor.cancel(); },
        reviewClear: () => editor.review('clear'), confirm() { const s = state(editor.state); return s.conflict || !s.review || s.busy ? Promise.resolve() : editor.confirm(); },
        cancel() { if (editor.state.busy)
            return; editor.cancel(); wipe(); seed(editor.state); receive(editor.state); },
        chooseDraft(keep = false) { const s = editor.state; if (!conflict || s.busy || !s.ready || s.data?.status !== 'approved' || !s.data.profile || s.record)
            return; const draft = clone(form); editor.cancel(); seed(s); if (keep && draft)
            form = draft; receive(editor.state); },
        clear() { wipe(); editor.clear(); }, close() { wipe(); alive = false; editor.close(); }
    };
}
