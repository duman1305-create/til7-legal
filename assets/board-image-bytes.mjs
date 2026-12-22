// Generated from App boardImageBytes.ts. Do not edit independently.
// Pure bounded base64; usable in Hermes without Buffer/btoa/atob globals.
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
export function encodeImageBytes(bytes) { if (!(bytes instanceof Uint8Array) || bytes.length > 1048576)
    throw Error('invalid_image_content'); let out = ''; for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i], b = bytes[i + 1], c = bytes[i + 2], v = (a << 16) | ((b ?? 0) << 8) | (c ?? 0);
    out += alphabet[v >>> 18] + alphabet[(v >>> 12) & 63] + (b === undefined ? '=' : alphabet[(v >>> 6) & 63]) + (c === undefined ? '=' : alphabet[v & 63]);
} return out; }
export function decodeImageBytes(text, max = 1048576) { if (typeof text !== 'string' || !text.length || text.length > 4 * Math.ceil(max / 3) || text.length % 4 || /[^A-Za-z0-9+/=]/.test(text))
    throw Error('invalid_image_content'); const padding = text.endsWith('==') ? 2 : text.endsWith('=') ? 1 : 0, size = text.length / 4 * 3 - padding; if (size > max || text.slice(0, -padding || undefined).includes('='))
    throw Error('invalid_image_content'); const bytes = new Uint8Array(size); let at = 0; for (let i = 0; i < text.length; i += 4) {
    const a = alphabet.indexOf(text[i]), b = alphabet.indexOf(text[i + 1]), c = alphabet.indexOf(text[i + 2]), d = alphabet.indexOf(text[i + 3]);
    if (a < 0 || b < 0)
        throw Error('invalid_image_content');
    const value = (a << 18) | (b << 12) | ((c < 0 ? 0 : c) << 6) | (d < 0 ? 0 : d);
    if (at < size)
        bytes[at++] = value >>> 16;
    if (at < size)
        bytes[at++] = (value >>> 8) & 255;
    if (at < size)
        bytes[at++] = value & 255;
} if (encodeImageBytes(bytes) !== text)
    throw Error('invalid_image_content'); return bytes; }
export function boardImageHeader(text, max = 262144) { const b = decodeImageBytes(text, max); if (b.length < 67 || ![137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => b[i] === v) || ![73, 72, 68, 82].every((v, i) => b[i + 12] === v))
    throw Error('invalid_image_content'); const view = new DataView(b.buffer, b.byteOffset, b.byteLength), width = view.getUint32(16), height = view.getUint32(20); if (width < 1 || width > 1024 || height < 1 || height > 1024 || b[24] !== 8 || ![2, 6].includes(b[25]) || b[26] || b[27] || b[28])
    throw Error('invalid_image_content'); return { bytes: b, width, height }; }
