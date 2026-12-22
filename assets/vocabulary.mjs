// Generated from vocabulary.ts. Do not edit independently.
export const VOCABULARY_LIMIT = 200;
const MAX_FIELD = 500;
export function parseVocabulary(value, actor) {
    if (!actor || !Array.isArray(value) || value.length > VOCABULARY_LIMIT)
        throw Error('invalid_vocabulary');
    const ids = new Set();
    return value.map((row) => {
        if (!row || typeof row !== 'object' || typeof row.id !== 'string' || !row.id || ids.has(row.id) ||
            typeof row.front !== 'string' || !row.front.trim() || row.front.length > MAX_FIELD ||
            typeof row.back !== 'string' || !row.back.trim() || row.back.length > MAX_FIELD ||
            typeof row.example !== 'string' || row.example.length > MAX_FIELD ||
            !Number.isSafeInteger(row.created_at) || row.created_at < 0)
            throw Error('invalid_vocabulary');
        ids.add(row.id);
        return { id: row.id, front: row.front.trim(), back: row.back.trim(), example: row.example.trim(), created_at: row.created_at };
    });
}
export function vocabularyStorageKey(actor) {
    if (!actor || actor.length > 200)
        throw Error('invalid_vocabulary_actor');
    return '@til7/vocabulary/v1/' + encodeURIComponent(actor);
}
export function createLocalVocabulary(options) {
    const key = vocabularyStorageKey(options.actor), active = options.active || (() => true), now = options.now || Date.now;
    let closed = false, cards = [], loaded = false, writing = false;
    const usable = () => !closed && active();
    const publish = () => { if (usable())
        options.onChange?.(cards.map(card => ({ ...card }))); };
    return {
        get cards() { return cards.map(card => ({ ...card })); },
        async load() {
            if (!usable())
                return;
            const raw = await options.storage.getItem(key);
            if (!usable())
                return;
            if (raw === null)
                cards = [];
            else {
                let decoded;
                try {
                    decoded = JSON.parse(raw);
                }
                catch {
                    throw Error('vocabulary_unavailable');
                }
                try {
                    cards = parseVocabulary(decoded, options.actor);
                }
                catch {
                    throw Error('vocabulary_unavailable');
                }
            }
            loaded = true;
            publish();
        },
        async add(input) {
            if (!usable() || !loaded)
                throw Error('vocabulary_not_ready');
            if (writing)
                throw Error('vocabulary_busy');
            if (cards.length >= VOCABULARY_LIMIT)
                throw Error('vocabulary_limit');
            const next = parseVocabulary([...cards, { id: options.uuid(), front: input.front, back: input.back, example: input.example || '', created_at: now() }], options.actor);
            writing = true;
            try {
                await options.storage.setItem(key, JSON.stringify(next));
                if (!usable())
                    return false;
                cards = next;
                publish();
                return true;
            }
            finally {
                writing = false;
            }
        },
        async update(id, input) {
            if (!usable() || !loaded)
                throw Error('vocabulary_not_ready');
            if (writing)
                throw Error('vocabulary_busy');
            const index = cards.findIndex(card => card.id === id);
            if (index < 0)
                throw Error('vocabulary_missing');
            const next = cards.map((card, i) => i === index ? { ...card, front: input.front, back: input.back, example: input.example || '' } : card);
            const checked = parseVocabulary(next, options.actor);
            writing = true;
            try {
                await options.storage.setItem(key, JSON.stringify(checked));
                if (!usable())
                    return false;
                cards = checked;
                publish();
                return true;
            }
            finally {
                writing = false;
            }
        },
        async remove(id) {
            if (!usable() || !loaded)
                throw Error('vocabulary_not_ready');
            if (writing)
                throw Error('vocabulary_busy');
            if (!cards.some(card => card.id === id))
                return false;
            const next = cards.filter(card => card.id !== id);
            writing = true;
            try {
                await options.storage.setItem(key, JSON.stringify(next));
                if (!usable())
                    return false;
                cards = next;
                publish();
                return true;
            }
            finally {
                writing = false;
            }
        },
        close() { closed = true; cards = []; loaded = false; },
    };
}
