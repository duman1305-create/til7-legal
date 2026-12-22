// Generated from reviewPlan.ts; no independent edits.
import { validNoteBody, noteChars } from './lesson-review-validation.mjs';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const integer = (v, min = 0) => Number.isInteger(v) && v >= min && v <= 2147483647;
const stamp = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/.test(v) && Number.isFinite(Date.parse(v));
export const planLimits = { body: 2000, planned_on: 10, state: 7, reflection: 2000 };
const empty = () => ({ body: '', planned_on: '', state: 'pending', reflection: '' });
const fields = (v) => ({ body: v.body, planned_on: v.planned_on, state: v.state, reflection: v.reflection });
const same = (a, b) => Object.keys(planLimits).every(k => a[k] === b[k]);
export function validPlanDay(v) { return typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && v >= '2000-01-01' && v <= '2100-12-31' && Number.isFinite(Date.parse(v + 'T00:00:00Z')) && new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) === v; }
export function validPlan(v, allowEmpty = false) { return !!v && ['body', 'reflection'].every(k => validNoteBody(v[k]) && noteChars(v[k]) <= 2000) && ['pending', 'done'].includes(v.state) && (allowEmpty && same(v, empty()) || validPlanDay(v.planned_on) && v.body.trim().length > 0 && (v.state !== 'done' || v.reflection.trim().length > 0)); }
export function parsePlan(v, booking, actor) {
    if (!uuid.test(actor) || !uuid.test(booking) || !v || v.actor !== actor || v.booking_id !== booking || !uuid.test(v.student_id) || !uuid.test(v.teacher_id) || v.student_id === v.teacher_id || !['student', 'teacher'].includes(v.role) || v[v.role + '_id'] !== actor || typeof v.can_write !== 'boolean' || v.role === 'teacher' && v.can_write || !integer(v.published_version) || v.can_write && !v.published_version || !validNoteBody(v.suggestion) || noteChars(v.suggestion) > 1000 || !validNoteBody(v.practice) || noteChars(v.practice) > 3000 || !integer(v.version) || !Array.isArray(v.history) || v.history.length !== Math.min(v.version, 20))
        throw Error('invalid_plan_response');
    const record = (p) => integer(p.version, 1) && integer(p.source_version, 1) && p.source_version <= v.published_version && validPlan(p) && stamp(p.updated_at) && (p.state === 'done' ? stamp(p.completed_at) : p.completed_at === null);
    if (v.published_version === 0 && (v.suggestion !== '' || v.practice !== ''))
        throw Error('invalid_plan_response');
    if (v.version === 0) {
        if (!same(v, empty()) || v.source_version !== 0 || v.updated_at !== null || v.completed_at !== null)
            throw Error('invalid_plan_response');
    }
    else if (!record(v) || v.history.some((p, i) => p.version !== v.version - i || !record(p)) || !same(v, v.history[0]) || ['version', 'source_version', 'updated_at', 'completed_at'].some(k => v[k] !== v.history[0][k]))
        throw Error('invalid_plan_response');
    return { ...v, ...fields(v), history: v.history.map((p) => ({ ...p })) };
}
const copy = (v) => v ? { ...v, history: v.history.map(p => ({ ...p })) } : null;
export function createReviewPlan({ rpc, booking, actor, preview = false, active = () => true, onChange = () => { } }) {
    let alive = true;
    const live = () => alive && active();
    const state = { snapshot: null, draft: empty(), remote: null, ready: false, busy: false, dirty: false, review: false, error: '', notice: '' };
    const publish = () => { if (live())
        onChange({ ...state, draft: { ...state.draft }, snapshot: copy(state.snapshot), remote: copy(state.remote) }); };
    const adopt = (v) => { state.snapshot = v; state.draft = fields(v); state.remote = null; state.dirty = false; state.review = false; };
    const writable = () => live() && !preview && state.ready && !state.busy && !state.remote && state.snapshot?.role === 'student' && state.snapshot.can_write && state.snapshot.version < 2147483647;
    async function load() {
        if (!live() || state.busy)
            return;
        state.busy = true;
        state.ready = false;
        state.review = false;
        state.error = '';
        state.notice = '';
        publish();
        try {
            if (!uuid.test(actor) || !uuid.test(booking))
                throw Error('invalid_plan_response');
            const c = await rpc('review_plan_contract', {});
            if (!live())
                return;
            if (c?.version !== 1 || c.read !== 'my_review_plan' || c.write !== 'save_my_review_plan' || c.max_chars !== 2000 || c.history_size !== 20)
                throw Error('plan_unavailable');
            const v = parsePlan(await rpc('my_review_plan', { p_user: actor, p_booking: booking }), booking, actor);
            if (!live())
                return;
            if (state.snapshot && (v.version < state.snapshot.version || v.role !== state.snapshot.role || v.student_id !== state.snapshot.student_id || v.teacher_id !== state.snapshot.teacher_id || v.published_version < state.snapshot.published_version))
                throw Error('invalid_plan_response');
            if (state.dirty) {
                state.remote = v;
                state.notice = same(v, state.draft) ? 'latest_matches' : 'latest_loaded';
            }
            else
                adopt(v);
            state.ready = true;
        }
        catch {
            if (live())
                state.error = 'plan_unavailable';
        }
        finally {
            if (live()) {
                state.busy = false;
                publish();
            }
        }
    }
    function edit(field, value) { if (!writable() || !Object.hasOwn(planLimits, field) || typeof value !== 'string')
        return; state.draft = { ...state.draft, [field]: value }; state.dirty = !same(state.draft, state.snapshot); state.review = false; state.notice = ''; state.error = validPlan(state.draft) ? '' : 'invalid_plan'; publish(); }
    function resolve(keep) { if (!live() || state.busy || !state.ready || !state.remote)
        return; const v = state.remote; if (keep) {
        state.snapshot = v;
        state.remote = null;
        state.dirty = !same(state.draft, v);
        state.review = false;
        state.notice = state.dirty ? 'draft_retained' : 'latest_matches';
    }
    else {
        adopt(v);
        state.notice = 'latest_adopted';
    } state.error = validPlan(state.draft, true) ? '' : 'invalid_plan'; publish(); }
    function review() { if (writable() && state.dirty && validPlan(state.draft)) {
        state.review = true;
        state.error = '';
        publish();
    } }
    async function save() {
        if (!writable() || !state.dirty || !state.review || !validPlan(state.draft))
            return;
        const prior = state.snapshot, draft = { ...state.draft }, version = prior.version, source = prior.published_version;
        state.busy = true;
        state.review = false;
        state.error = '';
        state.notice = '';
        publish();
        try {
            const v = parsePlan(await rpc('save_my_review_plan', { p_user: actor, p_booking: booking, p_body: draft.body, p_day: draft.planned_on, p_state: draft.state, p_reflection: draft.reflection, p_version: version, p_source_version: source }), booking, actor);
            if (!live())
                return;
            if (v.role !== 'student' || v.version !== version + 1 || !same(v, draft) || v.source_version !== source || v.published_version < source || v.student_id !== prior.student_id || v.teacher_id !== prior.teacher_id)
                throw Error('invalid_plan_response');
            adopt(v);
            state.notice = 'plan_saved';
        }
        catch (e) {
            if (live()) {
                state.ready = false;
                state.error = /plan_conflict|plan_source_changed/.test(String(e?.message || '')) ? 'plan_conflict' : 'plan_unknown';
            }
        }
        finally {
            if (live()) {
                state.busy = false;
                publish();
            }
        }
    }
    return { state, load, edit, resolve, review, save, close: () => { alive = false; state.snapshot = null; state.remote = null; state.draft = empty(); state.dirty = false; state.ready = false; state.review = false; } };
}
