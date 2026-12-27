import { readJSON } from "./lib.mjs";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const read = (p) => readFileSync(p, "utf8").trim();
const { base, draft, site } = readJSON("fetch.json");
const validation = readJSON("validation.json");
const checks = validation.inputs
  .filter((i) => ["consolidated", "phase4"].includes(i.sourceId))
  .map((i) => ({
    source: i.sourceId,
    count: i.completed.length,
    schema: i.completed.includes("schema.validate"),
    missing: i.unavailable,
  }));
const builds = {};
for (const name of ["base", "draft"]) {
  const log = read(name + "-build.log"),
    path = "probe-" + name + "/src/reference/";
  const status = read(name + "-build.status");
  builds[name] = {
    status,
    verified: Number(log.match(/Verified output for (\d+)/)?.[1] || 0),
    reason: log.match(/^error: (.+)$/m)?.[1] ?? null,
  };
  try {
    builds[name].undated = readdirSync(path)
      .filter((f) => f.endsWith(".md"))
      .reduce(
        (n, f) => n + (read(path + f).match(/\*\*Undated:\*\*/g)?.length ?? 0),
        0,
      );
  } catch {
    builds[name].undated = null;
  }
}
const summary = {
  base,
  draft,
  site,
  checks,
  findings: validation.findings.length,
  status: validation.status,
  outputs: read("outputs.status"),
  builds,
};
writeFileSync("probe-state.json", JSON.stringify(summary, null, 2));
console.log(summary);
