// Generated from learningNeeds.ts. Do not edit independently.
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { goalClone, goalExact, goalForm, goalID, goalLevels } from './learningGoalsProtocol.mjs';
import { validAccountZone, dateKey, civilAdd, accountStamp } from './accountTimezone.mjs';
import { discoverTeachers, discoveryDefaults } from './teacherDiscovery.mjs';
import { attachStudentLevels } from './teacherStudentLevels.mjs';
export const needsDisclaimer = '需求仅本人可读，保存不会自动预约或发给老师。水平和目标由你自报；结果只按所教语言、公开25分钟价格、指定日期时段的同一空位筛选，未验证水平或目标适配，不是能力测评或评分。预约时仍须重新核对空位、课长、实际价格及支付方式。';
export const needsLevelDisclaimer = '需求仅本人可读，保存不会自动预约或发给老师。按已保存水平筛选同一语种的教师自报适教范围；未知不命中，beginner不等同A1。自报不是平台认证、能力测评或目标适配保证。目标正文不用于匹配、不发给老师。仍须核对公开价格、同一空位及预约时的课长、实际价格和支付方式。';
export const needsMatchExplanation = (levelMatching) => levelMatching ? '按同语言的教师自报范围包含已保存水平、预算和指定时段的同一空位筛选，按最近空位排序。目标不参与匹配，未自动替你选择。' : '按符合条件的最近空位排序。水平、目标不参与已验证能力匹配，未自动替你选择。';
export const needPeriods = { morning: '上午 00:00–12:00', afternoon: '下午 12:00–18:00', evening: '晚间 18:00–24:00' };
const ordered = (v) => Array.isArray(v) ? v.map(ordered) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, ordered(v[k])])) : v;
const equal = (a, b) => JSON.stringify(ordered(a)) === JSON.stringify(ordered(b));
const integer = (v, min = 0) => Number.isInteger(v) && v >= min && v <= 2147483647;
const fail = () => { throw Error('needs_invalid_response'); };
const stamp = (s) => typeof s === 'string' && s.length <= 40 && Number.isFinite(Date.parse(s));
const validDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d + 'T12:00:00Z')) && new Date(d + 'T12:00:00Z').toISOString().slice(0, 10) === d;
export function needForm(v) {
    if (!goalExact(v, ['language', 'level', 'goal', 'max_price25', 'timezone', 'day', 'period']) || !validAccountZone(v.timezone) || !validDay(v.day) || !Object.hasOwn(needPeriods, v.period) || !Number.isInteger(v.max_price25) || v.max_price25 < 1 || v.max_price25 > 10000)
        throw Error('needs_invalid_form');
    const g = goalForm({ language: v.language, level: v.level, goal: v.goal, weekly_minutes: 25 });
    if (!/[^\s\u200b\u200c\u200d\ufeff]/u.test(g.goal))
        throw Error('needs_invalid_form');
    return { language: g.language, level: g.level, goal: g.goal, max_price25: v.max_price25, timezone: v.timezone, day: v.day, period: v.period };
}
export const needDraft = (v) => ({ ...v, max_price25: String(v.max_price25) });
export function parseNeedSaved(v) { if (!goalExact(v, ['version', 'form', 'changed_at']) || !integer(v.version, 1) || !stamp(v.changed_at))
    fail(); const form = needForm(v.form); if (!equal(form, v.form))
    fail(); return { version: v.version, form, changed_at: v.changed_at }; }
export function parseNeedContext(v, actor) {
    if (!goalExact(v, ['actor', 'timezone', 'today', 'languages', 'current']) || v.actor !== actor || !validAccountZone(v.timezone) || !validDay(v.today) || !Array.isArray(v.languages) || v.languages.length > 500 || !v.languages.every((x) => typeof x === 'string' && x.length > 0 && x.length <= 32) || new Set(v.languages).size !== v.languages.length)
        fail();
    return { ...goalClone(v), current: v.current === null ? null : parseNeedSaved(v.current) };
}
export function needsUsable(form, c, now = Date.now()) {
    const today = dateKey(now, c.timezone);
    return form.timezone === c.timezone && today === c.today && form.day >= today && form.day <= civilAdd(today, 6) && c.languages.includes(form.language);
}
export function needsStorageKey(actor, backend) { if (!goalID(actor) || cancellationBackend(backend) !== backend)
    throw Error('needs_storage_invalid'); return 'til7.learning-needs.v1:' + encodeURIComponent(backend) + ':' + actor; }
function original(v, actor, backend) { if (!goalExact(v, ['v', 'actor', 'backend', 'request', 'expected']) || v.v !== 1 || v.actor !== actor || v.backend !== backend || !goalID(v.request) || (!integer(v.expected) || v.expected >= 2147483647))
    throw Error('needs_storage_invalid'); return goalClone(v); }
export function parseNeedReceipt(v, r) {
    if (!goalExact(v, ['actor', 'request', 'found', 'receipt']) || v.actor !== r.actor || v.request !== r.request || typeof v.found !== 'boolean')
        fail();
    if (!v.found) {
        if (v.receipt !== null)
            fail();
        return goalClone(v);
    }
    const p = v.receipt;
    if (!goalExact(p, ['expected', 'outcome', 'code', 'data', 'created_at']) || p.expected !== r.expected || !stamp(p.created_at) || !['applied', 'rejected', 'cancelled'].includes(p.outcome))
        fail();
    if (p.outcome === 'applied') {
        const d = parseNeedSaved(p.data);
        if (p.code !== 'needs_saved' || d.version !== r.expected + 1)
            fail();
    }
    else if (p.data !== null || p.outcome === 'cancelled' && p.code !== 'request_cancelled' || p.outcome === 'rejected' && !['needs_changed', 'needs_invalid', 'timezone_changed', 'date_expired'].includes(p.code))
        fail();
    return goalClone(v);
}
export function needLines(f) { return ['学习语言：' + f.language, '当前水平（自报）：' + f.level, '目标：' + f.goal, '公开25分钟最高预算：¥' + f.max_price25 + ' CNY', '账户时区：' + f.timezone, '可用日期：' + f.day + ' · ' + needPeriods[f.period]]; }
export function needsDirty(s) { if (!s.draft || !s.context)
    return false; const base = s.context.current ? needDraft(s.context.current.form) : { language: '', level: 'beginner', goal: '', max_price25: '80', timezone: s.context.timezone, day: s.context.today, period: 'afternoon' }; return !!s.review || !equal(s.draft, base); }
export function needMatchLines(row, f, levelMatching = false) { return [...(levelMatching ? ['教师自报适教范围 ' + f.language + ' 包含 ' + f.level + '（非认证）'] : []), '所教语言包含 ' + f.language, '公开25分钟价格 ¥' + row.teacher.price25 + ' CNY ≤ 预算 ¥' + f.max_price25, '同一原空位：' + accountStamp(row.next, f.timezone) + ' · ' + needPeriods[f.period], '原UTC：' + new Date(row.next).toISOString()]; }
export function matchNeeds(teachers, slots, form, c, now = Date.now(), levelMatching = false) {
    if (!needsUsable(form, c, now))
        throw Error('needs_reselect_time');
    const f = { ...discoveryDefaults(form.language), studentLevel: levelMatching ? form.level : '', max: form.max_price25, day: form.day, period: form.period, hasSlots: true, sort: 'next' };
    const all = [];
    let page = 1;
    for (;;) {
        const found = discoverTeachers(teachers, slots, f, { zone: form.timezone, now, page });
        all.push(...found.items);
        if (page++ >= found.pages)
            break;
    }
    return all;
}
const names = ['learning_needs_contract', 'my_learning_needs', 'save_learning_needs', 'my_learning_need_request', 'close_learning_need_request', 'open_slots', 'teacher_student_levels_contract', 'public_teacher_student_levels'];
export function createLearningNeeds(o) {
    const { actor, backend } = o, levelMatching = o.studentLevels === true, key = needsStorageKey(actor, backend);
    let alive = true, flight = false, serial = 0, frame = 0, client, authSource, storage, lease, uuid, bridge, off = () => { }, known = null, knownResult = null, reviewToken = '', reviewExpires = 0;
    const blank = () => ({ levelMatching, frame, busy: flight, context: null, draft: null, review: null, pending: null, receipt: null, matches: null, matched: null, page: 1, error: '' });
    let value = blank();
    const same = () => { try {
        const r = o.resolve();
        return alive && (o.studentLevels === true) === levelMatching && o.actor === actor && o.backend === backend && o.active() && o.visible() && r.client === client && r.client?.auth === authSource && r.storage === storage;
    }
    catch {
        return false;
    } };
    const guard = (n) => { if (n !== serial || !same())
        throw Error('scope_changed'); };
    const apiState = () => { if (client !== undefined && !same()) {
        serial++;
        value = blank();
        value.error = 'scope_changed';
    } return goalClone({ ...value, frame, busy: flight }); };
    const emit = () => { frame++; if (alive)
        try {
            o.onChange(apiState());
        }
        catch { } };
    function invalidate() { serial++; reviewToken = ''; value = blank(); value.error = 'scope_changed'; emit(); }
    async function auth(n) { guard(n); if (!bridge)
        throw Error('scope_changed'); const who = await bridge.session(); guard(n); if (who.actor !== actor || !bridge.sessionCurrent(who))
        throw Error('scope_changed'); return who; }
    async function rpc(name, args, n) { if (!names.includes(name))
        throw Error('needs_unavailable'); try {
        const who = await auth(n), r = await client.rpc(name, args);
        guard(n);
        if (!bridge.sessionCurrent(who))
            throw Error('scope_changed');
        if (r?.error)
            throw r.error;
        const data = r?.data;
        guard(n);
        return data;
    }
    catch (e) {
        if (!same() || ['forbidden', 'not_authenticated', 'scope_changed'].includes(e?.message) || ['42501', 'PGRST301', 'PGRST303'].includes(e?.code) || [401, 403].includes(e?.status))
            invalidate();
        throw e;
    } }
    const current = (f) => f === frame && same() && !flight;
    async function run(task) { if (flight || !same())
        return; const n = serial; flight = true; value.error = ''; emit(); try {
        await task(n);
    }
    catch (e) {
        if (n === serial && same()) {
            value.review = null;
            value.matches = null;
            value.matched = null;
            value.error = value.pending ? 'needs_request_unknown' : e?.message?.startsWith('needs_') ? e.message : 'needs_unavailable';
        }
    }
    finally {
        flight = false;
        if (alive)
            emit();
        try {
            o.onSettled?.();
        }
        catch { }
    } }
    async function slot(n, fn) {
        await auth(n);
        if (!storage || !['getItem', 'setItem', 'removeItem'].every(k => typeof storage[k] === 'function') || typeof lease !== 'function')
            throw Error('needs_storage_invalid');
        return lease(key, async () => {
            await auth(n);
            const io = { get: async () => { const raw = await storage.getItem(key); await auth(n); if (raw === null)
                    return null; if (typeof raw !== 'string' || raw.length > 1000)
                    throw Error('needs_storage_invalid'); try {
                    return original(JSON.parse(raw), actor, backend);
                }
                catch {
                    throw Error('needs_storage_invalid');
                } }, put: async (r) => { await auth(n); await storage.setItem(key, JSON.stringify(original(r, actor, backend))); await auth(n); }, remove: async () => { await auth(n); await storage.removeItem(key); await auth(n); } };
            return fn(io);
        });
    }
    async function sync(n) { let stored = null, issue = ''; try {
        stored = await slot(n, (io) => io.get());
    }
    catch (e) {
        guard(n);
        if (!known)
            throw e;
        issue = 'needs_storage_invalid';
    } guard(n); if (known && (issue || !equal(stored, known))) {
        value.pending = known;
        return { record: known, issue: issue || 'needs_storage_changed' };
    } known = known ?? stored; value.pending = known; return { record: known, issue }; }
    const args = (r) => ({ p_user: actor, p_request: r.request, p_expected: r.expected });
    async function readReceipt(name, r, n, form) { const v = await rpc(name, { ...args(r), ...(form ? { p_form: form } : {}) }, n); guard(n); const result = parseNeedReceipt(v, r); if (knownResult && (!result.found || !equal(knownResult, result)))
        fail(); if (result.found)
        knownResult = goalClone(result); return result; }
    async function context(n) { const c = parseNeedContext(await rpc('my_learning_needs', { p_user: actor }, n), actor); guard(n); value.context = c; return c; }
    async function contract(n) { const c = await rpc('learning_needs_contract', {}, n); if (!goalExact(c, ['version', 'read', 'write', 'request', 'close_missing', 'private', 'currency', 'minutes', 'days', 'automatic_booking']) || c.version !== 1 || c.read !== names[1] || c.write !== names[2] || c.request !== names[3] || c.close_missing !== names[4] || c.private !== true || c.currency !== 'CNY' || c.minutes !== 25 || c.days !== 7 || c.automatic_booking !== false)
        throw Error('needs_unavailable'); }
    async function directory(n) {
        const who = await auth(n), response = await client.from('public_teachers').select('*');
        guard(n);
        if (!bridge.sessionCurrent(who) || response?.error)
            throw Error('needs_directory_unavailable');
        const raw = response?.data;
        guard(n);
        if (!Array.isArray(raw) || raw.length > 2000)
            throw Error('needs_directory_unavailable');
        let teachers = raw.map((r) => { if (!goalID(r.id) || typeof r.name !== 'string' || r.name.length > 200 || !r.languages || typeof r.languages !== 'object' || Array.isArray(r.languages) || !Array.isArray(r.tags))
            throw Error('needs_directory_unavailable'); return { id: r.id, name: r.name, bio: String(r.bio ?? ''), teach: r.languages, tags: r.tags, price25: r.price25 == null ? NaN : Number(r.price25), country: String(r.country ?? ''), rating: null, lessons: 0, video: '', trialOk: !!r.trial_ok, verified: !!r.verified }; });
        if (new Set(teachers.map(t => t.id)).size !== teachers.length)
            throw Error('needs_directory_unavailable');
        if (levelMatching) {
            const contract = await rpc('teacher_student_levels_contract', {}, n);
            if (!goalExact(contract, ['version', 'levels', 'meaning', 'source', 'missing', 'automatic_booking']) || contract.version !== 1 || !equal(contract.levels, goalLevels) || contract.meaning !== 'teacher_self_declaration' || contract.source !== 'application_version' || contract.missing !== 'unknown' || contract.automatic_booking !== false)
                throw Error('needs_levels_unavailable');
            const rows = await rpc('public_teacher_student_levels', { p_teachers: teachers.map(t => t.id) }, n);
            guard(n);
            try {
                teachers = attachStudentLevels(teachers, rows);
            }
            catch {
                throw Error('needs_levels_unavailable');
            }
        }
        const slots = {}, now = Date.now();
        for (const t of teachers)
            slots[t.id] = [];
        if (teachers.length) {
            const rows = await rpc('open_slots', { p_teachers: teachers.map(t => t.id), p_from: new Date(now).toISOString(), p_to: new Date(now + 8 * 86400000).toISOString() }, n);
            guard(n);
            if (!Array.isArray(rows) || rows.length > 200000)
                throw Error('needs_directory_unavailable');
            for (const r of rows) {
                if (!Object.hasOwn(slots, r.teacher_id) || !stamp(r.slot))
                    throw Error('needs_directory_unavailable');
                slots[r.teacher_id].push(Date.parse(r.slot));
            }
        }
        guard(n);
        return { teachers, slots };
    }
    const api = { get state() { return apiState(); }, invalidate,
        async load() { if (flight || !alive)
            return; off(); bridge?.close(); serial++; value = blank(); try {
            const r = o.resolve();
            client = r.client;
            authSource = client.auth;
            storage = r.storage;
            lease = r.lease;
            uuid = r.uuid;
            bridge = createProfileProposalSession(authSource, same);
            off = bridge.subscribe(invalidate);
        }
        catch {
            value.error = 'needs_unavailable';
            emit();
            return;
        } await run(async (n) => { await contract(n); const c = await context(n), pending = await sync(n); guard(n); value.error = pending.issue; value.draft = c.current ? needDraft(c.current.form) : { language: '', level: 'beginner', goal: '', max_price25: '80', timezone: c.timezone, day: c.today, period: 'afternoon' }; }); },
        edit(field, text, f = frame) { if (!current(f) || !value.draft || known || value.review || !['language', 'level', 'goal', 'max_price25', 'day', 'period'].includes(field) || typeof text !== 'string' || text.length > 1001)
            return; value.draft = { ...value.draft, [field]: text }; value.matches = null; value.matched = null; emit(); },
        resetDraft(f = frame) { if (!current(f) || known || !value.context)
            return; value.draft = { language: '', level: 'beginner', goal: '', max_price25: '80', timezone: value.context.timezone, day: value.context.today, period: 'afternoon' }; value.review = null; value.matches = null; value.matched = null; emit(); },
        async review(f = frame) { if (!current(f) || known || !value.draft || !value.context)
            return; const draft = goalClone(value.draft), expected = value.context.current?.version ?? 0; await run(async (n) => { if (!/^\d{1,5}$/.test(draft.max_price25))
            throw Error('needs_invalid_form'); const c = await context(n), form = needForm({ ...draft, max_price25: Number(draft.max_price25) }); if ((c.current?.version ?? 0) !== expected)
            throw Error('needs_changed'); if (!needsUsable(form, c))
            throw Error('needs_reselect_time'); reviewToken = (await auth(n)).token; reviewExpires = performance.now() + 45000; guard(n); value.review = form; value.matches = null; value.matched = null; }); },
        cancelReview(f = frame) { if (!current(f))
            return; value.review = null; reviewToken = ''; emit(); },
        async confirm(f = frame) {
            if (!current(f) || known || !value.review || !value.context)
                return;
            const form = goalClone(value.review), expected = value.context.current?.version ?? 0, token = reviewToken, expires = reviewExpires;
            value.review = null;
            reviewToken = '';
            await run(async (n) => {
                if ((await auth(n)).token !== token || performance.now() >= expires)
                    throw Error('needs_review_expired');
                const c = await context(n);
                if ((c.current?.version ?? 0) !== expected)
                    throw Error('needs_changed');
                if (!needsUsable(form, c))
                    throw Error('needs_reselect_time');
                let r = null;
                await slot(n, async (io) => { const old = await io.get(); guard(n); if (old) {
                    known = old;
                    value.pending = old;
                    throw Error('needs_storage_changed');
                } if (performance.now() >= expires)
                    throw Error('needs_review_expired'); r = original({ v: 1, actor, backend, request: uuid(), expected }, actor, backend); known = r; value.pending = r; await io.put(r); if (!equal(await io.get(), r))
                    throw Error('needs_storage_changed'); });
                if (!r || performance.now() >= expires)
                    throw Error('needs_review_expired');
                const result = await readReceipt('save_learning_needs', r, n, form);
                guard(n);
                if (result.receipt?.data && !equal(result.receipt.data.form, form))
                    fail();
                value.receipt = result;
                value.context = null;
            });
        },
        async query(f = frame) { if (!current(f))
            return; await run(async (n) => { await contract(n); const pending = await sync(n); guard(n); value.receipt = null; if (pending.record) {
            const r = await readReceipt('my_learning_need_request', pending.record, n);
            guard(n);
            value.receipt = r;
        } value.error = pending.issue; }); },
        async closeMissing(f = frame) { if (!current(f) || !value.pending || value.receipt?.found !== false)
            return; const r = goalClone(value.pending); await run(async (n) => { await slot(n, async (io) => { const old = await io.get(); if (old !== null && !equal(old, r))
            throw Error('needs_storage_changed'); }); const proof = await readReceipt('close_learning_need_request', r, n); guard(n); value.receipt = proof; value.context = null; }); },
        async clearRecord(f = frame) { if (!current(f) || !value.pending || !value.receipt?.found)
            return; const r = goalClone(value.pending); await run(async (n) => { const proof = await readReceipt('my_learning_need_request', r, n); if (!proof.found)
            fail(); await slot(n, async (io) => { const old = await io.get(); if (old !== null && !equal(old, r))
            throw Error('needs_storage_changed'); if (old !== null)
            await io.remove(); if (await io.get() !== null)
            throw Error('needs_storage_changed'); }); guard(n); known = null; knownResult = null; value.pending = null; value.receipt = null; value.context = null; value.draft = null; }); },
        async match(f = frame) { if (!current(f) || known || !value.context?.current)
            return; const saved = goalClone(value.context.current); if (!value.draft || !equal(value.draft, needDraft(saved.form))) {
            value.error = 'needs_save_draft_first';
            emit();
            return;
        } await run(async (n) => { value.matches = null; value.matched = null; const c = await context(n); if (!equal(c.current, saved))
            throw Error('needs_changed'); if (!needsUsable(saved.form, c))
            throw Error('needs_reselect_time'); const d = await directory(n); guard(n); const latest = await context(n); if (!equal(latest.current, saved))
            throw Error('needs_changed'); const rows = matchNeeds(d.teachers, d.slots, saved.form, latest, Date.now(), levelMatching); guard(n); value.matches = rows; value.matched = saved; value.page = 1; }); },
        page(page, f = frame) { if (!current(f) || !value.matches || !integer(page, 1) || page > Math.max(1, Math.ceil(value.matches.length / 6)))
            return; value.page = page; emit(); },
        async teacher(id, f = frame) { if (!current(f) || !value.matched || !value.matches?.some(x => x.teacher.id === id && x.next > Date.now()))
            return null; const matched = goalClone(value.matched), began = serial; let allowed = false; await run(async (n) => { const c = await context(n); if (!equal(c.current, matched) || !needsUsable(matched.form, c))
            throw Error('needs_reselect_time'); const d = await directory(n), latest = await context(n); if (!equal(latest.current, matched))
            throw Error('needs_changed'); const rows = matchNeeds(d.teachers, d.slots, matched.form, latest, Date.now(), levelMatching); if (!rows.some(row => row.teacher.id === id))
            throw Error('needs_matches_changed'); guard(n); value.matches = rows; allowed = true; }); return same() && serial === began && allowed ? { id, frame } : null; },
        close() { alive = false; serial++; off(); bridge?.close(); value = blank(); } };
    return api;
}
