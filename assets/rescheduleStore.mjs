// Derived from Native rescheduleStore.ts; regenerate, do not edit.
import { validOperation, stable, clone, uuid } from './rescheduleProtocol.mjs';
const chains = new Map();
export function nativeRescheduleLease(key, work) {
    const previous = chains.get(key) || Promise.resolve(), job = previous.catch(() => { }).then(work);
    chains.set(key, job);
    void job.finally(() => {
        if (chains.get(key) === job)
            chains.delete(key);
    }).catch(() => { });
    return job;
}
export class RescheduleStore {
    storage;
    backend;
    options;
    queue = Promise.resolve();
    constructor(storage, backend, options = {}) {
        this.storage = storage;
        this.backend = backend;
        this.options = options;
    }
    key(actor, booking) {
        if (!uuid.test(actor) || !uuid.test(booking))
            throw Error('invalid_owner');
        return (this.options.web ? 'til7.reschedule.v1:' : 'til7:reschedule:v1:') + encodeURIComponent(this.backend) + ':' + actor + ':' + booking;
    }
    serial(work) { const job = this.queue.then(work, work); this.queue = job.catch(() => { }); return job; }
    run(actor, booking, work) { return (this.options.lease || nativeRescheduleLease)(this.key(actor, booking), work); }
    async read(actor, booking) {
        const raw = await this.storage.getItem(this.key(actor, booking));
        if (raw === null)
            return null;
        let p;
        try {
            if (typeof raw !== 'string' || raw.length > 2048)
                throw Error();
            p = JSON.parse(raw);
        }
        catch {
            throw Error('storage_failed');
        }
        if (!validOperation(p, actor, booking) || !this.options.web && Object.hasOwn(p, 'new_start'))
            throw Error('storage_failed');
        return p;
    }
    load(actor, booking, guard = () => { }) { return this.serial(async () => { guard(); const p = await this.read(actor, booking); guard(); return p; }); }
    reserve(input, guard = () => { }) {
        const p = clone(input);
        return this.serial(async () => {
            guard();
            const { p_actor: actor, p_booking: booking } = p.args;
            if (!validOperation(p, actor, booking) || !this.options.web && Object.hasOwn(p, 'new_start'))
                throw Error('storage_failed');
            const old = await this.read(actor, booking);
            guard();
            if (old && stable(old) !== stable(p))
                throw Error('pending_exists');
            if (!old) {
                await this.storage.setItem(this.key(actor, booking), JSON.stringify(p));
                guard();
            }
            const saved = await this.read(actor, booking);
            guard();
            if (stable(saved) !== stable(p))
                throw Error('storage_failed');
            return clone(saved);
        });
    }
    finish(input, guard = () => { }) {
        const p = clone(input);
        return this.serial(async () => {
            guard();
            const { p_actor: actor, p_booking: booking } = p.args;
            const old = await this.read(actor, booking);
            guard();
            if (old && stable(old) !== stable(p))
                throw Error('pending_exists');
            if (old) {
                await this.storage.removeItem(this.key(actor, booking));
                guard();
                if (await this.read(actor, booking) !== null)
                    throw Error('storage_failed');
                guard();
            }
        });
    }
}
