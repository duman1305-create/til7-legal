// Generated from lessonNotes.ts. Do not edit independently.
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const noteChars = (body) => Array.from(body).length;
export function validNoteBody(body) {
    if (typeof body !== 'string' || noteChars(body) > 5000 || body.includes('\u0000'))
        return false;
    for (let i = 0; i < body.length; i++) {
        const code = body.charCodeAt(i);
        if (code >= 0xd800 && code <= 0xdbff) {
            const next = body.charCodeAt(++i);
            if (!(next >= 0xdc00 && next <= 0xdfff))
                return false;
        }
        else if (code >= 0xdc00 && code <= 0xdfff)
            return false;
    }
    return true;
}
export function parseNote(v, booking, actor) {
    if (!uuid.test(booking) || !uuid.test(actor) || !v || v.actor !== actor || v.booking_id !== booking || !validNoteBody(v.body) || !Number.isInteger(v.version) || v.version < 0 || v.version > 2147483647)
        throw Error('invalid_note_response');
    if (v.version === 0) {
        if (v.body !== '' || v.updated_by !== null || v.updated_at !== null)
            throw Error('invalid_note_response');
    }
    else if (typeof v.updated_by !== 'string' || !uuid.test(v.updated_by) || typeof v.updated_at !== 'string' || !/^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/.test(v.updated_at) || !Number.isFinite(Date.parse(v.updated_at)))
        throw Error('invalid_note_response');
    return { actor: v.actor, booking_id: v.booking_id, body: v.body, version: v.version, updated_by: v.updated_by, updated_at: v.updated_at };
}
export function createLessonNotes({ rpc, booking, actor, active = () => true, onChange = () => { }, blocked = () => false, onSettled = () => { } }) {
    let alive = true;
    const live = () => alive && active();
    const state = { snapshot: null, draft: '', remote: null, ready: false, busy: false, dirty: false, review: false, error: '', notice: '' };
    const publish = () => { if (live())
        onChange({ ...state, snapshot: state.snapshot ? { ...state.snapshot } : null, remote: state.remote ? { ...state.remote } : null }); };
    const adopt = (v) => { state.snapshot = v; state.draft = v.body; state.remote = null; state.dirty = false; state.review = false; };
    async function load() {
        if (!live() || blocked() || state.busy)
            return;
        state.busy = true;
        state.ready = false;
        state.review = false;
        state.error = '';
        state.notice = '';
        publish();
        try {
            if (!uuid.test(actor) || !uuid.test(booking))
                throw Error('invalid_note_response');
            const contract = await rpc('lesson_notes_contract', {});
            if (!live())
                return;
            if (contract?.version !== 1 || contract.read !== 'my_lesson_note' || contract.write !== 'save_my_lesson_note' || contract.max_chars !== 5000)
                throw Error('note_unavailable');
            const v = parseNote(await rpc('my_lesson_note', { p_user: actor, p_booking: booking }), booking, actor);
            if (!live())
                return;
            if (state.snapshot && v.version < state.snapshot.version)
                throw Error('invalid_note_response');
            if (state.dirty) {
                state.remote = v;
                state.notice = v.body === state.draft ? 'latest_matches' : 'latest_loaded';
            }
            else
                adopt(v);
            state.ready = true;
        }
        catch {
            if (live())
                state.error = 'note_unavailable';
        }
        finally {
            state.busy = false;
            publish();
            onSettled();
        }
    }
    function edit(body) { if (!live() || blocked() || state.busy || !state.ready || state.remote || !state.snapshot)
        return; state.draft = body; state.dirty = body !== state.snapshot.body; state.review = false; state.error = validNoteBody(body) ? '' : 'invalid_note'; state.notice = ''; publish(); }
    function resolve(keep) { if (!live() || blocked() || state.busy || !state.ready || !state.remote)
        return; const v = state.remote; if (keep) {
        state.snapshot = v;
        state.remote = null;
        state.dirty = state.draft !== v.body;
        state.review = false;
        state.notice = state.dirty ? 'draft_retained' : 'latest_matches';
    }
    else {
        adopt(v);
        state.notice = 'latest_adopted';
    } state.error = validNoteBody(state.draft) ? '' : 'invalid_note'; publish(); }
    function review() { if (live() && !blocked() && state.ready && !state.busy && state.dirty && !state.remote && validNoteBody(state.draft) && state.snapshot && state.snapshot.version < 2147483647) {
        state.review = true;
        state.error = '';
        publish();
    } }
    async function save() {
        if (!live() || blocked() || state.busy || !state.ready || !state.dirty || !state.review || state.remote || !state.snapshot || state.snapshot.version >= 2147483647 || !validNoteBody(state.draft))
            return;
        const body = state.draft, version = state.snapshot.version;
        state.busy = true;
        state.review = false;
        state.error = '';
        state.notice = '';
        publish();
        try {
            const v = parseNote(await rpc('save_my_lesson_note', { p_user: actor, p_booking: booking, p_body: body, p_version: version }), booking, actor);
            if (!live())
                return;
            if (v.version !== version + 1 || v.body !== body || v.updated_by !== actor)
                throw Error('invalid_note_response');
            adopt(v);
            state.notice = 'note_saved';
        }
        catch (e) {
            if (live()) {
                state.ready = false;
                state.error = String(e?.message || '').includes('note_conflict') ? 'note_conflict' : 'note_unknown';
            }
        }
        finally {
            state.busy = false;
            publish();
            onSettled();
        }
    }
    return { state, load, edit, resolve, review, save, close: () => { alive = false; state.ready = false; state.snapshot = null; state.remote = null; state.draft = ''; state.dirty = false; state.review = false; } };
}
