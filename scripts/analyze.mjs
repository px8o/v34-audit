import {
  readFileSync as read,
  writeFileSync as write,
  existsSync as has,
  readdirSync,
} from "node:fs";
import { parse } from "yaml";
import Ajv from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import {
  index,
  compare,
  readJSON,
  refs,
  hash,
  mergeRows,
  affected,
} from "./lib.mjs";
const cfg = readJSON("sources.json"),
  f = readJSON(".audit/fetch.json");
const { base, draft, site, upstream, live, range, branches, pulls, issues } = f;
const probe = readJSON(".audit/probe-state.json");
if (probe.base !== base || probe.site !== site || probe.draft !== draft)
  throw Error("Run npm run probe at the current revisions");
const old = has("data/audit.json") ? readJSON("data/audit.json") : {};
const text = (p) => read(".audit/" + p, "utf8");
const data = (role, file = "fedramp-consolidated-rules") =>
  readJSON(`.audit/${role}/${file}.json`);
function validate(role, doc) {
  const ajv = new Ajv({ strict: false, validateFormats: true });
  addFormats(ajv);
  if (
    !ajv.validate(data(role, "schemas/fedramp-consolidated-rules.schema"), doc)
  )
    throw Error(JSON.stringify(ajv.errors).slice(0, 900));
}
const a = data("base"),
  b = data("draft"),
  pilot = data("draft", "20x-phase4-pilot-rules");
validate("base", a);
validate("draft", b);
validate("draft", pilot);
if (b.info.meta.baseline + ".v" + b.info.version !== cfg.version)
  throw Error("Draft version changed");
const before = index(a),
  after = index(b),
  changes = compare(before, after);
const paths = Object.fromEntries(
  Object.entries({ ...before, ...after }).map(([id, v]) => [id, v.path]),
);
const locations = {};
for (const [role, entries] of [
  ["base", before],
  ["draft", after],
]) {
  for (const [n, line] of text(role + "/fedramp-consolidated-rules.json")
    .split("\n")
    .entries()) {
    const id = line.match(/^\s*"([^"]+)": \{/)?.[1];
    if (id && Object.hasOwn(entries, id)) (locations[id] ??= {})[role] = n + 1;
  }
}
for (const entry of changes) {
  const key = entry.id;
  const pick = (v) =>
    Object.fromEntries(
      Object.entries(v ?? {}).filter(
        ([k]) =>
          entry.fields.includes(k) &&
          [
            "statement",
            "force",
            "administrative_actions",
            "definition",
            "timeframes",
            "effective_date",
          ].includes(k),
      ),
    );
  const oldFields = pick(before[key]?.value),
    newFields = pick(after[key]?.value);
  if (Object.keys(oldFields).length || Object.keys(newFields).length)
    entry.details = { before: oldFields, after: newFields };
}
const effective = {};
function metadata(doc) {
  return {
    info: doc.info,
    definitions: doc.FRD.info,
    ...Object.fromEntries(Object.entries(doc.FRR).map(([k, v]) => [k, v.info])),
    ...Object.fromEntries(
      Object.entries(doc.KSI).map(([k, { indicators, ...rest }]) => [
        "KSI." + k,
        rest,
      ]),
    ),
  };
}
const ma = metadata(a),
  mb = metadata(b);
const meta = compare(
  Object.fromEntries(
    Object.entries(ma).map(([path, value]) => [path, { path, value }]),
  ),
  Object.fromEntries(
    Object.entries(mb).map(([path, value]) => [path, { path, value }]),
  ),
);
for (const [type, letters] of Object.entries(b.info.meta.profiles))
  for (const l of letters) {
    const name = type + "-" + l.toUpperCase();
    const p = index(data("profiles", "base-" + name)),
      q = index(data("profiles", "draft-" + name));
    effective[name] = {
      from: Object.keys(p).length,
      to: Object.keys(q).length,
      added: Object.keys(q).filter((k) => !p[k]),
      removed: Object.keys(p).filter((k) => !q[k]),
      changed: compare(p, q).filter((r) => r.state === "Changed").length,
    };
  }
const changelog = parse(text("draft/CHANGELOG.yml"))[
  "fedramp-consolidated-rules"
].find((c) => c.version === cfg.version);
const pages = {};
for (const path of readdirSync(".audit/site/content", { recursive: true })
  .filter((p) => p.endsWith(".md"))
  .sort()) {
  const content = text("site/content/" + path);
  const matches = [
    ...content.matchAll(/\b[A-Z]{3}-[A-Z0-9]{3}-[A-Z0-9]{3}\b/g),
  ];
  pages[path] = {
    title: content.match(/^# (.+)/m)?.[1] || path,
    hash: hash(content),
    ids: [...new Set(matches.map((m) => m[0]))],
    flags: matches
      .filter((m) => !after[m[0]])
      .map((m) => [m[0], content.slice(0, m.index).split("\n").length]),
    forces: content.match(/\b(?:MUST|SHOULD|MAY)\b/g)?.length ?? 0,
  };
}
const { sources, qa, resolutions, query, from } = readJSON(".audit/mcp.json");
const rows = text("messages.ndjson")
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((r) => JSON.parse(r));
const messages = mergeRows(
  old.messages ?? [],
  rows,
  process.argv.includes("--full"),
);
const dependencies = {
  draft,
  site,
  upstream,
  branches: hash(branches),
  pulls: hash(pulls),
  live: hash(live),
  ...Object.fromEntries(issues.map((i) => [i.repo + "#" + i.n, hash(i)])),
  ...Object.fromEntries(messages.map((r) => [r.id, hash(r)])),
  ...Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, v.hash])),
  ...Object.fromEntries(
    Object.entries({ ...after, ...mb }).map(([k, v]) => [k, hash(v)]),
  ),
  mcp: hash({
    sources: Object.values(sources).map((s) => [s.gaps, s.state]),
    resolutions,
    qa,
  }),
};
const ticket = issues.map((i) => ({
  repo: i.repo,
  n: i.n,
  title: i.title,
  state: i.state,
  updated: i.updated,
  commits: range.commits
    .filter(
      (c) =>
        i.repo === "rules" &&
        (refs(c.message).includes(i.n) ||
          i.evidence.some((t) => t.commit === c.sha)),
    )
    .map((c) => c.sha),
  logged: i.repo === "rules" && refs(JSON.stringify(changelog)).includes(i.n),
}));
const graph = Object.fromEntries(
  Object.entries(pages).map(([path, p]) => [
    "review:" + path,
    [path, ...p.ids, ...p.ids.map((id) => id.slice(0, 3))],
  ]),
);
for (const [id, , , , , ids, evidence] of readJSON("data/community.json"))
  graph["topic:" + id] = [...ids.split(" "), ...evidence];
const { default: edits } = await import("../data/editorial.mjs");
for (const [id, , , path, , , , , ids, issue, topic] of edits)
  graph["edit:" + id] = [
    "review:" + path,
    ...ids.split(" "),
    "2026#" + issue,
    "topic:" + topic,
  ];
graph.compatibility = [
  "site",
  "draft",
  "branches",
  "live",
  "upstream",
  "pulls",
];
const diff = affected(old.dependencies ?? {}, dependencies, graph);
const sourceHash = hash(f);
const same =
  old.sourceHash === sourceHash && !diff.length && old.config === hash(cfg);
const out = {
  config: hash(cfg),
  sourceHash,
  dependencies,
  base,
  draft,
  site,
  upstream,
  live: live.release,
  release: f.release,
  test: f.test,
  probe,
  locations,
  range: {
    ...range,
    commits: range.commits.map((c) => ({
      ...c,
      message: c.message.split("\n")[0],
    })),
  },
  branches,
  pulls,
  issues: ticket,
  info: b.info,
  paths,
  changes,
  meta,
  profiles: effective,
  pilot: {
    version: pilot.info.version,
    profiles: pilot.info.meta.profiles,
    ids: Object.keys(index(pilot)),
  },
  log: {
    commit: changelog.commit,
    rules: changelog.rules,
    schema: changelog.schema,
    tooling: changelog.tooling,
  },
  pages,
  messages,
  coverage: same ? old.coverage : { sources, qa, resolutions, query, from },
  reviewed: same ? old.reviewed : new Date().toISOString().slice(0, 10),
};
write(".audit/candidate.json", JSON.stringify(out, null, 2) + "\n");
write(".audit/delta.json", JSON.stringify(diff, null, 2));
console.log({
  same,
  delta: diff.length,
  changes: changes.length,
  profiles: effective,
  flags: Object.entries(pages)
    .filter(([k, p]) => p.flags.length)
    .map(([k, p]) => [k, JSON.stringify(p.flags)]),
});
if (process.argv.includes("--accept")) {
  if (
    !Object.values(sources).every((s) => s.state === "ok" && s.last_complete) &&
    !process.argv.includes("--acknowledge-gaps")
  )
    throw Error("Review coverage gaps before accepting");
  if (old.draft && !same)
    write(
      "data/history.json",
      JSON.stringify(
        [
          ...(has("data/history.json") ? readJSON("data/history.json") : []),
          {
            reviewed: old.reviewed,
            draft: old.draft,
            site: old.site,
            live: old.live,
            changes: diff,
          },
        ],
        null,
        2,
      ) + "\n",
    );
  write("data/audit.json", read(".audit/candidate.json"));
}
