// Generated from teacherFollowup.ts. Do not edit independently.
import { materialID, materialContext, materialView } from './teacherMaterials.mjs';
const exact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v, k));
const fail = () => { throw Error('followup_invalid'); };
function stamp(v) {
    const m = typeof v === 'string' && /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.(\d{1,6}))?(?:Z|\+00:00)$/.exec(v);
    if (!m)
        return fail();
    const ms = Date.parse(m[1] + 'Z');
    if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 19) !== m[1])
        return fail();
    return BigInt(ms) * 1000n + BigInt((m[2] || '').padEnd(6, '0'));
}
export function followupContract(v) {
    if (!exact(v, ['version', 'followup_enabled', 'read', 'readonly', 'materials_limit', 'cases_limit', 'approval', 'public_files']) || v.version !== 1 || v.followup_enabled !== false || v.read !== 'my_teacher_application_followup' || v.readonly !== true || v.materials_limit !== 10 || v.cases_limit !== 20 || v.approval !== false || v.public_files !== false)
        fail();
}
export function followupSnapshot(v, actor) {
    if (!materialID(actor) || !exact(v, ['actor', 'status', 'application_request', 'application_version', 'materials', 'cases']))
        return fail();
    const { status, application_request: request, application_version: version } = v;
    materialContext({ actor: v.actor, status, application_request: request, application_version: version, can_reserve: request !== null && ['pending', 'approved', 'rejected'].includes(status) }, actor);
    if (!Array.isArray(v.materials) || v.materials.length > 10 || !Array.isArray(v.cases) || v.cases.length > 20 || request === null && (v.materials.length || v.cases.length))
        return fail();
    const seen = new Set();
    let last = null;
    const materials = v.materials.map((raw) => {
        if (!exact(raw, ['id', 'actor', 'application_request', 'application_version', 'kind', 'media_type', 'byte_size', 'revision', 'state', 'current', 'reason', 'created_at', 'expires_at', 'received_at']))
            return fail();
        const m = materialView(raw, actor);
        const at = stamp(raw.created_at), expires = stamp(raw.expires_at);
        if (expires <= at || raw.received_at !== null && stamp(raw.received_at) < at || m.application_request !== request || seen.has(m.id) || m.current && m.application_version !== version || last && (at < last.at || at === last.at && m.id <= last.id))
            return fail();
        seen.add(m.id);
        last = { at, id: m.id };
        return { ...m, created_at: raw.created_at, expires_at: raw.expires_at, received_at: raw.received_at };
    });
    seen.clear();
    last = null;
    const validReasons = { open: [null], needs_changes: ['missing_material', 'unclear_material'], rejected: ['ineligible', 'unsupported_qualification', 'policy_violation'], superseded: ['evidence_changed'] };
    const cases = v.cases.map((c) => {
        if (!exact(c, ['id', 'application_request', 'application_version', 'revision', 'state', 'reason', 'created_at', 'decided_at', 'current']) || !materialID(c.id) || !materialID(c.application_version) || !materialID(c.revision) || c.application_request !== request || typeof c.state !== 'string' || !Object.hasOwn(validReasons, c.state) || !validReasons[c.state].includes(c.reason) || typeof c.current !== 'boolean' || seen.has(c.id) || c.current && c.application_version !== version)
            return fail();
        const at = stamp(c.created_at);
        if (c.state === 'open' ? c.decided_at !== null : c.decided_at === null || stamp(c.decided_at) < at)
            return fail();
        if (last && (at > last.at || at === last.at && c.id <= last.id))
            return fail();
        seen.add(c.id);
        last = { at, id: c.id };
        return { ...c };
    });
    return { actor, status, application_request: request, application_version: version, materials, cases };
}
const blank = (enabled = true) => ({ enabled, ready: false, busy: false, waiting: false, error: '', data: null });
const copy = (v) => JSON.parse(JSON.stringify(v));
export function createTeacherFollowup(options = {}) {
    if (options.preview || options.config?.enabled !== true)
        return { get state() { return blank(false); }, load: async () => { }, clear() { }, close() { } };
    const { config, backendOrigin, actor, rpc, session, active = () => true, onChange = () => { }, visible = () => true, subscribeInvalidation, timeoutMs = 15000 } = options;
    try {
        const u = new URL(backendOrigin);
        if (config.environment !== 'isolated' || u.protocol !== 'https:' || u.username || u.password || u.search || u.hash || u.pathname !== '/' || !materialID(actor) || typeof rpc !== 'function' || typeof session !== 'function' || !Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 15000)
            throw Error();
    }
    catch {
        return { get state() { return blank(false); }, load: async () => { }, clear() { }, close() { } };
    }
    let alive = true, generation = 0, inFlight = false, state = blank(), abort = null;
    const live = () => alive && active(), emit = () => { if (live())
        onChange(copy(state)); };
    const clear = (notify = true) => { generation++; abort?.abort(); state = { ...blank(), busy: inFlight, waiting: inFlight }; if (notify)
        emit(); };
    const unsubscribe = subscribeInvalidation?.(() => clear());
    return {
        get state() { if (!active() && state.data)
            clear(false); return copy(state); }, clear,
        close() { clear(false); alive = false; unsubscribe?.(); state = blank(); },
        async load() {
            if (!live() || !visible() || inFlight)
                return;
            const g = ++generation;
            inFlight = true;
            abort = new AbortController();
            const signal = abort.signal;
            state = { ...blank(), busy: true };
            emit();
            const began = performance.now(), expires = began + timeoutMs;
            const check = () => { if (!live() || !visible() || g !== generation || signal.aborted)
                throw Error('followup_inactive'); const now = performance.now(); if (!Number.isFinite(now) || now < began || now >= expires)
                throw Error('followup_unavailable'); };
            const identity = async () => { check(); const s = await session(); check(); if (s?.actor !== actor || typeof s.token !== 'string' || !s.token || s.token.length > 8000 || !/^[A-Za-z0-9._~+\/-]+=*$/.test(s.token))
                throw Error('not_authenticated'); return s; };
            const task = (async () => {
                try {
                    const before = await identity();
                    const contract = await rpc('teacher_application_followup_contract');
                    check();
                    followupContract(contract);
                    const middle = await identity();
                    if (before.token !== middle.token)
                        throw Error('not_authenticated');
                    const value = await rpc('my_teacher_application_followup', { p_user: actor });
                    check();
                    const data = followupSnapshot(value, actor);
                    const after = await identity();
                    if (after.token !== before.token)
                        throw Error('not_authenticated');
                    check();
                    return data;
                }
                finally {
                    inFlight = false;
                    if (live()) {
                        state = { ...state, busy: false, waiting: false };
                        emit();
                    }
                }
            })();
            let timer;
            const stop = new Promise((_, reject) => { signal.addEventListener('abort', () => reject(Error('followup_inactive')), { once: true }); timer = setTimeout(() => reject(Error('followup_unavailable')), timeoutMs); });
            try {
                const data = await Promise.race([task, stop]);
                check();
                state = { ...blank(), ready: true, data };
                emit();
            }
            catch (e) {
                if (live() && g === generation) {
                    generation++;
                    state = { ...blank(), busy: inFlight, waiting: inFlight, error: ['forbidden', 'not_authenticated'].includes(e?.message) ? e.message : 'followup_unavailable' };
                    emit();
                }
            }
            finally {
                clearTimeout(timer);
            }
        }
    };
}
export function followupText(code, zh = true) {
    const labels = { pending: ['申请待审核', 'Application pending'], approved: ['老师账号已获批', 'Tutor account approved'], rejected: ['申请已拒绝', 'Application rejected'], suspended: ['老师账号已暂停', 'Tutor account suspended'], open: ['审核中', 'Under review'], needs_changes: ['需要补件', 'More material needed'], superseded: ['原审核已失效', 'Original review superseded'], missing_material: ['缺少申请材料', 'Application material missing'], unclear_material: ['申请材料不清晰', 'Application material unclear'], ineligible: ['不符合申请条件', 'Application conditions not met'], unsupported_qualification: ['资格证明不符合要求', 'Qualification not supported'], policy_violation: ['不符合平台规则', 'Platform rules not met'], evidence_changed: ['资料更新，原审核已失效', 'Evidence changed; original review superseded'], reserved: ['已登记，接收未核实', 'Registered; receipt unconfirmed'], quarantined: ['已接收，等待安全检查', 'Received; awaiting safety checks'], ready: ['安全检查回执已记录，等待审核', 'Safety-check receipt recorded; awaiting review'], blocked: ['材料已隔离，请联系平台', 'Material isolated; contact support'], accepted: ['该份材料审核通过', 'This material was accepted'], unclear: ['材料不清晰', 'Unclear material'], wrong_material: ['材料类型不符', 'Wrong material'], expired_qualification: ['资格证明已过期', 'Expired qualification'], unsafe: ['安全检查未通过', 'Safety check unsuccessful'] };
    return labels[code]?.[zh ? 0 : 1] || (zh ? '待核对' : 'Unconfirmed');
}
