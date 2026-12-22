// Account display zone only; never transform stored UTC instants or tutor/series rules.
export const ZONES = ['Asia/Shanghai', 'Asia/Manila', 'Asia/Almaty', 'Europe/London', 'Europe/Berlin', 'America/New_York', 'America/Los_Angeles', 'UTC'];
export function validAccountZone(v) { try {
    return typeof v === 'string' && v.length < 80 && (v === 'UTC' || /^[A-Za-z_]+\/[A-Za-z0-9_+\-/]+$/.test(v)) && !/^(posix|right)\//.test(v) && !!new Intl.DateTimeFormat('en', { timeZone: v });
}
catch {
    return false;
} }
export function deviceZone() { try {
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return validAccountZone(z) ? z : 'UTC';
}
catch {
    return 'UTC';
} }
export function dateKey(v, z) { if (!validAccountZone(z))
    throw Error('invalid_timezone'); const p = new Intl.DateTimeFormat('en-CA', { timeZone: z, calendar: 'gregory', numberingSystem: 'latn', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(v)); const get = (t) => p.find(x => x.type === t).value; return get('year') + '-' + get('month') + '-' + get('day'); }
export function civilAdd(key, n) { const d = new Date(key + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
export function dayIndex(v, z, now = Date.now()) { return Math.round((Date.parse(dateKey(v, z) + 'T00:00:00Z') - Date.parse(dateKey(now, z) + 'T00:00:00Z')) / 864e5); }
export function weekKeys(z, offset = 0, now = Date.now()) { const key = dateKey(now, z), weekday = new Date(key + 'T12:00:00Z').getUTCDay(); return Array.from({ length: 7 }, (_, i) => civilAdd(key, -((weekday + 6) % 7) + offset * 7 + i)); }
export function accountStamp(v, z, lang = 'zh') { return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-GB', { timeZone: z, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'shortOffset' }).format(new Date(v)); }
export const displayZone=S=>S.accountSettings?.user_id===S.user?.id&&validAccountZone(S.accountSettings?.timezone)?S.accountSettings.timezone:deviceZone();
