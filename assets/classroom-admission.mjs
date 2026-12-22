// Derived from native classroomAdmission.ts; edit the native source then regenerate.
// Optional public HTTPS adapter. Never imports config, persists credentials or retries a write.
import { parseClassroomGrant, parseClassroomProof } from './classroom-connection.mjs';
export const createClassroomAdmission = (options) => requestAdapter(options, false);
export const createClassroomCheck = (options) => requestAdapter(options, true);
function requestAdapter({ endpoint, serverOrigin, booking, actor, session, fetcher = fetch }, check) {
    const url = new URL(endpoint), rtc = new URL(serverOrigin);
    if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== (check ? '/classroom/check' : '/classroom/admission') || url.search || url.hash || rtc.protocol !== 'wss:' || rtc.origin !== serverOrigin || rtc.pathname !== '/' || rtc.username || rtc.password)
        throw Error('invalid_classroom_config');
    return async (signal) => {
        const before = await session();
        if (signal.aborted)
            throw Error('aborted');
        if (!before || before.actor !== actor || typeof before.token !== 'string' || !before.token || before.token.length > 16384 || /[\r\n]/.test(before.token))
            throw Error('login_required');
        const response = await fetcher(url.href, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + before.token }, body: JSON.stringify({ booking_id: booking }), signal, cache: 'no-store', credentials: 'omit', redirect: 'error' });
        if (!response.ok)
            throw Error(response.status === 401 ? 'login_required' : response.status === 403 ? 'blocked' : response.status === 429 ? 'rate_limited' : 'service_unavailable');
        if (!response.headers.get('Content-Type')?.startsWith('application/json') || !response.body)
            throw Error('invalid_grant');
        const reader = response.body.getReader();
        let size = 0, text = '';
        const decoder = new TextDecoder('utf-8', { fatal: true });
        try {
            for (;;) {
                if (signal.aborted)
                    throw Error('aborted');
                const { done, value } = await reader.read();
                if (done)
                    break;
                size += value.byteLength;
                if (size > 32768)
                    throw Error('invalid_grant');
                text += decoder.decode(value, { stream: true });
            }
            text += decoder.decode();
        }
        finally {
            await reader.cancel().catch(() => { });
            reader.releaseLock();
        }
        const after = await session();
        if (signal.aborted)
            throw Error('aborted');
        if (!after || after.actor !== actor || after.token !== before.token)
            throw Error('login_required');
        let parsed;
        try {
            parsed = JSON.parse(text);
        }
        catch {
            throw Error('invalid_grant');
        }
        if (check) {
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || 'participant_token' in parsed || 'server_url' in parsed)
                throw Error('invalid_grant');
            return parseClassroomProof(parsed, booking, actor);
        }
        return parseClassroomGrant(parsed, booking, actor, serverOrigin);
    };
}
