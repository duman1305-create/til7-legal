// Derived from native classroomConnection.ts; edit the native source then regenerate.
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function parseClassroomProof(v, booking, actor, preview = false) {
    const id = (x) => uuid.test(x) || (preview && /^(sample-[a-z0-9-]+|demo-[a-z])$/.test(x));
    if (!id(booking) || !id(actor) || v?.booking_id !== booking || v.identity !== 'til7-user-' + actor || typeof v.room !== 'string' || !new RegExp('^til7-lesson-' + booking + '-[0-9a-f]{24}$', 'i').test(v.room) || !Number.isInteger(v.ttl_seconds) || v.ttl_seconds < 10 || v.ttl_seconds > 120)
        throw Error('invalid_grant');
    return { booking_id: booking, identity: v.identity, room: v.room, ttl_seconds: v.ttl_seconds };
}
export function parseClassroomGrant(v, booking, actor, serverOrigin, preview = false) {
    const id = (x) => uuid.test(x) || (preview && /^(sample-[a-z0-9-]+|demo-[a-z])$/.test(x));
    let url;
    try {
        url = new URL(v?.server_url);
    }
    catch {
        throw Error('invalid_grant');
    }
    if (!id(booking) || !id(actor) || v?.booking_id !== booking || v.identity !== 'til7-user-' + actor || typeof v.room !== 'string' || !v.room.startsWith('til7-lesson-' + booking + '-') || !/^[-a-z0-9]+$/i.test(v.room) || v.room.slice(('til7-lesson-' + booking + '-').length).match(/^[0-9a-f]{24}$/i) === null || url.protocol !== 'wss:' || url.origin !== serverOrigin || url.pathname !== '/' || url.search || url.hash || url.username || url.password || typeof v.participant_token !== 'string' || v.participant_token.length > 16384 || !/^[-A-Za-z0-9_]+\.[-A-Za-z0-9_]+\.[-A-Za-z0-9_]+$/.test(v.participant_token) || !Number.isInteger(v.ttl_seconds) || v.ttl_seconds < 10 || v.ttl_seconds > 120)
        throw Error('invalid_grant');
    return { booking_id: booking, identity: v.identity, room: v.room, server_url: url.origin, participant_token: v.participant_token, ttl_seconds: v.ttl_seconds };
}
export function createClassroomConnection({ booking, actor, serverOrigin, authorize, verify, transport, enabled = false, preview = false, active = () => true, clock = () => performance.now(), onChange = () => { } }) {
    const available = enabled && !!transport;
    const state = { phase: available ? 'idle' : 'unavailable', busy: false, error: '', attempt: 0 };
    let alive = true, foreground = true, generation = 0, operation = false, handle = null, abort = null, start = 0, deadline = 0, cleaning = null;
    let proof = null, nextCheck = 0, checking = false, checkAbort = null, checkDeadline = 0, lastClock = 0;
    const errorOf = (e) => ['blocked', 'login_required', 'service_unavailable', 'rate_limited', 'invalid_grant'].includes(e?.message) ? e.message : 'network';
    const live = () => alive && active();
    function publish() { state.busy = operation || !!cleaning; if (live())
        onChange({ ...state }); }
    async function cleanup() {
        if (cleaning)
            return cleaning;
        if (!handle)
            return;
        const target = handle;
        // Keep a failed handle: a new attempt must never open a second connection over unknown cleanup.
        cleaning = Promise.resolve().then(async () => { try {
            await target.disconnect();
            if (handle === target)
                handle = null;
        }
        catch {
            state.error = 'cleanup_failed';
            if (live())
                state.phase = 'failed';
        }
        finally {
            cleaning = null;
            publish();
        } });
        publish();
        await cleaning;
    }
    async function stop(phase = 'left', error = '') {
        generation++;
        abort?.abort();
        abort = null;
        checkAbort?.abort();
        checkAbort = null;
        checking = false;
        proof = null;
        deadline = 0;
        nextCheck = 0;
        state.phase = available ? phase : 'unavailable';
        state.error = error;
        publish();
        await cleanup();
    }
    async function check() {
        if (!verify || checking || !proof || state.phase !== 'connected')
            return;
        const g = generation, expected = proof, requested = clock(), controller = new AbortController();
        checkAbort = controller;
        checking = true;
        checkDeadline = Math.min(deadline, requested + 10000);
        const current = () => g === generation && live() && foreground && !controller.signal.aborted && state.phase === 'connected';
        try {
            const raw = await verify(controller.signal);
            if (!current())
                return;
            const now = clock();
            if (now < lastClock || now >= checkDeadline || now >= deadline)
                throw Error('service_unavailable');
            lastClock = now;
            const value = parseClassroomProof(raw, booking, actor, preview);
            if (value.room !== expected.room || value.identity !== expected.identity)
                throw Error('blocked');
            const end = requested + value.ttl_seconds * 1000;
            if (now >= end)
                throw Error('service_unavailable');
            proof = value;
            deadline = end;
            nextCheck = requested + Math.min(20000, value.ttl_seconds * 1000 / 3);
        }
        catch (e) {
            if (current()) {
                const error = errorOf(e);
                await stop(error === 'blocked' || error === 'login_required' ? 'blocked' : 'failed', error);
            }
        }
        finally {
            if (checkAbort === controller) {
                checking = false;
                checkAbort = null;
            }
        }
    }
    function tick() {
        if (!live()) {
            void stop('left');
            return;
        }
        if (['authorizing', 'connecting', 'connected'].includes(state.phase)) {
            const now = clock();
            if (now < lastClock || now >= deadline) {
                void stop('expired', now < lastClock ? 'expired' : state.phase === 'connected' ? 'expired' : 'timeout');
                return;
            }
            lastClock = now;
            if (state.phase === 'connected' && checking && now >= checkDeadline) {
                void stop('failed', 'service_unavailable');
                return;
            }
            if (state.phase === 'connected' && verify && now >= nextCheck)
                void check();
        }
    }
    async function join() {
        if (!available || !live() || !foreground || operation || cleaning || handle)
            return;
        const g = ++generation;
        operation = true;
        abort = new AbortController();
        const signal = abort.signal;
        start = clock();
        lastClock = start;
        deadline = start + 15000;
        state.phase = 'authorizing';
        state.error = '';
        state.attempt++;
        publish();
        const current = () => g === generation && live() && foreground && !signal.aborted;
        try {
            const raw = await authorize(signal);
            tick();
            if (!current())
                return;
            const grant = parseClassroomGrant(raw, booking, actor, serverOrigin, preview);
            // Anchor the bounded proof lifetime before the request, not after a delayed response.
            const proofEnd = start + grant.ttl_seconds * 1000;
            deadline = Math.min(start + 15000, proofEnd);
            state.phase = 'connecting';
            publish();
            const connected = await transport.connect(grant, kind => { if (current() && (kind === 'interrupted' || kind === 'ended'))
                void stop(kind === 'ended' ? 'blocked' : 'interrupted', kind === 'ended' ? 'blocked' : 'network'); }, signal);
            if (!connected || typeof connected.disconnect !== 'function')
                throw Error('transport_failed');
            handle = connected;
            tick();
            if (!current()) {
                await cleanup();
                return;
            }
            deadline = proofEnd;
            proof = parseClassroomProof(grant, booking, actor, preview);
            nextCheck = start + Math.min(20000, grant.ttl_seconds * 1000 / 3);
            state.phase = 'connected';
            state.error = '';
            publish();
        }
        catch (e) {
            if (e?.cleanupHandle && typeof e.cleanupHandle.disconnect === 'function') {
                handle = e.cleanupHandle;
                await cleanup();
            }
            if (current()) {
                const error = errorOf(e);
                await stop(error === 'blocked' || error === 'login_required' ? 'blocked' : 'failed', error);
            }
        }
        finally {
            operation = false;
            if (g === generation)
                abort = null;
            publish();
        }
    }
    async function background() { foreground = false; await stop('background'); }
    function foregrounded() { foreground = true; if (available && state.phase === 'background')
        state.phase = 'interrupted'; publish(); } // Never reconnect automatically on focus.
    async function close() { alive = false; await stop('left'); }
    return { state, join, tick, leave: () => stop('left'), invalidate: () => stop('blocked', 'blocked'), background, foreground: foregrounded, close };
}
export function connectionText(state, zh = true, demo = false) {
    const texts = { unavailable: ['真人音视频尚未接通', 'Live video is not connected yet'], idle: ['准备连接', 'Ready to connect'], authorizing: ['正在核验课程与身份', 'Checking lesson and identity'], connecting: ['正在建立课堂连接', 'Connecting to classroom'], connected: ['连接已建立', 'Connection established'], interrupted: ['连接中断，请重新核验后连接', 'Connection lost; verify and reconnect'], background: ['已暂停连接，返回后请重新连接', 'Connection paused; reconnect on return'], expired: ['连接核验已过期，请重新连接', 'Connection verification expired; reconnect'], blocked: ['暂时不能进入这节课，请刷新课程状态', 'Cannot enter this lesson; refresh its status'], failed: ['连接未完成，请检查网络或稍后重试', 'Connection failed; check network or retry later'], left: ['已退出连接', 'Connection closed'] };
    const errors = { cleanup_failed: ['设备释放结果未确认，请先重试退出', 'Cleanup unconfirmed; retry leaving first'], rate_limited: ['操作较频繁，请稍后再试', 'Too many attempts; try again later'], service_unavailable: ['课堂服务暂时不可用，请稍后再试', 'Classroom service unavailable; retry later'], login_required: ['登录已失效，请重新登录', 'Session expired; sign in again'], invalid_grant: ['未能确认课堂凭证，请刷新课程状态', 'Cannot verify classroom access; refresh lesson status'], timeout: ['连接等待超时，可重新尝试', 'Connection timed out; try again'] };
    return { title: texts[state.phase][zh ? 0 : 1] + (demo ? (zh ? '（演练）' : ' (simulation)') : ''), detail: errors[state.error]?.[zh ? 0 : 1] || '', canJoin: !state.busy && !['unavailable', 'connected', 'background'].includes(state.phase) && state.error !== 'cleanup_failed' };
}
