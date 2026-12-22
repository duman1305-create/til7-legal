// Generated from bookingFunding.ts. Do not edit independently.
import { goalID } from './learningGoalsProtocol.mjs';
const grants = new WeakMap();
export function closeFundingReturn(value) { const g = value && typeof value === 'object' ? grants.get(value) : undefined; if (g?.alive) {
    g.alive = false;
    g.off();
} }
export function createFundingReturn(source, teacher) { const { actor, backend, key, client } = source, auth = client?.auth; if (!goalID(actor) || !goalID(teacher) || actor === teacher || typeof backend !== 'string' || !backend || typeof key !== 'string' || !key || typeof auth?.getSession !== 'function' || typeof auth?.onAuthStateChange !== 'function')
    return null; const value = Object.freeze({ actor, teacher, backend }), g = { ...source, teacher, auth, alive: true, off: () => { } }; grants.set(value, g); let initial = false; const sub = auth.onAuthStateChange((event, s) => { if (!initial && event === 'INITIAL_SESSION') {
    initial = true;
    if (s?.user?.id === actor && typeof s?.access_token === 'string' && s.access_token)
        return;
} closeFundingReturn(value); }); g.off = () => sub?.data?.subscription?.unsubscribe(); if (!g.alive)
    g.off(); return value; }
export function currentFundingReturn(value, source) { const g = value && typeof value === 'object' ? grants.get(value) : undefined; return !!g && g.alive && g.actor === source.actor && g.backend === source.backend && g.key === source.key && g.client === source.client && g.auth === source.client?.auth && goalID(g.teacher) && typeof g.auth?.getSession === 'function' && typeof g.auth?.onAuthStateChange === 'function'; }
export function consumeFundingReturn(value, source) { if (!currentFundingReturn(value, source))
    return null; const id = value.teacher; closeFundingReturn(value); return id; }
// Each fresh subscription may deliver its first valid initial session while an
// explicit read is pending. It is not a later identity event.
export function fundingAuth(auth, actor) { return { getSession: () => auth.getSession(), onAuthStateChange: (fn) => { let initial = false; return auth.onAuthStateChange((event, s) => { if (!initial && event === 'INITIAL_SESSION') {
        initial = true;
        if (s?.user?.id === actor && typeof s?.access_token === 'string' && /^[A-Za-z0-9._~+\/-]+=*$/.test(s.access_token))
            return;
    } fn(event, s); }); } }; }
