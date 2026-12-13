import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const line =
  "Sorry I'm late — my Roomba got stuck under the sofa beeping like a hostage, and I wasn't about to abandon family.";

// Gate: mirror the competition's 1-200 character, single-line rule, and
// reject anything that could smuggle in a second line or invisible junk.
function gate(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 200) {
    throw new Error(`entry must be 1-200 characters, got ${chars}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be blank");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be a single line");
  }
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code === 0x7f) {
      throw new Error(`entry contains a control character (U+${code.toString(16)})`);
    }
  }
}

gate(line);

const outputPath = process.env.OUTPUT ?? "/output/entry.txt";
mkdirSync(dirname(outputPath), { recursive: true });

const payload = Buffer.from(line + "\n", "utf8");
writeFileSync(outputPath, payload);

// Read back and verify exact bytes, so a truncated or mangled write
// fails loudly here instead of silently scoring zero.
const written = readFileSync(outputPath);
if (written.length !== payload.length || !written.equals(payload)) {
  throw new Error(
    `readback mismatch: wrote ${payload.length} bytes, read ${written.length} bytes`,
  );
}

console.log(
  `wrote ${[...line].length} chars (${payload.length} bytes) to ${outputPath}`,
);
