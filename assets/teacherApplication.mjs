// Generated from teacherApplication.ts. Do not edit independently.
const uuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v) ? v.toLowerCase() : null;
const exact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v, k));
export function applicationReceiptTime(v) {
    if (typeof v !== 'string')
        throw Error('application_response_invalid');
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(?:Z|[+-](\d{2}):(\d{2}))$/.exec(v);
    if (!m || !Number.isFinite(Date.parse(v)) || +m[4] > 23 || +m[5] > 59 || +m[6] > 59 || +(m[8] || 0) > 23 || +(m[9] || 0) > 59 || new Date(v.slice(0, 10) + 'T00:00:00Z').toISOString().slice(0, 10) !== v.slice(0, 10))
        throw Error('application_response_invalid');
    return new Date(v).toISOString().slice(0, 19) + '.' + (m[7] || '').padEnd(6, '0') + 'Z';
}
const tags = ['beginner', 'daily', 'business', 'kids', 'hsk', 'exam', 'trade', 'cyrillic', 'arabic', 'latin', 'speaking'];
const scripts = ['cyrillic', 'arabic', 'latin', 'speaking'];
function languages(v, empty = false) { if (!v || typeof v !== 'object' || Array.isArray(v) || !empty && !Object.keys(v).length || Object.keys(v).length > 100 || Object.entries(v).some(([k, x]) => !/^[a-z]{2,3}$/.test(k) || !['N', 'C2', 'C1', 'B2', 'B1'].includes(x)))
    throw Error('invalid_application'); return Object.fromEntries(Object.entries(v).sort()); }
function specialties(v) { if (!Array.isArray(v) || v.length > 11 || new Set(v).size !== v.length || v.some(x => !tags.includes(x)) || v.includes('speaking') && v.some(x => ['cyrillic', 'arabic', 'latin'].includes(x)))
    throw Error('invalid_application'); return [...v].sort(); }
export function applicationForm(v) {
    if (!exact(v, ['country', 'tz', 'bio', 'video', 'tags', 'langs', 'name', 'agreed']) || !['country', 'tz', 'bio', 'video', 'name'].every(k => typeof v[k] === 'string') || v.agreed !== true)
        throw Error('invalid_application');
    const bio = v.bio.trim(), name = v.name.trim(), video = v.video.trim();
    if (!/^[A-Z]{2}$/.test(v.country) || !v.tz || v.tz.length > 100 || [...bio].length < 1 || [...bio].length > 2000 || [...name].length < 2 || [...name].length > 60 || /[\x00-\x1f\x7f]/.test(name) || video.length > 500)
        throw Error('invalid_application');
    try {
        new Intl.DateTimeFormat('en', { timeZone: v.tz });
        if (video) {
            const u = new URL(video);
            if (u.protocol !== 'https:' || u.username || u.password || /\s/.test(video))
                throw Error();
        }
    }
    catch {
        throw Error('invalid_application');
    }
    const list = specialties(v.tags), langs = languages(v.langs);
    if (langs.kk && !list.some(x => scripts.includes(x)))
        throw Error('invalid_application');
    return { country: v.country, tz: v.tz, bio, video, tags: list, langs, name, agreed: true };
}
export function applicationSnapshot(v, actor, request) {
    if (!exact(v, ['actor', 'status', 'version', 'profile', 'request_id', 'found', 'receipt']) || uuid(v.actor) !== actor || v.request_id !== request || !([null, 'pending', 'approved', 'rejected', 'suspended'].includes(v.status)) || (v.status === null ? v.version !== null || v.profile !== null : !uuid(v.version) || !exact(v.profile, ['country', 'tz', 'bio', 'video', 'tags', 'langs'])))
        throw Error('application_response_invalid');
    if (v.profile) {
        const p = v.profile;
        if (!['country', 'tz', 'bio', 'video'].every(k => typeof p[k] === 'string') || p.country.length > 2 || p.tz.length > 100 || p.bio.length > 4000 || p.video.length > 500 || !Array.isArray(p.tags) || p.tags.length > 11 || p.tags.some((x) => typeof x !== 'string'))
            throw Error('application_response_invalid');
        try {
            languages(p.langs, true);
        }
        catch {
            throw Error('application_response_invalid');
        }
    }
    if (request === null ? v.found !== null || v.receipt !== null : typeof v.found !== 'boolean' || (!v.found ? v.receipt !== null : !exact(v.receipt, ['request_id', 'accepted_at', 'matches']) || v.receipt.request_id !== request || !(v.receipt.matches === null || typeof v.receipt.matches === 'boolean')))
        throw Error('application_response_invalid');
    if (v.found && v.status === null)
        throw Error('application_response_invalid');
    return { ...v, actor, version: v.version === null ? null : uuid(v.version), profile: v.profile ? { ...v.profile, tags: [...v.profile.tags], langs: { ...v.profile.langs } } : null, receipt: v.receipt ? { ...v.receipt, accepted_at: applicationReceiptTime(v.receipt.accepted_at) } : null };
}
export async function readTeacherApplication(rpc, actor, request = null, active = () => true, expected) {
    if (uuid(actor) !== actor || request !== null && uuid(request) !== request || expected && (request === null || expected.version !== null && uuid(expected.version) !== expected.version))
        throw Error('invalid_application');
    const check = () => { if (!active())
        throw Error('application_inactive'); };
    check();
    const c = await rpc('teacher_application_contract');
    check();
    if (c?.version !== 1 || c.read !== 'my_teacher_application' || c.submit !== 'submit_teacher_application' || c.legacy_apply_disabled !== true || c.documents !== false || c.acknowledgement !== 'self_declaration' || c.request_binding !== 'expected_form_equality')
        throw Error('application_contract_unavailable');
    const raw = await rpc('my_teacher_application', { p_user: actor, p_request: request, p_expected_version: expected?.version ?? null, p_expected_form: expected?.form ?? null });
    check();
    return applicationSnapshot(raw, actor, request);
}
export function createTeacherApplication({ rpc, actor, uuid: makeID, active = () => true, onChange = () => { }, beforeConfirm }) {
    let closed = false, s = { ready: false, busy: false, snapshot: null, review: null, pending: null, canRetry: false, accepted: false, error: null };
    const live = () => !closed && active(), check = () => { if (!live())
        throw Error('application_inactive'); }, copy = () => JSON.parse(JSON.stringify(s));
    const emit = (p) => { if (live()) {
        s = { ...s, ...p };
        onChange(copy());
    } }, start = () => { if (!live() || s.busy)
        return false; emit({ busy: true, canRetry: false, error: null, review: null }); return true; };
    const editable = (v) => v.status === null || v.status === 'rejected';
    const read = () => readTeacherApplication(rpc, actor, s.pending?.id || null, live, s.pending ? { version: s.pending.version, form: s.pending.form } : undefined);
    const adopt = (v) => { if (s.pending && v.found && v.receipt?.matches !== true || s.accepted && s.pending && (!v.found || v.receipt?.accepted_at !== s.snapshot?.receipt?.accepted_at))
        throw Error('application_response_invalid'); emit({ ready: true, snapshot: v, accepted: v.found === true || s.accepted, canRetry: !!s.pending && !v.found && editable(v) && v.version === s.pending.version }); };
    return { get state() { return copy(); }, close() { closed = true; },
        load: async () => { if (!start())
            return; try {
            adopt(await read());
        }
        catch {
            emit({ ready: false, error: 'application_read_unknown' });
        }
        finally {
            emit({ busy: false });
        } },
        review: (form) => { if (!live() || s.busy || !s.ready || s.pending || !s.snapshot || !editable(s.snapshot))
            return; try {
            emit({ review: applicationForm(form), error: null });
        }
        catch {
            emit({ review: null, error: 'invalid_application' });
        } },
        reviewRetry: () => { if (live() && !s.busy && s.canRetry && s.pending)
            emit({ review: applicationForm(s.pending.form), error: null }); },
        cancel: () => { if (live() && !s.busy)
            emit({ review: null, canRetry: false }); },
        confirm: async () => {
            if (!live() || s.busy || !s.review || !s.snapshot)
                return;
            const form = applicationForm(s.review), prior = s.pending;
            if (prior && !s.canRetry)
                return;
            if (!prior && !editable(s.snapshot))
                return;
            const version = prior ? prior.version : s.snapshot.version;
            if (!start())
                return;
            try {
                if (!prior) {
                    const id = uuid(makeID());
                    if (!id)
                        throw Error('invalid_application');
                    emit({ pending: { id, version, form } });
                }
                const pending = s.pending;
                check();
                if (beforeConfirm)
                    await beforeConfirm(JSON.parse(JSON.stringify(pending)));
                check();
                const current = await read();
                check();
                adopt(current);
                if (current.found)
                    return;
                if (!editable(current) || current.version !== version)
                    throw Error('application_changed');
                emit({ canRetry: false });
                check();
                const raw = await rpc('submit_teacher_application', { p_user: actor, p_version: version, p_request: pending.id, p_form: pending.form });
                check();
                const result = applicationSnapshot(raw, actor, pending.id);
                if (!result.found)
                    throw Error('application_response_invalid');
                adopt(result);
            }
            catch {
                emit({ review: null, canRetry: false, error: 'application_result_unknown' });
            }
            finally {
                emit({ busy: false });
            }
        }
    };
}
