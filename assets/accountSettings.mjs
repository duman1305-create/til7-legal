import { validAccountZone } from './accountTimezone.mjs';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function parseSettings(v, actor) { if (!v || v.user_id !== actor || !['zh', 'en'].includes(v.language) || !validAccountZone(v.timezone) || typeof v.email_reminders !== 'boolean' || v.version !== null && !uuid.test(v.version))
    throw Error('invalid_response'); return v; }
export async function readAccountSettings(rpc, actor, active = () => true) { const c = await rpc('account_settings_contract', {}); if (!active())
    throw Error('forbidden'); if (c?.version !== 1 || c.read !== 'my_account_settings' || c.write !== 'save_account_settings_checked')
    throw Error('service_unavailable'); return parseSettings(await rpc('my_account_settings', { p_user: actor }), actor); }
export function createAccountSettings({ rpc, actor, onChange = () => { }, onApplied = () => { }, active = () => true, preview = false }) {
    let alive = true;
    const live = () => alive && active();
    const state = { snapshot: null, draft: null, remote: null, ready: false, busy: false, dirty: false, review: false, error: '', notice: '' };
    const publish = () => { if (live())
        onChange({ ...state, draft: state.draft ? { ...state.draft } : null }); };
    const adopt = (v) => { state.snapshot = v; state.draft = { language: v.language, timezone: v.timezone }; state.remote = null; state.dirty = false; state.review = false; };
    const different = () => !!state.snapshot && !!state.draft && (state.draft.language !== state.snapshot.language || state.draft.timezone !== state.snapshot.timezone);
    async function load() { if (!live() || state.busy)
        return; state.busy = true; state.ready = false; state.review = false; state.error = ''; publish(); try {
        const v = await readAccountSettings(rpc, actor, live);
        if (!live())
            return;
        onApplied(v);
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
            state.error = 'settings_unavailable';
    }
    finally {
        if (live()) {
            state.busy = false;
            publish();
        }
    } }
    function edit(field, value) { if (!live() || state.busy || !state.ready || state.remote || !state.draft)
        return; if (field === 'timezone' && !validAccountZone(value) || field === 'language' && !['zh', 'en'].includes(value)) {
        state.error = 'invalid_settings';
        publish();
        return;
    } state.draft = { ...state.draft, [field]: value }; state.dirty = different(); state.review = false; state.error = ''; state.notice = ''; publish(); }
    function resolve(keep) { if (!live() || state.busy || !state.remote || !state.ready)
        return; const v = state.remote, draft = state.draft; if (keep) {
        const base = state.snapshot;
        state.draft = draft && base ? { language: draft.language !== base.language ? draft.language : v.language, timezone: draft.timezone !== base.timezone ? draft.timezone : v.timezone } : draft;
        state.snapshot = v;
        state.remote = null;
        state.dirty = different();
        state.review = false;
        state.notice = state.dirty ? 'draft_retained' : 'latest_matches';
    }
    else {
        adopt(v);
        state.notice = 'latest_adopted';
    } state.error = ''; publish(); }
    async function save() { if (!live() || state.busy || !state.ready || !state.dirty || !state.review || state.remote || !state.snapshot || !state.draft || preview)
        return; const args = { p_user: actor, p_language: state.draft.language, p_timezone: state.draft.timezone, p_email: state.snapshot.email_reminders, p_version: state.snapshot.version }; state.busy = true; state.review = false; state.error = ''; publish(); try {
        const v = parseSettings(await rpc('save_account_settings_checked', args), actor);
        if (!live())
            return;
        if (v.version === args.p_version || !v.version || v.language !== args.p_language || v.timezone !== args.p_timezone || v.email_reminders !== args.p_email)
            throw Error('invalid_response');
        adopt(v);
        onApplied(v);
        state.notice = 'settings_saved';
    }
    catch (e) {
        if (live()) {
            state.ready = false;
            state.error = String(e?.message).includes('settings_conflict') ? 'settings_conflict' : 'settings_unknown';
        }
    }
    finally {
        if (live()) {
            state.busy = false;
            publish();
        }
    } }
    return { state, load, edit, resolve, save, review: () => { if (live() && state.ready && !state.busy && state.dirty && !state.remote && !preview) {
            state.review = true;
            publish();
        } }, close: () => { alive = false; } };
}
