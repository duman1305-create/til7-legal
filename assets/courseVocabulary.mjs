// Generated from courseVocabulary.ts. Do not edit independently.
import { createProfileProposalSession } from './teacherProfileProposalRuntime.mjs';
import { cancellationBackend } from './lessonCancellationJournal.mjs';
import { goalClone, goalExact, goalID } from './learningGoalsProtocol.mjs';
import { validAccountZone, dateKey, civilAdd } from './accountTimezone.mjs';
export const vocabDisclaimer = '课程来源词卡仅本人可读，两端读取同一保存记录；旧本机卡片保持原样、不自动迁移。摘录来自固定老师归档版本，译义和例句由本人填写。练习熟悉度及下次日期由本人明确自报，不是老师评分、能力测评或自动排期，不会发提醒、标记完课或改变课酬。';
export const vocabFields = { summary: '课程总结', homework: '课后练习要求', next_focus: '下节建议' };
export const vocabRecall = { again: '还需再练', effort: '费力想起', remembered: '本次想起' };
export const vocabActions = { create: '本人建立来源词卡', practice: '本人练习', edit: '更正本人译义与例句', archive: '归档词卡', restore: '恢复词卡' };
const ordered = (v) => Array.isArray(v) ? v.map(ordered) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, ordered(v[k])])) : v;
const eq = (a, b) => JSON.stringify(ordered(a)) === JSON.stringify(ordered(b));
const int = (v, min = 0) => Number.isInteger(v) && v >= min && v < 2147483647;
const stamp = (v) => typeof v === 'string' && v.length <= 40 && Number.isFinite(Date.parse(v));
export const vocabDay = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v + 'T12:00:00Z')) && new Date(v + 'T12:00:00Z').toISOString().slice(0, 10) === v;
const text = (v, min = 0) => typeof v === 'string' && v === v.trim() && Array.from(v).length >= min && Array.from(v).length <= 500 && (!min || /[^\s\u200b\u200c\u200d\ufeff]/u.test(v));
function fail() { throw Error('vocab_invalid_response'); }
function ref(v) { if (!goalExact(v, ['booking', 'teacher', 'version', 'starts_at', 'ends_at', 'field']) || !goalID(v.booking) || !goalID(v.teacher) || !int(v.version, 1) || !stamp(v.starts_at) || !stamp(v.ends_at) || Date.parse(v.ends_at) <= Date.parse(v.starts_at) || !Object.hasOwn(vocabFields, v.field))
    fail(); return goalClone(v); }
export function vocabSource(v) { if (!goalExact(v, ['booking', 'teacher', 'version', 'starts_at', 'ends_at', 'summary', 'homework', 'next_focus', 'updated_at']) || !stamp(v.updated_at))
    fail(); ref({ booking: v.booking, teacher: v.teacher, version: v.version, starts_at: v.starts_at, ends_at: v.ends_at, field: 'summary' }); for (const [f, max] of [['summary', 3000], ['homework', 3000], ['next_focus', 1000]])
    if (typeof v[f] !== 'string' || Array.from(v[f]).length > max)
        fail(); return goalClone(v); }
export function vocabCard(v) { const fields = ['id', 'revision', 'source', 'front', 'back', 'example', 'next_day', 'created_at', 'changed_at']; if (!(goalExact(v, fields) || goalExact(v, [...fields, 'archived'])) || Object.hasOwn(v, 'archived') && typeof v.archived !== 'boolean' || !goalID(v.id) || !int(v.revision, 1) || !text(v.front, 1) || !text(v.back, 1) || !text(v.example) || !vocabDay(v.next_day) || !stamp(v.created_at) || !stamp(v.changed_at))
    fail(); return { ...goalClone(v), archived: v.archived ?? false, source: ref(v.source) }; }
function context(v, actor, lifecycle) { if (!goalExact(v, ['actor', 'timezone', 'today', 'day', 'cards']) || v.actor !== actor || !validAccountZone(v.timezone) || !vocabDay(v.today) || !vocabDay(v.day) || !Array.isArray(v.cards) || v.cards.length > 200 || v.cards.some((c) => Object.hasOwn(c, 'archived') !== lifecycle))
    fail(); const cards = v.cards.map(vocabCard); if (new Set(cards.map((c) => c.id)).size !== cards.length)
    fail(); return { ...goalClone(v), cards }; }
function original(v, actor, backend) { if (!goalExact(v, ['v', 'actor', 'backend', 'request', 'kind', 'card', 'expected']) || v.v !== 1 || v.actor !== actor || v.backend !== backend || !goalID(v.request) || !goalID(v.card) || !Object.hasOwn(vocabActions, v.kind) || !int(v.expected) || v.kind === 'create' && v.expected !== 0 || v.kind !== 'create' && v.expected < 1)
    throw Error('vocab_storage_invalid'); return goalClone(v); }
function receipt(v, r) {
    if (!goalExact(v, ['actor', 'request', 'kind', 'card', 'expected', 'found', 'receipt']) || v.actor !== r.actor || v.request !== r.request || v.kind !== r.kind || v.card !== r.card || v.expected !== r.expected || typeof v.found !== 'boolean')
        fail();
    if (!v.found) {
        if (v.receipt !== null)
            fail();
        return goalClone(v);
    }
    const p = v.receipt;
    if (!goalExact(p, ['outcome', 'code', 'data', 'at']) || !stamp(p.at) || !['applied', 'rejected', 'cancelled'].includes(p.outcome))
        fail();
    if (p.outcome === 'applied') {
        const c = vocabCard(p.data);
        if (Object.hasOwn(p.data, 'archived') !== (r.kind !== 'create' && r.kind !== 'practice') || r.kind === 'archive' && !c.archived || r.kind === 'restore' && c.archived || p.code !== 'vocab_saved' || c.id !== r.card || c.revision !== r.expected + 1)
            fail();
    }
    else if (p.data !== null || p.outcome === 'cancelled' && p.code !== 'request_cancelled' || p.outcome === 'rejected' && !['vocab_card_changed', 'vocab_invalid_form', 'vocab_date_changed', 'vocab_source_unavailable', 'vocab_limit'].includes(p.code))
        fail();
    return { ...goalClone(v), receipt: { ...goalClone(p), data: p.data === null ? null : vocabCard(p.data) } };
}
export const courseVocabularyKey = (actor, backend) => { if (!goalID(actor) || cancellationBackend(backend) !== backend)
    throw Error('vocab_storage_invalid'); return 'til7.course-vocabulary.v1:' + encodeURIComponent(backend) + ':' + actor; };
export const vocabDirty = (s) => !!s.review || !!s.draft && (s.draft.kind === 'create' ? ['front', 'back', 'example', 'next_day'].some(k => !!s.draft.form[k]) : s.draft.kind === 'practice' ? !!s.draft.form.recall || !!s.draft.form.next_day : s.draft.kind === 'edit' ? s.draft.form.back !== s.draft.prior?.back || s.draft.form.example !== s.draft.prior?.example : true);
export const vocabVisible = (s) => (s.context?.cards ?? []).filter(c => s.filter === 'archived' ? c.archived : !c.archived && (s.filter === 'all' || c.next_day <= s.context.day));
export const vocabDue = (s) => vocabVisible({ ...s, filter: 'due' }).length;
export const vocabEventLabel = (e) => e.kind === 'practice' ? vocabRecall[e.recall] : vocabActions[e.kind];
export const vocabResult = (r) => r.outcome === 'applied' ? '原词卡操作已保存 v' + r.data.revision : r.outcome === 'cancelled' ? '原请求已封口，迟到操作不会应用。' : { vocab_card_changed: '词卡版本已变化，请重新读取后核对。', vocab_invalid_form: '原填写不符合规则。', vocab_date_changed: '账户时区或日期需重核。', vocab_source_unavailable: '原课程来源已不可新增摘录。', vocab_limit: '已达到200张来源词卡上限。' }[r.code] ?? '原操作未应用。';
export const vocabDraftLines = (d) => d.kind === 'create' ? ['固定课程：' + d.form.source.booking, '老师：' + d.form.source.teacher + ' · 归档v' + d.form.source.version + ' · ' + vocabFields[d.form.source.field], '原文摘录：' + d.form.front, '本人译义：' + d.form.back, '本人例句：' + (d.form.example || '（未填）'), '下次自报日期：' + d.form.next_day + ' · ' + d.form.timezone] : d.kind === 'practice' ? ['原词卡：' + d.card + ' · 期望v' + d.expected, '本次自报：' + vocabRecall[d.form.recall], '下次自报日期：' + d.form.next_day + ' · ' + d.form.timezone] : ['操作：' + vocabActions[d.kind], '原词卡：' + d.card + ' · 期望v' + d.expected, '固定摘录：' + d.prior.front, '保留原下次日期：' + d.prior.next_day, ...(d.kind === 'edit' ? ['原本人译义：' + d.prior.back, '更正本人译义：' + d.form.back, '原本人例句：' + (d.prior.example || '（未填）'), '更正本人例句：' + (d.form.example || '（未填）'), '固定来源和原练习历史保持；当前' + (d.prior.archived ? '已归档' : '未归档')] : [d.kind === 'archive' ? '归档后不进入待复习，仍保留记录并占总量；可明确恢复。' : '恢复保留原日期，若已到期将立即回到待复习。'])];
export const vocabError = (code) => ({ vocab_card_archived: '该卡已归档，请先明确恢复后再练习。', vocab_unchanged: '译义和例句没有变化，不创建新版本。', vocab_invalid_form: '请核对原文摘录、本人译义、例句或熟悉度，并明确选择下次日期。', vocab_date_changed: '账户时区或日期已变化，请重新核对今天至365天后的日期。', vocab_invalid_day: '请填写真实日期YYYY-MM-DD。', vocab_source_unavailable: '原来源当前不可新增摘录，请重新选择明确版本。', vocab_source_hidden: '成员或原作者不符，无法重读原文；已保存本人卡片仍保留，不重绑最新。', vocab_card_changed: '另一端已更新该卡片，请放弃本页练习稿并重新读取。', vocab_reveal_first: '请先回忆并翻看本人答案，再明确记录练习。', vocab_limit: '已达到200张来源词卡或版本上限。', vocab_review_expired: '核对已过期，请重新核对。', vocab_request_unknown: '原操作结果未知，请只查询原编号，不自动重发。', vocab_storage_changed: '本机原编号发生变化，不覆盖其他记录。', vocab_storage_invalid: '本机原编号不可核验，请保留并查询原结果。' }[code] ?? '当前身份、来源或服务不可核验，请明确重新读取。');
const names = ['course_vocabulary_contract', 'my_course_vocabulary', 'my_course_vocabulary_sources', 'my_course_vocabulary_source', 'my_course_vocabulary_card_source', 'my_course_vocabulary_history', 'my_course_vocabulary_request', 'change_course_vocabulary', 'close_course_vocabulary_request', 'course_vocabulary_lifecycle_contract', 'my_course_vocabulary_lifecycle', 'my_course_vocabulary_lifecycle_history', 'manage_course_vocabulary'];
export function createCourseVocabulary(o) {
    const lifecycle = o.lifecycle === true, { actor, backend } = o, key = courseVocabularyKey(actor, backend);
    let alive = true, flight = false, serial = 0, frame = 0, client, authSource, storage, lease, uuid, bridge, off = () => { }, known = null, terminal = null, token = '', expires = 0;
    const blank = () => ({ lifecycle, frame, busy: flight, context: null, day: '', filter: 'due', page: 1, sources: null, sourceNext: null, source: null, selected: '', revealed: false, draft: null, review: null, history: null, historyNext: null, pending: null, receipt: null, error: '' });
    let value = blank();
    const same = () => { try {
        const r = o.resolve();
        return alive && (o.lifecycle === true) === lifecycle && o.actor === actor && o.backend === backend && o.active() && o.visible() && r.client === client && r.client?.auth === authSource && r.storage === storage;
    }
    catch {
        return false;
    } };
    const guard = (n) => { if (n !== serial || !same())
        throw Error('scope_changed'); };
    function state() { if (client !== undefined && !same()) {
        serial++;
        frame++;
        token = '';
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
    async function rpc(name, args, n) { if (!names.includes(name))
        throw Error('vocab_unavailable'); try {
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
            value.error = value.pending ? 'vocab_request_unknown' : e?.message?.startsWith('vocab_') ? e.message : 'vocab_unavailable';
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
        throw Error('vocab_storage_invalid'); return lease(key, async () => { await auth(n); const io = { get: async () => { const raw = await storage.getItem(key); await auth(n); if (raw === null)
            return null; if (typeof raw !== 'string' || raw.length > 1500)
            throw Error('vocab_storage_invalid'); try {
            return original(JSON.parse(raw), actor, backend);
        }
        catch {
            throw Error('vocab_storage_invalid');
        } }, put: async (r) => { await auth(n); await storage.setItem(key, JSON.stringify(original(r, actor, backend))); await auth(n); }, remove: async () => { await auth(n); await storage.removeItem(key); await auth(n); } }; return fn(io); }); }
    async function sync(n) { let stored = null, issue = ''; try {
        stored = await slot(n, (io) => io.get());
    }
    catch (e) {
        guard(n);
        if (!known)
            throw e;
        issue = 'vocab_storage_invalid';
    } if (known && (issue || !eq(stored, known))) {
        value.pending = known;
        return { record: known, issue: issue || 'vocab_storage_changed' };
    } known = known ?? stored; value.pending = known; return { record: known, issue }; }
    const args = (r) => ({ p_user: actor, p_request: r.request, p_kind: r.kind, p_card: r.card, p_expected: r.expected });
    async function readReceipt(name, r, n, form) { const p = receipt(await rpc(name, { ...args(r), ...(form ? { p_form: form } : {}) }, n), r); guard(n); if (terminal && (!p.found || !eq(terminal, p)))
        fail(); if (p.found)
        terminal = goalClone(p); return p; }
    async function contract(n) { const c = await rpc(names[0], {}, n); if (!goalExact(c, ['version', 'private', 'fixed_publication', 'self_report', 'limit', 'page_size', 'automatic_schedule']) || c.version !== 1 || c.private !== true || c.fixed_publication !== true || c.self_report !== true || c.limit !== 200 || c.page_size !== 20 || c.automatic_schedule !== false)
        throw Error('vocab_unavailable'); if (lifecycle) {
        const c = await rpc(names[9], {}, n);
        if (!goalExact(c, ['version', 'correction', 'archive', 'restore', 'fixed_source', 'preserved_date', 'delete']) || c.version !== 1 || c.correction !== true || c.archive !== true || c.restore !== true || c.fixed_source !== true || c.preserved_date !== true || c.delete !== false)
            throw Error('vocab_unavailable');
    } }
    async function readContext(n, day = null) { const c = context(await rpc(names[lifecycle ? 10 : 1], { p_user: actor, p_day: day }, n), actor, lifecycle); guard(n); if (day && c.day !== day)
        fail(); value.context = c; value.day = c.day; return c; }
    async function sourceRead(n, a, card = false) { const raw = await rpc(card ? names[4] : names[3], { p_user: actor, ...a }, n); if (!goalExact(raw, ['actor', 'source']) || raw.actor !== actor)
        fail(); return raw.source === null ? null : vocabSource(raw.source); }
    async function check(d, n) {
        const c = await readContext(n, value.context?.day ?? null), f = d.form;
        if (d.kind === 'create' || d.kind === 'practice') {
            if (c.today !== dateKey(Date.now(), c.timezone) || f.timezone !== c.timezone || !vocabDay(f.next_day) || f.next_day < c.today || f.next_day > civilAdd(c.today, 365))
                throw Error('vocab_date_changed');
        }
        if (d.kind === 'create') {
            if (!goalExact(f, ['source', 'front', 'back', 'example', 'next_day', 'timezone']) || !text(f.front, 1) || !text(f.back, 1) || !text(f.example))
                throw Error('vocab_invalid_form');
            const r = ref(f.source), s = await sourceRead(n, { p_booking: r.booking, p_teacher: r.teacher, p_version: r.version });
            if (!s || s.booking !== r.booking || s.teacher !== r.teacher || s.version !== r.version || Date.parse(s.starts_at) !== Date.parse(r.starts_at) || Date.parse(s.ends_at) !== Date.parse(r.ends_at) || Date.parse(s.ends_at) > Date.now() || !s[r.field].includes(f.front))
                throw Error('vocab_source_unavailable');
            if (c.cards.length >= 200)
                throw Error('vocab_limit');
        }
        else {
            const card = c.cards.find(x => x.id === d.card);
            if (!card || card.revision !== d.expected || d.prior && !eq(card, d.prior))
                throw Error('vocab_card_changed');
            if (d.expected >= 2147483646)
                throw Error('vocab_limit');
            if (d.kind === 'practice') {
                if (card.archived)
                    throw Error('vocab_card_archived');
                if (!goalExact(f, ['recall', 'next_day', 'timezone']) || !Object.hasOwn(vocabRecall, f.recall))
                    throw Error('vocab_invalid_form');
            }
            else {
                if (!lifecycle || !d.prior)
                    throw Error('vocab_unavailable');
                if (d.kind === 'edit') {
                    if (!goalExact(f, ['back', 'example']) || !text(f.back, 1) || !text(f.example))
                        throw Error('vocab_invalid_form');
                    if (f.back === card.back && f.example === card.example)
                        throw Error('vocab_unchanged');
                }
                else if (!goalExact(f, []) || d.kind === 'archive' && card.archived || d.kind === 'restore' && !card.archived)
                    throw Error('vocab_card_changed');
            }
        }
        guard(n);
        return d;
    }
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
            value.error = 'vocab_unavailable';
            emit();
            return;
        } await run(async (n) => { await contract(n); const pending = await sync(n); await readContext(n); value.error = pending.issue; }); },
        day(day, f = frame) { if (!current(f) || typeof day !== 'string' || day.length > 10)
            return; value.day = day; emit(); },
        async list(f = frame) { if (!current(f) || known || vocabDirty(value))
            return; const day = value.day; if (!vocabDay(day)) {
            value.error = 'vocab_invalid_day';
            emit();
            return;
        } await run(async (n) => { await readContext(n, day); value.page = 1; value.draft = null; value.source = null; value.selected = ''; value.revealed = false; value.history = null; }); },
        filter(filter, f = frame) { if (!current(f) || !['due', 'all', 'archived'].includes(filter) || filter === 'archived' && !lifecycle)
            return; value.filter = filter; value.page = 1; emit(); },
        page(page, f = frame) { if (!current(f) || !int(page, 1) || page > Math.max(1, Math.ceil(vocabVisible(value).length / 6)))
            return; value.page = page; emit(); },
        async sources(next = false, f = frame) { if (!current(f) || known || !value.context)
            return; const before = next ? goalClone(value.sourceNext) : null; if (next && !before)
            return; await run(async (n) => { const p = await rpc(names[2], { p_user: actor, p_before: before }, n); if (!goalExact(p, ['actor', 'rows', 'next']) || p.actor !== actor || !Array.isArray(p.rows) || p.rows.length > 20)
            fail(); const seen = new Set(); const rows = p.rows.map((r) => { if (!goalExact(r, ['booking', 'teacher', 'version', 'ended']) || !goalID(r.booking) || !goalID(r.teacher) || !int(r.version, 1) || !stamp(r.ended) || seen.has(r.booking))
            fail(); seen.add(r.booking); return goalClone(r); }); if (p.next !== null && (!goalExact(p.next, ['booking', 'ended']) || !rows.length || p.next.booking !== rows.at(-1).booking || p.next.ended !== rows.at(-1).ended))
            fail(); guard(n); value.sources = rows; value.sourceNext = p.next; }); },
        async preview(booking, f = frame) { if (!current(f) || known || !value.context || vocabDirty(value))
            return; const row = value.sources?.find(x => x.booking === booking); if (!row)
            return; await run(async (n) => { const s = await sourceRead(n, { p_booking: row.booking, p_teacher: row.teacher, p_version: row.version }); if (!s || s.booking !== row.booking || s.teacher !== row.teacher || s.version !== row.version || Date.parse(s.ends_at) !== Date.parse(row.ended))
            throw Error('vocab_source_unavailable'); guard(n); value.source = s; value.selected = ''; value.revealed = false; value.history = null; value.draft = { kind: 'create', card: '', expected: 0, form: { source: { booking: s.booking, teacher: s.teacher, version: s.version, starts_at: s.starts_at, ends_at: s.ends_at, field: 'summary' }, front: '', back: '', example: '', next_day: '', timezone: value.context.timezone } }; }); },
        select(id, f = frame) { if (!current(f) || known || !value.context || vocabDirty(value))
            return; const card = value.context.cards.find(x => x.id === id); if (!card)
            return; value.selected = id; value.revealed = false; value.source = null; value.history = null; value.historyNext = null; value.draft = lifecycle ? null : { kind: 'practice', card: id, expected: card.revision, form: { recall: '', next_day: '', timezone: value.context.timezone } }; emit(); },
        reveal(f = frame) { if (!current(f) || !value.selected || value.draft?.kind === 'create')
            return; value.revealed = true; emit(); },
        practice(f = frame) { if (!current(f) || !lifecycle || known || vocabDirty(value) || !value.context)
            return; const card = value.context.cards.find(x => x.id === value.selected); if (!card || card.archived)
            return; value.draft = { kind: 'practice', card: card.id, expected: card.revision, form: { recall: '', next_day: '', timezone: value.context.timezone } }; emit(); },
        manage(kind, f = frame) { if (!current(f) || !lifecycle || known || vocabDirty(value) || !value.context || !['edit', 'archive', 'restore'].includes(kind))
            return; const card = value.context.cards.find(x => x.id === value.selected); if (!card || kind === 'archive' && card.archived || kind === 'restore' && !card.archived)
            return; value.revealed = true; value.draft = { kind, card: card.id, expected: card.revision, prior: goalClone(card), form: kind === 'edit' ? { back: card.back, example: card.example } : {} }; emit(); },
        edit(key, text, f = frame) { if (!current(f) || known || value.review || !value.draft || typeof text !== 'string' || text.length > 1001)
            return; const d = value.draft; if (d.kind === 'create' && key === 'field' && Object.hasOwn(vocabFields, text))
            d.form.source.field = text;
        else if ((d.kind === 'create' ? ['front', 'back', 'example', 'next_day'] : d.kind === 'practice' ? ['recall', 'next_day'] : d.kind === 'edit' ? ['back', 'example'] : []).includes(key))
            d.form[key] = text;
        else
            return; emit(); },
        discard(f = frame) { if (!current(f) || known)
            return; value.draft = null; value.review = null; value.source = null; value.selected = ''; value.revealed = false; value.history = null; value.historyNext = null; token = ''; emit(); },
        async review(f = frame) { if (!current(f) || known || !value.draft || !value.context)
            return; if (value.draft.kind === 'practice' && !value.revealed) {
            value.error = 'vocab_reveal_first';
            emit();
            return;
        } const d = goalClone(value.draft); await run(async (n) => { await check(d, n); token = (await auth(n)).token; expires = performance.now() + 45000; guard(n); value.review = d; }); },
        cancel(f = frame) { if (!current(f))
            return; value.review = null; token = ''; emit(); },
        async confirm(f = frame) { if (!current(f) || known || !value.review)
            return; const d = goalClone(value.review), savedToken = token, until = expires; value.review = null; token = ''; await run(async (n) => { if ((await auth(n)).token !== savedToken || performance.now() >= until)
            throw Error('vocab_review_expired'); await check(d, n); let r = null; await slot(n, async (io) => { const old = await io.get(); if (old) {
            known = old;
            value.pending = old;
            throw Error('vocab_storage_changed');
        } if (performance.now() >= until)
            throw Error('vocab_review_expired'); const request = uuid(); r = original({ v: 1, actor, backend, request, kind: d.kind, card: d.kind === 'create' ? request : d.card, expected: d.expected }, actor, backend); known = r; value.pending = r; await io.put(r); if (!eq(await io.get(), r))
            throw Error('vocab_storage_changed'); }); if (!r || performance.now() >= until)
            throw Error('vocab_review_expired'); const out = await readReceipt(names[d.kind === 'create' || d.kind === 'practice' ? 7 : 12], r, n, d.form); guard(n); if (out.receipt?.data) {
            const c = out.receipt.data;
            if (d.kind === 'create' && (!eq(c.source, d.form.source) || c.front !== d.form.front || c.back !== d.form.back || c.example !== d.form.example) || (d.kind === 'create' || d.kind === 'practice') && c.next_day !== d.form.next_day)
                fail();
            if (d.prior) {
                const expected = { ...d.prior, revision: d.expected + 1, changed_at: c.changed_at, ...(d.kind === 'edit' ? { back: d.form.back, example: d.form.example } : { archived: d.kind === 'archive' }) };
                if (!eq(c, expected))
                    fail();
            }
        } value.receipt = out; value.context = null; value.draft = null; value.source = null; value.history = null; }); },
        async query(f = frame) { if (!current(f))
            return; await run(async (n) => { await contract(n); const p = await sync(n); value.receipt = null; if (p.record)
            value.receipt = await readReceipt(names[6], p.record, n); value.error = p.issue; }); },
        async closeMissing(f = frame) { if (!current(f) || !value.pending || value.receipt?.found !== false)
            return; const r = goalClone(value.pending); await run(async (n) => { await slot(n, async (io) => { const old = await io.get(); if (old && !eq(old, r))
            throw Error('vocab_storage_changed'); }); value.receipt = await readReceipt(names[8], r, n); value.context = null; value.draft = null; value.source = null; }); },
        async clear(f = frame) { if (!current(f) || !value.pending || !value.receipt?.found)
            return; const r = goalClone(value.pending); await run(async (n) => { if (!(await readReceipt(names[6], r, n)).found)
            fail(); await slot(n, async (io) => { const old = await io.get(); if (old && !eq(old, r))
            throw Error('vocab_storage_changed'); if (old)
            await io.remove(); if (await io.get() !== null)
            throw Error('vocab_storage_changed'); }); known = null; terminal = null; value = blank(); }); },
        async cardSource(f = frame) { if (!current(f) || !value.selected || !value.context)
            return; const c = goalClone(value.context.cards.find(x => x.id === value.selected)); if (!c)
            return; await run(async (n) => { value.source = null; const s = await sourceRead(n, { p_card: c.id }, true); if (s && (s.booking !== c.source.booking || s.teacher !== c.source.teacher || s.version !== c.source.version || Date.parse(s.starts_at) !== Date.parse(c.source.starts_at) || Date.parse(s.ends_at) !== Date.parse(c.source.ends_at) || !s[c.source.field].includes(c.front)))
            fail(); guard(n); value.source = s; if (!s)
            value.error = 'vocab_source_hidden'; }); },
        async history(next = false, f = frame) { if (!current(f) || !value.selected || !value.context)
            return; const id = value.selected, before = next ? value.historyNext : null; if (next && before === null)
            return; await run(async (n) => { const h = await rpc(names[lifecycle ? 11 : 5], { p_user: actor, p_card: id, p_before: before }, n); if (!goalExact(h, ['actor', 'card', 'rows', 'next']) || h.actor !== actor || h.card !== id || !Array.isArray(h.rows) || h.rows.length > 20)
            fail(); let last = before ?? 2147483647; const rows = h.rows.map((r) => { if (!goalExact(r, ['revision', 'kind', 'recall', 'at', 'data']) || !int(r.revision, 1) || r.revision >= last || !Object.hasOwn(vocabActions, r.kind) || !stamp(r.at) || r.kind !== 'practice' && r.recall !== null || r.kind === 'create' && r.revision !== 1 || r.kind === 'practice' && !Object.hasOwn(vocabRecall, r.recall))
            fail(); last = r.revision; const data = vocabCard(r.data); if (Object.hasOwn(r.data, 'archived') !== (r.kind !== 'create' && r.kind !== 'practice') || data.id !== id || data.revision !== r.revision)
            fail(); return { ...goalClone(r), data }; }); if (h.next !== null && (!rows.length || h.next !== last))
            fail(); guard(n); value.history = rows; value.historyNext = h.next; }); },
        close() { alive = false; serial++; off(); bridge?.close(); value = blank(); } };
    return api;
}
