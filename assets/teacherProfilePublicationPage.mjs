// Generated from teacherProfilePublicationPage.ts. Do not edit independently.
const copy = (v) => JSON.parse(JSON.stringify(v));
const same = (a, b) => a === b || !!a && !!b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => Object.hasOwn(b, k) && same(a[k], b[k]));
export const profilePublicationCaseID = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v) ? v : null;
let pageSerial = 0, workspaceSerial = 0;
export function profilePublicationPageError(code, zh = true) { const text = { profile_publication_client_result_unknown: ['原发布结果待确认。请保留本机记录并查询原编号。', 'The original publication is unconfirmed. Keep the local record and check its original ID.'], forbidden: ['当前账号没有发布审核权限，原操作记录保留。', 'This account has no publication access. Original records remain.'], not_authenticated: ['登录状态已变化，请重新打开并查询。', 'Your session changed. Reopen and load again.'], profile_publication_changed: ['资料在核对后发生变化，请重新查看。', 'The profile changed after review. Inspect again.'], profile_publication_client_storage_invalid: ['本机记录无法核对，请保留数据并联系支持。', 'The local record cannot be verified. Keep it and contact support.'], profile_publication_client_storage_changed: ['本机原记录已变化，请保留数据并查询原编号。', 'The original local record changed. Keep it and check the original ID.'] }; return text[code]?.[zh ? 0 : 1] ?? (zh ? '查询未完成，请稍后手动查询。原操作记录保留。' : 'The check is incomplete. Load again manually; original records remain.'); }
// Route seed selects a read only. Every action binds page/frame and the actual
// displayed43 evidence; neither a route nor a visible publication grants ACK.
export function createTeacherProfilePublicationPage(factory, onChange = () => { }, active = () => true, seed) {
    const pageKey = ++pageSerial, caseID = profilePublicationCaseID(seed);
    let workspaceKey = ++workspaceSerial, alive = true, inspected = null, conflict = false, pendingInspect = null;
    let core;
    const live = () => { try {
        return alive && active() === true;
    }
    catch {
        return false;
    } }, wipe = () => { workspaceKey = ++workspaceSerial; inspected = null; conflict = false; pendingInspect = null; };
    const project = (s) => { if (!live()) {
        wipe();
        core?.clear();
        s = core?.state ?? s;
    } const idle = live() && s.enabled && s.ready && !s.busy && !s.review && !s.record && !conflict, c = inspected; return { ...s, pageKey, workspaceKey, caseID, inspected: copy(inspected), conflict, review: conflict ? null : s.review, reviewKey: conflict ? null : s.reviewKey, canInspect: !!(idle && caseID), canPublish: !!(idle && c?.found && c.case.state === 'open' && c.case.current && c.publication === null) }; };
    const receive = (s) => {
        if (!live()) {
            wipe();
            return;
        }
        workspaceKey = ++workspaceSerial;
        if (!s.enabled || s.record || s.error || !s.ready && !s.busy && !s.review) {
            inspected = null;
            pendingInspect = null;
        }
        if (s.review === 'publish' && (!inspected || !same(inspected, s.context))) {
            conflict = true;
            core.cancel();
            s = { ...core.state, review: null, reviewKey: null };
        }
        else if (pendingInspect && !s.busy && s.ready && !s.review && s.context?.case_id === caseID) {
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
            return Promise.resolve(); wipe(); return core.load(); },
        async inspect(p, w) { if (!idle(p, w) || !project(core.state).canInspect)
            return; const target = {}; pendingInspect = target; inspected = null; conflict = false; workspaceKey = ++workspaceSerial; try {
            await core.inspect(caseID);
        }
        finally {
            if (pendingInspect === target)
                pendingInspect = null;
        } },
        reviewPublish(p, w) { if (!idle(p, w) || !project(core.state).canPublish)
            return Promise.resolve(); return core.reviewPublish(inspected.case_id); },
        reviewClear(p, w) { if (!idle(p, w))
            return Promise.resolve(); return core.reviewClear(); },
        confirm(key, p, w) { const s = project(core.state); if (!valid(p, w) || conflict || !s.review || s.reviewKey !== key)
            return Promise.resolve(); workspaceKey = ++workspaceSerial; return core.confirm(key); },
        cancel(key, p, w) { const s = project(core.state); if (!valid(p, w) || !s.review || s.reviewKey !== key)
            return; wipe(); core.cancel(); },
        clear() { wipe(); core.clear(); }, close() { if (!alive)
            return; wipe(); alive = false; core.close(); } };
}
