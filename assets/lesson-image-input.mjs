// Generated from App lessonImageInput.ts. Do not edit independently.
import { boardImageHeader, decodeImageBytes } from './board-image-bytes.mjs';
const limit = 262144;
function invalid() { throw Error('invalid_file_content'); }
// Only bounded, single-frame 8-bit YCbCr JPEG. Metadata is never passed to the decoder.
// This is structural preflight, not an antivirus scan; the browser must still decode it.
export function lessonJPEG(bytes) {
    if (!(bytes instanceof Uint8Array) || bytes.length < 20 || bytes.length > limit || bytes[0] !== 255 || bytes[1] !== 216)
        invalid();
    const u16 = (p) => (bytes[p] << 8) | bytes[p + 1], parts = [bytes.subarray(0, 2)];
    let at = 2, frame = null, scans = 0, orientation = 1, exif = false, markers = 0;
    const exifOrientation = (start, end) => {
        if (exif)
            invalid();
        exif = true;
        const t = start + 6;
        if (t + 8 > end)
            invalid();
        const le = bytes[t] === 73 && bytes[t + 1] === 73;
        if (!le && !(bytes[t] === 77 && bytes[t + 1] === 77))
            invalid();
        const view = new DataView(bytes.buffer, bytes.byteOffset + t, end - t), short = (p) => { if (p < 0 || p + 2 > view.byteLength)
            invalid(); return view.getUint16(p, le); }, long = (p) => { if (p < 0 || p + 4 > view.byteLength)
            invalid(); return view.getUint32(p, le); };
        if (short(2) !== 42)
            invalid();
        const offset = long(4);
        if (offset < 8)
            invalid();
        const count = short(offset);
        if (count > 256 || offset + 2 + 12 * count + 4 > view.byteLength)
            invalid();
        let seen = false;
        for (let i = 0; i < count; i++) {
            const p = offset + 2 + 12 * i;
            if (short(p) !== 274)
                continue;
            if (seen || short(p + 2) !== 3 || long(p + 4) !== 1)
                invalid();
            seen = true;
            orientation = short(p + 8);
            if (orientation < 1 || orientation > 8)
                invalid();
        }
    };
    while (at < bytes.length) {
        if (++markers > 512 || bytes[at] !== 255)
            invalid();
        const begin = at++;
        while (bytes[at] === 255)
            at++;
        const marker = bytes[at++];
        if (marker === 217) {
            if (!frame || !scans || at !== bytes.length)
                invalid();
            parts.push(bytes.subarray(begin, at));
            const clean = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
            let p = 0;
            for (const part of parts) {
                clean.set(part, p);
                p += part.length;
            }
            return { ...frame, orientation, bytes: clean };
        }
        if (!marker || marker === 216 || marker === 1 || marker >= 208 && marker <= 215 || at + 2 > bytes.length)
            invalid();
        const size = u16(at), end = at + size, start = at + 2;
        if (size < 2 || end > bytes.length)
            invalid();
        if (marker === 192 || marker === 194) {
            if (frame || scans || size !== 17 || bytes[start] !== 8 || bytes[start + 5] !== 3)
                invalid();
            const height = u16(start + 1), width = u16(start + 3);
            if (width < 1 || height < 1 || width > 1024 || height > 1024)
                invalid();
            for (let i = 0; i < 3; i++) {
                const p = start + 6 + 3 * i, sampling = bytes[p + 1];
                if (bytes[p] !== i + 1 || !(sampling >> 4) || !(sampling & 15) || (sampling >> 4) > 4 || (sampling & 15) > 4 || bytes[p + 2] > 3)
                    invalid();
            }
            frame = { width, height };
        }
        else if (marker === 225 && end - start >= 6 && [69, 120, 105, 102, 0, 0].every((v, i) => bytes[start + i] === v))
            exifOrientation(start, end);
        else if (marker === 238)
            invalid(); // Adobe RGB/CMYK interpretation is outside this input contract.
        else if (!(marker >= 224 && marker <= 239 || marker === 254 || marker === 219 || marker === 196 || marker === 221 || marker === 218))
            invalid();
        if (!(marker >= 224 && marker <= 239 || marker === 254))
            parts.push(bytes.subarray(begin, end));
        at = end;
        if (marker === 218) {
            if (!frame || ++scans > 64 || size < 6)
                invalid();
            const count = bytes[start];
            if (count < 1 || count > 3 || size !== 6 + 2 * count)
                invalid();
            const ids = new Set();
            for (let i = 0; i < count; i++) {
                const id = bytes[start + 1 + 2 * i];
                if (id < 1 || id > 3 || ids.has(id))
                    invalid();
                ids.add(id);
            }
            const entropy = at;
            let data = false;
            while (at < bytes.length) {
                if (bytes[at] !== 255) {
                    at++;
                    data = true;
                    continue;
                }
                const p = at;
                while (bytes[at] === 255)
                    at++;
                const next = bytes[at];
                if (next === 0 || next >= 208 && next <= 215) {
                    at++;
                    data = true;
                    continue;
                }
                at = p;
                break;
            }
            if (!data)
                invalid();
            parts.push(bytes.subarray(entropy, at));
        }
    }
    invalid();
}
// Candidate stays only in memory until foreground acceptance; never persist JPEG.
export function validateLessonImage(base64, type) {
    if (type === 'image/png') {
        const v = boardImageHeader(base64);
        v.bytes.fill(0);
        return;
    }
    if (type !== 'image/jpeg')
        invalid();
    const bytes = decodeImageBytes(base64, 262144);
    let clean;
    try {
        clean = lessonJPEG(bytes).bytes;
    }
    finally {
        bytes.fill(0);
        clean?.fill(0);
    }
}
