// Whitespace squeezer: one in-place pass over the raw bytes.
// Only three byte values are special here: space (32), tab (9) and
// line feed (10). Every other byte is ordinary text and is copied
// through untouched, so multi-byte UTF-8 sequences and characters
// that other definitions call whitespace survive exactly as read.
// The write cursor never passes the read cursor, so the output is
// built inside the input buffer and written out as a slice of it.
//
// Two speeds share the pass. Where the text is already tidy, whole
// stretches need no change at all: a four-byte-at-a-time scan finds
// them with bit tricks and the stretch is moved in one bulk copy.
// Where blanks are dense, an unrolled byte loop does the work.
// A blank run inside a line writes one space on speculation; if the
// run turns out to end the line, that space is taken back, so the
// ordinary-byte path never has to ask whether a space is owed.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const env = process.env;
const inDir = env.MAKEFUN_INPUT_DIR || "/input";
const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + "/" + name);
const b = new Uint8Array(buf.buffer, buf.byteOffset, buf.length);
// The same bytes as 32-bit words, for the stretch scan. A buffer
// whose start is not word-aligned simply skips that scan.
const u = buf.byteOffset % 4 === 0 ? new Uint32Array(buf.buffer, buf.byteOffset, buf.length >> 2) : null;
const n = b.length;
let w = 0;
let i = 0;

while (i < n) {
const c = b[i];
if (c > 32) {
// Ordinary byte. At a word boundary, first try to leap over a
// tidy stretch: words holding no tab or line feed and no two
// spaces side by side (counting a space carried over the seam)
// are already correct, single spaces and all.
if (u !== null && (i & 3) === 0 && i + 4 <= n) {
const start = i;
let prevSpace = false;
while (i + 4 <= n) {
const x = u[i >> 2] | 0;
// Any byte below 11 in the word? Tab and line feed are the
// only such bytes the input can hold besides vertical tab
// and form feed, which are 11 and 12 and pass this test.
if (((x - 0x0b0b0b0b) & ~x & 0x80808080) !== 0) break;
// Mark the space bytes, then look for two marks in a row.
const y = x ^ 0x20202020;
const m = (y - 0x01010101) & ~y & 0x80808080;
if ((m & (m << 8)) !== 0) break;
if (prevSpace && (m & 0x80) !== 0) break;
prevSpace = (m & 0x80000000) !== 0;
i += 4;
}
if (i > start) {
if (w !== start) b.copyWithin(w, start, i);
w += i - start;
continue;
}
}
// No tidy stretch here: copy ordinary bytes, a few at a time.
b[w++] = c;
i++;
if (i < n && b[i] > 32) { b[w++] = b[i++];
if (i < n && b[i] > 32) { b[w++] = b[i++];
if (i < n && b[i] > 32) { b[w++] = b[i++]; } } }
} else if (c === 32 || c === 9) {
// A run of blanks. If the line already holds something, write
// the speculative space; at a line start write nothing.
if (w > 0) {
const p = b[w - 1];
if (p !== 32 && p !== 10) b[w++] = 32;
}
// Skip the rest of the run in a tight loop.
do { i++; } while (i < n && (b[i] === 32 || b[i] === 9));
} else if (c === 10) {
// Line feed: withdraw a speculative space, then keep the break.
if (w > 0 && b[w - 1] === 32) w--;
b[w++] = 10;
i++;
} else {
// Below space but neither tab nor line feed (vertical tab, form
// feed): ordinary text here, kept as it is.
b[w++] = c;
i++;
}
}

// A speculative space still standing at end of file was trailing.
if (w > 0 && b[w - 1] === 32) w--;

const outDir = env.MAKEFUN_OUTPUT_DIR || "/output";
writeFileSync(outDir + "/" + name.slice(0, -3) + ".out", buf.subarray(0, w));
