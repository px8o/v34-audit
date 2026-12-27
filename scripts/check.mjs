import { parseHTML } from "linkedom";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { readJSON } from "./lib.mjs";
import { ticketNotes } from "../data/review.mjs";
import edits from "../data/editorial.mjs";
const read = (p) => readFileSync(p, "utf8");
const a = readJSON("data/audit.json");
for (const i of a.issues) assert(ticketNotes[i.repo + "#" + i.n], i.title);
for (const e of edits) assert(a.pages[e[3]], e[3]);
for (const k of ["site", "draft", "base"]) assert.equal(a[k], a.probe[k]);
const { probe } = a;
assert(
  probe.checks.length === 2 &&
    probe.checks.every((x) => x.schema && !x.missing.length),
);
assert.equal(probe.builds.base.status, "passed");
assert.equal(
  probe.builds.draft.reason,
  "Invalid CHANGELOG.yml section commit in CR26.v34",
  "Reassess reported build status",
);
assert.equal(probe.builds.draft.undated, 436, "Recheck history observations");
assert.equal(probe.outputs, "passed");
assert.equal(probe.status, 0);
assert.equal(a.range.commits.length, a.range.ahead);
assert.equal(
  a.live,
  "CR26.v33",
  "Review baseline and draft language after publication",
);
const md = read("docs/2026-plan.md");
assert(
  md.includes("Never write to any FedRAMP GitHub repository") &&
    md.includes("Keep all human-written content unchanged"),
);
assert(!/^(?:git push|gh |bun run sync|bun run deploy)|\{\{/m.test(md));
for (const sha of [a.draft, a.base, a.site]) assert(md.includes(sha));
const html = {};
execFileSync(process.execPath, ["scripts/build.mjs", "--test"]);
for (const name of readdirSync("docs")) {
  const raw = read("docs/" + name);
  assert.equal(
    raw === read(".audit/render/" + name),
    true,
    "Stale output " + name,
  );
  assert(
    !/\/Users\/|\/Volumes\/|ghp_|github_pat_|\.audit\/|undefined<\/|<script[^>]*>[^<]+/.test(
      raw,
    ),
    name,
  );
  if (!name.endsWith(".html")) continue;
  const { document } = parseHTML(raw);
  const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
  assert.equal(new Set(ids).size, ids.length, "Duplicate ID in " + name);
  assert.equal(document.querySelectorAll("h1").length, 1);
  html[name] = { ids: new Set(ids), document };
}
assert(html["plan.html"].document.querySelector("textarea").textContent === md);
for (const [name, { document }] of Object.entries(html)) {
  for (const node of document.querySelectorAll("[href],[src]")) {
    const ref = node.getAttribute("href") ?? node.getAttribute("src");
    if (ref.startsWith("https://")) continue;
    assert(!ref.startsWith("/"), ref);
    const url = new URL(ref, "https://px8.org/v34-audit/" + name);
    const file = url.pathname.replace(/^\/v34-audit\//, "") || "index.html";
    assert(existsSync("docs/" + file), name + " " + ref);
    if (url.hash)
      assert(
        html[file]?.ids.has(decodeURIComponent(url.hash.slice(1))),
        name + " → " + ref,
      );
  }
}
console.log(
  "Site matches reviewed data. Local links, evidence targets, draft scope and Markdown verified.",
);
