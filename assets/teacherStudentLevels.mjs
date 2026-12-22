// Generated from App teacherStudentLevels.ts. Do not edit independently.
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { goalClone, goalExact, goalID, goalLevels } from './learningGoalsProtocol.mjs';
export const teacherLevelsDisclaimer = '适教范围由老师按教学语言自行声明，立即公开，不代表平台认证、测评或保证。beginner为零基础自报，不等同A1。未声明、撤回或资料来源变化均为未知；来源变化后需重新核对。仅用于找老师，不改变预约资格、价格或课时。';
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), stamp = (v) => typeof v === 'string' && v.length <= 40 && Number.isFinite(Date.parse(v)), int = (v) => Number.isInteger(v) && v >= 0 && v < 2147483647, lang = (v) => typeof v === 'string' && v.length > 0 && v.length <= 32;
function fail() { throw Error('teacher_levels_invalid_response'); }
export function studentLevels(v) { if (!Array.isArray(v) || v.length > 7 || !eq(v, goalLevels.filter(x => v.includes(x))))
    fail(); return [...v]; }
export function levelForm(v) { if (!goalExact(v, ['language', 'source', 'expected', 'levels']) || !lang(v.language) || !goalID(v.source) || !int(v.expected))
    fail(); return { language: v.language, source: v.source, expected: v.expected, levels: studentLevels(v.levels) }; }
function published(v) { if (!goalExact(v, ['language', 'source', 'version', 'levels', 'changed_at']) || !lang(v.language) || !goalID(v.source) || (!Number.isInteger(v.version) || !int(v.version - 1)) || !stamp(v.changed_at))
    fail(); return { language: v.language, source: v.source, version: v.version, levels: studentLevels(v.levels), changed_at: v.changed_at }; }
export function levelContext(v, actor) { if (!goalExact(v, ['actor', 'status', 'source', 'languages']) || v.actor !== actor || !(v.status === null || ['pending', 'approved', 'rejected', 'suspended'].includes(v.status)) || !(v.source === null || goalID(v.source)) || !Array.isArray(v.languages) || v.languages.length > 500)
    fail(); const seen = new Set(); return { actor, status: v.status, source: v.source, languages: v.languages.map((x) => { if (!goalExact(x, ['language', 'current']) || !lang(x.language) || seen.has(x.language))
        fail(); seen.add(x.language); const current = x.current === null ? null : published(x.current); if (current && current.language !== x.language)
        fail(); return { language: x.language, current }; }) }; }
export function attachStudentLevels(teachers, raw) {
    if (!Array.isArray(raw) || raw.length > 10000 || teachers.length > 2000 || new Set(teachers.map(t => t.id)).size !== teachers.length)
        fail();
    const map = new Map(teachers.map(t => [t.id, {}]));
    for (const row of raw) {
        if (!goalExact(row, ['teacher', 'language', 'source', 'version', 'levels', 'changed_at']) || !map.has(row.teacher))
            fail();
        const { teacher, ...rest } = row, p = published(rest), t = teachers.find(t => t.id === teacher);
        if (!Object.hasOwn(t.teach, p.language) || Object.hasOwn(map.get(teacher), p.language) || !p.levels.length)
            fail();
        map.get(teacher)[p.language] = p.levels;
    }
    return teachers.map(t => ({ ...t, studentLevels: map.get(t.id) }));
}
export const studentLevelMatches = (t, language, level) => goalLevels.some(x => x === level) && !!language && Object.hasOwn(t.teach, language) && Array.isArray(t.studentLevels?.[language]) && t.studentLevels[language].includes(level);
export const studentLevelLines = (t) => Object.keys(t.teach).map(language => '教师自报适教范围 ' + language + '：' + (t.studentLevels === undefined ? '尚未读取（当前未开放或需刷新）' : t.studentLevels[language]?.length ? t.studentLevels[language].join(' / ') : '未知（未声明或需重核）'));
export const teacherLevelsKey = (actor, backend) => { if (!goalID(actor) || cancellationBackend(backend) !== backend)
    fail(); return 'til7.teacher-student-levels.v1:' + encodeURIComponent(backend) + ':' + actor; };
function original(v, actor, backend) { if (!goalExact(v, ['v', 'actor', 'backend', 'request', 'form']) || v.v !== 1 || v.actor !== actor || v.backend !== backend || !goalID(v.request))
    fail(); return { v: 1, actor, backend, request: v.request, form: levelForm(v.form) }; }
export function levelReceipt(v, r) {
    if (!goalExact(v, ['actor', 'request', 'found', 'receipt']) || v.actor !== r.actor || v.request !== r.request || typeof v.found !== 'boolean')
        fail();
    if (!v.found) {
        if (v.receipt !== null)
            fail();
        return goalClone(v);
    }
    const p = v.receipt;
    if (!goalExact(p, ['form', 'outcome', 'code', 'data', 'created_at']) || !eq(levelForm(p.form), r.form) || !stamp(p.created_at) || !['applied', 'rejected', 'cancelled'].includes(p.outcome))
        fail();
    if (p.outcome === 'applied') {
        const d = published(p.data);
        if (!['teacher_levels_published', 'teacher_levels_withdrawn'].includes(p.code) || d.version !== r.form.expected + 1 || d.source !== r.form.source || d.language !== r.form.language || !eq(d.levels, r.form.levels) || p.code !== (d.levels.length ? 'teacher_levels_published' : 'teacher_levels_withdrawn'))
            fail();
    }
    else if (p.data !== null || p.outcome === 'cancelled' && p.code !== 'request_cancelled' || p.outcome === 'rejected' && !['teacher_unavailable', 'teacher_source_changed', 'teacher_language_unavailable', 'teacher_levels_changed'].includes(p.code))
        fail();
    return goalClone(v);
}
export const teacherLevelStatus = (status) => status === null ? '未申请' : ({ pending: '审核中', approved: '资料已通过审核', rejected: '资料未通过审核', suspended: '已暂停' })[status];
export function teacherLevelResult(r) { if (r.outcome === 'applied')
    return (r.data.levels.length ? '原适教声明已发布 v' : '原适教声明已撤回 v') + r.data.version; if (r.outcome === 'cancelled')
    return '原请求已封口，迟到提交不会应用。'; return { teacher_unavailable: '当前教师状态不可发布，请重新读取。', teacher_source_changed: '资料来源已变化，请重新读取后核对。', teacher_language_unavailable: '原教学语言当前不可声明，请重新读取。', teacher_levels_changed: '此语种声明已更新，请重新读取原版本。' }[r.code] ?? '原声明未应用，请重新核对。'; }
export function teacherLevelsDirty(s) { if (!s.draft || !s.context)
    return false; const c = s.context.languages.find(x => x.language === s.draft.language)?.current; return !!s.review || !eq(s.draft.levels, c?.source === s.context.source ? c.levels : []); }
const names = ['teacher_student_levels_contract', 'my_teacher_student_levels', 'save_teacher_student_levels', 'my_teacher_student_level_request', 'close_teacher_student_level_request'];
export function createTeacherStudentLevels(o) {
    const { actor, backend } = o, key = teacherLevelsKey(actor, backend);
    let alive = true, flight = false, serial = 0, frame = 0, client, authSource, storage, lease, uuid, bridge, off = () => { }, known = null, terminal = null, token = '', expires = 0;
    const blank = () => ({ frame, busy: flight, context: null, draft: null, review: null, pending: null, receipt: null, error: '' });
    let value = blank();
    const same = () => { try {
        const r = o.resolve();
        return alive && o.active() && o.visible() && r.client === client && r.client?.auth === authSource && r.storage === storage;
    }
    catch {
        return false;
    } };
    const guard = (n) => { if (n !== serial || !same())
        throw Error('scope_changed'); };
    function state() { if (client !== undefined && !same()) {
        serial++;
        value = blank();
        value.error = 'scope_changed';
    } return goalClone({ ...value, frame, busy: flight }); }
    const emit = () => { frame++; if (alive)
        try {
            o.onChange(state());
        }
        catch { } };
    function invalidate() { serial++; token = ''; value = blank(); value.error = 'scope_changed'; emit(); }
    async function auth(n) { guard(n); if (!bridge)
        throw Error('scope_changed'); const who = await bridge.session(); guard(n); if (who.actor !== actor || !bridge.sessionCurrent(who))
        throw Error('scope_changed'); return who; }
    async function rpc(name, args, n) { try {
        const who = await auth(n), r = await client.rpc(name, args);
        guard(n);
        if (!bridge.sessionCurrent(who))
            throw Error('scope_changed');
        if (r?.error)
            throw r.error;
        return r?.data;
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
            value.error = value.pending ? 'teacher_levels_request_unknown' : e?.message?.startsWith('teacher_levels_') ? e.message : 'teacher_levels_unavailable';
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
    async function slot(n, fn) { await auth(n); if (!storage || !['getItem', 'setItem', 'removeItem'].every(k => typeof storage[k] === 'function') || typeof lease !== 'function')
        throw Error('teacher_levels_storage_invalid'); return lease(key, async () => { await auth(n); const io = { get: async () => { const raw = await storage.getItem(key); await auth(n); if (raw === null)
            return null; if (typeof raw !== 'string' || raw.length > 2500)
            throw Error('teacher_levels_storage_invalid'); try {
            return original(JSON.parse(raw), actor, backend);
        }
        catch {
            throw Error('teacher_levels_storage_invalid');
        } }, put: async (r) => { await auth(n); await storage.setItem(key, JSON.stringify(r)); await auth(n); }, remove: async () => { await auth(n); await storage.removeItem(key); await auth(n); } }; return fn(io); }); }
    async function sync(n) { let stored = null, issue = ''; try {
        stored = await slot(n, (io) => io.get());
    }
    catch (e) {
        guard(n);
        if (!known)
            throw e;
        issue = 'teacher_levels_storage_invalid';
    } if (known && (issue || !eq(stored, known))) {
        value.pending = known;
        return { record: known, issue: issue || 'teacher_levels_storage_changed' };
    } known = known ?? stored; value.pending = known; return { record: known, issue }; }
    const args = (r) => ({ p_user: actor, p_request: r.request, p_form: r.form });
    async function receipt(name, r, n) { const v = levelReceipt(await rpc(name, args(r), n), r); guard(n); if (terminal && (!v.found || !eq(v, terminal)))
        fail(); if (v.found)
        terminal = goalClone(v); return v; }
    async function context(n) { const c = levelContext(await rpc(names[1], { p_user: actor }, n), actor); guard(n); value.context = c; return c; }
    async function contract(n) { const c = await rpc(names[0], {}, n); if (!goalExact(c, ['version', 'levels', 'meaning', 'source', 'missing', 'automatic_booking']) || c.version !== 1 || !eq(c.levels, goalLevels) || c.meaning !== 'teacher_self_declaration' || c.source !== 'application_version' || c.missing !== 'unknown' || c.automatic_booking !== false)
        throw Error('teacher_levels_unavailable'); }
    function draft(c, language) { const row = c.languages.find(x => x.language === language); return row ? { language, levels: row.current?.source === c.source ? [...row.current.levels] : [] } : null; }
    const api = { get state() { return state(); }, invalidate,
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
            value.error = 'teacher_levels_unavailable';
            emit();
            return;
        } await run(async (n) => { await contract(n); const pending = await sync(n); value.error = pending.issue; const c = await context(n); value.draft = draft(c, c.languages[0]?.language ?? ''); }); },
        language(language, f = frame) { if (!current(f) || known || value.review || !value.context)
            return; value.draft = draft(value.context, language); emit(); },
        toggle(level, f = frame) { if (!current(f) || known || value.review || !value.draft || !goalLevels.some(x => x === level))
            return; const old = value.draft.levels; value.draft = { ...value.draft, levels: goalLevels.filter(x => x === level ? !old.includes(x) : old.includes(x)) }; emit(); },
        async review(withdraw = false, f = frame) { if (!current(f) || known || !value.context || !value.draft)
            return; const d = goalClone(value.draft), base = value.context; await run(async (n) => { const c = await context(n); if (!eq(c, base) || c.status !== 'approved' || !c.source)
            throw Error('teacher_levels_changed'); const row = c.languages.find(x => x.language === d.language); if (!row)
            throw Error('teacher_levels_changed'); if (!withdraw && !d.levels.length)
            throw Error('teacher_levels_choose'); value.review = levelForm({ language: d.language, source: c.source, expected: row.current?.version ?? 0, levels: withdraw ? [] : d.levels }); token = (await auth(n)).token; expires = performance.now() + 45000; }); },
        cancel(f = frame) { if (!current(f))
            return; value.review = null; token = ''; emit(); },
        async confirm(f = frame) { if (!current(f) || known || !value.review)
            return; const form = goalClone(value.review), reviewToken = token, until = expires; value.review = null; token = ''; await run(async (n) => { if ((await auth(n)).token !== reviewToken || performance.now() >= until)
            throw Error('teacher_levels_review_expired'); const c = await context(n), row = c.languages.find(x => x.language === form.language); if (c.status !== 'approved' || c.source !== form.source || !row || (row.current?.version ?? 0) !== form.expected)
            throw Error('teacher_levels_changed'); let r = null; await slot(n, async (io) => { const old = await io.get(); if (old) {
            known = old;
            value.pending = old;
            throw Error('teacher_levels_storage_changed');
        } if (performance.now() >= until)
            throw Error('teacher_levels_review_expired'); r = original({ v: 1, actor, backend, request: uuid(), form }, actor, backend); known = r; value.pending = r; await io.put(r); if (!eq(await io.get(), r))
            throw Error('teacher_levels_storage_changed'); }); if (!r || performance.now() >= until)
            throw Error('teacher_levels_review_expired'); value.receipt = await receipt(names[2], r, n); value.context = null; value.draft = null; }); },
        async query(f = frame) { if (!current(f))
            return; await run(async (n) => { await contract(n); const p = await sync(n); value.receipt = null; if (p.record)
            value.receipt = await receipt(names[3], p.record, n); value.error = p.issue; }); },
        async closeMissing(f = frame) { if (!current(f) || !value.pending || value.receipt?.found !== false)
            return; const r = goalClone(value.pending); await run(async (n) => { await slot(n, async (io) => { const old = await io.get(); if (old && !eq(old, r))
            throw Error('teacher_levels_storage_changed'); }); value.receipt = await receipt(names[4], r, n); value.context = null; value.draft = null; }); },
        async clearRecord(f = frame) { if (!current(f) || !value.pending || !value.receipt?.found)
            return; const r = goalClone(value.pending); await run(async (n) => { if (!(await receipt(names[3], r, n)).found)
            fail(); await slot(n, async (io) => { const old = await io.get(); if (old && !eq(old, r))
            throw Error('teacher_levels_storage_changed'); if (old)
            await io.remove(); if (await io.get() !== null)
            throw Error('teacher_levels_storage_changed'); }); known = null; terminal = null; value.pending = null; value.receipt = null; value.context = null; value.draft = null; }); },
        close() { alive = false; serial++; off(); bridge?.close(); value = blank(); } };
    return api;
}
