// Generated from lessonRating.ts. Do not edit independently.
import { goalClone, goalExact, goalID, goalSame } from './learningGoalsProtocol.mjs';
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
export const lessonRatingContract = { version: 1, read: 'my_lesson_rating', write: 'submit_review', scope: 'student_original_course', max_chars: 1000, one_per_booking: true, automatic: false };
const stamp = (v) => typeof v === 'string' && v.length <= 40 && Number.isFinite(Date.parse(v));
export function parseLessonRating(v, actor, booking) {
    if (!goalExact(v, ['version', 'actor', 'booking', 'student', 'teacher', 'status', 'starts_at', 'ends_at', 'can_submit', 'review']) || v.version !== 1 || v.actor !== actor || v.student !== actor || v.booking !== booking || ![actor, booking, v.teacher].every(goalID) || v.teacher === actor || !['confirmed', 'completed', 'cancelled_late', 'cancelled_by_student', 'cancelled_by_teacher', 'cancelled_by_admin'].includes(v.status) || !stamp(v.starts_at) || !stamp(v.ends_at) || Date.parse(v.ends_at) <= Date.parse(v.starts_at) || typeof v.can_submit !== 'boolean' || v.can_submit !== (v.status === 'completed' && v.review === null))
        throw Error('rating_source_invalid');
    const r = v.review;
    if (r !== null && (!goalExact(r, ['id', 'rating', 'comment', 'created_at', 'hidden']) || typeof r.id !== 'string' || !(/^[1-9][0-9]{0,18}$/).test(r.id) || !Number.isInteger(r.rating) || r.rating < 1 || r.rating > 5 || typeof r.comment !== 'string' || Array.from(r.comment).length > 1000 || !stamp(r.created_at) || typeof r.hidden !== 'boolean'))
        throw Error('rating_source_invalid');
    return goalClone(v);
}
const leases = new Set();
export function createLessonRating(o) {
    const { actor, booking, backend } = o, client = o.resolve(), auth = client?.auth, get = auth?.getSession, subscribe = auth?.onAuthStateChange, key = backend + ':' + actor + ':' + booking;
    if (!goalID(actor) || !goalID(booking) || !/^https:\/\/[^/?#]+$/.test(backend) || typeof get !== 'function' || typeof subscribe !== 'function')
        throw Error('rating_unavailable');
    let alive = true, serial = 0, frame = 0, flight = false, attempted = false, value = null, rating = 5, comment = '', error = '', review = null;
    const bound = () => { try {
        return alive && o.actor === actor && o.booking === booking && o.backend === backend && o.active() === true && o.visible() === true && o.resolve() === client && client.auth === auth && auth.getSession === get && auth.onAuthStateChange === subscribe;
    }
    catch {
        return false;
    } };
    const wipe = () => { serial++; value = null; review = null; rating = 5; comment = ''; error = ''; };
    const emit = () => { frame++; if (alive)
        o.onChange?.(); };
    const identity = createProfileProposalSession(auth, bound), off = identity.subscribe(() => { wipe(); emit(); });
    const guard = (n) => { if (!bound() || n !== serial)
        throw Error('rating_inactive'); };
    async function fresh(n, prior) { guard(n); const who = await identity.session(); guard(n); if (who.actor !== actor || !identity.sessionCurrent(who) || prior && who.token !== prior.token)
        throw Error('rating_inactive'); return who; }
    async function rpc(name, args, n, who) { await fresh(n, who); guard(n); if (!identity.sessionCurrent(who))
        throw Error('rating_inactive'); const r = await client.rpc(name, args); guard(n); const e = r?.error; if (e) {
        if (['forbidden', 'not_authenticated', 'permission denied'].includes(e.message) || ['42501', 'PGRST301', 'PGRST303'].includes(e.code) || [401, 403].includes(r.status))
            identity.invalidate();
        throw e;
    } const data = goalClone(r?.data); await fresh(n, who); guard(n); return data; }
    async function source(n, who) { const c = await rpc('lesson_rating_contract', {}, n, who); if (!goalExact(c, Object.keys(lessonRatingContract)) || Object.keys(lessonRatingContract).some(k => !goalSame(c[k], lessonRatingContract[k])))
        throw Error('rating_contract'); return parseLessonRating(await rpc('my_lesson_rating', { p_user: actor, p_booking: booking }, n, who), actor, booking); }
    const current = (f) => bound() && !flight && !leases.has(key) && f === frame && !o.blocked?.();
    async function run(kind, f) {
        if (!current(f) || kind === 'confirm' && (!review || attempted))
            return;
        const n = serial, prior = review, draft = { rating, comment: comment.trim() };
        flight = true;
        leases.add(key);
        review = null;
        value = null;
        error = '';
        emit();
        try {
            const who = await fresh(n, kind === 'confirm' ? prior?.who : undefined), v = await source(n, who);
            guard(n);
            value = v;
            if (kind === 'review') {
                if (v.can_submit && !attempted && Number.isInteger(draft.rating) && draft.rating >= 1 && draft.rating <= 5 && Array.from(draft.comment).length <= 1000)
                    review = { source: v, ...draft, who };
            }
            if (kind === 'confirm') {
                if (!prior || !v.can_submit || !goalSame(v, prior.source) || draft.rating !== prior.rating || draft.comment !== prior.comment)
                    return;
                await fresh(n, who);
                guard(n);
                attempted = true;
                await rpc('submit_review', { p_booking: booking, p_rating: prior.rating, p_comment: prior.comment }, n, who);
                value = await source(n, who);
                if (!value.review)
                    throw Error('rating_unknown');
            }
        }
        catch {
            if (n === serial && bound()) {
                value = null;
                review = null;
                error = attempted ? 'rating_unknown' : 'rating_unavailable';
            }
        }
        finally {
            flight = false;
            leases.delete(key);
            if (!bound())
                wipe();
            emit();
            o.onSettled?.();
        }
    }
    async function openStudy(f, open, allowed = () => true) {
        if (!current(f) || !value?.review || typeof open !== 'function' || allowed() !== true)
            return;
        const expected = goalClone(value), n = serial;
        let ticket = null, who = null;
        flight = true;
        leases.add(key);
        value = null;
        review = null;
        error = '';
        emit();
        try {
            who = await fresh(n);
            const v = await source(n, who);
            guard(n);
            if (!goalSame(v, expected) || !v.review)
                throw Error('rating_source_changed');
            await fresh(n, who);
            guard(n);
            value = v;
            ticket = v.booking;
        }
        catch {
            if (n === serial && bound()) {
                value = null;
                review = null;
                error = 'rating_unavailable';
            }
        }
        finally {
            flight = false;
            leases.delete(key);
            if (!bound())
                wipe();
            emit();
            o.onSettled?.();
        }
        if (ticket && allowed() === true && n === serial && bound() && identity.sessionCurrent(who) && !flight && !leases.has(key) && value?.review && goalSame(value, expected)) {
            alive = false;
            wipe();
            off();
            identity.close();
            open(ticket);
        }
    }
    return { get state() { if (!bound())
            wipe(); return { value: value ? goalClone(value) : null, rating, comment, error, attempted, reviewing: !!review, frame, busy: flight || leases.has(key), dirty: !attempted && !value?.review && (!!comment || rating !== 5 || !!review) }; }, edit(field, v, f = frame) { if (!current(f) || attempted || value?.review)
            return; if (field === 'rating' && Number.isInteger(v) && v >= 1 && v <= 5)
            rating = v;
        else if (field === 'comment' && typeof v === 'string' && Array.from(v).length <= 1000)
            comment = v;
        else
            return; review = null; emit(); }, openStudy, read: (f = frame) => run('read', f), review: (f = frame) => run('review', f), confirm: (f = frame) => run('confirm', f), invalidate() { wipe(); emit(); }, close() { if (!alive)
            return; alive = false; wipe(); off(); identity.close(); } };
}
export const lessonRatingLimits = '只核对本人原课程与原评价。一课一评，提交前明确核对；无回应不表示失败，之后只查询原评价，不自动重发。当前完课状态不是独立出勤证明。评价公开可见性沿原审核/举报规则；隐藏的原评价仍保留，不允许重新评价。页面不改付款、退款或教师结算。';
