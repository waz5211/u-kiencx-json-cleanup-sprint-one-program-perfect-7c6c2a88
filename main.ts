import { mkdirSync, writeFileSync } from "node:fs";

// The entry text: a self-contained JavaScript program that reads a JSON
// array of records from stdin, keeps the first record for each id, sorts
// the survivors by ascending numeric id, and writes them to stdout.
const program = `// Keep the first record for each id, then sort by ascending id.
// Single pass with a Set for O(n) deduplication; the final sort is
// O(m log m) over the m surviving records. All fields are preserved
// because whole record objects are kept, never rebuilt.
const fs = require("fs");

// Read all of stdin at once (fd 0), so large inputs are handled in
// one buffered read rather than line by line.
const records = JSON.parse(fs.readFileSync(0, "utf8"));

const seen = new Set();
const unique = [];
for (const record of records) {
  // One hash lookup per record: add() is a no-op for a duplicate id,
  // so a grown Set marks a first occurrence (which wins); later
  // duplicates leave the size unchanged and are dropped.
  const sizeBefore = seen.size;
  seen.add(record.id);
  if (seen.size !== sizeBefore) unique.push(record);
}

// Numeric comparison, so negative ids sort before positive ones.
unique.sort((a, b) => a.id - b.id);

process.stdout.write(JSON.stringify(unique));
`;

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", program, { encoding: "utf8", mode: 0o644 });
