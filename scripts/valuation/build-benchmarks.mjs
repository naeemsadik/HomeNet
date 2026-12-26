#!/usr/bin/env node
/**
 * Builds the valuation price benchmarks from scraped listing CSVs.
 *
 *   npm run valuation:benchmarks -- --input <folder> --as-of 2026-10-30
 *
 * <folder> holds one subfolder per source, each with its listings CSV:
 *   bproperty/bproperty_listings.csv   bikroy/bikroy_listings.csv
 *   aabason/aabason_listings.csv       bdhousing/bdhousing_<city>.csv and past_recent_<n>.csv
 *
 * Keep the raw CSVs outside this repository: they are scraped listings. The
 * output holds only counts, medians and quartiles per area, and is safe to commit.
 *
 * Options:
 *   --input   folder with the source subfolders (required)
 *   --as-of   date the listings were collected, YYYY-MM-DD (required; the CSVs'
 *             own dates are mostly blank or relative, so they cannot be used)
 *   --out     JSON to write (default src/features/valuation/data/areaBenchmarks.json)
 *   --report  also write the text report to this file
 *
 * Runs on any current Node with no flag: the pipeline is TypeScript, and this script
 * compiles it itself with the `typescript` package that is already a dev dependency.
 */
import { Buffer } from "node:buffer";
import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** A TypeScript file compiled in memory, as a data URL that can be imported. */
function moduleUrl(file, edit = (code) => code) {
  const source = readFileSync(join(root, "src/features/valuation/pipeline", file), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return `data:text/javascript;base64,${Buffer.from(edit(outputText)).toString("base64")}`;
}

/** Loads the pipeline without a build step or a runtime flag, pointing its one import at a data URL too. */
async function loadPipeline() {
  const areaKey = moduleUrl("areaKey.ts");
  return import(moduleUrl("benchmarkPipeline.ts", (code) => code.replace('"./areaKey"', JSON.stringify(areaKey))));
}

const { buildBenchmarks, csvToRecords, readAabason, readBdhousing, readBikroy, readBproperty, renderReport } =
  await loadPipeline();

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith("--")) continue;
    // --key=value (the value may itself contain "="), or --key value.
    const eq = arg.indexOf("=");
    if (eq > 0) args[arg.slice(2, eq)] = arg.slice(eq + 1);
    else args[arg.slice(2)] = argv[++i];
  }
  return args;
}

function fail(message) {
  console.error(`build-benchmarks: ${message}`);
  process.exit(1);
}

const args = parseArgs(process.argv.slice(2));
if (!args.input) fail("--input <folder> is required");
if (!args["as-of"] || !/^\d{4}-\d{2}-\d{2}$/.test(args["as-of"])) fail("--as-of YYYY-MM-DD is required");

const input = resolve(args.input);
const out = resolve(args.out ?? join(root, "src/features/valuation/data/areaBenchmarks.json"));

const readers = {
  bproperty: readBproperty,
  bikroy: readBikroy,
  aabason: readAabason,
};

const bySource = {};
for (const [name, read] of Object.entries(readers)) {
  const file = join(input, name, `${name}_listings.csv`);
  if (!existsSync(file)) {
    console.warn(`build-benchmarks: ${file} not found, skipping ${name}`);
    continue;
  }
  bySource[name] = read(csvToRecords(readFileSync(file, "utf8")));
}

// bdhousing is collected per city, and keeps adverts for years: only the last 12 months count.
const since = `${Number(args["as-of"].slice(0, 4)) - 1}${args["as-of"].slice(4)}`;
const cityFiles = existsSync(join(input, "bdhousing"))
  ? readdirSync(join(input, "bdhousing")).filter((name) => /^(bdhousing_[a-z]+|past_recent_\d+)\.csv$/.test(name))
  : [];
if (cityFiles.length > 0) {
  bySource.bdhousing = cityFiles.flatMap((name) =>
    readBdhousing(csvToRecords(readFileSync(join(input, "bdhousing", name), "utf8")), since),
  );
}
if (Object.keys(bySource).length === 0) fail(`no source CSVs found under ${input}`);

const { file, unmapped } = buildBenchmarks(bySource, { asOf: args["as-of"] });

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify(file, null, 2)}\n`);

const report = renderReport(file, unmapped);
if (args.report) writeFileSync(resolve(args.report), `${report}\n`);

console.log(report);
console.log(`\nWrote ${out}`);
