// Generated from homework.ts; no independent edits.
import { validNoteBody, noteChars } from './lesson-review-validation.mjs';
import { validReview } from './lesson-review.mjs';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const integer = (v, min = 0) => Number.isInteger(v) && v >= min && v <= 2147483647;
const stamp = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/.test(v) && Number.isFinite(Date.parse(v));
export const validHomework = (v) => validNoteBody(v) && noteChars(v) <= 3000 && v.trim().length > 0;
export function parseHomework(v, booking, actor) {
    if (!uuid.test(actor) || !uuid.test(booking) || !v || v.actor !== actor || v.booking_id !== booking || !uuid.test(v.student_id) || !uuid.test(v.teacher_id) || v.student_id === v.teacher_id || !['student', 'teacher'].includes(v.role) || actor !== v[v.role + '_id'] || !integer(v.latest_version) || !integer(v.last_attempt) || typeof v.can_submit !== 'boolean' || typeof v.can_feedback !== 'boolean' || !Array.isArray(v.versions) || v.versions.length > 20 || !v.versions.every((n, i) => integer(n, 1) && n <= v.latest_version && (i === 0 || n < v.versions[i - 1])) || !Array.isArray(v.attempts) || v.attempts.length > 20)
        throw Error('invalid_homework_response');
    if (v.latest_version === 0) {
        if (v.assignment !== null || v.versions.length || v.last_attempt || v.attempts.length || v.can_submit || v.can_feedback)
            throw Error('invalid_homework_response');
    }
    else if (!v.assignment || !integer(v.assignment.version, 1) || v.assignment.version > v.latest_version || !validReview(v.assignment) || !stamp(v.assignment.updated_at) || v.versions[0] !== v.latest_version)
        throw Error('invalid_homework_response');
    if (v.attempts.length !== Math.min(v.last_attempt, 20) || v.attempts.some((a, i) => !a || a.attempt !== v.last_attempt - i || !validHomework(a.body) || a.student_id !== v.student_id || !stamp(a.submitted_at) || (a.feedback !== null && (!a.feedback || !integer(a.feedback.version, 1) || !validHomework(a.feedback.body) || a.feedback.teacher_id !== v.teacher_id || !stamp(a.feedback.updated_at)))))
        throw Error('invalid_homework_response');
    if (v.can_submit && (v.role !== 'student' || !v.assignment || v.assignment.version !== v.latest_version || !v.assignment.homework.trim() || v.last_attempt >= 2147483647) || v.can_feedback && (v.role !== 'teacher' || !v.last_attempt))
        throw Error('invalid_homework_response');
    return { ...v, versions: [...v.versions], assignment: v.assignment ? { ...v.assignment } : null, attempts: v.attempts.map((a) => ({ ...a, feedback: a.feedback ? { ...a.feedback } : null })) };
}
const body = (v) => v.role === 'student' ? v.attempts[0]?.body || '' : v.attempts[0]?.feedback?.body || '';
export function createHomework({ rpc, booking, actor, preview = false, active = () => true, onChange = () => { } }) {
    let alive = true;
    const live = () => alive && active(), state = { snapshot: null, remote: null, draft: '', dirty: false, ready: false, busy: false, review: false, error: '', notice: '' };
    const copy = (v) => v ? parseHomework(v, booking, actor) : null;
    const publish = () => { if (live())
        onChange({ ...state, snapshot: copy(state.snapshot), remote: copy(state.remote) }); };
    const adopt = (v) => { state.snapshot = v; state.remote = null; state.draft = body(v); state.dirty = false; state.review = false; };
    const writable = () => live() && !preview && state.ready && !state.busy && !state.remote && !!state.snapshot?.assignment && (state.snapshot.role === 'student' ? state.snapshot.can_submit : state.snapshot.can_feedback && (state.snapshot.attempts[0]?.feedback?.version || 0) < 2147483647);
    async function load(version = state.snapshot?.assignment?.version || null) {
        if (!live() || state.busy)
            return;
        state.busy = true;
        state.ready = false;
        state.review = false;
        state.error = '';
        state.notice = '';
        publish();
        try {
            if (!uuid.test(actor) || !uuid.test(booking) || version !== null && !integer(version, 1))
                throw Error('invalid_homework_response');
            const c = await rpc('homework_contract', {});
            if (!live())
                return;
            if (c?.version !== 1 || c.read !== 'my_homework' || c.submit !== 'submit_my_homework' || c.feedback !== 'feedback_my_homework' || c.max_chars !== 3000 || c.page_size !== 20)
                throw Error('homework_unavailable');
            const v = parseHomework(await rpc('my_homework', { p_user: actor, p_booking: booking, p_version: version }), booking, actor);
            if (!live())
                return;
            if (version !== null && v.assignment?.version !== version)
                throw Error('invalid_homework_response');
            const old = state.snapshot;
            if (old && (v.role !== old.role || v.student_id !== old.student_id || v.teacher_id !== old.teacher_id || v.latest_version < old.latest_version || old.assignment?.version === v.assignment?.version && (v.last_attempt < old.last_attempt || v.last_attempt === old.last_attempt && (v.attempts[0]?.feedback?.version || 0) < (old.attempts[0]?.feedback?.version || 0))))
                throw Error('invalid_homework_response');
            if (state.dirty) {
                state.remote = v;
                state.notice = 'latest_loaded';
            }
            else
                adopt(v);
            state.ready = true;
        }
        catch {
            if (live())
                state.error = 'homework_unavailable';
        }
        finally {
            if (live()) {
                state.busy = false;
                publish();
            }
        }
    }
    function edit(text) { if (!writable() || typeof text !== 'string')
        return; state.draft = text; state.dirty = text !== body(state.snapshot); state.review = false; state.notice = ''; state.error = validHomework(text) ? '' : 'invalid_homework'; publish(); }
    function resolve(keep) { if (!live() || state.busy || !state.ready || !state.remote)
        return; const v = state.remote; if (keep) {
        state.snapshot = v;
        state.remote = null;
        state.dirty = state.draft !== body(v);
        state.review = false;
        state.notice = 'draft_retained';
    }
    else {
        adopt(v);
        state.notice = 'latest_adopted';
    } state.error = ''; publish(); }
    function review() { if (writable() && state.dirty && validHomework(state.draft)) {
        state.review = true;
        state.error = '';
        publish();
    } }
    async function save() {
        if (!writable() || !state.dirty || !state.review || !validHomework(state.draft))
            return;
        const prior = state.snapshot, version = prior.assignment.version, attempt = prior.last_attempt, feedbackVersion = prior.attempts[0]?.feedback?.version || 0, draft = state.draft, student = prior.role === 'student';
        state.busy = true;
        state.review = false;
        state.error = '';
        state.notice = '';
        publish();
        try {
            const args = student ? { p_user: actor, p_booking: booking, p_version: version, p_body: draft, p_attempt: attempt } : { p_user: actor, p_booking: booking, p_version: version, p_attempt: attempt, p_body: draft, p_feedback_version: feedbackVersion };
            const v = parseHomework(await rpc(student ? 'submit_my_homework' : 'feedback_my_homework', args), booking, actor);
            if (!live())
                return;
            const a = v.attempts[0];
            if (v.role !== prior.role || v.student_id !== prior.student_id || v.teacher_id !== prior.teacher_id || v.assignment?.version !== version || ['version', 'summary', 'homework', 'next_focus', 'updated_at'].some(k => v.assignment[k] !== prior.assignment[k]) || v.latest_version < prior.latest_version || v.last_attempt !== (student ? attempt + 1 : attempt) || (student ? (a?.body !== draft || a.feedback !== null) : (a?.body !== prior.attempts[0].body || a.feedback?.version !== feedbackVersion + 1 || a.feedback?.body !== draft)))
                throw Error('invalid_homework_response');
            adopt(v);
            state.notice = student ? 'homework_submitted' : 'feedback_saved';
        }
        catch (e) {
            if (live()) {
                state.ready = false;
                state.error = /homework_conflict|assignment_changed/.test(String(e?.message || '')) ? 'homework_conflict' : 'homework_unknown';
            }
        }
        finally {
            if (live()) {
                state.busy = false;
                publish();
            }
        }
    }
    return { state, load, edit, resolve, review, save, close: () => { alive = false; state.snapshot = null; state.remote = null; state.draft = ''; state.dirty = false; state.ready = false; state.review = false; } };
}
