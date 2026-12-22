// Generated from lessonReview.ts; no independent edits.
import { validNoteBody, noteChars } from './lesson-review-validation.mjs';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const reviewLimits = { summary: 3000, homework: 3000, next_focus: 1000 };
const empty = () => ({ summary: '', homework: '', next_focus: '' });
const fields = (v) => ({ summary: v.summary, homework: v.homework, next_focus: v.next_focus });
const same = (a, b) => Object.keys(reviewLimits).every(k => a[k] === b[k]);
export function validReview(v, allowEmpty = false) { return !!v && Object.entries(reviewLimits).every(([k, max]) => validNoteBody(v[k]) && noteChars(v[k]) <= max) && (allowEmpty || v.summary.trim().length > 0); }
export function parseReview(v, booking, actor) {
    if (!uuid.test(booking) || !uuid.test(actor) || !v || v.actor !== actor || v.booking_id !== booking || !['student', 'teacher'].includes(v.role) || typeof v.can_publish !== 'boolean' || (v.role === 'student' && v.can_publish) || !Number.isInteger(v.version) || v.version < 0 || v.version > 2147483647 || !validReview(v, v.version === 0))
        throw Error('invalid_review_response');
    if (v.version === 0) {
        if (!same(v, empty()) || v.updated_by !== null || v.updated_at !== null)
            throw Error('invalid_review_response');
    }
    else if (typeof v.updated_by !== 'string' || !uuid.test(v.updated_by) || (v.role === 'teacher' && v.updated_by !== actor) || typeof v.updated_at !== 'string' || !/^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/.test(v.updated_at) || !Number.isFinite(Date.parse(v.updated_at)))
        throw Error('invalid_review_response');
    return { ...fields(v), actor: v.actor, booking_id: v.booking_id, role: v.role, can_publish: v.can_publish, version: v.version, updated_by: v.updated_by, updated_at: v.updated_at };
}
export function createLessonReview({ rpc, booking, actor, preview = false, active = () => true, onChange = () => { } }) {
    let alive = true;
    const live = () => alive && active();
    const state = { snapshot: null, draft: empty(), remote: null, ready: false, busy: false, dirty: false, review: false, error: '', notice: '' };
    const publish = () => { if (live())
        onChange({ ...state, draft: { ...state.draft }, snapshot: state.snapshot ? { ...state.snapshot } : null, remote: state.remote ? { ...state.remote } : null }); };
    const adopt = (v) => { state.snapshot = v; state.draft = fields(v); state.remote = null; state.dirty = false; state.review = false; };
    const writable = () => live() && !preview && state.ready && !state.busy && !state.remote && state.snapshot?.role === 'teacher' && state.snapshot.can_publish && state.snapshot.version < 2147483647;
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
                throw Error('invalid_review_response');
            const c = await rpc('lesson_review_contract', {});
            if (!live())
                return;
            if (c?.version !== 1 || c.read !== 'my_lesson_review' || c.write !== 'publish_lesson_review' || c.summary_max !== 3000 || c.homework_max !== 3000 || c.next_max !== 1000)
                throw Error('review_unavailable');
            const v = parseReview(await rpc('my_lesson_review', { p_user: actor, p_booking: booking }), booking, actor);
            if (!live())
                return;
            if (state.snapshot && (v.version < state.snapshot.version || v.role !== state.snapshot.role))
                throw Error('invalid_review_response');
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
                state.error = 'review_unavailable';
        }
        finally {
            if (live()) {
                state.busy = false;
                publish();
            }
        }
    }
    function edit(field, value) { if (!writable() || !Object.hasOwn(reviewLimits, field) || typeof value !== 'string')
        return; state.draft = { ...state.draft, [field]: value }; state.dirty = !same(state.draft, state.snapshot); state.review = false; state.notice = ''; state.error = validReview(state.draft) ? '' : 'invalid_review'; publish(); }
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
    } state.error = validReview(state.draft, true) ? '' : 'invalid_review'; publish(); }
    function review() { if (writable() && state.dirty && validReview(state.draft)) {
        state.review = true;
        state.error = '';
        publish();
    } }
    async function save() {
        if (!writable() || !state.dirty || !state.review || !validReview(state.draft))
            return;
        const draft = { ...state.draft }, version = state.snapshot.version;
        state.busy = true;
        state.review = false;
        state.error = '';
        state.notice = '';
        publish();
        try {
            const v = parseReview(await rpc('publish_lesson_review', { p_user: actor, p_booking: booking, p_summary: draft.summary, p_homework: draft.homework, p_next: draft.next_focus, p_version: version }), booking, actor);
            if (!live())
                return;
            if (v.role !== 'teacher' || v.version !== version + 1 || !same(v, draft) || v.updated_by !== actor)
                throw Error('invalid_review_response');
            adopt(v);
            state.notice = 'review_saved';
        }
        catch (e) {
            if (live()) {
                state.ready = false;
                state.error = String(e?.message || '').includes('review_conflict') ? 'review_conflict' : 'review_unknown';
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
