// Generated from teacherProfileRevision.ts. Do not edit independently.
const fail = () => { throw Error('profile_revision_response_invalid'); };
const exact = (v, keys) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v, k));
const id = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const nullableID = (v) => v === null || id(v);
const specialties = ['beginner', 'daily', 'business', 'kids', 'hsk', 'exam', 'trade', 'cyrillic', 'arabic', 'latin', 'speaking'];
const validTags = (v) => Array.isArray(v) && v.length <= 11 && new Set(v).size === v.length && v.every(x => typeof x === 'string' && specialties.includes(x)) && !(v.includes('speaking') && v.some(x => ['cyrillic', 'arabic', 'latin'].includes(x)));
function stamp(v) {
    if (typeof v !== 'string')
        return fail();
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(?:Z|\+00:00)$/.exec(v);
    if (!m || +m[4] > 23 || +m[5] > 59 || +m[6] > 59 || !Number.isFinite(Date.parse(v)) || new Date(v.slice(0, 10) + 'T00:00:00Z').toISOString().slice(0, 10) !== v.slice(0, 10))
        return fail();
    return v;
}
export function profileRevisionForm(v) {
    if (!exact(v, ['bio', 'video', 'tags']) || typeof v.bio !== 'string' || typeof v.video !== 'string' || !validTags(v.tags))
        throw Error('invalid_profile_revision');
    const bio = v.bio.trim(), video = v.video.trim();
    if ([...bio].length < 1 || [...bio].length > 2000 || [...video].length > 500)
        throw Error('invalid_profile_revision');
    if (video) {
        const m = /^https:\/\/(\[[0-9A-Fa-f:]+\]|[A-Za-z0-9][A-Za-z0-9.-]*)(:([0-9]{1,5}))?([/?#][^\s]*)?$/.exec(video);
        if (!m || /[\x00-\x1f\x7f]/.test(video) || m[3] && (Number(m[3]) < 1 || Number(m[3]) > 65535))
            throw Error('invalid_url');
        const host = m[1].replace(/\.$/, '');
        if (!host.startsWith('[') && (host.length > 253 || host.split('.').some(x => !/^[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(x)) || /(^|\.)[0-9]+$/.test(host) && (!/^\d+\.\d+\.\d+\.\d+$/.test(host) || host.split('.').some(x => /^0\d+$/.test(x)))))
            throw Error('invalid_url');
        try {
            const u = new URL(video);
            if (u.protocol !== 'https:' || u.username || u.password)
                throw Error();
        }
        catch {
            throw Error('invalid_url');
        }
    }
    return { bio, video, tags: [...v.tags].sort() };
}
function binding(v) {
    if (!exact(v, ['head', 'version', 'form']) || !nullableID(v.head) || !id(v.version))
        throw Error('invalid_profile_revision');
    const form = profileRevisionForm(v.form);
    if (form.bio !== v.form.bio || form.video !== v.form.video || JSON.stringify(form.tags) !== JSON.stringify(v.form.tags))
        throw Error('invalid_profile_revision');
    return { head: v.head, version: v.version, form };
}
export function profileRevisionReadArgs(actor, request = null, expected) {
    if (!id(actor) || !nullableID(request) || expected && request === null)
        throw Error('invalid_profile_revision');
    const b = expected ? binding(expected) : null;
    return { p_user: actor, p_request: request, p_expected_head: b?.head ?? null, p_expected_version: b?.version ?? null, p_expected_form: b?.form ?? null };
}
export function profileRevisionSaveArgs(actor, request) {
    if (!id(actor) || !exact(request, ['head', 'version', 'form', 'id']) || !id(request.id))
        throw Error('invalid_profile_revision');
    const b = binding({ head: request.head, version: request.version, form: request.form });
    return { p_user: actor, p_head: b.head, p_version: b.version, p_request: request.id, p_form: b.form };
}
export function profileRevisionContract(v) {
    if (!exact(v, ['version', 'editing_enabled', 'read', 'save', 'legacy_save_disabled', 'editable_status', 'fields', 'request_binding', 'changes_status']) || v.version !== 1 || v.editing_enabled !== false || v.read !== 'my_teacher_profile_revision' || v.save !== 'save_teacher_profile_revision' || v.legacy_save_disabled !== true || v.editable_status !== 'approved' || !Array.isArray(v.fields) || v.fields.length !== 3 || !['bio', 'video', 'tags'].every((x, i) => v.fields[i] === x) || v.request_binding !== 'head_version_form_equality' || v.changes_status !== false)
        throw Error('profile_revision_contract_unavailable');
    return true;
}
export function profileRevisionSnapshot(v, actor, request = null, expected) {
    profileRevisionReadArgs(actor, request, expected);
    if (!exact(v, ['actor', 'status', 'application_request', 'application_version', 'profile', 'request_id', 'found', 'receipt']) || v.actor !== actor || v.request_id !== request || !(v.status === null || typeof v.status === 'string' && ['pending', 'approved', 'rejected', 'suspended'].includes(v.status)) || !nullableID(v.application_request))
        return fail();
    if (v.status === null) {
        if (v.application_request !== null || v.application_version !== null || v.profile !== null || v.found === true)
            return fail();
    }
    else {
        if (!id(v.application_version) || !exact(v.profile, ['bio', 'video', 'tags']) || typeof v.profile.bio !== 'string' || [...v.profile.bio].length > 2000 || typeof v.profile.video !== 'string' || [...v.profile.video].length > 500 || !validTags(v.profile.tags))
            return fail();
    }
    if (request === null) {
        if (v.found !== null || v.receipt !== null)
            return fail();
    }
    else if (typeof v.found !== 'boolean' || (!v.found ? v.receipt !== null : !exact(v.receipt, ['request_id', 'application_request', 'base_version', 'result_version', 'changed', 'accepted_at', 'matches'])))
        return fail();
    if (v.found) {
        const r = v.receipt;
        if (r.request_id !== request || !nullableID(r.application_request) || !id(r.base_version) || !id(r.result_version) || typeof r.changed !== 'boolean' || (r.changed ? r.base_version === r.result_version : r.base_version !== r.result_version) || !(expected ? typeof r.matches === 'boolean' : r.matches === null))
            return fail();
        stamp(r.accepted_at);
        if (r.matches === true && expected && (r.application_request !== expected.head || r.base_version !== expected.version))
            return fail();
    }
    return JSON.parse(JSON.stringify(v));
}
