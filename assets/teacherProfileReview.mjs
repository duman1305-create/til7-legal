// Generated from teacherProfileReview.ts. Do not edit independently.
// Pure proposal contract. No runtime RPC, storage, UUID, approval or publication.
import { profileRevisionSaveArgs, profileRevisionReadArgs, profileRevisionSnapshot, profileRevisionForm } from './teacherProfileRevision.mjs';
const fail = () => { throw Error('profile_review_response_invalid'); };
const exact = (v, k) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === k.length && k.every(x => Object.hasOwn(v, x));
const id = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const nullableID = (v) => v === null || id(v);
const copy = (v) => JSON.parse(JSON.stringify(v));
function stamp(v) { const m = typeof v === 'string' && /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(?:Z|\+00:00)$/.exec(v); if (!m || +m[4] > 23 || +m[5] > 59 || +m[6] > 59 || !Number.isFinite(Date.parse(v)) || new Date(v.slice(0, 10) + 'T00:00:00Z').toISOString().slice(0, 10) !== v.slice(0, 10))
    fail(); }
const rowKeys = ['actor', 'request_id', 'application_request', 'base_version', 'proposal_version', 'changed', 'outcome', 'submitted_at', 'current'];
function publicProfile(v, actor, version) { profileRevisionSnapshot({ actor, status: 'approved', application_request: null, application_version: version, profile: v, request_id: null, found: null, receipt: null }, actor); }
function row(v, details = false, matches = false) {
    if (!exact(v, [...rowKeys, ...(details ? ['base_profile', 'form'] : []), ...(matches ? ['matches'] : [])]) || !id(v.actor) || !id(v.request_id) || !nullableID(v.application_request) || !id(v.base_version) || !id(v.proposal_version) || v.proposal_version === v.base_version || typeof v.changed !== 'boolean' || v.outcome !== (v.changed ? 'pending' : 'unchanged') || typeof v.current !== 'boolean')
        fail();
    stamp(v.submitted_at);
    if (details) {
        publicProfile(v.base_profile, v.actor, v.base_version);
        const form = profileRevisionForm(v.form);
        if (JSON.stringify(form) !== JSON.stringify({ bio: v.form.bio, video: v.form.video, tags: v.form.tags }))
            fail();
        if (v.changed === (v.base_profile.bio === form.bio && v.base_profile.video === form.video && JSON.stringify(v.base_profile.tags) === JSON.stringify(form.tags)))
            fail();
    }
    return v;
}
export function profileReviewContract(v) {
    if (!exact(v, ['version', 'submission_enabled', 'submit', 'context', 'receipt', 'queue', 'detail', 'page_size', 'fields', 'binding', 'approval_enabled', 'publication_enabled', 'changes_status', 'live_save_disabled']) || v.version !== 1 || v.submission_enabled !== false || v.submit !== 'submit_teacher_profile_review' || v.context !== 'my_teacher_profile_review' || v.receipt !== 'my_teacher_profile_review_receipt' || v.queue !== 'teacher_profile_review_queue' || v.detail !== 'teacher_profile_review_for_reviewer' || v.page_size !== 20 || JSON.stringify(v.fields) !== JSON.stringify(['bio', 'video', 'tags']) || v.binding !== 'head_base_form' || v.approval_enabled !== false || v.publication_enabled !== false || v.changes_status !== false || v.live_save_disabled !== true)
        fail();
    return true;
}
export const profileReviewSubmitArgs = (actor, request) => profileRevisionSaveArgs(actor, request);
export function profileReviewReadArgs(actor) { profileRevisionReadArgs(actor); return { p_user: actor }; }
export function profileReviewReceiptArgs(actor, request, expected) { if (!id(request))
    throw Error('invalid_profile_review_request'); return profileRevisionReadArgs(actor, request, expected); }
export function profileReviewQueueArgs(actor, cursor = null) { if (!id(actor) || !nullableID(cursor))
    throw Error('invalid_profile_review_request'); return { p_actor: actor, p_cursor: cursor }; }
export function profileReviewDetailArgs(actor, teacher, request) { if (!id(actor) || !id(teacher) || !id(request))
    throw Error('invalid_profile_review_request'); return { p_actor: actor, p_user: teacher, p_request: request }; }
export function profileReviewContext(v, actor) {
    profileReviewReadArgs(actor);
    if (!exact(v, ['actor', 'status', 'application_request', 'application_version', 'profile', 'pending']) || v.actor !== actor)
        fail();
    profileRevisionSnapshot({ actor, status: v.status, application_request: v.application_request, application_version: v.application_version, profile: v.profile, request_id: null, found: null, receipt: null }, actor);
    if (v.pending !== null) {
        const p = row(v.pending, true);
        if (p.actor !== actor || p.outcome !== 'pending')
            fail();
        const current = v.status === 'approved' && v.application_request === p.application_request && v.application_version === p.base_version && v.profile.bio === p.base_profile.bio && v.profile.video === p.base_profile.video && JSON.stringify(v.profile.tags) === JSON.stringify(p.base_profile.tags);
        if (p.current !== current)
            fail();
    }
    return copy(v);
}
export function profileReviewReceipt(v, actor, request, expected) {
    profileReviewReceiptArgs(actor, request, expected);
    if (!exact(v, ['actor', 'request_id', 'found', 'receipt']) || v.actor !== actor || v.request_id !== request || typeof v.found !== 'boolean')
        fail();
    if (!v.found) {
        if (v.receipt !== null)
            fail();
    }
    else {
        const r = row(v.receipt, false, true);
        if (r.actor !== actor || r.request_id !== request || !(expected ? typeof r.matches === 'boolean' : r.matches === null) || r.matches === true && expected && (r.application_request !== expected.head || r.base_version !== expected.version))
            fail();
    }
    return copy(v);
}
export function profileReviewQueue(v, actor, cursor = null) {
    profileReviewQueueArgs(actor, cursor);
    if (!exact(v, ['actor', 'cursor', 'items', 'next']) || v.actor !== actor || v.cursor !== cursor || !Array.isArray(v.items) || v.items.length > 20 || !nullableID(v.next))
        fail();
    let previous = cursor;
    for (const item of v.items) {
        row(item);
        if (item.outcome !== 'pending' || previous !== null && item.actor <= previous)
            fail();
        previous = item.actor;
    }
    if (v.next !== null && (v.items.length !== 20 || v.next !== previous))
        fail();
    return copy(v);
}
export function profileReviewDetail(v, actor, teacher, request) {
    profileReviewDetailArgs(actor, teacher, request);
    if (!exact(v, ['actor', 'teacher_id', 'request_id', 'found', 'proposal']) || v.actor !== actor || v.teacher_id !== teacher || v.request_id !== request || typeof v.found !== 'boolean')
        fail();
    if (!v.found) {
        if (v.proposal !== null)
            fail();
    }
    else {
        const r = row(v.proposal, true);
        if (r.actor !== teacher || r.request_id !== request)
            fail();
    }
    return copy(v);
}
