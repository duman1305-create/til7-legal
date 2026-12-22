// Generated from teacherOnboardingTasks.ts. Do not edit independently.
// F70 teacher onboarding progress: own self-reported checklist, version-checked; a write is only accepted
// after a fresh read confirms it, and a lost write response is resolved by reading, never by resending.
export const onboardingTaskKeys = ['profile', 'schedule', 'materials', 'demo'];
const contract = { version: 1, read: 'my_teacher_onboarding_tasks', write: 'set_teacher_onboarding_task' };
export function parseOnboardingTasks(v, actor) {
    if (!v || v.actor !== actor || !Array.isArray(v.tasks) || v.tasks.length !== onboardingTaskKeys.length)
        throw Error('invalid_onboarding_tasks');
    return v.tasks.map((t, i) => { if (!t || t.task !== onboardingTaskKeys[i] || typeof t.done !== 'boolean' || !Number.isInteger(t.version) || t.version < 0 || t.updated_at !== null && (typeof t.updated_at !== 'string' || Number.isNaN(Date.parse(t.updated_at))) || t.version === 0 && (t.done || t.updated_at !== null))
        throw Error('invalid_onboarding_tasks'); return { task: t.task, done: t.done, version: t.version, updated_at: t.updated_at }; });
}
export function createTeacherOnboardingTasks({ rpc, actor, active = () => true, onChange = () => { } }) {
    let alive = true, serial = 0;
    const live = () => alive && active();
    const state = { loaded: false, busy: false, error: '', notice: '', tasks: null };
    const snapshot = () => ({ ...state, tasks: state.tasks ? state.tasks.map(t => ({ ...t })) : null });
    const emit = () => { if (live())
        onChange(snapshot()); };
    async function fetchTasks(n) { const c = await rpc('teacher_onboarding_contract', {}); if (n !== serial || !live())
        throw Error('revoked'); if (!c || c.version !== contract.version || c.read !== contract.read || c.write !== contract.write)
        throw Error('service_unavailable'); const v = await rpc(contract.read, { p_user: actor }); if (n !== serial || !live())
        throw Error('revoked'); return parseOnboardingTasks(v, actor); }
    async function read() { if (!live() || state.busy)
        return; const n = ++serial; state.busy = true; state.error = ''; state.notice = ''; emit(); try {
        state.tasks = await fetchTasks(n);
        state.loaded = true;
    }
    catch (e) {
        if (n === serial && live()) {
            state.tasks = null;
            state.loaded = false;
            state.error = String(e?.message).includes('forbidden') ? 'not_teacher' : 'tasks_unavailable';
        }
    }
    finally {
        if (n === serial && live()) {
            state.busy = false;
            emit();
        }
    } }
    async function set(task, done) {
        if (!live() || state.busy || !state.loaded || !state.tasks)
            return;
        const t = state.tasks.find(x => x.task === task);
        if (!t || typeof done !== 'boolean' || t.done === done)
            return;
        const n = ++serial;
        state.busy = true;
        state.error = '';
        state.notice = '';
        emit();
        let refused = false;
        try {
            await rpc(contract.write, { p_user: actor, p_task: task, p_done: done, p_version: t.version });
        }
        catch (e) {
            refused = String(e?.message).includes('onboarding_task_changed');
        }
        try {
            if (n !== serial || !live())
                return;
            state.tasks = await fetchTasks(n);
            state.loaded = true;
            const now = state.tasks.find(x => x.task === task);
            state.notice = refused ? 'changed_elsewhere' : now?.done === done ? 'saved' : 'unconfirmed';
        }
        catch {
            if (n === serial && live()) {
                state.tasks = null;
                state.loaded = false;
                state.error = 'tasks_unavailable';
            }
        }
        finally {
            if (n === serial && live()) {
                state.busy = false;
                emit();
            }
        }
    }
    return { get state() { return snapshot(); }, read, set, close() { alive = false; serial++; } };
}
