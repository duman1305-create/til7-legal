// Generated from learningProgress.ts; no independent edits.
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const stamp = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{6}Z$/.test(s) && Number.isFinite(Date.parse(s));
const n = (v) => Number.isSafeInteger(v) && v >= 0;
const earlier = (a, b) => a.ends_at < b.ends_at || a.ends_at === b.ends_at && a.booking_id < b.booking_id;
export function parseProgress(v, actor, role, before = null) {
    if (!uuid.test(actor) || !['student', 'teacher'].includes(role) || !v || v.actor !== actor || v.role !== role || !v.totals || !['courses', 'published', 'awaiting_submission', 'awaiting_feedback', 'feedback_ready'].every(k => n(v.totals[k])) || v.totals.published > v.totals.courses || v.totals.awaiting_submission + v.totals.awaiting_feedback + v.totals.feedback_ready > v.totals.published || !Array.isArray(v.rows) || v.rows.length > 20 || v.rows.length > v.totals.courses)
        throw Error('invalid_progress');
    const ids = new Set();
    for (let i = 0; i < v.rows.length; i++) {
        const r = v.rows[i];
        if (!r || !uuid.test(r.booking_id) || !uuid.test(r.peer_id) || r.peer_id === actor || !stamp(r.ends_at) || typeof r.peer_name !== 'string' || typeof r.next_focus !== 'string' || Array.from(r.next_focus).length > 1000 || !n(r.review_version) || r.review_version > 2147483647 || !['none', 'awaiting_submission', 'awaiting_feedback', 'feedback_ready'].includes(r.homework_state) || r.review_version === 0 && (r.homework_state !== 'none' || r.next_focus !== '') || ids.has(r.booking_id) || i > 0 && !earlier(r, v.rows[i - 1]) || before && !earlier(r, before))
            throw Error('invalid_progress');
        ids.add(r.booking_id);
    }
    if (v.next !== null && (v.rows.length !== 20 || !v.next || v.next.booking_id !== v.rows[19].booking_id || v.next.ends_at !== v.rows[19].ends_at))
        throw Error('invalid_progress');
    return { ...v, totals: { ...v.totals }, rows: v.rows.map((r) => ({ ...r })), next: v.next ? { ...v.next } : null };
}
export function createLearningProgress({ rpc, actor, role, preview = false, active = () => true, onChange = () => { } }) {
    let alive = true;
    const live = () => alive && active(), state = { page: null, busy: false, error: '' };
    const emit = () => { if (live())
        onChange({ ...state, page: state.page ? { ...state.page, totals: { ...state.page.totals }, rows: state.page.rows.map(r => ({ ...r })), next: state.page.next ? { ...state.page.next } : null } : null }); };
    async function load(more = false) {
        if (!live() || preview || state.busy || more && !state.page?.next)
            return;
        const before = more ? state.page.next : null;
        state.busy = true;
        state.error = '';
        emit();
        try {
            const c = await rpc('learning_progress_contract', {});
            if (!live())
                return;
            if (c?.version !== 1 || c.read !== 'my_learning_progress' || c.page_size !== 20)
                throw Error('progress_unavailable');
            const page = parseProgress(await rpc('my_learning_progress', { p_user: actor, p_role: role, p_before_end: before?.ends_at || null, p_before_id: before?.booking_id || null }), actor, role, before);
            if (!live())
                return;
            if (more) {
                const old = state.page.rows;
                if (page.rows.some(r => old.some(x => x.booking_id === r.booking_id)))
                    throw Error('invalid_progress');
                page.rows = [...old, ...page.rows];
            }
            state.page = page;
        }
        catch {
            if (live())
                state.error = 'progress_unavailable';
        }
        finally {
            if (live()) {
                state.busy = false;
                emit();
            }
        }
    }
    return { state, load, close: () => { alive = false; state.page = null; } };
}
