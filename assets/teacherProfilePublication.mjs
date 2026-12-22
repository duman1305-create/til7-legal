// Generated from teacherProfilePublication.ts. Do not edit independently.
// Pure43 isolated contract. No Auth/RPC/storage/UUID/config or runtime enablement.
import { profileReviewCaseSnapshot } from './teacherProfileReviewCase.mjs';
import { profileRevisionForm } from './teacherProfileRevision.mjs';
const fail = () => { throw Error('profile_publication_response_invalid'); };
const exact = (v, k) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === k.length && k.every(x => Object.hasOwn(v, x));
const id = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const hash = (v) => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
const copy = (v) => JSON.parse(JSON.stringify(v));
function same(a, b) { if (a === b)
    return true; if (Array.isArray(a) || Array.isArray(b))
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i])); if (!a || !b || typeof a !== 'object' || typeof b !== 'object')
    return false; const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => Object.hasOwn(b, x) && same(a[x], b[x])); }
function stamp(v) { const m = typeof v === 'string' && /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(?:Z|\+00:00)$/.exec(v); if (!m || +m[4] > 23 || +m[5] > 59 || +m[6] > 59 || !Number.isFinite(Date.parse(v)) || new Date(v.slice(0, 10) + 'T00:00:00Z').toISOString().slice(0, 10) !== v.slice(0, 10))
    return fail(); return BigInt(Date.parse(v.slice(0, 19) + 'Z')) * 1000n + BigInt((m[7] || '').padEnd(6, '0')); }
export function profilePublicationContract(v) { const fields = { version: 1, actions_enabled: false, atomic: true, context: 'teacher_profile_publication_context', publish: 'publish_teacher_profile_review_case', receipt: 'teacher_profile_publication_receipt', feedback: 'my_teacher_profile_publication', binding: 'case_proposal_fingerprint_revision', changes_status: false, changes_price: false, live_save_disabled: true, material_rebinding: false }; if (!exact(v, [...Object.keys(fields), 'fields']) || Object.entries(fields).some(([k, x]) => v[k] !== x) || !same(v.fields, ['bio', 'video', 'tags']))
    fail(); return true; }
export function profilePublicationContextArgs(actor, caseID) { if (!id(actor) || !id(caseID))
    throw Error('invalid_profile_publication'); return { p_actor: actor, p_case: caseID }; }
export function profilePublicationReceiptArgs(actor, caseID, request) { profilePublicationContextArgs(actor, caseID); if (!id(request))
    throw Error('invalid_profile_publication'); return { p_actor: actor, p_case: caseID, p_request: request }; }
export function profilePublicationArgs(actor, target) { if (!id(actor) || !exact(target, ['case_id', 'revision', 'proposal_version', 'fingerprint', 'request']) || !id(target.case_id) || !id(target.revision) || !id(target.proposal_version) || !hash(target.fingerprint) || !id(target.request))
    throw Error('invalid_profile_publication'); return { p_actor: actor, p_case: target.case_id, p_revision: target.revision, p_proposal_version: target.proposal_version, p_fingerprint: target.fingerprint, p_request: target.request }; }
export function profilePublicationFeedbackArgs(actor, candidate) { if (!id(actor) || !id(candidate))
    throw Error('invalid_profile_publication'); return { p_user: actor, p_candidate: candidate }; }
function receipt(v) { if (!exact(v, ['request_id', 'case_id', 'teacher_id', 'candidate_request', 'proposal_version', 'fingerprint', 'application_request', 'base_version', 'case_revision', 'approval_revision', 'decision', 'approved_at', 'publication', 'effective']) || !['request_id', 'case_id', 'teacher_id', 'candidate_request', 'proposal_version', 'base_version', 'case_revision', 'approval_revision'].every(k => id(v[k])) || !(v.application_request === null || id(v.application_request)) || !hash(v.fingerprint) || v.decision !== 'approved' || typeof v.effective !== 'boolean' || v.case_revision === v.approval_revision || v.proposal_version === v.base_version)
    fail(); const approved = stamp(v.approved_at), p = v.publication; if (!exact(p, ['version', 'profile', 'published_at']) || !id(p.version) || p.version === v.base_version || stamp(p.published_at) < approved)
    fail(); let form; try {
    form = profileRevisionForm(p.profile);
}
catch {
    fail();
} if (!same(form, p.profile))
    fail(); return v; }
export function profilePublicationReceipt(v, actor, caseID, request, target) { profilePublicationReceiptArgs(actor, caseID, request); if (target)
    profilePublicationArgs(actor, target); if (!exact(v, ['actor', 'case_id', 'request_id', 'found', 'receipt']) || v.actor !== actor || v.case_id !== caseID || v.request_id !== request || typeof v.found !== 'boolean')
    fail(); if (!v.found) {
    if (v.receipt !== null)
        fail();
}
else {
    const r = receipt(v.receipt);
    if (r.case_id !== caseID || r.request_id !== request || target && (target.case_id !== caseID || target.request !== request || target.revision !== r.case_revision || target.proposal_version !== r.proposal_version || target.fingerprint !== r.fingerprint))
        fail();
} return copy(v); }
export function profilePublicationContext(v, actor, caseID) { profilePublicationContextArgs(actor, caseID); if (!exact(v, ['actor', 'case_id', 'found', 'case', 'publication']) || v.actor !== actor || v.case_id !== caseID || typeof v.found !== 'boolean')
    fail(); profileReviewCaseSnapshot({ actor, case_id: caseID, found: v.found, case: v.case }, actor, caseID); if (!v.found) {
    if (v.publication !== null)
        fail();
}
else if (v.publication !== null) {
    const r = receipt(v.publication), c = v.case;
    if (r.case_id !== caseID || r.teacher_id !== c.teacher_id || r.candidate_request !== c.request_id || r.proposal_version !== c.proposal_version || r.fingerprint !== c.fingerprint || r.case_revision !== c.revision || c.state !== 'open' || c.current !== false || r.application_request !== c.evidence.application_request || r.base_version !== c.evidence.base_version || !same(r.publication.profile, c.evidence.form) || stamp(r.approved_at) < stamp(c.created_at) || stamp(r.approved_at) < stamp(c.evidence.submitted_at))
        fail();
} return copy(v); }
export function profilePublicationFeedback(v, actor, candidate) { profilePublicationFeedbackArgs(actor, candidate); if (!exact(v, ['actor', 'candidate_request', 'found', 'result']) || v.actor !== actor || v.candidate_request !== candidate || typeof v.found !== 'boolean')
    fail(); if (!v.found) {
    if (v.result !== null)
        fail();
}
else {
    const r = v.result;
    if (!exact(r, ['case_id', 'proposal_version', 'approval_revision', 'decision', 'approved_at', 'publication_version', 'published_at', 'effective']) || !['case_id', 'proposal_version', 'approval_revision', 'publication_version'].every(k => id(r[k])) || r.decision !== 'approved' || typeof r.effective !== 'boolean' || stamp(r.published_at) < stamp(r.approved_at))
        fail();
} return copy(v); }
