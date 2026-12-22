// Derived teacher date IO lifetime.
export function teacherDateIO(o, state, clear) {
    let alive = true;
    const live = () => alive && (o.active?.() ?? true) === true;
    const publish = () => { o.prepare?.(); state.frame++; if (live())
        o.onChange?.({ ...state, minutes: [...state.minutes] }); };
    const check = async () => { if (!live())
        throw Error('date_revoked'); await o.checkpoint?.(); if (!live())
        throw Error('date_revoked'); };
    const rpc = async (name, args) => { await check(); const value = await o.rpc(name, args); try {
        await check();
    }
    catch {
        throw Error('date_result_unconfirmed');
    } return value; };
    async function run(work, failure) { if (!live() || state.busy || o.canStart?.() === false)
        return; state.busy = true; publish(); o.onStart?.(); try {
        await o.before?.();
        await check();
        await work();
    }
    catch (e) {
        if (live())
            failure(e);
    }
    finally {
        state.busy = false;
        publish();
        o.onSettled?.();
    } }
    function invalidate() { clear(); publish(); }
    function close() { if (!alive)
        return; alive = false; clear(); state.frame++; }
    return { live, publish, rpc, run, invalidate, close };
}
