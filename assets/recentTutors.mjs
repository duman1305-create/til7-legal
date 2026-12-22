// Generated from recentTutors.ts. Do not edit independently.
export const RECENT_TUTOR_LIMIT = 30;
export function recentTutorsKey(scope, actor) {
    if (!scope || scope.length > 500 || !actor || actor.length > 200)
        throw Error('invalid_recent_tutors_scope');
    return '@til7/recent-tutors/v1/' + encodeURIComponent(scope) + '/' + encodeURIComponent(actor);
}
export function parseRecentTutors(value) {
    if (!Array.isArray(value) || value.length > RECENT_TUTOR_LIMIT)
        throw Error('invalid_recent_tutors');
    const ids = new Set();
    return value.map((row) => {
        if (!row || typeof row !== 'object' || typeof row.teacher_id !== 'string' || !row.teacher_id || row.teacher_id.length > 128 || ids.has(row.teacher_id) ||
            typeof row.name !== 'string' || !row.name.trim() || row.name.length > 120 || !Number.isSafeInteger(row.viewed_at) || row.viewed_at < 0)
            throw Error('invalid_recent_tutors');
        ids.add(row.teacher_id);
        return { teacher_id: row.teacher_id, name: row.name.trim(), viewed_at: row.viewed_at };
    });
}
export function createRecentTutorHistory(options) {
    const key = recentTutorsKey(options.scope, options.actor), active = options.active || (() => true), now = options.now || Date.now;
    let closed = false, loaded = false, rows = [];
    let queue = Promise.resolve();
    const usable = () => !closed && active(), copy = () => rows.map(row => ({ ...row }));
    const publish = () => { if (usable())
        options.onChange?.(copy()); };
    const serial = (run) => { const next = queue.then(run, run); queue = next.then(() => undefined, () => undefined); return next; };
    const read = async () => {
        if (!usable())
            return copy();
        const raw = await options.storage.getItem(key);
        if (!usable())
            return copy();
        if (raw === null)
            rows = [];
        else {
            let decoded;
            try {
                decoded = JSON.parse(raw);
            }
            catch {
                throw Error('recent_tutors_unavailable');
            }
            try {
                rows = parseRecentTutors(decoded);
            }
            catch {
                throw Error('recent_tutors_unavailable');
            }
        }
        loaded = true;
        publish();
        return copy();
    };
    return {
        get rows() { return copy(); },
        load() { return serial(read); },
        remember(teacher_id, name) {
            return serial(async () => {
                if (!usable())
                    return false;
                if (!loaded)
                    await read();
                if (!usable())
                    return false;
                const next = parseRecentTutors([{ teacher_id, name, viewed_at: now() }, ...rows.filter(row => row.teacher_id !== teacher_id)].slice(0, RECENT_TUTOR_LIMIT));
                await options.storage.setItem(key, JSON.stringify(next));
                if (!usable())
                    return false;
                rows = next;
                loaded = true;
                publish();
                return true;
            });
        },
        clear() {
            return serial(async () => {
                if (!usable())
                    return false;
                // Clearing is a user-requested replacement, so it must remain available
                // even when strict parsing rejects a damaged local record.
                await options.storage.setItem(key, '[]');
                if (!usable())
                    return false;
                rows = [];
                loaded = true;
                publish();
                return true;
            });
        },
        close() { closed = true; rows = []; loaded = false; },
    };
}
