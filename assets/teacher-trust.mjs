// Generated from App teacherTrust.ts. Do not edit independently.
import { goalClone } from './learningGoalsProtocol.mjs';
export const teacherTrustID = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const exact = (v, k) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === k.length && k.every(x => Object.hasOwn(v, x));
export function teacherTrustSnapshot(v, id) {
    if (!teacherTrustID(id))
        throw Error('invalid_teacher_trust');
    if (v === null)
        return null;
    const t = v?.teacher;
    if (!exact(v, ['version', 'teacher', 'identity', 'profile', 'scope', 'qualification']) || v.version !== 1 || !exact(t, ['id', 'name', 'bio', 'video', 'tags', 'verified']) || t.id !== id || !['name', 'bio', 'video'].every(k => typeof t[k] === 'string' && Array.from(t[k]).length <= { name: 200, bio: 4000, video: 2048 }[k]) || !Array.isArray(t.tags) || t.tags.length > 40 || t.tags.some((x) => typeof x !== 'string' || x.length > 100) || new Set(t.tags).size !== t.tags.length || typeof t.verified !== 'boolean' || v.identity !== (t.verified ? 'legacy_platform_marker' : 'no_platform_marker') || !['current_reviewed_publication', 'public_profile_without_current_publication'].includes(v.profile) || JSON.stringify(v.scope) !== '["bio","video","tags"]' || v.qualification !== 'not_publicly_established')
        throw Error('invalid_teacher_trust');
    return goalClone(v);
}
export function teacherTrustLines(v, zh = true) {
    const tx = (a, b) => zh ? a : b;
    return [
        tx('身份标记来源：', 'Identity marker: ') + (v.identity === 'legacy_platform_marker' ? tx('平台历史字段存在标记；没有可公开重建的核验方法或有效凭据链。', 'A legacy platform field is marked; no publicly reconstructable method or valid evidence chain is supplied.') : tx('平台未提供身份标记；不能据此断定真实身份或资质。', 'No platform identity marker is supplied; this does not establish identity or qualifications.')),
        v.profile === 'current_reviewed_publication' ? tx('资料发布依据：本次读取的简介、视频链接、标签与当前有效的审核发布记录同版。', 'Profile basis: the bio, video link and tags read here match the current effective reviewed publication.') : tx('资料发布依据：未找到与本次公开内容同版且当前有效的审核发布记录。', 'Profile basis: no currently effective reviewed publication matches the public content read here.'),
        tx('范围仅为简介、视频链接和标签的发布审核；不证明视频内容、证件真实性、教师资格、适教水平或实际到课。', 'Review scope is publication of the bio, video link and tags only; it does not prove video contents, document authenticity, teaching credentials, suitability or attendance.'),
        tx('资格证明：未提供可公开核验的资格依据。照片、材料已收、扫描或材料审核通过都不自动等于认证。', 'Qualifications: no publicly verifiable qualification basis is supplied. A photo, received file, scan or accepted material does not automatically establish certification.'),
        tx('这里只解释本次读取的公开快照；后续更改需重新读取，其他页面缓存可能不同。', 'This explains only the public snapshot read here. Reload after changes; other cached pages may differ.')
    ];
}
export function createTeacherTrust(o) {
    const client = o.resolve(), auth = client.auth;
    let alive = true, serial = 0, frame = 0, busy = false, value = null, loaded = false, error = '';
    const bound = () => { try {
        return alive && o.active() && o.visible() && o.resolve() === client && client.auth === auth;
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; frame++; value = null; loaded = false; error = ''; };
    const emit = () => { frame++; if (alive)
        o.onChange?.(); };
    const sub = auth?.onAuthStateChange?.(() => { wipe(); emit(); });
    const identity = async () => { if (typeof auth?.getSession !== 'function')
        throw Error('trust_session_unavailable'); const r = await auth.getSession(); if (r?.error)
        throw Error('trust_session_unavailable'); const s = r?.data?.session; if (s === null)
        return null; if (!teacherTrustID(s?.user?.id) || typeof s?.access_token !== 'string' || !s.access_token || s.access_token.length > 8000)
        throw Error('trust_session_unavailable'); return s.user.id + ':' + s.access_token; };
    const state = () => { if (!bound())
        wipe(); return { value: value ? goalClone(value) : null, loaded, error, busy, frame }; };
    return { get state() { return state(); }, async read(f = frame) { if (!teacherTrustID(o.teacher) || !bound() || busy || f !== frame)
            return; const n = serial; busy = true; value = null; loaded = false; error = ''; emit(); try {
            const who = await identity();
            if (!bound() || serial !== n)
                throw Error('scope_changed');
            const r = await client.rpc('public_teacher_trust', { p_teacher: o.teacher });
            const failure = r?.error, raw = goalClone(r?.data);
            if (!bound() || serial !== n)
                throw Error('scope_changed');
            if (failure)
                throw failure;
            const parsed = teacherTrustSnapshot(raw, o.teacher), fresh = await identity();
            if (!bound() || serial !== n || fresh !== who)
                throw Error('scope_changed');
            value = parsed;
            loaded = true;
        }
        catch {
            if (serial === n) {
                value = null;
                loaded = false;
                error = 'trust_unconfirmed';
            }
        }
        finally {
            busy = false;
            emit();
        } }, invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); try {
            sub?.data?.subscription?.unsubscribe();
        }
        catch { } } };
}
