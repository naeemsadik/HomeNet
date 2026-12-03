// Fails when a release JavaScript bundle carries development settings.
//
//   node scripts/check-release-bundle.cjs <path to index.android.bundle>
//
// A bundle built on a PC with its own .env files once shipped the made-up mess listings
// (EXPO_PUBLIC_MESS_FIXTURES=true). The bundle is the only proof of what was built, so
// look inside it: the production API must be there, the test API and the demo backend
// must not.
/* global __dirname, Buffer */
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const bundlePath = process.argv[2];
if (!bundlePath) {
  console.error("usage: node scripts/check-release-bundle.cjs <index.android.bundle>");
  process.exit(2);
}

const root = path.join(__dirname, "..");
const DEMO = "src/features/mess/api/fixtures/server.ts";
const bundle = fs.readFileSync(bundlePath);
const has = (text) => bundle.includes(Buffer.from(text, "latin1"));
const problems = [];

if (!has("https://api.homenetbd.com")) problems.push("The production API address is missing.");
if (has("staging-api.homenetbd.com")) problems.push("The test (staging) API address is in the bundle.");

// Sentences that only the demo backend has: if one is in the bundle, so is the demo backend.
const appSource = execFileSync("git", ["ls-files", "src", "app"], { cwd: root, encoding: "utf8" })
  .split("\n")
  .filter((file) => /\.(ts|tsx)$/.test(file) && !/fixtures|__tests__/.test(file))
  .map((file) => fs.readFileSync(path.join(root, file), "utf8"))
  .join("\n");
const demoOnly = [...fs.readFileSync(path.join(root, DEMO), "utf8").matchAll(/"([ -~]{14,60})"/g)]
  .map((match) => match[1])
  .filter((text) => text.includes(" ") && !text.includes("\\") && !appSource.includes(text));

if (demoOnly.length < 5) {
  problems.push(`Cannot tell whether demo data is included: too few marker sentences found in ${DEMO}.`);
} else {
  const found = demoOnly.filter(has);
  if (found.length) problems.push(`Demo mess data is in the bundle (for example "${found[0]}").`);
}

if (problems.length) {
  for (const problem of problems) console.error(`check-release-bundle: ${problem}`);
  process.exit(1);
}
console.log("check-release-bundle: production API, no test API, no demo data.");
