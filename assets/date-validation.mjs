// Derived from native dateSchedule/availability validators; no independent edits.
export function availabilitySlots(value) {
    const slots = [];
    for (const [key, minutes] of Object.entries(value)) {
        const d = Number(key);
        if (!/^[0-6]$/.test(key) || !Array.isArray(minutes))
            throw new Error('invalid_slots');
        for (const m of minutes) {
            if (!Number.isInteger(m) || m < 0 || m >= 1440 || m % 30)
                throw new Error('invalid_slots');
            if (!slots.some(s => s.d === d && s.m === m))
                slots.push({ d, m });
        }
    }
    return slots.sort((a, b) => a.d - b.d || a.m - b.m);
}
export function validZone(v) { try {
    if (typeof v !== 'string' || !v || v.length >= 80)
        return false;
    new Intl.DateTimeFormat('en', { timeZone: v });
    return true;
}
catch {
    return false;
} }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function calendarDay(v) {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v))
        throw Error('invalid_date');
    const d = new Date(v + 'T00:00:00Z');
    if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== v)
        throw Error('invalid_date');
    return v;
}
export function dayMinutes(v) {
    if (!Array.isArray(v) || v.length > 48 || v.some(m => !Number.isInteger(m) || m < 0 || m >= 1440 || m % 30) || new Set(v).size !== v.length)
        throw Error('invalid_slots');
    return [...v].sort((a, b) => a - b);
}
export function parseDateSnapshot(v) {
    if (!v || !UUID.test(v.version) || !validZone(v.tz) || !Array.isArray(v.dates) || v.dates.length > 90 || !Array.isArray(v.booked_days) || v.booked_days.length > 366)
        throw Error('invalid_response');
    const today = calendarDay(v.today), until = calendarDay(v.until);
    if (Date.parse(until) - Date.parse(today) !== 365 * 86400000)
        throw Error('invalid_response');
    const dates = v.dates.map((x) => ({ date: calendarDay(x?.date), minutes: dayMinutes(x?.minutes) }));
    const booked_days = v.booked_days.map((x) => { if (!Number.isSafeInteger(x?.count) || x.count < 0)
        throw Error('invalid_response'); return { date: calendarDay(x.date), count: x.count }; });
    for (const rows of [dates, booked_days])
        if (new Set(rows.map((x) => x.date)).size !== rows.length || rows.some((x) => x.date < today || x.date > until))
            throw Error('invalid_response');
    return { version: v.version, tz: v.tz, today, until, dates, booked_days };
}
export function pairSnapshot(d, w) {
    if (!w || w.version !== d.version || w.tz !== d.tz || !Array.isArray(w.slots) || w.slots.length > 336 || w.slots.some((x) => !Number.isInteger(x?.d) || x.d < 0 || x.d > 6 || !Number.isInteger(x.m) || x.m < 0 || x.m >= 1440 || x.m % 30))
        throw Error('availability_conflict');
    const value = {};
    for (const x of w.slots)
        (value[x.d] ||= []).push(x.m);
    const weekly = availabilitySlots(value);
    if (weekly.length !== w.slots.length)
        throw Error('invalid_response');
    return { ...d, weekly };
}
