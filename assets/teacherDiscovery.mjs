// Generated from teacherDiscovery.ts. Do not edit independently.
import { studentLevelMatches } from './teacherStudentLevels.mjs';
import { civilAdd, dateKey, validAccountZone } from './accountTimezone.mjs';
export const DISCOVERY_PAGE_SIZE = 6;
export const DISCOVERY_PRICE_CAPS = [0, 50, 80, 120, 200];
export const discoveryDefaults = (lang = '') => ({ lang, native: false, script: '', country: '', max: 0, tag: '', q: '', studentLevel: '', day: '', period: 'any', hasSlots: false, sort: 'recommended' });
export const discoveryActive = (f) => JSON.stringify(f) !== JSON.stringify(discoveryDefaults());
export function discoveryDays(zone, now = Date.now()) { const today = dateKey(now, zone); return Array.from({ length: 7 }, (_, i) => civilAdd(today, i)); }
const price = (t) => Number.isFinite(t.price25) && t.price25 >= 0 ? t.price25 : Infinity;
const rating = (t) => Number.isFinite(t.rating) && t.rating >= 0 && t.rating <= 5 ? t.rating : 0;
// Compare original UTC instants in the account's seven displayed calendar days.
// A day and a time bucket must match the same slot; never construct a new instant.
export function discoverTeachers(teachers, slots, f, { zone, now = Date.now(), page = 1 }) {
    if (!validAccountZone(zone))
        throw Error('invalid_timezone');
    const days = discoveryDays(zone, now), allowed = new Set(days), formatter = new Intl.DateTimeFormat('en-CA', { timeZone: zone, calendar: 'gregory', numberingSystem: 'latn', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const query = f.q.trim().normalize('NFKC').toLocaleLowerCase();
    const rows = teachers.map(teacher => {
        const matching = [...new Set(slots[teacher.id] || [])].filter(s => {
            if (!Number.isFinite(s) || s <= now)
                return false;
            const parts = formatter.formatToParts(new Date(s)), part = (key) => parts.find(p => p.type === key).value, key = part('year') + '-' + part('month') + '-' + part('day'), minute = Number(part('hour')) * 60 + Number(part('minute'));
            if (!allowed.has(key) || f.day && f.day !== key)
                return false;
            return f.period === 'any' || f.period === 'morning' && minute < 720 || f.period === 'afternoon' && minute >= 720 && minute < 1080 || f.period === 'evening' && minute >= 1080;
        }).sort((a, b) => a - b);
        return { teacher, slots: matching, next: matching[0] ?? Infinity };
    }).filter(({ teacher: t, slots: matching }) => {
        if (f.studentLevel && !studentLevelMatches(t, f.lang, f.studentLevel))
            return false;
        if (f.lang && !t.teach[f.lang] || f.country && t.country !== f.country)
            return false;
        if (f.native && !(f.lang ? t.teach[f.lang] === 'N' : Object.values(t.teach).includes('N')))
            return false;
        if (f.script && !t.tags.includes(f.script) || f.tag && !t.tags.includes(f.tag))
            return false;
        if (f.max !== 0 && (!Number.isFinite(f.max) || f.max < 0 || !Number.isFinite(price(t)) || price(t) > f.max))
            return false;
        if (query && !(String(t.name) + ' ' + String(t.bio)).normalize('NFKC').toLocaleLowerCase().includes(query))
            return false;
        return !(f.hasSlots || f.day || f.period !== 'any') || matching.length > 0;
    });
    rows.sort((a, b) => {
        const order = f.sort === 'price' ? price(a.teacher) - price(b.teacher) : f.sort === 'rating' ? rating(b.teacher) - rating(a.teacher) : f.sort === 'next' ? a.next - b.next : Number(b.teacher.tags.includes('cyrillic')) - Number(a.teacher.tags.includes('cyrillic'));
        return (Number.isNaN(order) ? 0 : order) || a.teacher.name.localeCompare(b.teacher.name) || a.teacher.id.localeCompare(b.teacher.id);
    });
    const pages = Math.max(1, Math.ceil(rows.length / DISCOVERY_PAGE_SIZE)), current = Math.max(1, Math.min(pages, Number.isFinite(page) ? Math.trunc(page) || 1 : 1));
    return { items: rows.slice((current - 1) * DISCOVERY_PAGE_SIZE, current * DISCOVERY_PAGE_SIZE), page: current, pages, total: rows.length, days };
}
