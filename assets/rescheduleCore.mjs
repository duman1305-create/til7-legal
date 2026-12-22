// Derived from Native rescheduling.ts; regenerate, do not edit.
// One state machine for ordinary and exact-request surfaces; no automatic mutation.
import { parseSnapshot, validOperation, date, clone, stable } from './rescheduleProtocol.mjs';
import { RescheduleStore, nativeRescheduleLease } from './rescheduleStore.mjs';
export * from './rescheduleProtocol.mjs';
export { RescheduleStore, nativeRescheduleLease };
export function createRescheduler(o) {
    const { rpc, store, actor, booking, randomUUID, targetRequest } = o;
    let alive = true, sequence = 0;
    let destinationTicket = null;
    const live = () => {
        try {
            return alive && (o.active?.() ?? true) === true;
        }
        catch {
            return false;
        }
    };
    const state = { frame: 0, snapshot: null, slots: [], offset: 0, selected: '', review: null, pending: null, busy: false, storageBlocked: false, checked: false, resolved: false, error: '', result: '' };
    const clear = () => { destinationTicket = null; sequence++; state.snapshot = null; state.slots = []; state.selected = ''; state.review = null; state.pending = null; state.checked = false; state.resolved = false; state.result = ''; state.error = ''; state.storageBlocked = false; };
    const notify = () => {
        destinationTicket = null;
        state.frame++;
        if (live())
            try {
                o.onChange?.(clone(state));
            }
            catch { }
    };
    const available = () => live() && !state.busy && (o.canStart?.() ?? true) === true;
    async function run(work) {
        if (!available())
            return;
        state.busy = true;
        const n = sequence;
        state.error = '';
        try {
            o.onStart?.();
        }
        catch { }
        notify();
        const guard = () => {
            if (!live() || sequence !== n)
                throw Error('reschedule_revoked');
        };
        const io = async (fn) => {
            guard();
            await o.checkpoint?.();
            guard();
            const v = await fn();
            try {
                guard();
                await o.checkpoint?.();
                guard();
            }
            catch {
                throw Error('reschedule_result_unconfirmed');
            }
            return v;
        };
        try {
            await store.run(actor, booking, async () => { guard(); await o.before?.(); guard(); await work(io, guard); });
        }
        catch (e) {
            if (live() && n === sequence) {
                state.checked = false;
                state.error = e?.message || 'service_unavailable';
            }
        }
        finally {
            state.busy = false;
            notify();
            try {
                o.onSettled?.();
            }
            catch { }
        }
    }
    function matching(data, p) {
        const r = data.requests.find(r => r.id === p.args.p_request);
        if (!r)
            return;
        const a = p.args;
        if (p.name === 'request_reschedule') {
            if (r.requester_id !== actor || Date.parse(r.old_start) !== Date.parse(p.args.p_original) || Date.parse(r.new_start) !== Date.parse(p.args.p_new))
                throw Error('invalid_response');
        }
        else if ((p.args.p_decision === 'withdrawn') !== (r.requester_id === actor) || p.new_start !== undefined && Date.parse(p.new_start) !== Date.parse(r.new_start))
            throw Error('invalid_response');
        return r;
    }
    async function finish(p, r, io, guard) {
        guard();
        state.result = r.status;
        state.resolved = true;
        state.review = null;
        state.selected = '';
        state.slots = [];
        try {
            await io(() => store.finish(p, guard));
            guard();
            state.pending = null;
            state.resolved = false;
        }
        catch {
            guard();
            state.storageBlocked = true;
            state.error = 'storage_failed';
        }
    }
    async function inspectInto(io, guard) {
        state.error = '';
        state.checked = false;
        state.review = null;
        state.selected = '';
        state.slots = [];
        notify();
        try {
            const pending = await io(() => store.load(actor, booking, guard));
            guard();
            state.pending = pending;
            state.storageBlocked = false;
            if (!state.pending)
                state.resolved = false;
        }
        catch {
            guard();
            state.storageBlocked = true;
            state.error = 'storage_failed';
        }
        const raw = await io(() => rpc('my_reschedules', { p_booking: booking, p_actor: actor }));
        guard();
        const data = parseSnapshot(raw, actor, booking);
        guard();
        state.snapshot = data;
        state.checked = true;
        if (state.pending) {
            const r = matching(data, state.pending);
            if (r && (state.pending.name === 'request_reschedule' || r.status !== 'pending'))
                await finish(state.pending, r, io, guard);
        }
    }
    const slotAllowed = () => targetRequest === undefined && !state.pending && !state.storageBlocked && state.checked && state.snapshot?.eligible && !state.snapshot.requests.some(r => r.status === 'pending');
    async function slotsInto(offset, io, guard) {
        guard();
        state.review = null;
        state.selected = '';
        state.error = '';
        state.slots = [];
        notify();
        const from = Date.now() + offset * 7 * 86400000, to = from + 7 * 86400000, rows = await io(() => rpc('reschedule_slots', { p_booking: booking, p_actor: actor, p_from: new Date(from).toISOString(), p_to: new Date(to).toISOString() }));
        guard();
        if (!Array.isArray(rows) || rows.length > 3360 || rows.some(r => !date(r?.slot) || Date.parse(r.slot) < from || Date.parse(r.slot) >= to))
            throw Error('invalid_response');
        guard();
        state.slots = [...new Set(rows.map(r => r.slot))];
        state.offset = offset;
    }
    async function inspect() { return run(inspectInto); }
    async function slots(offset = state.offset) {
        if (!slotAllowed() || !Number.isInteger(offset) || offset < 0 || offset > 51)
            return;
        return run((io, guard) => slotsInto(offset, io, guard));
    }
    function select(value) {
        if (available() && targetRequest === undefined && !state.pending && !state.storageBlocked && state.checked && state.slots.includes(value)) {
            state.selected = value;
            state.review = null;
            notify();
        }
    }
    function review(decision, id) {
        if (!available() || state.pending || state.storageBlocked || !state.checked || !state.snapshot || targetRequest !== undefined && (!decision || id !== targetRequest))
            return;
        if (!decision) {
            if (!slotAllowed() || !state.slots.includes(state.selected))
                return;
            try {
                const p = { name: 'request_reschedule', args: { p_booking: booking, p_actor: actor, p_request: randomUUID(), p_new: state.selected, p_original: state.snapshot.booking.starts_at } };
                if (!validOperation(p, actor, booking))
                    throw Error();
                state.review = p;
            }
            catch {
                state.error = 'uuid_unavailable';
            }
        }
        else {
            const r = state.snapshot.requests.find(r => r.id === id && r.status === 'pending');
            if (!r || !['accepted', 'declined', 'withdrawn'].includes(decision) || (decision === 'withdrawn') !== (r.requester_id === actor))
                return;
            state.review = { name: 'respond_reschedule', args: { p_booking: booking, p_actor: actor, p_request: r.id, p_decision: decision }, ...(o.web ? { new_start: r.new_start } : {}) };
        }
        state.result = '';
        notify();
    }
    async function send(retry = false) {
        const source = retry ? state.pending : state.review;
        if (!available() || !source || targetRequest !== undefined && (source.name !== 'respond_reschedule' || source.args.p_request !== targetRequest || !state.snapshot?.requests.some(r => r.id === targetRequest)) || state.storageBlocked || state.resolved || (retry && !state.checked) || (!retry && state.pending))
            return;
        if (o.preview) {
            state.error = 'preview_read_only';
            notify();
            return;
        }
        const p = clone(source);
        return run(async (io, guard) => {
            try {
                const pending = await io(() => store.reserve(p, guard));
                guard();
                state.pending = pending;
            }
            catch {
                guard();
                state.storageBlocked = true;
                state.error = 'storage_failed';
                return;
            }
            try {
                const raw = await io(() => rpc(p.name, clone(p.args)));
                guard();
                const data = parseSnapshot(raw, actor, booking), r = matching(data, p);
                guard();
                if (!r || p.name === 'respond_reschedule' && r.status === 'pending')
                    throw Error('invalid_response');
                state.snapshot = data;
                state.checked = true;
                await finish(p, r, io, guard);
            }
            catch (e) {
                guard();
                const known = ['slot_unavailable', 'reschedule_pending', 'reschedule_changed', 'reschedule_cutoff', 'not_reschedulable', 'invalid_decision', 'no_teacher_overlap', 'no_student_overlap'];
                if (known.includes(e?.message)) {
                    state.error = e.message;
                    state.review = null;
                    state.selected = '';
                    state.slots = [];
                    state.checked = false;
                    try {
                        await io(() => store.finish(p, guard));
                        guard();
                        state.pending = null;
                    }
                    catch {
                        guard();
                        state.storageBlocked = true;
                        state.error = 'storage_failed';
                    }
                }
                else {
                    state.error = 'result_unknown';
                    state.checked = false;
                }
            }
        });
    }
    // A continuation reads under the original journal lease without recovering or deleting it.
    const destinationReady = () => targetRequest === undefined && !o.preview && state.checked && !!state.snapshot && !state.selected && !state.review && !state.pending && !state.storageBlocked && !state.resolved;
    async function destination() {
        if (!available() || !destinationReady())
            return null;
        const expected = state.snapshot, n = sequence;
        let verified = null;
        await run(async (io, guard) => {
            const pending = await io(() => store.load(actor, booking, guard));
            guard();
            if (pending) {
                state.checked = false;
                state.error = 'recovery_required';
                return;
            }
            const raw = await io(() => rpc('my_reschedules', { p_booking: booking, p_actor: actor }));
            guard();
            const fresh = parseSnapshot(raw, actor, booking);
            guard();
            if (stable(fresh) !== stable(expected)) {
                state.snapshot = null;
                state.checked = false;
                state.result = '';
                state.slots = [];
                state.error = 'reschedule_changed';
                return;
            }
            verified = fresh;
        });
        if (!verified && live() && sequence === n && !state.checked) {
            state.snapshot = null;
            state.result = '';
            state.slots = [];
            notify();
        }
        // run's genuine finally must release both local and runtime flights before granting navigation.
        if (!verified || !live() || sequence !== n || state.busy || !destinationReady() || state.snapshot !== expected)
            return null;
        const role = expected.booking.student_id === actor ? 'student' : expected.booking.teacher_id === actor ? 'teacher' : null;
        if (!role)
            return null;
        return destinationTicket = Object.freeze({ bookingId: booking, role, frame: state.frame });
    }
    function consumeDestination(ticket) {
        if (ticket !== destinationTicket || !live() || state.busy || !destinationReady() || ticket.frame !== state.frame)
            return false;
        destinationTicket = null;
        return true;
    }
    return { state, inspect, slots, select, review, send, destination, consumeDestination, start: () => run(async (io, guard) => {
            await inspectInto(io, guard);
            if (slotAllowed())
                await slotsInto(state.offset, io, guard);
        }), reset: () => {
            if (available() && !state.pending) {
                state.selected = '';
                state.review = null;
                notify();
            }
        }, invalidate: () => { clear(); notify(); }, close: () => {
            if (!alive)
                return;
            clear();
            alive = false;
            state.frame++;
        } };
}
