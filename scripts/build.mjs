import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
} from "node:fs";
import { marked } from "marked";
import { readJSON } from "./lib.mjs";
import {
  themes,
  work,
  findings,
  compatibility,
  ticketNotes,
} from "../data/review.mjs";
import editorial from "../data/editorial.mjs";
const a = readJSON("data/audit.json"),
  topics = readJSON("data/community.json");
const folder = process.argv.includes("--test") ? ".audit/render" : "docs";
mkdirSync(folder, { recursive: true });
const output = (name, s) => writeFileSync(folder + "/" + name, s);
for (const asset of ["mark.svg", "stack.svg", "app.js", "style.css"])
  copyFileSync("web/" + asset, folder + "/" + asset);
output(".nojekyll", "");
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const join = (items, fn) => items.map(fn).join("");
const date = (s) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(s));
const gh = "https://github.com/",
  fed = gh + "FedRAMP/",
  repo = gh + "px8o/v34-audit";
const manifest = "https://www.fedramp.gov/2026/sources/latest/manifest.json";
const source = (r, s, p) => fed + r + "/blob/" + s + "/" + p;
const draft = (p) => source("rules-tmp", a.draft, p),
  site = (p) => source("2026", a.site, p);
const short = (s) => s.slice(0, 8);
const icons = {
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0",
  moon: "M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z",
  external: "M6 18 18 6M6 6h12v12",
  right: "M4 12h16m-6-6 6 6-6 6",
  down: "m6 9 6 6 6-6",
  commit: "M2 12h5m10 0h5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0",
  file: "M14 2H5v20h14V7l-5-5Zm0 0v6h5m-11 5h8m-8 4h5",
  issue: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v2m-1-1h2",
  web: "M3 4h18v16H3zM3 9h18m-14-2.5h.2m2.8 0h.2",
  time: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2",
  check: "m5 12 4.5 4.5L19 7",
  x: "m6 6 12 12M18 6 6 18",
  copy: "M9 9h12v12H9zM15 6V3H3v12h3",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6",
  menu: "M4 6h16M4 12h16M4 18h16",
};
const ic = (name, size = 18) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const ext = (url, label) =>
  `<a href="${esc(url)}">${esc(label)}${ic("external", 13)}</a>`;
const issue = (r, id) => ext(fed + r + "/issues/" + id, r + " #" + id);
const tag = (text, tone = "") =>
  `<span class="tag ${tone}">${esc(text)}</span>`;
const link = (url, title) =>
  `<a class="go" href="${url}">${esc(title)} ${ic("right", 16)}</a>`;
const panel = (id, title, body, extra = "") =>
  `<section id="${id}"><div class="heading"><h2>${title}</h2>${extra}</div>${body}</section>`;
const sourceLine = (ids = "") =>
  join(
    ids.split(" ").filter(Boolean),
    (id) => `<a class="code" href="evidence.html#${id}">${id}</a>`,
  );
const wrap = (links) => (links ? `<div class="refs">${links}</div>` : "");
const nav = [
  ["index", "Overview"],
  ["plan", "2026 plan"],
  ["editorial", "Editorial"],
  ["evidence", "Evidence"],
];
function page(key, body) {
  const title = nav.find((n) => n[0] === key)[1];
  output(
    key + ".html",
    `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · v34 Audit</title><meta name="description" content="Independent review of the FedRAMP CR26.v34 draft, public v33 baseline and companion site."><link rel="icon" href="mark.svg"><link rel="stylesheet" href="style.css"><script src="app.js" defer></script></head>
<body><a class="skip" href="#main">Skip to content</a>
<header><div class="frame bar"><a class="logo" href="./"><img width="36" height="36" src="mark.svg" alt="">v34 Audit</a><nav aria-label="Main">${join(nav, ([id, label]) => `<a href="${id === "index" ? "./" : id + ".html"}" ${key === id ? 'aria-current="page"' : ""}>${label}</a>`)}</nav>
<div class="tools"><a aria-label="Project on GitHub" title="Project on GitHub" href="${repo}"><svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .9a11.4 11.4 0 0 0-3.6 22.2c.57.1.78-.25.78-.55v-2.14c-3.18.68-3.85-1.35-3.85-1.35-.52-1.31-1.27-1.66-1.27-1.66-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.34.95.11-.74.4-1.25.73-1.54-2.53-.29-5.2-1.27-5.2-5.65 0-1.25.45-2.27 1.18-3.07-.12-.29-.51-1.46.11-3.03 0 0 .96-.31 3.13 1.17a10.9 10.9 0 0 1 5.7 0c2.18-1.48 3.14-1.17 3.14-1.17.62 1.57.23 2.74.11 3.03.74.8 1.18 1.82 1.18 3.07 0 4.4-2.67 5.36-5.22 5.64.41.36.78 1.04.78 2.12v3.15c0 .31.21.66.79.55A11.4 11.4 0 0 0 12 .9Z"/></svg></a><button hidden id="theme" aria-label="Switch color theme" title="Switch color theme">${ic("sun", 20)}${ic("moon", 20)}</button></div></div></header>
<main id="main" class="frame">${body}</main>
<footer><div class="frame"><div><b>v34 Audit</b> · Independent research on <a href="https://px8.org/">px8.org</a><p>Unofficial, AI-assisted analysis. Draft findings can change. Verify requirements against the ${ext(manifest, "published manifest")}.</p></div><a href="#main">Back to top ↑</a></div></footer></body></html>`,
  );
}
const intro = (label, title, body) =>
  `<div class="intro"><div class="eyebrow">${label}</div><h1>${title}</h1><p>${body}</p></div>`;
const metric = (n, title, icon, url) =>
  `<a class="metric" href="${url}"><span class="micon">${ic(icon, 23)}</span><div><b>${n}</b><span>${title}</span></div>${ic("external", 16)}</a>`;
const open = (r) =>
  a.issues.filter((i) => i.repo === r && i.state === "open").length;
const accordion = (id, title, desc, body, label, open = false) =>
  `<details id="${id}" ${open ? "open" : ""}><summary>${label}<span class="grow"><strong>${esc(title)}</strong>${desc ? `<small>${esc(desc)}</small>` : ""}</span>${ic("down")}</summary><div class="inside">${body}</div></details>`;
const num = (i) => `<span class="num">${String(i + 1).padStart(2, "0")}</span>`;
const community = join(
  topics,
  ([id, title, state, question, action, ids, links], i) => {
    const refs = join(links, (v, j) => {
      const m = a.messages.find((m) => m.id === v);
      return ext(
        m.url,
        (m.source === "youtube" ? "Meeting" : "Post") +
          " " +
          (j + 1) +
          " · " +
          date(m.date),
      );
    });
    return accordion(
      "topic-" + id,
      title,
      "",
      tag(state) +
        `<p>${esc(question)}</p><p><b>Suggested response</b> · ${esc(action)}</p>${wrap(sourceLine(ids))}${wrap(refs)}`,
      num(i),
    );
  },
);
const stats = `<div class="metrics">${metric(a.range.ahead, "Commits reviewed", "commit", "evidence.html?type=Commits")}${metric(a.changes.length, "Records changed", "file", "evidence.html?type=Records&state=Modified")}${metric(open("rules"), "Open rules issues", "issue", "evidence.html?type=Rules&state=Open")}${metric(open("2026"), "Open site issues", "web", "evidence.html?type=Site&state=Open")}</div>`;
const cards = join(themes, ([id, title, sub, body, ids, issues], i) =>
  accordion(
    "change-" + id,
    title,
    sub,
    `<p>${esc(body)}</p>${wrap(sourceLine(ids) + join(issues.split(" ").filter(Boolean), (n) => issue("rules", n)))}`,
    num(i),
  ),
);
const banner = `<div class="hero"><div><div class="eyebrow">FedRAMP consolidated rules <span class="draft">In draft</span></div><h1>Release overview</h1><p>What changed between the published <b>v33</b> rules and the <b>v34</b> draft, what still needs work, and where the 2026 site falls behind.</p><div class="stamp">${ic("time", 15)} Reviewed ${date(a.reviewed)} <span>·</span> Unofficial audit</div></div><img src="stack.svg" alt="" width="362" height="188"></div>`;
const builds = `<section class="builds"><div class="eyebrow">Compatibility check</div><h2>2026 site build</h2>
<div class="result"><span>v33 <em>Published</em></span><b>${ic("check", 15)} Passed</b></div><div class="result"><span>v34 <em>Draft</em></span><b class="blocked">${ic("x", 15)} Blocked</b></div>
<p>The generator treats the changelog’s <code>commit</code> field as a list. The draft build stops before it can render the site.</p>
<a class="btn" href="plan.html">Open 2026 plan ${ic("right")}</a></section>`;
const sources = panel(
  "sources",
  "Source snapshot",
  `<div class="surface summary-list">${join(
    [
      ["Published", manifest, a.live],
      ["Rules draft", fed + "rules-tmp/commit/" + a.draft, short(a.draft)],
      ["2026 main", fed + "2026/commit/" + a.site, short(a.site)],
      ["Baseline", fed + "rules/commit/" + a.base, short(a.base)],
    ],
    ([label, url, value]) => `<div>${label}${ext(url, value)}</div>`,
  )}<p>${link("evidence.html#method", "Method and coverage")}</p></div>`,
);
const history = existsSync("data/history.json")
  ? readJSON("data/history.json")
  : [];
const last = history.at(-1);
const since = last
  ? panel(
      "since",
      "Since the previous review",
      `<div class="surface aside-text">Compared with ${date(last.reviewed)} · ${last.changes.length} changed inputs and linked reviews. ${ext(repo + "/blob/main/data/history.json", "Change index")}</div>`,
    )
  : "";
const jobs = join(
  work,
  ([n, title, body]) =>
    `<article><h3>${esc(title)}</h3><p>${esc(body)}</p>${issue("rules", n)}</article>`,
);
const gaps = join(findings, ([id, t, d, r]) =>
  accordion(id, t, "", `<p>${esc(d)}</p>${wrap(sourceLine(r))}`, ""),
);
page(
  "index",
  banner +
    stats +
    since +
    `<div class="columns"><div>
${panel("changes", "What changed", `<div class="surface">${cards}</div>`, link("evidence.html", "Explore evidence"))}
${panel("next", "Outstanding rules work", `<div class="jobs">${jobs}</div>`)}
${panel("gaps", "Other review findings", `<div class="surface compact">${gaps}</div>`)}
${panel("community", "Community questions", `<p>Ranked by impact, recurrence and evidence. Responses in discussions and meetings are commentary. A reply can clarify a question while the underlying documentation gap remains.</p><div class="surface compact">${community}</div>`, link("evidence.html?type=Community", "Sources"))}
</div><aside>${builds}
${panel("companion", "2026 priorities", `<div class="surface aside-text"><ol><li>Fix release parsing and keep the draft isolated from publication.</li><li>Adapt profile selection, links, ordering and deadlines.</li><li>Verify the full site against both revisions.</li></ol><p>The Class A branch was merged in ${ext(fed + "2026/pull/177", "#177")}. Both visible branches still pin v33. CI fetches the rules main branch separately.</p>${link("plan.html#compatibility", "All compatibility checks")}</div>`)}
${panel("copy", "Narrative review", `<div class="surface aside-text"><strong>${editorial.length} recommendations</strong><p>Fix two stale IDs and the assessment timing language now. Hold draft-dependent edits until release.</p>${link("editorial.html", "Review proposed edits")}</div>`)}
${sources}</aside></div>`,
);

const md = readFileSync("data/plan.md", "utf8").replace(
  /\{\{(\w+)\}\}/g,
  (_, k) => a[k],
);
output("2026-plan.md", md);
const sections = md.match(/^## .*$/gm).map((x) => x.slice(3));
let step = 0;
const html = marked
  .parse(md.replace(/^# .+\n/, ""))
  .replace(/<h2>/g, () => `<h2 id="step-${++step}">`);
const checks = panel(
  "compatibility",
  "Compatibility findings",
  `<div class="surface compact">${join(compatibility, ([title, state, body, loc, n], i) => accordion("check-" + n + "-" + i, title, "", `<p>${esc(body)}</p>${wrap(ext(site("tools/scripts/" + loc), loc.split("#")[0]) + link("#step-" + n, "Step " + n))}`, tag(state, state === "Supported" ? "ok" : state === "Incompatible" ? "bad" : "warn")))}</div>`,
);
page(
  "plan",
  intro(
    "Maintenance only",
    "2026 implementation plan",
    "A nine-step handoff for Codex in a local copy of FedRAMP/2026. Keep human-written pages untouched and verify both versions.",
  ) +
    `<div class="actions"><div class="tabs" hidden><button data-view="formatted" aria-pressed="true">Formatted</button><button data-view="raw" aria-pressed="false">Markdown</button></div><div><button id="copy" class="btn" hidden>${ic("copy")} Copy all</button><a class="btn outline" href="2026-plan.md" download>${ic("download")} Download .md</a></div></div>
<div class="plan-grid"><div><article id="formatted" class="surface prose">${html}</article><div id="raw" hidden><label for="markdown">Complete Markdown</label><textarea readonly id="markdown" spellcheck="false">${esc(md)}</textarea></div>${checks}</div><aside class="outline-nav"><div class="eyebrow">On this page</div>${join(sections, (name, i) => `<a href="#step-${i + 1}">${esc(name)}</a>`)}<a href="#compatibility">Compatibility findings</a></aside></div>`,
);
const controls = (types, states, placeholder) =>
  `<div class="filters" hidden><label>${ic("search")}<input type="search" placeholder="${placeholder}" aria-label="Search"></label>${join([types, states], (values, i) => `<select id="${i ? "state" : "type"}" aria-label="${i ? "Status" : "Category"}">${join(values, (s, j) => `<option value="${j ? esc(s) : ""}">${esc(s)}</option>`)}</select>`)}<button id="reset">Reset</button><output aria-live="polite"></output></div>`;
const listItem = (id, type, state, body) =>
  `<article class="entry" id="${esc(id)}" data-type="${esc(type)}" data-state="${esc(state)}">${body}</article>`;
const edits = join(
  editorial,
  ([id, timing, prio, path, line, title, desc, proposal, ids, n, topic], i) =>
    listItem(
      id,
      timing,
      prio,
      `<div class="entry-top">${tag(timing, timing === "Now" ? "ok" : "")} ${tag(prio + " priority", prio === "High" ? "warn" : "")}<a class="anchor" href="#${id}" aria-label="Link to recommendation ${i + 1}">#${i + 1}</a></div>
<h2>${esc(title)}</h2>${ext(site("content/" + path + "#L" + line), path + " · line " + line)}
<p>${esc(desc)}</p><div class="proposal"><b>Proposed edit</b><p>${esc(proposal)}</p></div>${wrap(sourceLine(ids) + (n ? issue("2026", n) : "") + (topic ? link("./#topic-" + topic, "Community context") : ""))}`,
    ),
);
page(
  "editorial",
  intro(
    "For human review",
    "Editorial recommendations",
    `${editorial.length} proposed edits across ${new Set(editorial.map((e) => e[3])).size} pages. All ${Object.keys(a.pages).length} narrative pages were screened. These suggestions are separate from the Codex plan.`,
  ) +
    controls(
      ["All timing", "Now", "With v34", "Decision needed"],
      ["All priorities", "High", "Medium"],
      "Search pages, rules or proposals",
    ) +
    `<div class="edits">${edits}</div>`,
);
const grouped = new Map();
function add(type, id, state, body) {
  if (!grouped.has(type)) grouped.set(type, []);
  grouped.get(type).push(listItem(id, type, state, body));
}
const row = (id, heading, body, refs = "", badge = "") =>
  `<div class="rowtop"><h3><a href="#${esc(id)}">${esc(heading)}</a></h3>${badge}</div>${body}${wrap(refs)}`;
for (const t of a.issues) {
  const id = t.repo + "-" + t.n,
    state = t.state === "closed" ? "Closed" : "Open";
  add(
    t.repo === "2026" ? "Site" : "Rules",
    id,
    state,
    row(
      id,
      t.repo + " #" + t.n + " · " + t.title,
      `<p>${esc(ticketNotes[t.repo + "#" + t.n])}</p>`,
      issue(t.repo, t.n) +
        join(t.commits, (s) => `<a href="#commit-${s}">${short(s)}</a>`) +
        (t.logged ? ext(draft("CHANGELOG.yml"), "Changelog") : ""),
      tag(state, state === "Closed" ? "ok" : "warn"),
    ),
  );
}
for (const { name, sha, pin, pr, merged, state, ahead, behind } of a.branches) {
  const id = "branch-" + sha;
  add(
    "Branches",
    id,
    state,
    row(
      id,
      "2026 / " + name,
      `<p>Rules pin ${short(pin)}. ${merged ? "Merged " + date(merged) + ". The compare view counts commits from the earlier history." : state === "main" ? "Local source pin. CI synchronizes upstream rules main before building." : esc(ahead) + " ahead, " + esc(behind) + " behind."}</p>`,
      ext(fed + "2026/tree/" + sha, short(sha)) +
        (pr ? ext(fed + "2026/pull/" + pr, "PR #" + pr) : ""),
      tag(state),
    ),
  );
}
for (const [name, p] of Object.entries(a.profiles)) {
  add(
    "Profiles",
    name,
    "Changed",
    row(
      name,
      name + " · " + p.from + " → " + p.to + " records",
      `<p>${p.changed} shared records changed, including metadata. Added ${p.added.length}, removed ${p.removed.length}.</p><div class="refs">Added ${sourceLine(p.added.join(" "))}</div>`,
      "Removed " + sourceLine(p.removed.join(" ")),
    ),
  );
}
for (const [id, title, status, q, response, ids, links] of topics) {
  const key = "community-" + id;
  add(
    "Community",
    key,
    status,
    row(
      key,
      title,
      `<p>${esc(q)}</p>`,
      link("./#topic-" + id, "Read response and " + links.length + " sources") +
        sourceLine(ids),
      tag(status),
    ),
  );
}
const log = Object.entries(a.log)
  .filter(([k]) => k !== "commit")
  .flatMap(([k, ls]) => ls.map((s) => [k, s]));
for (const [i, [category, s]] of log.entries()) {
  const id = "log-" + i;
  const clean = s
    .replace(/\[([^\]]+)\]\(https:[^)]+\)/g, "$1")
    .replace(/\*\*|`/g, "");
  add(
    "Changelog",
    id,
    category,
    row(
      id,
      "Draft " + category + " · " + (i + 1),
      `<p>${esc(clean)}</p>`,
      ext(draft("CHANGELOG.yml"), "Source") +
        join(
          [
            ...new Set(clean.match(/\b[A-Z]{3}-[A-Z]{3}-[A-Z]{3}\b/g) ?? []),
          ].filter((x) => a.paths[x]),
          (s) => sourceLine(s),
        ),
    ),
  );
}
for (const [id, path] of Object.entries(a.paths).sort()) {
  const c = a.changes.find((x) => x.id === id);
  const label = c?.state ?? "Unchanged";
  const linkTo = (r, sha) => {
    const line = a.locations[id]?.[r === "rules" ? "base" : "draft"];
    return ext(
      source(
        r,
        sha,
        "fedramp-consolidated-rules.json" + (line ? "#L" + line : ""),
      ),
      r === "rules" ? "v33" : "Draft",
    );
  };
  const delta = c?.details
    ? "<details><summary>Inspect changed values" +
      ic("down") +
      "</summary>" +
      join(
        Object.entries(c.details).filter(
          ([, fields]) => Object.keys(fields).length,
        ),
        ([side, fields]) =>
          "<strong>" +
          (side === "before" ? "v33" : "Draft") +
          "</strong><pre>" +
          esc(JSON.stringify(fields, null, 2)) +
          "</pre>",
      ) +
      "</details>"
    : "";
  if (!c && !JSON.stringify([topics, editorial, themes, findings]).includes(id))
    continue;
  add(
    "Records",
    id,
    label,
    row(
      id,
      id + (c ? " · " + c.name : ""),
      `<code>${esc(path)}</code>${delta}${c ? `<p>${c.was && label === "Changed" ? "Previously " + esc(c.was) + ". " : ""}${label === "Changed" ? "Fields" : "Record fields"} · ${esc(c.fields.join(", "))}${c.designation ? " · " + esc(c.designation) : ""}</p>` : ""}`,
      (label !== "Removed" ? linkTo("rules-tmp", a.draft) : "") +
        (label !== "Added" ? linkTo("rules", a.base) : "") +
        join(
          topics.filter((t) => t[5].split(" ").includes(id)),
          (t) => link("./#topic-" + t[0], "Community"),
        ) +
        join(
          editorial.filter((t) => t[8].split(" ").includes(id)),
          (t) => link("editorial.html#" + t[0], t[5]),
        ),
      tag(label),
    ),
  );
}
for (const t of a.meta) {
  const id = "metadata-" + t.id;
  add(
    "Metadata",
    id,
    t.state,
    row(
      id,
      t.id,
      `<p>${esc(t.fields.join(", "))}</p>`,
      ext(draft("fedramp-consolidated-rules.json"), "Draft dataset"),
      tag(t.state),
    ),
  );
}
add(
  "Pilot",
  "pilot",
  "Added",
  row(
    "pilot",
    "20xP4.v" + a.pilot.version + " · participant overlay",
    `<p>Only for confirmed participants. 20x D and A-130 G. ${a.pilot.ids.length} overlay records, counted separately from consolidated changes.</p><p>${esc(a.pilot.ids.join(", "))}</p>`,
    ext(draft("20x-phase4-pilot-rules.json"), "Pilot source"),
  ),
);
for (const c of [...a.range.commits].reverse()) {
  const id = "commit-" + c.sha;
  add(
    "Commits",
    id,
    "",
    row(
      id,
      c.message,
      "",
      ext(fed + "rules-tmp/commit/" + c.sha, short(c.sha)) +
        " " +
        date(c.date) +
        join(
          a.issues.filter((t) => t.commits.includes(c.sha)),
          (t) => `<a href="#rules-${t.n}">rules #${t.n}</a>`,
        ),
    ),
  );
}
for (const f of a.range.files) {
  const id = "file-" + encodeURIComponent(f.path).replaceAll("%", "-");
  add(
    "Files",
    id,
    f.status,
    row(
      id,
      f.path,
      "",
      ext(
        f.status === "removed"
          ? source("rules", a.base, f.path)
          : draft(f.path),
        "Source",
      ),
      tag(f.status),
    ),
  );
}
for (const [path, p] of Object.entries(a.pages)) {
  const id = "page-" + path.replaceAll("/", "-");
  add(
    "Narrative",
    id,
    p.flags.length ? "Flagged" : "Screened",
    row(
      id,
      p.title,
      `<p>${p.ids.length} distinct triplet IDs · ${p.forces} uppercase force words. ${p.flags.length ? "Absent from draft, including historical citations: " + esc(p.flags.map(([i, l]) => i + " L" + l).join(", ")) : ""}</p>`,
      ext(site("content/" + path), path) +
        join(
          editorial.filter((t) => t[3] === path),
          (t) => link("editorial.html#" + t[0], t[5]),
        ),
    ),
  );
}
const method = `<details class="surface method" id="method"><summary><strong>Method and coverage</strong>${ic("down")}</summary><div class="prose">
<p>Reviewed ${date(a.reviewed)}. Compare ${ext(fed + "rules/tree/" + a.base, "CR26.v33")} to ${ext(fed + "rules-tmp/tree/" + a.draft, "rules-tmp main")}. The ${ext(fed + "rules-tmp/releases/tag/" + a.test.tag, "fork test release")} is older. The ${ext(manifest, "published manifest")} reported ${esc(a.live)}. The site revision is ${ext(fed + "2026/tree/" + a.site, short(a.site))}.</p>
<p>${a.range.files.length} files and ${a.range.ahead} commits. Of the ${a.changes.length} record changes, ${a.changes.filter((c) => c.state === "Added").length} are additions, ${a.changes.filter((c) => c.state === "Removed").length} are removals and ${a.changes.filter((c) => c.state === "Changed").length} are edits. Record counts include changes to definitions, process rules, indicators and controls, including field and history changes. IDs added or removed count separately even for a rename. Parent metadata and pilot entries have separate lists. Unchanged records appear only when cited. Open and recently closed issues are reconciled against commits, changed source references and the changelog.</p>
<p>Draft validation completed 29 checks on each input with zero findings. Offline runs used Bun 1.5.0, Python 3.15.3 and Zensical 0.1.8. ${link("plan.html#compatibility", "See build results")}</p>
<p>FedRAMP MCP search since ${date(a.coverage.from)}. ${a.messages.length} records screened, including ${a.messages.filter((v) => v.source === "youtube").length} meeting exchanges. Top concerns use linked examples. Search includes replies and page headers, so counts do not represent independent questions. Verified resolved corrections were excluded by default. Imports are manual, keyword coverage is partial, and automated Q&amp;A detection can miss exchanges. Meeting dates here use upload dates. Transcript excerpts were checked, without independent video review.</p>
<ul>${join(Object.entries(a.coverage.sources), ([k, v]) => `<li>${k} · ${esc(v.state)} · last complete ${esc(v.last_complete?.slice(0, 16).replace("T", " "))} UTC · ${v.gaps.length} reported gaps</li>`)}</ul>
<p>All ${Object.keys(a.pages).length} narrative Markdown files were screened for identifiers, requirement language and related topics. Source flags are leads, especially in historical material. Editorial judgments and suggested changes are separate from the mechanical comparison. ${ext(repo, "Review workflow")}</p></div></details>`;
page(
  "evidence",
  intro(
    "Source index",
    "Evidence explorer",
    "Trace a finding to a rule, issue, commit, narrative page or community discussion.",
  ) +
    method +
    controls(
      ["All categories", ...grouped.keys()],
      [
        "All statuses",
        "Modified",
        "Open",
        "Closed",
        "Added",
        "Removed",
        "Changed",
        "Unchanged",
        "Flagged",
        "Screened",
        "Partial",
        "Draft response",
        "Context",
        "Clarified in discussion",
      ],
      "Search IDs, files or keywords",
    ) +
    join(
      [...grouped],
      ([name, items]) =>
        `<section class="e-group" id="group-${name}"><h2>${name} <span>${items.length}</span></h2><div class="surface">${items.join("")}</div></section>`,
    ),
);
