// Generated from subscriptionPriceReviewPage.ts. Do not edit independently.
import { subscriptionPriceReviewActor } from './subscriptionPriceReviewRuntime.mjs';
// Labels are a cached convenience, never price or authorization evidence.
export function priceTeachers(items, actor) {
    if (!Array.isArray(items))
        return [];
    const out = [];
    for (let i = 0; i < Math.min(items.length, 200); i++) {
        const row = Object.getOwnPropertyDescriptor(items, String(i))?.value;
        if (!row || typeof row !== 'object')
            continue;
        const id = Object.getOwnPropertyDescriptor(row, 'id')?.value, name = Object.getOwnPropertyDescriptor(row, 'name')?.value;
        if (!subscriptionPriceReviewActor(id) || id === actor || typeof name !== 'string' || !name.trim() || name.length > 100 || /[\u0000-\u001f\u007f]/.test(name) || out.some(t => t.id === id))
            continue;
        out.push({ id, name: name.trim() });
    }
    return out;
}
export function priceAmount(minor) { if (!Number.isSafeInteger(minor) || minor < 0)
    return ''; return 'CNY ' + Math.floor(minor / 100) + '.' + String(minor % 100).padStart(2, '0'); }
export function priceReviewError(code, zh = true) { const m = { not_authenticated: ['登录状态已变化，请重新打开页面。', 'Your session changed. Reopen this page.'], forbidden: ['当前账号不能读取该上课偏好。', 'This account cannot read this lesson preference.'], invalid_subscription_price_review: ['请重新选择老师。', 'Select a tutor again.'] }; return m[code]?.[zh ? 0 : 1] ?? (zh ? '报价暂不能核对，请稍后手动查询。' : 'The price cannot be verified. Check again manually later.'); }
export function priceReviewLines(s, zh = true) {
    if (!s.ready || !s.observation)
        return [];
    const tx = (cn, en) => zh ? cn : en, v = s.observation, p = v.preference, q = v.quote, cmp = s.comparison, lines = [];
    if (!v.found)
        return [tx('没有保存该老师的上课偏好。', 'No lesson preference is saved for this tutor.')];
    const statuses = { draft: ['已保存上课偏好', 'Lesson preference saved'], paused: ['上课偏好已暂停', 'Lesson preference paused'], cancelled: ['上课偏好已取消', 'Lesson preference cancelled'] };
    lines.push(statuses[p.status][zh ? 0 : 1], p.weekly_lessons + tx(' 节 / 周 · 每节 ', ' lessons / week · ') + (p.units * 25) + tx(' 分钟', ' minutes per lesson'));
    if (q)
        lines.push(tx('每25分钟参考价：', 'Reference price per 25 minutes: ') + priceAmount(q.unit_minor), tx('每节参考价：', 'Reference price per lesson: ') + priceAmount(q.lesson_minor), tx('每周参考总额：', 'Weekly reference total: ') + priceAmount(q.weekly_minor));
    else {
        const reasons = { teacher_unavailable: ['老师当前不可预约，暂无报价。', 'The tutor is unavailable; no price is shown.'], blocked: ['当前无法核对这位老师的报价。', 'The price for this tutor is unavailable.'], onboarding_required: ['完成账户确认后再手动查询。', 'Complete account confirmation, then check manually.'] };
        lines.push(reasons[v.quote_status]?.[zh ? 0 : 1] ?? tx('当前暂无可核对的报价。', 'No verifiable price is available.'));
    }
    const comparisons = { initial: ['这是本次页面的首次有效查询。', 'This is the first valid check in this page session.'], price_increased: ['两次查询间每25分钟参考价上升 ', 'The reference price per 25 minutes rose between checks by '], price_decreased: ['两次查询间每25分钟参考价下降 ', 'The reference price per 25 minutes fell between checks by '], unchanged: ['两次查询的参考价相同。', 'The reference price is the same in both checks.'], preference_changed: ['上课偏好已变化，不能按原偏好比较。', 'The lesson preference changed; the original preference cannot be compared.'], unavailable: ['本次暂无价格比较。', 'No price comparison is available for this check.'] };
    if (cmp)
        lines.push((comparisons[cmp.status]?.[zh ? 0 : 1] ?? '') + (['price_increased', 'price_decreased'].includes(cmp.status) ? priceAmount(Math.abs(cmp.delta_minor)) : ''));
    lines.push(tx('查询时间（UTC）：', 'Checked at (UTC): ') + v.observed_at);
    return lines;
}
let pageSerial = 0, frameSerial = 0;
export function createSubscriptionPriceReviewPage(factory, onChange = () => { }, active = () => true, choices = [], seed) {
    const pageKey = ++pageSerial, teachers = priceTeachers(choices);
    let frameKey = ++frameSerial, alive = true, initialized = false, wiping = false, selected = teachers.some(t => t.id === seed) ? seed : '', core;
    const live = () => { try {
        return alive && active() === true;
    }
    catch {
        return false;
    } }, project = (s) => ({ ...s, pageKey, frameKey, selected, teachers: live() ? teachers.map(t => ({ ...t })) : [], canQuery: live() && s.enabled && !s.busy && !!selected });
    const emit = (s) => { if (live())
        try {
            onChange(project(s));
        }
        catch { } }, wipe = (s) => { if (wiping)
        return; wiping = true; try {
        selected = '';
        frameKey = ++frameSerial;
        if (initialized && alive)
            try {
                onChange(project({ ...s, ready: false, teacher: null, observation: null, comparison: null }));
            }
            catch { }
    }
    finally {
        wiping = false;
    } };
    core = factory(s => { frameKey = ++frameSerial; if (!live()) {
        wipe(s);
        return;
    } emit(s); }, wipe);
    if (!core.state.enabled)
        selected = '';
    initialized = true;
    const state = () => { if (!live()) {
        selected = '';
        core.clear(false);
    } const s = core.state; return project(live() ? s : { ...s, ready: false, teacher: null, observation: null, comparison: null }); }, valid = (p, f) => { const s = state(); return live() && s.enabled && !s.busy && p === pageKey && f === frameKey; };
    return { get state() { return state(); }, editable: (p, f) => valid(p, f),
        select(value, p, f) { if (!valid(p, f) || typeof value !== 'string' || !teachers.some(t => t.id === value) || selected === value)
            return; core.clear(false); selected = value; frameKey = ++frameSerial; emit(core.state); },
        query(p, f) { if (!valid(p, f) || !selected)
            return Promise.resolve(); frameKey = ++frameSerial; return core.query(selected); }, clear() { core.clear(); }, close() { if (!alive)
            return; alive = false; selected = ''; core.close(); } };
}
