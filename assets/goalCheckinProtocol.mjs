// Generated from goalCheckinProtocol.ts. Do not edit independently.
import { goalID, goalExact, goalClone, parseGoal } from './learningGoalsProtocol.mjs';
import { validNoteBody, noteChars } from './lesson-review-validation.mjs';
import { planHistoryStamp } from './reviewPlanHistory.mjs';
export const blankCheckin = () => ({ on_day: '', achieved: '', challenge: '', next_step: '' });
const integer = (v) => Number.isInteger(v) && v >= 1 && v <= 2147483647, fail = () => { throw Error('invalid_checkin_response'); };
export function checkinForm(v) { if (!goalExact(v, ['on_day', 'achieved', 'challenge', 'next_step']) || typeof v.on_day !== 'string' || !/^(20\d{2}|2100)-\d\d-\d\d$/.test(v.on_day))
    throw Error('invalid_checkin_form'); const date = new Date(v.on_day + 'T00:00:00Z'); if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== v.on_day)
    throw Error('invalid_checkin_form'); const out = { on_day: v.on_day }; for (const k of ['achieved', 'challenge', 'next_step']) {
    if (!validNoteBody(v[k]))
        throw Error('invalid_checkin_form');
    out[k] = v[k].trim();
    if (noteChars(out[k]) > 500 || k === 'achieved' && !out[k])
        throw Error('invalid_checkin_form');
} return out; }
export function parseCheckinRecord(v, actor, backend) { if (!goalExact(v, ['version', 'actor', 'backend', 'goal', 'request', 'source_version']) || v.version !== 1 || v.actor !== actor || v.backend !== backend || !goalID(v.goal) || !goalID(v.request) || !integer(v.source_version))
    throw Error('checkin_storage_invalid'); return { version: 1, actor, backend, goal: v.goal, request: v.request, source_version: v.source_version }; }
export function parseCheckin(v, goal) { if (!goalExact(v, ['id', 'goal', 'source_version', 'on_day', 'achieved', 'challenge', 'next_step', 'created_at', 'source']) || !goalID(v.id) || v.goal !== goal || !integer(v.source_version))
    fail(); const form = checkinForm({ on_day: v.on_day, achieved: v.achieved, challenge: v.challenge, next_step: v.next_step }), source = parseGoal(v.source); if (form.achieved !== v.achieved || form.challenge !== v.challenge || form.next_step !== v.next_step || source.id !== goal || source.version !== v.source_version || source.status === 'archived' || planHistoryStamp(v.created_at) < planHistoryStamp(source.updated_at))
    fail(); return { id: v.id, goal, source_version: v.source_version, ...form, created_at: v.created_at, source }; }
export function parseCheckinContract(v) { if (!goalExact(v, ['version', 'read', 'write', 'request', 'close_missing', 'page_size', 'max_chars', 'self_reported', 'append_only']) || v.version !== 1 || v.read !== 'my_goal_checkins' || v.write !== 'add_goal_checkin' || v.request !== 'my_goal_checkin_request' || v.close_missing !== 'close_goal_checkin_request' || v.page_size !== 20 || v.max_chars !== 500 || v.self_reported !== true || v.append_only !== true)
    fail(); }
export function parseCheckinPage(v, actor, goal, before) { if (!goalExact(v, ['actor', 'goal', 'current', 'items', 'next']) || v.actor !== actor || v.goal !== goal || !Array.isArray(v.items) || v.items.length > 20)
    fail(); const current = parseGoal(v.current); if (current.id !== goal)
    fail(); const items = v.items.map((x) => parseCheckin(x, goal)), ids = new Set(); for (let i = 0; i < items.length; i++) {
    const r = items[i], p = i ? items[i - 1] : before;
    if (ids.has(r.id) || r.source_version > current.version || p && !(planHistoryStamp(r.created_at) < planHistoryStamp(p.created_at) || planHistoryStamp(r.created_at) === planHistoryStamp(p.created_at) && r.id < p.id))
        fail();
    ids.add(r.id);
} if (v.next !== null) {
    const last = items[19];
    if (!last || !goalExact(v.next, ['id', 'created_at']) || v.next.id !== last.id || v.next.created_at !== last.created_at)
        fail();
} return { actor, goal, current, items, next: goalClone(v.next) }; }
export function parseCheckinReceipt(v, r) { if (!goalExact(v, ['actor', 'request', 'found', 'receipt']) || v.actor !== r.actor || v.request !== r.request || typeof v.found !== 'boolean')
    fail(); if (!v.found) {
    if (v.receipt !== null)
        fail();
    return goalClone(v);
} const p = v.receipt; if (!goalExact(p, ['goal', 'source_version', 'outcome', 'code', 'created_at', 'data']) || p.goal !== r.goal || p.source_version !== r.source_version || !['applied', 'rejected', 'cancelled'].includes(p.outcome))
    fail(); planHistoryStamp(p.created_at); let data = null; if (p.outcome === 'applied') {
    if (p.code !== 'checkin_saved')
        fail();
    data = parseCheckin(p.data, r.goal);
    if (data.id !== r.request || data.source_version !== r.source_version)
        fail();
}
else if (p.data !== null || p.outcome === 'cancelled' && p.code !== 'request_cancelled' || p.outcome === 'rejected' && !['goal_unavailable', 'goal_changed', 'goal_archived', 'invalid_checkin_form', 'request_unavailable'].includes(p.code))
    fail(); return goalClone({ ...v, receipt: { ...p, data } }); }
