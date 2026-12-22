// Generated from teacherProfileReviewCase.ts. Do not edit independently.
// Pure isolated contract; no RPC/storage/UUID/config or approval/publication.
import { profileReviewDetail } from './teacherProfileReview.mjs';
const fail = () => { throw Error('profile_review_case_response_invalid'); };
const exact = (v, k) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === k.length && k.every(x => Object.hasOwn(v, x));
const id = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const hash = (v) => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
const copy = (v) => JSON.parse(JSON.stringify(v));
function same(a, b) { if (a === b)
    return true; if (Array.isArray(a) || Array.isArray(b))
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i])); if (!a || !b || typeof a !== 'object' || typeof b !== 'object')
    return false; const keys = Object.keys(a); return keys.length === Object.keys(b).length && keys.every(k => Object.hasOwn(b, k) && same(a[k], b[k])); }
function stamp(v) { const m = typeof v === 'string' && /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(?:Z|\+00:00)$/.exec(v); if (!m || +m[4] > 23 || +m[5] > 59 || +m[6] > 59 || !Number.isFinite(Date.parse(v)) || new Date(v.slice(0, 10) + 'T00:00:00Z').toISOString().slice(0, 10) !== v.slice(0, 10))
    return fail(); return BigInt(Date.parse(v.slice(0, 19) + 'Z')) * 1000n + BigInt((m[7] || '').padEnd(6, '0')); }
const reasons = { needs_changes: ['unclear_bio', 'invalid_video', 'unsuitable_tags'], rejected: ['policy_violation', 'misleading_content'], superseded: ['candidate_changed'] };
function state(v) { if (!id(v.id) || !id(v.proposal_version) || !id(v.revision) || typeof v.current !== 'boolean')
    fail(); const created = stamp(v.created_at); if (v.state === 'open') {
    if (v.reason !== null || v.decided_at !== null)
        fail();
}
else {
    if (!reasons[v.state]?.includes(v.reason) || v.current !== false)
        fail();
    if (stamp(v.decided_at) < created)
        fail();
} }
const briefKeys = ['id', 'proposal_version', 'revision', 'state', 'reason', 'created_at', 'decided_at', 'current'];
function caseRow(v) {
    if (!exact(v, [...briefKeys, 'teacher_id', 'request_id', 'fingerprint', 'evidence']) || !id(v.teacher_id) || !id(v.request_id) || !hash(v.fingerprint))
        fail();
    state(v);
    if (!exact(v.evidence, ['actor', 'request_id', 'application_request', 'base_version', 'proposal_version', 'changed', 'outcome', 'submitted_at', 'base_profile', 'form']))
        fail();
    profileReviewDetail({ actor: v.teacher_id, teacher_id: v.teacher_id, request_id: v.request_id, found: true, proposal: { ...v.evidence, current: false } }, v.teacher_id, v.teacher_id, v.request_id);
    if (v.evidence.proposal_version !== v.proposal_version || v.evidence.outcome !== 'pending')
        fail();
    return v;
}
export function profileReviewCaseContract(v) {
    const fields = { version: 1, actions_enabled: false, context: 'teacher_profile_review_case_context', open: 'open_teacher_profile_review_case', case: 'teacher_profile_review_case_for_reviewer', open_receipt: 'teacher_profile_review_case_open_receipt', decide: 'decide_teacher_profile_review_case', decision_receipt: 'teacher_profile_review_decision_receipt', feedback: 'my_teacher_profile_review_feedback', approval_enabled: false, publication_enabled: false, changes_status: false, binding: 'proposal_fingerprint_revision' };
    if (!exact(v, [...Object.keys(fields), 'decisions']) || Object.entries(fields).some(([k, x]) => v[k] !== x) || JSON.stringify(v.decisions) !== JSON.stringify(['needs_changes', 'rejected', 'superseded']))
        fail();
    return true;
}
export function profileReviewCaseContextArgs(actor, teacher, request) { if (!id(actor) || !id(teacher) || !id(request))
    throw Error('invalid_profile_review_case'); return { p_actor: actor, p_user: teacher, p_request: request }; }
export function profileReviewCaseReadArgs(actor, caseID) { if (!id(actor) || !id(caseID))
    throw Error('invalid_profile_review_case'); return { p_actor: actor, p_case: caseID }; }
export function profileReviewCaseOpenArgs(actor, target) { if (!exact(target, ['teacher', 'request', 'proposal_version', 'case_id', 'fingerprint']) || !id(actor) || !id(target.teacher) || !id(target.request) || !id(target.proposal_version) || !id(target.case_id) || !hash(target.fingerprint))
    throw Error('invalid_profile_review_case'); return { p_actor: actor, p_user: target.teacher, p_request: target.request, p_proposal_version: target.proposal_version, p_case: target.case_id, p_fingerprint: target.fingerprint }; }
export function profileReviewCaseDecisionArgs(actor, action) { if (!exact(action, ['case_id', 'revision', 'request', 'decision', 'reason']) || !id(actor) || !id(action.case_id) || !id(action.revision) || !id(action.request) || !reasons[action.decision]?.includes(action.reason))
    throw Error('invalid_profile_review_decision'); return { p_actor: actor, p_case: action.case_id, p_revision: action.revision, p_request: action.request, p_decision: action.decision, p_reason: action.reason }; }
export function profileReviewCaseDecisionReadArgs(actor, caseID, request) { profileReviewCaseReadArgs(actor, caseID); if (!id(request))
    throw Error('invalid_profile_review_decision'); return { p_actor: actor, p_case: caseID, p_request: request }; }
export function profileReviewCaseFeedbackArgs(actor, request) { if (!id(actor) || !id(request))
    throw Error('invalid_profile_review_case'); return { p_user: actor, p_request: request }; }
export function profileReviewCaseContext(v, actor, teacher, request) {
    profileReviewCaseContextArgs(actor, teacher, request);
    if (!exact(v, ['actor', 'teacher_id', 'request_id', 'found', 'candidate', 'fingerprint', 'active', 'case']) || v.actor !== actor || v.teacher_id !== teacher || v.request_id !== request || typeof v.found !== 'boolean' || typeof v.active !== 'boolean')
        fail();
    if (!v.found) {
        if (v.candidate !== null || v.fingerprint !== null || v.active !== false || v.case !== null)
            fail();
    }
    else {
        profileReviewDetail({ actor, teacher_id: teacher, request_id: request, found: true, proposal: v.candidate }, actor, teacher, request);
        if (!hash(v.fingerprint) || v.active && v.candidate.outcome !== 'pending')
            fail();
        if (v.case !== null) {
            const c = caseRow(v.case), { current: ignored, ...candidateEvidence } = v.candidate;
            if (!same(c.evidence, candidateEvidence))
                fail();
            if (c.teacher_id !== teacher || c.request_id !== request || c.proposal_version !== v.candidate.proposal_version || c.fingerprint !== v.fingerprint || c.current !== (c.state === 'open' && v.active && v.candidate.current))
                fail();
        }
    }
    return copy(v);
}
export function profileReviewCaseSnapshot(v, actor, caseID) { profileReviewCaseReadArgs(actor, caseID); if (!exact(v, ['actor', 'case_id', 'found', 'case']) || v.actor !== actor || v.case_id !== caseID || typeof v.found !== 'boolean')
    fail(); if (!v.found) {
    if (v.case !== null)
        fail();
}
else if (caseRow(v.case).id !== caseID)
    fail(); return copy(v); }
export function profileReviewCaseOpenReceipt(v, actor, caseID, target) {
    profileReviewCaseReadArgs(actor, caseID);
    if (target)
        profileReviewCaseOpenArgs(actor, target);
    if (!exact(v, ['actor', 'case_id', 'found', 'opening', 'case']) || v.actor !== actor || v.case_id !== caseID || typeof v.found !== 'boolean')
        fail();
    if (!v.found) {
        if (v.opening !== null || v.case !== null)
            fail();
    }
    else {
        const o = v.opening;
        if (!exact(o, ['id', 'teacher_id', 'request_id', 'proposal_version', 'fingerprint', 'opened_revision', 'created_at']) || o.id !== caseID || !id(o.teacher_id) || !id(o.request_id) || !id(o.proposal_version) || !id(o.opened_revision) || !hash(o.fingerprint))
            fail();
        stamp(o.created_at);
        const c = caseRow(v.case);
        if (c.id !== caseID || c.teacher_id !== o.teacher_id || c.request_id !== o.request_id || c.proposal_version !== o.proposal_version || c.fingerprint !== o.fingerprint || c.created_at !== o.created_at || c.state === 'open' && c.revision !== o.opened_revision || target && (target.case_id !== caseID || target.teacher !== o.teacher_id || target.request !== o.request_id || target.proposal_version !== o.proposal_version || target.fingerprint !== o.fingerprint))
            fail();
    }
    return copy(v);
}
export function profileReviewCaseDecisionReceipt(v, actor, caseID, request, action) {
    profileReviewCaseDecisionReadArgs(actor, caseID, request);
    if (action)
        profileReviewCaseDecisionArgs(actor, action);
    if (!exact(v, ['actor', 'case_id', 'request_id', 'found', 'receipt', 'case']) || v.actor !== actor || v.case_id !== caseID || v.request_id !== request || typeof v.found !== 'boolean')
        fail();
    if (!v.found) {
        if (v.receipt !== null || v.case !== null)
            fail();
    }
    else {
        const r = v.receipt;
        if (!exact(r, ['request_id', 'expected_revision', 'result_revision', 'decision', 'reason', 'occurred_at']) || r.request_id !== request || !id(r.expected_revision) || !id(r.result_revision) || r.expected_revision === r.result_revision || !reasons[r.decision]?.includes(r.reason))
            fail();
        stamp(r.occurred_at);
        const c = caseRow(v.case);
        if (c.id !== caseID || c.revision !== r.result_revision || c.state !== r.decision || c.reason !== r.reason || c.decided_at !== r.occurred_at || action && (action.case_id !== caseID || action.request !== request || action.revision !== r.expected_revision || action.decision !== r.decision || action.reason !== r.reason))
            fail();
    }
    return copy(v);
}
export function profileReviewCaseFeedback(v, actor, request) { profileReviewCaseFeedbackArgs(actor, request); if (!exact(v, ['actor', 'request_id', 'found', 'case']) || v.actor !== actor || v.request_id !== request || typeof v.found !== 'boolean')
    fail(); if (!v.found) {
    if (v.case !== null)
        fail();
}
else {
    if (!exact(v.case, briefKeys))
        fail();
    state(v.case);
} return copy(v); }
