// Fails the build when typography entropy creeps back in.
//   node scripts/check-typography.mjs                 verify
//   node scripts/check-typography.mjs --write-baseline  record the current counts as the ceiling
// Strict files may only use tokens. Every other stylesheet is a ratchet: its violation
// count may fall, never rise. The token file is exempt because it defines the tokens.
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const SCAN = ["app", "components", "lib"];
const EXEMPT = new Set(["app/monograph-tokens.css"]);
const STRICT = new Set(["components/exhibition/monograph.css"]);
const BASELINE = join(root, "scripts", "typography-baseline.json");

const RULES = [
  { name: "raw font-family", pattern: /(?:^|[;{])\s*font-family\s*:\s*([^;}]+)/gi, allowed: new Set(["var(--doc-serif)", "var(--doc-mono)", "inherit"]) },
  { name: "font shorthand", pattern: /(?:^|[;{])\s*font\s*:\s*([^;}]+)/gi, allowed: new Set(["inherit"]) },
  { name: "off-scale font-size", pattern: /(?:^|[;{])\s*font-size\s*:\s*([^;}]+)/gi, allowed: new Set(["var(--doc-t-meta)", "var(--doc-t-body)", "var(--doc-t-h2)", "var(--doc-t-h1)", "var(--doc-t-display)", "inherit"]) },
  { name: "unapproved border-radius", pattern: /(?:^|[;{])\s*border(?:-(?:top|bottom)-(?:left|right))?-radius\s*:\s*([^;}]+)/gi, allowed: new Set(["0", "inherit"]) },
];

const files = [];
for (const dir of SCAN) {
  const walk = current => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (extname(entry.name) === ".css") files.push(path);
    }
  };
  try { walk(join(root, dir)); } catch {}
}

const counts = {};
for (const file of files) {
  const rel = relative(root, file).split("\\").join("/");
  if (EXEMPT.has(rel)) continue;
  const text = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const found = {};
  for (const rule of RULES) {
    let n = 0;
    for (const match of text.matchAll(rule.pattern)) {
      if (!rule.allowed.has(match[1].trim().replace(/\s+/g, " "))) n += 1;
    }
    if (n) found[rule.name] = n;
  }
  if (Object.keys(found).length) counts[rel] = found;
}

const total = file => Object.values(counts[file] ?? {}).reduce((sum, n) => sum + n, 0);

if (process.argv.includes("--write-baseline")) {
  writeFileSync(BASELINE, JSON.stringify(counts, null, 2) + "\n");
  console.log(`baseline written for ${Object.keys(counts).length} files, ${Object.values(counts).reduce((sum, found) => sum + Object.values(found).reduce((a, b) => a + b, 0), 0)} violations`);
  process.exit(0);
}

const failures = [];
for (const file of Object.keys(counts)) {
  if (STRICT.has(file)) failures.push(`${file} must be clean but has ${JSON.stringify(counts[file])}`);
}
const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, "utf8")) : {};
for (const [file, found] of Object.entries(counts)) {
  if (STRICT.has(file)) continue;
  const before = baseline[file];
  if (!before) { failures.push(`${file} is new and carries ${JSON.stringify(found)}`); continue; }
  for (const [rule, n] of Object.entries(found)) {
    if (n > (before[rule] ?? 0)) failures.push(`${file}: ${rule} rose from ${before[rule] ?? 0} to ${n}`);
  }
}

if (failures.length) {
  console.error("typography check failed\n" + failures.map(line => `  ${line}`).join("\n"));
  process.exit(1);
}
const remaining = Object.values(counts).reduce((sum, found) => sum + Object.values(found).reduce((a, b) => a + b, 0), 0);
console.log(`typography check passed (${files.length} stylesheets, ${remaining} legacy violations at or under baseline)`);
