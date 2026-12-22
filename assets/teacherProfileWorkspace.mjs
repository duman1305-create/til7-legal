// Generated from teacherProfileWorkspace.ts. Do not edit independently.
// Keeps two independent controllers. Read results are never adopted by editor.
export function createTeacherProfileWorkspace({ editorFactory, historyFactory, onChange = () => { }, active = () => true }) {
    let alive = true, clearing = false, initializing = true, reading = false, emitting = false, editor, history;
    const state = () => { const previous = reading; reading = true; try {
        const e = editor.state, h = history.state;
        return { ...e, busy: e.busy || h.busy, waiting: e.waiting || h.waiting, canEdit: e.canEdit && !h.busy, history: h };
    }
    finally {
        reading = previous;
    } };
    const emit = () => { if (alive && active() && !clearing && !initializing && !reading && !emitting) {
        emitting = true;
        try {
            onChange(state());
        }
        catch { /* Observer failures cannot alter permits. */ }
        finally {
            emitting = false;
        }
    } };
    const clear = (notify = true) => { if (clearing)
        return; clearing = true; try {
        editor?.clear();
        history?.clear(false);
    }
    finally {
        clearing = false;
    } if (notify)
        emit(); };
    const invalid = () => clear();
    editor = editorFactory((e) => { if (!clearing && history && (e.busy || ['forbidden', 'not_authenticated'].includes(e.error))) {
        clearing = true;
        try {
            history.clear(false);
        }
        finally {
            clearing = false;
        }
    } emit(); }, invalid);
    history = historyFactory((h) => { if (!clearing && editor && ['forbidden', 'not_authenticated'].includes(h.error)) {
        clearing = true;
        try {
            editor.clear();
        }
        finally {
            clearing = false;
        }
    } emit(); }, invalid);
    initializing = false;
    const editorAllowed = () => alive && active() && !editor.state.busy && !history.state.busy;
    const historyAllowed = () => alive && active() && !editor.state.busy && !editor.state.review && !history.state.busy;
    return { get state() { return state(); }, clear, close() { if (!alive)
            return; clear(false); alive = false; editor.close(); history.close(); },
        async load() { if (editorAllowed())
            await editor.load(); }, edit(field, value) { if (editorAllowed())
            editor.edit(field, value); }, toggle(code) { if (editorAllowed())
            editor.toggle(code); },
        async reviewSave() { if (editorAllowed())
            await editor.reviewSave(); }, async reviewClear() { if (editorAllowed())
            await editor.reviewClear(); }, async confirm() { if (editorAllowed())
            await editor.confirm(); },
        cancel() { if (editorAllowed())
            editor.cancel(); }, chooseDraft(keep) { if (editorAllowed())
            editor.chooseDraft(keep); },
        historyEdit(value) { if (historyAllowed())
            history.edit(value); }, async historyLoad(more = false) { if (historyAllowed())
            await history.load(more); },
        historyEditable() { return historyAllowed() && history.state.enabled; },
        async historyQuery() { if (historyAllowed())
            await history.query(); }, async historySelect(request) { if (historyAllowed() && history.state.items.some((r) => r.request_id === request))
            await history.query(request); }
    };
}
