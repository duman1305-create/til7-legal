// Generated from homeworkHistory.ts; no independent edits.
import { validReview } from './lesson-review.mjs';
import { validHomework, parseHomework } from './homework.mjs';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const integer = (v) => Number.isInteger(v) && v >= 1 && v <= 2147483647;
const stamp = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/.test(v) && Number.isFinite(Date.parse(v));
export const historyNumber = (kind, row) => kind === 'answers' ? row.attempt : row.version;
export function parseHistory(v, actor, booking, kind, version, attempt, before) {
    if (!uuid.test(actor) || !uuid.test(booking) || !v || v.actor !== actor || v.booking_id !== booking || !uuid.test(v.student_id) || !uuid.test(v.teacher_id) || v.student_id === v.teacher_id || !['student', 'teacher'].includes(v.role) || actor !== v[v.role + '_id'] || v.kind !== kind || v.review_version !== version || v.attempt !== attempt || v.before !== before || !Array.isArray(v.rows) || v.rows.length > 20)
        throw Error('invalid_history');
    if (!['versions', 'answers', 'feedback'].includes(kind) || before !== null && !integer(before) || kind === 'versions' && (version !== null || attempt !== null) || kind !== 'versions' && !integer(version) || kind === 'answers' && attempt !== null || kind === 'feedback' && !integer(attempt))
        throw Error('invalid_history');
    for (let i = 0; i < v.rows.length; i++) {
        const r = v.rows[i], n = historyNumber(kind, r || {});
        if (!r || !integer(n) || i > 0 && n >= historyNumber(kind, v.rows[i - 1]) || before !== null && n >= before)
            throw Error('invalid_history');
        if (kind === 'versions' && (!validReview(r) || !stamp(r.updated_at)) || kind === 'answers' && (!validHomework(r.body) || r.student_id !== v.student_id || !stamp(r.submitted_at)) || kind === 'feedback' && (!validHomework(r.body) || r.teacher_id !== v.teacher_id || !stamp(r.updated_at)))
            throw Error('invalid_history');
    }
    if (v.next !== null && (!integer(v.next) || v.rows.length !== 20 || v.next !== historyNumber(kind, v.rows[19])))
        throw Error('invalid_history');
    return { ...v, rows: v.rows.map((r) => ({ ...r })) };
}
const copy = (p) => p ? { ...p, rows: p.rows.map(r => ({ ...r })) } : null;
export function createHomeworkHistory({ rpc, actor, booking, preview = false, active = () => true, onChange = () => { } }) {
    let participants = null;
    const bindParticipants = (v) => { if (participants && (v.role !== participants.role || v.student_id !== participants.student_id || v.teacher_id !== participants.teacher_id))
        throw Error('invalid_history'); participants = { role: v.role, student_id: v.student_id, teacher_id: v.teacher_id }; };
    let alive = true;
    const live = () => alive && active(), state = { versions: null, answers: null, feedback: null, selectedVersion: null, selectedAnswer: null, busy: false, error: '' };
    const emit = () => { if (live())
        onChange({ ...state, versions: copy(state.versions), answers: copy(state.answers), feedback: copy(state.feedback), selectedVersion: state.selectedVersion ? { ...state.selectedVersion } : null, selectedAnswer: state.selectedAnswer ? { ...state.selectedAnswer } : null }); };
    async function load(kind = 'versions', more = false) {
        if (!live() || preview || state.busy || !['versions', 'answers', 'feedback'].includes(kind) || more && !state[kind]?.next || kind !== 'versions' && !state.selectedVersion || kind === 'feedback' && !state.selectedAnswer)
            return;
        const version = kind === 'versions' ? null : state.selectedVersion.version, attempt = kind === 'feedback' ? state.selectedAnswer.attempt : null, before = more ? state[kind].next : null;
        if (!more && kind === 'versions') {
            state.selectedVersion = null;
            state.selectedAnswer = null;
            state.answers = null;
            state.feedback = null;
        }
        else if (!more && kind === 'answers') {
            state.selectedAnswer = null;
            state.feedback = null;
        }
        state.busy = true;
        state.error = '';
        emit();
        try {
            if (!uuid.test(actor) || !uuid.test(booking))
                throw Error('invalid_history');
            const c = await rpc('homework_history_contract', {});
            if (!live())
                return;
            if (c?.version !== 1 || c.read !== 'my_homework_history' || c.page_size !== 20)
                throw Error('history_unavailable');
            const p = parseHistory(await rpc('my_homework_history', { p_user: actor, p_booking: booking, p_kind: kind, p_version: version, p_attempt: attempt, p_before: before }), actor, booking, kind, version, attempt, before);
            if (!live())
                return;
            bindParticipants(p);
            if (more) {
                const rows = state[kind].rows;
                if (p.rows.some(r => rows.some(x => historyNumber(kind, r) === historyNumber(kind, x))))
                    throw Error('invalid_history');
                p.rows = [...rows, ...p.rows];
            }
            state[kind] = p;
        }
        catch {
            if (live())
                state.error = 'history_unavailable';
        }
        finally {
            if (live()) {
                state.busy = false;
                emit();
            }
        }
    }
    // Read the exact archive through the existing homework projection. History
    // cursors must already exist: a guessed n+1 is not a valid seek token.
    async function openVersion(n) {
        if (!live() || preview || state.busy)
            return;
        state.versions = null;
        state.selectedVersion = null;
        state.selectedAnswer = null;
        state.answers = null;
        state.feedback = null;
        if (!integer(n)) {
            state.error = 'history_target_invalid';
            emit();
            return;
        }
        state.busy = true;
        state.error = '';
        emit();
        let found = false;
        try {
            if (!uuid.test(actor) || !uuid.test(booking))
                throw Error('invalid_history');
            const c = await rpc('homework_contract', {});
            if (!live())
                return;
            if (c?.version !== 1 || c.read !== 'my_homework' || c.submit !== 'submit_my_homework' || c.feedback !== 'feedback_my_homework' || c.max_chars !== 3000 || c.page_size !== 20)
                throw Error('history_unavailable');
            const v = parseHomework(await rpc('my_homework', { p_user: actor, p_booking: booking, p_version: n }), booking, actor);
            if (!live())
                return;
            if (v.assignment?.version !== n)
                throw Error('invalid_history');
            bindParticipants(v);
            state.selectedVersion = { ...v.assignment };
            found = true;
        }
        catch (e) {
            if (live())
                state.error = e?.message === 'homework_not_found' ? 'history_version_missing' : 'history_unavailable';
        }
        finally {
            if (live()) {
                state.busy = false;
                emit();
            }
        }
        if (found && live())
            await load('answers');
    }
    async function selectVersion(n) { if (!live() || state.busy)
        return; const v = state.versions?.rows.find(r => historyNumber('versions', r) === n); if (!v)
        return; state.selectedVersion = { ...v }; state.selectedAnswer = null; state.answers = null; state.feedback = null; await load('answers'); }
    async function selectAnswer(n) { if (!live() || state.busy || !state.selectedVersion)
        return; const a = state.answers?.rows.find(r => historyNumber('answers', r) === n); if (!a)
        return; state.selectedAnswer = { ...a }; state.feedback = null; await load('feedback'); }
    return { state, load, openVersion, selectVersion, selectAnswer, close: () => { alive = false; participants = null; state.versions = null; state.answers = null; state.feedback = null; state.selectedVersion = null; state.selectedAnswer = null; } };
}
