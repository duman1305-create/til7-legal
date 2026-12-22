// Generated from learningGoalsProtocol.ts. Do not edit independently.
import { validNoteBody, noteChars } from './lesson-review-validation.mjs';
import { planHistoryStamp } from './reviewPlanHistory.mjs';
export const goalLevels = ['beginner', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const goalActions = ['create', 'edit', 'complete', 'archive'];
export const goalID = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
export const goalExact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join('|') === [...keys].sort().join('|');
export const goalClone = (v) => JSON.parse(JSON.stringify(v));
export const goalSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const integer = (v, zero = false) => Number.isInteger(v) && v >= (zero ? 0 : 1) && v <= 2147483647, fail = () => { throw Error('invalid_goal_response'); };
export const emptyGoalDraft = () => ({ language: '', level: 'beginner', goal: '', weekly_minutes: '60' });
export function goalForm(v) { if (!goalExact(v, ['language', 'level', 'goal', 'weekly_minutes']) || typeof v.language !== 'string' || !v.language || v.language.length > 32 || !goalLevels.includes(v.level) || !validNoteBody(v.goal) || !Number.isInteger(v.weekly_minutes) || v.weekly_minutes < 25 || v.weekly_minutes > 1000)
    throw Error('invalid_goal_form'); const goal = v.goal.trim(); if (!goal || noteChars(goal) > 500)
    throw Error('invalid_goal_form'); return { language: v.language, level: v.level, goal, weekly_minutes: v.weekly_minutes }; }
export function draftGoal(v) { if (!/^\d{1,4}$/.test(v.weekly_minutes))
    throw Error('invalid_goal_form'); return goalForm({ ...v, weekly_minutes: Number(v.weekly_minutes) }); }
export const snapshotDraft = (s) => ({ language: s.language, level: s.level, goal: s.goal, weekly_minutes: String(s.weekly_minutes) });
export function parseGoal(v) {
    if (!goalExact(v, ['id', 'version', 'language', 'level', 'goal', 'weekly_minutes', 'status', 'created_at', 'updated_at', 'completed_at', 'archived_at']) || !goalID(v.id) || !integer(v.version) || !['active', 'completed', 'archived'].includes(v.status))
        fail();
    const form = goalForm({ language: v.language, level: v.level, goal: v.goal, weekly_minutes: v.weekly_minutes });
    if (form.goal !== v.goal)
        fail();
    const created = planHistoryStamp(v.created_at), updated = planHistoryStamp(v.updated_at);
    if (updated < created)
        fail();
    if (v.completed_at !== null && (planHistoryStamp(v.completed_at) < created || planHistoryStamp(v.completed_at) > updated) || v.archived_at !== null && (planHistoryStamp(v.archived_at) < created || planHistoryStamp(v.archived_at) > updated) || v.completed_at && v.archived_at && planHistoryStamp(v.completed_at) > planHistoryStamp(v.archived_at) || v.status === 'active' && v.completed_at !== null || v.status === 'completed' && v.completed_at === null || (v.status === 'archived') !== (v.archived_at !== null))
        fail();
    return { id: v.id, version: v.version, ...form, status: v.status, created_at: v.created_at, updated_at: v.updated_at, completed_at: v.completed_at, archived_at: v.archived_at };
}
export function parseGoalRecord(v, actor, backend) { if (!goalExact(v, ['version', 'actor', 'backend', 'goal', 'request', 'action', 'expected']) || v.version !== 1 || v.actor !== actor || v.backend !== backend || !goalID(v.goal) || !goalID(v.request) || !goalActions.includes(v.action) || !integer(v.expected, true) || (v.action === 'create') !== (v.expected === 0))
    throw Error('goal_storage_invalid'); return { version: 1, actor, backend, goal: v.goal, request: v.request, action: v.action, expected: v.expected }; }
export function parseGoalsContract(v) { if (!goalExact(v, ['version', 'list', 'detail', 'write', 'request', 'close_missing', 'page_size', 'max_chars', 'self_reported']) || v.version !== 1 || v.list !== 'my_learning_goals' || v.detail !== 'my_learning_goal' || v.write !== 'change_learning_goal' || v.request !== 'my_learning_goal_request' || v.close_missing !== 'close_learning_goal_request' || v.page_size !== 20 || v.max_chars !== 500 || v.self_reported !== true)
    fail(); }
export function parseGoalsPage(v, actor, before) {
    if (!goalExact(v, ['actor', 'languages', 'legacy', 'items', 'next']) || v.actor !== actor || !Array.isArray(v.languages) || v.languages.length > 500 || !v.languages.every((l) => typeof l === 'string' && l.length > 0 && l.length <= 32) || new Set(v.languages).size !== v.languages.length || !Array.isArray(v.items) || v.items.length > 20)
        fail();
    const items = v.items.map(parseGoal), ids = new Set();
    for (let i = 0; i < items.length; i++) {
        const r = items[i], p = i ? items[i - 1] : before;
        if (ids.has(r.id) || p && !(planHistoryStamp(r.created_at) < planHistoryStamp(p.created_at) || planHistoryStamp(r.created_at) === planHistoryStamp(p.created_at) && r.id < p.id))
            fail();
        ids.add(r.id);
    }
    if (v.next !== null) {
        const last = items[19];
        if (!last || !goalExact(v.next, ['created_at', 'id']) || v.next.created_at !== last.created_at || v.next.id !== last.id)
            fail();
    }
    const l = v.legacy;
    if (l !== null) {
        if (!goalExact(l, ['language', 'level', 'goal', 'weekly_minutes', 'updated_at']) || typeof l.language !== 'string' || !goalLevels.includes(l.level) || !validNoteBody(l.goal) || noteChars(l.goal) > 500 || !Number.isInteger(l.weekly_minutes) || l.weekly_minutes < 25 || l.weekly_minutes > 1000)
            fail();
        planHistoryStamp(l.updated_at);
    }
    return { actor, languages: [...v.languages], legacy: goalClone(l), items: items, next: goalClone(v.next) };
}
export function parseGoalDetail(v, actor, id, anchor, before) {
    if (!goalExact(v, ['actor', 'goal', 'current', 'anchor', 'history', 'next']) || v.actor !== actor || v.goal !== id || !integer(v.anchor) || anchor !== null && v.anchor !== anchor || !Array.isArray(v.history) || v.history.length > 20)
        fail();
    const current = parseGoal(v.current);
    if (current.id !== id || v.anchor > current.version || anchor === null && v.anchor !== current.version)
        fail();
    const history = v.history.map((h, i) => { if (!goalExact(h, ['action', 'snapshot']) || !goalActions.includes(h.action))
        fail(); const s = parseGoal(h.snapshot); if (s.id !== id || s.version > v.anchor || before !== null && s.version >= before || i > 0 && s.version >= v.history[i - 1].snapshot.version || s.version === 1 && h.action !== 'create' || s.version > 1 && h.action === 'create')
        fail(); return { action: h.action, snapshot: s }; });
    if (before === null && (!history.length || history[0].snapshot.version !== v.anchor) || v.next !== null && (history.length !== 20 || v.next !== history[19].snapshot.version))
        fail();
    return { actor, goal: id, current, anchor: v.anchor, history, next: v.next };
}
export function parseGoalReceipt(v, r) {
    if (!goalExact(v, ['actor', 'request', 'found', 'receipt']) || v.actor !== r.actor || v.request !== r.request || typeof v.found !== 'boolean')
        fail();
    if (!v.found) {
        if (v.receipt !== null)
            fail();
        return goalClone(v);
    }
    const p = v.receipt;
    if (!goalExact(p, ['goal', 'action', 'expected', 'outcome', 'code', 'version', 'created_at', 'data']) || p.goal !== r.goal || p.action !== r.action || p.expected !== r.expected || !['applied', 'rejected', 'cancelled'].includes(p.outcome))
        fail();
    planHistoryStamp(p.created_at);
    let data = p.data;
    if (p.outcome === 'applied') {
        if (p.code !== 'goal_saved' || p.version !== r.expected + 1)
            fail();
        const d = parseGoal(p.data);
        if (d.id !== r.goal || d.version !== p.version || r.action === 'create' && d.status !== 'active' || r.action === 'edit' && d.status !== 'active' || r.action === 'complete' && d.status !== 'completed' || r.action === 'archive' && d.status !== 'archived')
            fail();
        data = d;
    }
    else if (p.version !== null || p.data !== null || p.outcome === 'cancelled' && p.code !== 'request_cancelled' || p.outcome === 'rejected' && !['goal_unavailable', 'goal_changed', 'goal_state_changed', 'invalid_goal_form'].includes(p.code))
        fail();
    return goalClone({ ...v, receipt: { ...p, data } });
}
