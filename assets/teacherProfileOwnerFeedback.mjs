// Generated from teacherProfileOwnerFeedback.ts. Do not edit independently.
// Pure44 owner metadata read. It grants no submission/reviewer receipt or action.
import { profileReviewReceipt } from './teacherProfileReview.mjs';
import { profileReviewCaseFeedback } from './teacherProfileReviewCase.mjs';
import { profilePublicationFeedback } from './teacherProfilePublication.mjs';
const fail = () => { throw Error('profile_owner_feedback_response_invalid'); };
const exact = (v, k) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === k.length && k.every(x => Object.hasOwn(v, x));
const id = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const copy = (v) => JSON.parse(JSON.stringify(v));
function stamp(v) { const m = typeof v === 'string' && /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(?:Z|\+00:00)$/.exec(v); if (!m || +m[4] > 23 || +m[5] > 59 || +m[6] > 59 || !Number.isFinite(Date.parse(v)) || new Date(v.slice(0, 10) + 'T00:00:00Z').toISOString().slice(0, 10) !== v.slice(0, 10))
    return fail(); return BigInt(Date.parse(v.slice(0, 19) + 'Z')) * 1000n + BigInt((m[7] || '').padEnd(6, '0')); }
export function profileOwnerFeedbackContract(v) { const fields = { version: 1, read_only: true, feedback: 'my_teacher_profile_owner_feedback', binding: 'owner_candidate_request', snapshot: 'single_statement', metadata_only: true, submission_receipt: false, reviewer_receipt: false, actions_enabled: false }; if (!exact(v, Object.keys(fields)) || Object.entries(fields).some(([k, x]) => v[k] !== x))
    fail(); return true; }
export function profileOwnerFeedbackArgs(actor, candidate) { if (!id(actor) || !id(candidate))
    throw Error('invalid_profile_owner_feedback'); return { p_user: actor, p_candidate: candidate }; }
export function profileOwnerFeedback(v, actor, request) {
    profileOwnerFeedbackArgs(actor, request);
    if (!exact(v, ['actor', 'candidate_request', 'found', 'candidate', 'active', 'review', 'publication']) || v.actor !== actor || v.candidate_request !== request || typeof v.found !== 'boolean' || typeof v.active !== 'boolean')
        fail();
    if (!v.found) {
        if (v.candidate !== null || v.active !== false || v.review !== null || v.publication !== null)
            fail();
        return copy(v);
    }
    const c = v.candidate, r = v.review, p = v.publication;
    if (!exact(c, ['actor', 'request_id', 'application_request', 'base_version', 'proposal_version', 'changed', 'outcome', 'submitted_at', 'current']))
        fail();
    try {
        profileReviewReceipt({ actor, request_id: request, found: true, receipt: { ...c, matches: null } }, actor, request);
        profileReviewCaseFeedback({ actor, request_id: request, found: r !== null, case: r }, actor, request);
        profilePublicationFeedback({ actor, candidate_request: request, found: p !== null, result: p }, actor, request);
    }
    catch {
        fail();
    }
    const submitted = stamp(c.submitted_at);
    if (!c.changed && (v.active || r !== null || p !== null))
        fail();
    if (r !== null) {
        if (r.proposal_version !== c.proposal_version || stamp(r.created_at) < submitted || r.current !== (r.state === 'open' && v.active && c.current))
            fail();
        if (r.state !== 'open' && v.active)
            fail();
    }
    if (p !== null) {
        if (r === null || r.state !== 'open' || r.current || v.active || p.case_id !== r.id || p.proposal_version !== c.proposal_version || p.approval_revision === r.revision || p.publication_version === c.base_version || stamp(p.approved_at) < stamp(r.created_at) || p.effective && c.current)
            fail();
    }
    return copy(v);
}
export function profileOwnerFeedbackPhase(v, actor, request) { const s = profileOwnerFeedback(v, actor, request); if (!s.found)
    return 'missing'; if (s.publication)
    return 'published'; if (!s.candidate.changed)
    return 'unchanged'; if (s.review && s.review.state !== 'open')
    return s.review.state; if (!s.active)
    return 'inactive'; if (!s.candidate.current)
    return 'stale'; return s.review ? 'in_review' : 'submitted'; }
