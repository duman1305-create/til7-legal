// Generated from qrCode.ts. Do not edit independently.
// Minimal QR Code encoder (ISO/IEC 18004) for payment codes: byte mode, error correction level M, versions 1-10.
// Shared by App and Web (Web copy is generated). No dependency and no network; the caller renders the matrix.
const ECC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
// [count, dataCodewords] groups per version at level M.
const BLOCKS = [[], [[1, 16]], [[1, 28]], [[1, 44]], [[2, 32]], [[2, 43]], [[4, 27]], [[4, 31]], [[2, 38], [2, 39]], [[3, 36], [2, 37]], [[4, 43], [1, 44]]];
const ALIGN = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
export const QR_MAX_BYTES = 213;
const dataCapacity = (v) => BLOCKS[v].reduce((n, [c, d]) => n + c * d, 0);
function gfMul(a, b) { let r = 0; for (let i = 7; i >= 0; i--) {
    r = (r << 1) ^ ((r >>> 7) * 0x11d);
    r ^= ((b >>> i) & 1) * a;
} return r & 255; }
function rsDivisor(degree) { const r = new Array(degree).fill(0); r[degree - 1] = 1; let root = 1; for (let i = 0; i < degree; i++) {
    for (let j = 0; j < r.length; j++) {
        r[j] = gfMul(r[j], root);
        if (j + 1 < r.length)
            r[j] ^= r[j + 1];
    }
    root = gfMul(root, 2);
} return r; }
function rsRemainder(data, divisor) { const r = divisor.map(() => 0); for (const b of data) {
    const f = b ^ r.shift();
    r.push(0);
    divisor.forEach((c, i) => { r[i] ^= gfMul(c, f); });
} return r; }
function utf8(text) { const out = []; for (const ch of text) {
    let c = ch.codePointAt(0);
    if (c < 0x80)
        out.push(c);
    else if (c < 0x800)
        out.push(0xc0 | c >> 6, 0x80 | c & 63);
    else if (c < 0x10000)
        out.push(0xe0 | c >> 12, 0x80 | c >> 6 & 63, 0x80 | c & 63);
    else
        out.push(0xf0 | c >> 18, 0x80 | c >> 12 & 63, 0x80 | c >> 6 & 63, 0x80 | c & 63);
} return out; }
export function encodeQr(text) {
    if (typeof text !== 'string' || !text)
        throw Error('invalid_qr_text');
    const bytes = utf8(text);
    let version = 0;
    for (let v = 1; v <= 10; v++) {
        if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= dataCapacity(v) * 8) {
            version = v;
            break;
        }
    }
    if (!version)
        throw Error('qr_text_too_long');
    const capacity = dataCapacity(version), bits = [], put = (val, len) => { for (let i = len - 1; i >= 0; i--)
        bits.push((val >>> i) & 1); };
    put(4, 4);
    put(bytes.length, version < 10 ? 8 : 16);
    for (const b of bytes)
        put(b, 8);
    put(0, Math.min(4, capacity * 8 - bits.length));
    while (bits.length % 8)
        bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8)
        data.push(bits.slice(i, i + 8).reduce((a, b) => a << 1 | b, 0));
    for (let pad = 0xec; data.length < capacity; pad ^= 0xec ^ 0x11)
        data.push(pad);
    // Split into blocks, add error correction, interleave.
    const ecc = ECC_PER_BLOCK[version], divisor = rsDivisor(ecc), blocks = [], eccs = [];
    let k = 0;
    for (const [count, len] of BLOCKS[version])
        for (let i = 0; i < count; i++) {
            const b = data.slice(k, k + len);
            k += len;
            blocks.push(b);
            eccs.push(rsRemainder(b, divisor));
        }
    const codewords = [], longest = Math.max(...blocks.map(b => b.length));
    for (let i = 0; i < longest; i++)
        for (const b of blocks)
            if (i < b.length)
                codewords.push(b[i]);
    for (let i = 0; i < ecc; i++)
        for (const e of eccs)
            codewords.push(e[i]);
    const size = version * 4 + 17, modules = Array.from({ length: size }, () => new Array(size).fill(false)), fn = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (x, y, dark) => { modules[y][x] = dark; fn[y][x] = true; };
    for (let i = 0; i < size; i++) {
        set(6, i, i % 2 === 0);
        set(i, 6, i % 2 === 0);
    }
    const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++)
        for (let dx = -4; dx <= 4; dx++) {
            const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
            if (x >= 0 && x < size && y >= 0 && y < size)
                set(x, y, d !== 2 && d !== 4);
        } };
    finder(3, 3);
    finder(size - 4, 3);
    finder(3, size - 4);
    const al = ALIGN[version];
    for (let i = 0; i < al.length; i++)
        for (let j = 0; j < al.length; j++) {
            if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0))
                continue;
            for (let dy = -2; dy <= 2; dy++)
                for (let dx = -2; dx <= 2; dx++)
                    set(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
    const drawFormat = (mask) => {
        const d = (0 << 3) | mask;
        let r = d;
        for (let i = 0; i < 10; i++)
            r = (r << 1) ^ ((r >>> 9) * 0x537);
        const b = ((d << 10) | r) ^ 0x5412, bit = (i) => ((b >>> i) & 1) !== 0;
        for (let i = 0; i <= 5; i++)
            set(8, i, bit(i));
        set(8, 7, bit(6));
        set(8, 8, bit(7));
        set(7, 8, bit(8));
        for (let i = 9; i < 15; i++)
            set(14 - i, 8, bit(i));
        for (let i = 0; i < 8; i++)
            set(size - 1 - i, 8, bit(i));
        for (let i = 8; i < 15; i++)
            set(8, size - 15 + i, bit(i));
        set(8, size - 8, true);
    };
    drawFormat(0);
    if (version >= 7) {
        let r = version;
        for (let i = 0; i < 12; i++)
            r = (r << 1) ^ ((r >>> 11) * 0x1f25);
        const b = (version << 12) | r;
        for (let i = 0; i < 18; i++) {
            const dark = ((b >>> i) & 1) !== 0, a = size - 11 + i % 3, c = Math.floor(i / 3);
            set(a, c, dark);
            set(c, a, dark);
        }
    }
    let i = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
        if (right === 6)
            right = 5;
        for (let vert = 0; vert < size; vert++)
            for (let j = 0; j < 2; j++) {
                const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
                if (!fn[y][x] && i < codewords.length * 8) {
                    modules[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0;
                    i++;
                }
            }
    }
    const maskFn = [(x, y) => (x + y) % 2 === 0, (_x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
    const apply = (m) => { for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++)
            if (!fn[y][x] && maskFn[m](x, y))
                modules[y][x] = !modules[y][x]; };
    let best = 0, bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
        apply(m);
        drawFormat(m);
        const s = penalty(modules);
        if (s < bestScore) {
            bestScore = s;
            best = m;
        }
        apply(m);
    }
    apply(best);
    drawFormat(best);
    return modules;
}
function penalty(m) {
    const n = m.length;
    let score = 0, dark = 0;
    const line = (get) => { let run = 1; for (let i = 1; i <= n; i++) {
        if (i < n && get(i) === get(i - 1))
            run++;
        else {
            if (run >= 5)
                score += run - 2;
            run = 1;
        }
    } };
    const finderLike = (get) => { const p = [true, false, true, true, true, false, true]; for (let i = 0; i + 7 <= n; i++) {
        if (!p.every((v, k) => get(i + k) === v))
            continue;
        const lightBefore = [1, 2, 3, 4].every(k => i - k < 0 || !get(i - k)), lightAfter = [0, 1, 2, 3].every(k => i + 7 + k >= n || !get(i + 7 + k));
        if (lightBefore || lightAfter)
            score += 40;
    } };
    for (let y = 0; y < n; y++) {
        line(x => m[y][x]);
        finderLike(x => m[y][x]);
    }
    for (let x = 0; x < n; x++) {
        line(y => m[y][x]);
        finderLike(y => m[y][x]);
    }
    for (let y = 0; y < n - 1; y++)
        for (let x = 0; x < n - 1; x++) {
            const c = m[y][x];
            if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1])
                score += 3;
        }
    for (const row of m)
        for (const c of row)
            if (c)
                dark++;
    return score + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
}
// SVG path for the dark modules with a 4-module quiet zone; viewBox is "0 0 size+8 size+8".
export function qrSvgPath(modules) { let d = ''; modules.forEach((row, y) => row.forEach((dark, x) => { if (dark)
    d += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z'; })); return { d, size: modules.length + 8 }; }
