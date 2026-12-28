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
  releaseHeadings,
  recordNotes,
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
<title>${title} · v34 Audit</title><meta name="description" content="What FedRAMP proposes to change in v34, how it differs from v33 and what those changes mean for the 2026 website."><link rel="icon" href="mark.svg"><link rel="stylesheet" href="style.css"><script src="app.js" defer></script></head>
<body><a class="skip" href="#main">Skip to content</a>
<header><div class="frame bar"><a class="logo" href="./"><img width="36" height="36" src="mark.svg" alt="">v34 Audit</a><nav aria-label="Main">${join(nav, ([id, label]) => `<a href="${id === "index" ? "./" : id + ".html"}" ${key === id ? 'aria-current="page"' : ""}>${label}</a>`)}</nav>
<div class="tools"><a aria-label="Project on GitHub" title="Project on GitHub" href="${repo}"><svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .9a11.4 11.4 0 0 0-3.6 22.2c.57.1.78-.25.78-.55v-2.14c-3.18.68-3.85-1.35-3.85-1.35-.52-1.31-1.27-1.66-1.27-1.66-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.34.95.11-.74.4-1.25.73-1.54-2.53-.29-5.2-1.27-5.2-5.65 0-1.25.45-2.27 1.18-3.07-.12-.29-.51-1.46.11-3.03 0 0 .96-.31 3.13 1.17a10.9 10.9 0 0 1 5.7 0c2.18-1.48 3.14-1.17 3.14-1.17.62 1.57.23 2.74.11 3.03.74.8 1.18 1.82 1.18 3.07 0 4.4-2.67 5.36-5.22 5.64.41.36.78 1.04.78 2.12v3.15c0 .31.21.66.79.55A11.4 11.4 0 0 0 12 .9Z"/></svg></a><button hidden id="theme" aria-label="Switch color theme" title="Switch color theme">${ic("sun", 20)}${ic("moon", 20)}</button></div></div></header>
<main id="main" class="frame">${body}</main>
<footer><div class="frame"><div><b>v34 Audit</b> · Independent research on <a href="https://px8.org/">px8.org</a><p>This independent review used AI. FedRAMP may change the draft. Check ${ext(manifest, "FedRAMP’s list of published files")} for the current version.</p></div><a href="#main">Back to top ↑</a></div></footer></body></html>`,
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
const paragraphs = (s) => join(s.split("\n\n"), (p) => `<p>${esc(p)}</p>`);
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
        `<p>${esc(question)}</p><p><b>What would help</b></p><p>${esc(action)}</p>${wrap(sourceLine(ids))}${wrap(refs)}`,
      num(i),
    );
  },
);
const stats = `<div class="metrics">${metric(a.range.ahead, "Commits reviewed", "commit", "evidence.html?type=Commits")}${metric(a.changes.length, "Records affected", "file", "evidence.html?type=Records&state=Modified")}${metric(open("rules"), "Open rules issues", "issue", "evidence.html?type=Rules&state=Open")}${metric(open("2026"), "Open site issues", "web", "evidence.html?type=Site&state=Open")}</div>`;
const cards = join(themes, ([id, title, sub, body, ids, issues], i) =>
  accordion(
    "change-" + id,
    title,
    sub,
    `${paragraphs(body)}${wrap(sourceLine(ids) + join(issues.split(" ").filter(Boolean), (n) => issue("rules", n)))}`,
    num(i),
  ),
);
const countRecords = (state) =>
  a.changes.filter((c) => c.state === state).length;
const historyOnly = a.changes.filter(
  (c) =>
    c.state === "Changed" && c.fields.length === 1 && c.fields[0] === "updated",
).length;
const banner = `<div class="hero"><div><div class="eyebrow">FedRAMP rules <span class="draft">v34 is a draft</span></div><h1>What changes in v34?</h1><p>FedRAMP proposes to combine five rules about public service listings and set a deadline for new Rev5 applications. We tested whether the 2026 website could show those changes. It generated the pages with the published rules, <b>v33</b>, but stopped when it tried to read the <b>v34</b> release notes.</p><div class="stamp">${ic("time", 15)} Reviewed ${date(a.reviewed)} <span>·</span> Independent review</div></div><img src="stack.svg" alt="" width="362" height="188"></div>`;
const builds = `<section class="builds"><div class="eyebrow">Local test</div><h2>Can the 2026 site use v34?</h2>
<div class="result"><span>v33 <em>Published</em></span><b>${ic("check", 15)} Passed</b></div><div class="result"><span>v34 <em>Draft</em></span><b class="blocked">${ic("x", 15)} Blocked</b></div>
<p>The draft includes a field called <code>commit</code> that identifies one revision. The website expects a list of release notes in its place. That mismatch stopped our local preview. The public site continued to serve v33.</p>
<a class="btn" href="plan.html">See how to fix the build ${ic("right")}</a></section>`;
const sources = panel(
  "sources",
  "Versions we compared",
  `<div class="surface summary-list">${join(
    [
      ["Public download", manifest, a.live],
      ["Rules draft", fed + "rules-tmp/commit/" + a.draft, short(a.draft)],
      ["Website code", fed + "2026/commit/" + a.site, short(a.site)],
      ["v33 source", fed + "rules/commit/" + a.base, short(a.base)],
    ],
    ([label, url, value]) => `<div>${label}${ext(url, value)}</div>`,
  )}<p>${link("evidence.html#method", "How we checked the sources")}</p></div>`,
);
const history = existsSync("data/history.json")
  ? readJSON("data/history.json")
  : [];
const last = history.at(-1);
const since = last
  ? panel(
      "since",
      "Since the previous review",
      `<div class="surface aside-text">Since ${date(last.reviewed)}, we identified ${last.changes.length} changes to the sources and associated reviews. ${ext(repo + "/blob/main/data/history.json", "See the changes")}</div>`,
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
${panel("changes", "How the draft affects providers", `<p>The ${a.changes.length} records include definitions and guidance as well as rules. The draft adds ${countRecords("Added")} records, removes ${countRecords("Removed")} and edits ${countRecords("Changed")}. In ${historyOnly} of those edits, only the <a href="evidence.html#AFC-FRP-RQA">record’s history</a> changed. Open a question for an example and links to the rules.</p><div class="surface">${cards}</div>`, link("evidence.html?type=Records&state=Modified", "Compare records"))}
${panel("next", "Questions the rules team still needs to settle", `<p>These four issues were still open when we checked the draft. Each link goes to the discussion in the rules repository.</p><div class="jobs">${jobs}</div>`)}
${panel("gaps", "What to check before release", `<p>We also compared the rules with the release notes and the test download. These differences didn’t all show up in the open issues.</p><div class="surface compact">${gaps}</div>`)}
${panel("community", "What people are asking", `<p>We grouped related comments and meeting questions. We put the ones most likely to affect someone’s next decision first, weighing how often they came up and what the sources showed. A reply can clarify a rule, but only FedRAMP can change it.</p><div class="surface compact">${community}</div>`, link("evidence.html?type=Community", "See discussions"))}
</div><aside>${builds}
${panel("companion", "What the website needs", `<div class="surface aside-text"><p>We found two branches of the website code. Both point to v33. The team <a href="evidence.html?type=Branches">already merged the Class A changes</a> in ${ext(fed + "2026/pull/177", "#177")}. The automated build fetches the latest rules separately, so we also checked which version the public site offers.</p><ol><li>Teach the site to read the new release notes and label draft previews.</li><li>Check who sees each rule, in what order and with which deadlines and links.</li><li>Build the entire site with each version and check the finished pages.</li></ol>${link("plan.html#compatibility", "Read the test results")}</div>`)}
${panel("copy", "What editors can fix now", `<div class="surface aside-text"><strong>${editorial.length} suggested edits</strong><p>Two examples already point readers to the wrong rules. The deadline guide also tells providers to use an assessment’s end date where the Rev5 table uses its start. Editors can address those problems while v34 is still a draft.</p>${link("editorial.html", "Review the wording")}</div>`)}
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
  "What happened in each test",
  `<div class="surface compact">${join(compatibility, ([title, state, body, loc, n], i) => accordion("check-" + n + "-" + i, title, "", `<p>${esc(body)}</p>${wrap(ext(site("tools/scripts/" + loc), loc.split("#")[0]) + link("#step-" + n, "Step " + n))}`, tag(state, state === "Supported" ? "ok" : state === "Incompatible" ? "bad" : "warn")))}</div>`,
);
page(
  "plan",
  intro(
    "For website maintainers",
    "2026 website plan",
    'Give these nine steps to Codex in a local copy of FedRAMP/2026. They cover the code that builds the site and its downloads. The <a href="#compatibility">test results</a> explain why each change matters. Editors can review <a href="editorial.html">proposed wording</a> separately.',
  ) +
    `<div class="actions"><div class="tabs" hidden><button data-view="formatted" aria-pressed="true">Formatted</button><button data-view="raw" aria-pressed="false">Markdown</button></div><div><button id="copy" class="btn" hidden>${ic("copy")} Copy plan</button><a class="btn outline" href="2026-plan.md" download>${ic("download")} Download .md</a></div></div>
<div class="plan-grid"><div><article id="formatted" class="surface prose">${html}</article><div id="raw" hidden><label for="markdown">Select and copy the full plan in Markdown</label><textarea readonly id="markdown" spellcheck="false">${esc(md)}</textarea></div>${checks}</div><aside class="outline-nav"><div class="eyebrow">On this page</div>${join(sections, (name, i) => `<a href="#step-${i + 1}">${esc(name)}</a>`)}<a href="#compatibility">Test results</a></aside></div>`,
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
<p>${esc(desc)}</p><div class="proposal"><b>How to revise it</b><p>${esc(proposal)}</p></div>${wrap(sourceLine(ids) + (n ? issue("2026", n) : "") + (topic ? link("./#topic-" + topic, "Why readers asked") : ""))}`,
    ),
);
page(
  "editorial",
  intro(
    "For editors",
    "Suggested edits to the 2026 guides",
    `We checked ${Object.keys(a.pages).length} pages of FedRAMP guidance against the published rules and the draft. We suggest ${editorial.length} edits across ${new Set(editorial.map((e) => e[3])).size} pages. Follow a file link to read the original passage. All edits here are proposals.`,
  ) +
    `<section><p><b>Now</b> covers problems readers face under v33. <b>With v34</b> means the edit depends on the draft becoming official. <b>Decision needed</b> means the rules team still has a question to settle. Start with high-priority items where readers could miss a deadline or follow the wrong rule.</p></section>` +
    controls(
      ["When to edit", "Now", "With v34", "Decision needed"],
      ["All priorities", "High", "Medium"],
      "Find a page, rule or phrase",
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
      `<p>This branch points to rules revision ${short(pin)}${pin === a.base ? " (v33)" : ""}. ${merged ? "The website team merged this work on " + date(merged) + ". GitHub still shows a separate branch because it compares the earlier commits." : state === "main" ? "The automated build also fetches the main branch of the rules repository. We checked the public download list to confirm what readers get." : "Compared with main, this branch has " + esc(ahead) + " commits of its own and lacks " + esc(behind) + " commits."}</p>`,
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
      name.replace("rev5", "Rev5").replace("-", " Class "),
      `<p>${p.from === p.to ? "Both versions have " + p.from + " records, but the list changed." : "This profile goes from " + p.from + " records in v33 to " + p.to + " in the draft."} The draft adds ${p.added.length} IDs and removes ${p.removed.length}. Edits to ${p.changed} records present in both versions include changes to links and history.</p><div class="refs">Added in v34 ${sourceLine(p.added.join(" "))}</div>`,
      "Removed in v34 " + sourceLine(p.removed.join(" ")),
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
      link(
        "./#topic-" + id,
        "See our suggestion and " +
          links.length +
          (links.length === 1 ? " source" : " sources"),
      ) + sourceLine(ids),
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
      Object.entries(releaseHeadings).find(([start]) =>
        s.startsWith(start),
      )?.[1] ?? "Draft " + category + " change " + (i + 1),
      `<p><b>Draft release notes (${esc(category)})</b></p><p>${esc(clean)}</p>`,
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
const fields = {
  name: "name",
  statement: "rule text",
  force: "strength of the requirement",
  affects: "who the rule covers",
  alts: "alternative terms",
  artifacts: "supporting evidence",
  definition: "definition",
  common: "treatment of common words",
  designation: "rule label",
  administrative_actions: "actions FedRAMP may take",
  corrective_actions: "former field for corrective actions",
  following_information: "information to provide",
  guidance: "guidance",
  ignore_in_terms: "old glossary filter",
  do_not_link: "old link filter",
  notes: "list of notes",
  note: "single note",
  notification: "notifications",
  related: "links to other rules",
  terms: "glossary links",
  tag: "category",
  term: "term",
  schema: "file format",
  timeframe_num: "duration",
  timeframe_type: "unit of time",
  updated: "edit history",
  varies_by_class: "class exceptions",
  short_name: "short name",
  status: "status",
  effective: "effective dates",
  subsets: "groups of rules",
  web_name: "website name",
  purpose: "purpose",
  "20x": "20x details",
  rev5: "Rev5 details",
  last_updated: "last update",
  adopt_by: "release adoption date",
  id: "identifier",
};
const describeFields = (list) =>
  new Intl.ListFormat("en-US").format(list.map((k) => fields[k] ?? k));
function explainRecord(c) {
  if (!c)
    return "We cite this record for context. Its own fields are the same in both versions.";
  if (c.state === "Removed")
    return ![
      "AFC-FRP-COR",
      "CCM-OCR-NRD",
      "CCM-QTR-NRD",
      "CDS-CSO-PUB",
      "CDS-CSO-SVC",
      "MKT-CSO-MLR",
    ].includes(c.id)
      ? "This ID no longer appears in the draft."
      : c.id === "AFC-FRP-COR"
        ? 'The draft replaces this ID with <a href="#AFC-FRP-AOR">Explain Administrative Actions</a>.'
        : 'The draft folds this rule into the Marketplace listing. See <a href="#MKT-CSO-PMI">Public Marketplace Information</a> for the combined requirements.';
  if (c.state === "Added") {
    if (c.id === "MKT-CSO-PMI")
      return 'This rule brings together five earlier entries about a provider’s public listing. <a href="./#change-marketplace">See what moved</a>.';
    if (c.id === "AFC-FRP-AOR")
      return 'This replaces <a href="#AFC-FRP-COR">Explain Corrective Actions</a>. It describes what FedRAMP will do if a recipient fails to act.';
    if (["FRD-BAR", "FRD-DVR"].includes(c.id))
      return 'This new definition explains a label that appears on individual rules. <a href="./#change-designations">Read what it means for evidence</a>.';
    if (!c.id.startsWith("ECR-")) return "This ID first appears in the draft.";
    return 'This is one of six new rules about deadlines and enforcement. <a href="./#change-enforcement">Compare the dates and conditions</a>.';
  }
  const label =
    c.designation === "BAR"
      ? "Basic Administrative Rule"
      : c.designation === "DVR"
        ? "Directly Verifiable Rule"
        : "";
  const sentences = [];
  if (c.was)
    sentences.push(
      "The name in v33 was “" + esc(c.was) + ".” The rule keeps its ID.",
    );
  const has = (k) => c.fields.includes(k);
  if (recordNotes[c.id]) sentences.push(esc(recordNotes[c.id]));
  else if (has("administrative_actions"))
    sentences.push(
      "The draft calls these administrative actions. The text describing what FedRAMP can do stays the same.",
    );
  else if (has("common"))
    sentences.push(
      "The dictionary still includes this term. The site can use a single field to decide whether to link it automatically.",
    );
  else if (has("timeframe_num"))
    sentences.push(
      "Software can now read the duration directly. The rule already stated that time limit in words.",
    );
  else if (has("note") && has("notes"))
    sentences.push(
      "The same note now appears in a list so the file can accommodate more than one.",
    );
  if (label)
    sentences.push(
      "The draft classifies this as a " + label + " (" + c.designation + ").",
    );
  if (!sentences.length) {
    if (c.fields.length === 1 && has("updated"))
      return "Only the edit history changed within this record.";
    if (c.fields.every((k) => ["related", "terms", "updated"].includes(k)))
      return 'The wording stays the same. The draft updates the history and moves cross-references to a <a href="./#change-data">separate download</a>.';
    return "The draft changes the " + esc(describeFields(c.fields)) + ".";
  }
  return sentences.join(" ");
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
    ? "<details><summary>Compare the source text" +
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
      id + (c && c.name !== id ? " · " + c.name : ""),
      `<p>${explainRecord(c)}</p>${delta}<p>Location in the rules file</p><code>${esc(path)}</code>${c ? `<p>${label === "Changed" ? "Fields that changed" : "Fields in this record"}</p><code>${esc(c.fields.join(", "))}</code>` : ""}`,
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
      t.name && t.name !== t.id ? t.id + " · " + t.name : t.id,
      `<p>${t.state === "Added" ? "This new group includes" : "The draft changes the"} ${esc(describeFields(t.fields))}.</p><code>${esc(t.fields.join(", "))}</code>`,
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
    "20xP4.v" + a.pilot.version + " · Phase 4 pilot",
    `<p>This separate file covers 20x Class D and A-130 G for confirmed participants. We excluded its ${a.pilot.ids.length} records from the comparison of the main rules.</p><p>${esc(a.pilot.ids.join(", "))}</p>`,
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
      `<p>We found ${p.ids.length} distinct rule ${p.ids.length === 1 ? "ID" : "IDs"} and ${p.forces} ${p.forces === 1 ? "use" : "uses"} of capitalized words such as MUST or SHOULD.${p.flags.length ? " Check the following references against the date of the passage. The draft no longer includes " + esc(new Intl.ListFormat("en").format(p.flags.map(([i, l]) => i + " on line " + l))) + "." : ""}</p>`,
      ext(site("content/" + path), path) +
        join(
          editorial.filter((t) => t[3] === path),
          (t) => link("editorial.html#" + t[0], t[5]),
        ),
    ),
  );
}
const sourceNames = {
  community: "Community discussions",
  commentary: "Comments on the website",
  vdr_discussions: "Vulnerability reporting discussions",
  youtube: "Meeting questions and answers",
};
const method = `<details class="surface method" id="method"><summary><strong>How we checked the sources and what we could have missed</strong>${ic("down")}</summary><div class="prose">
<h3>Which versions did we use?</h3>
<p>On ${date(a.reviewed)}, ${ext(manifest, "FedRAMP’s download list")} identified ${esc(a.live)} as the published version. We compared ${ext(fed + "rules/tree/" + a.base, "that version’s rules")} with ${ext(fed + "rules-tmp/tree/" + a.draft, "the working draft in rules-tmp")}. The ${ext(fed + "rules-tmp/releases/tag/" + a.test.tag, "test download")} carries the v34 name but predates the last 17 commits we reviewed.</p>
<h3>What counts as a change?</h3>
<p>Across ${a.range.ahead} commits, ${a.range.files.length} files changed. We compared records by ID and found ${countRecords("Added")} new IDs, ${countRecords("Removed")} that disappeared and ${countRecords("Changed")} with different fields. A replacement ID counts twice, once for each version. For example, <a href="#AFC-FRP-COR">Explain Corrective Actions</a> became <a href="#AFC-FRP-AOR">Explain Administrative Actions</a>.</p>
<p>Definitions, indicators, guidance, rules and even edits to links and history count. A whole group’s settings can also affect who sees an unchanged rule. We list these under <a href="?type=Metadata">Metadata</a>. Pilot entries have their own list. We show unchanged records only where another finding cites them.</p>
<h3>How did we check the website?</h3>
<p>The main draft file and the pilot file each passed 29 checks. To see whether the website could use the main draft, we tested ${ext(fed + "2026/tree/" + a.site, "the same website revision")} with the published rules and then the draft. We used Bun 1.5.0, Python 3.15.3 and Zensical 0.1.8 locally. ${link("plan.html#compatibility", "Read the results")}</p>
<p>We followed issue references in the files, commits and changelog, then compared open and closed issues with the draft. We also screened all ${Object.keys(a.pages).length} hand-written Markdown pages for rule IDs, requirement language and related topics. The <a href="editorial.html">editorial review</a> explains which passages we recommend changing and why.</p>
<h3>Whose questions did we find?</h3>
<p>We searched the FedRAMP MCP server for items since ${date(a.coverage.from)}. The ${a.messages.length} results include replies, headings and ${a.messages.filter((v) => v.source === "youtube").length} meeting exchanges. They don’t represent ${a.messages.length} separate questions. The search normally excludes corrections already verified as resolved.</p>
<p>The server relies on manual imports. Keyword searches and automated scans of meeting transcripts can miss questions. We checked transcript excerpts without reviewing the videos independently. Meeting links show upload dates. Here’s when the server last finished importing each source, in UTC.</p>
<ul>${join(Object.entries(a.coverage.sources), ([k, v]) => `<li>${esc(sourceNames[k] ?? k)} (${a.messages.filter((m) => m.source === k).length} results) · ${esc(v.last_complete?.slice(0, 16).replace("T", " "))} · ${v.state === "ok" && !v.gaps.length ? "No gaps reported" : esc(v.state) + " · " + v.gaps.length + " gaps reported"}</li>`)}</ul>
<p>${ext(repo, "Read the instructions for repeating this review")}</p></div></details>`;
const groupIntro = {
  Rules:
    "These issues track proposed changes to the rules. A closed issue can still leave work for the website. Follow the short revision numbers to see the changes connected to each issue.",
  Site: "These issues belong to the 2026 website. Each note describes what the site already does or where readers may have trouble.",
  Branches:
    "A branch is a separate line of work. We checked whether either visible branch of the website already included the proposed changes.",
  Profiles:
    "A profile lists rules for a provider’s certification type and class. Compare the IDs as well as the totals. In 20x Class A, four rules enter the list and four leave, so the total stays at 117.",
  Community:
    "Each question summarizes a discussion. Open the linked suggestion to see the original posts or meeting answers. Some replies clarify an issue that the written guidance still leaves open.",
  Changelog:
    "The headings summarize the draft release notes. The text below each heading comes from the changelog, with formatting and links simplified. Follow an ID to compare the underlying record.",
  Records:
    "Each entry describes one record in the consolidated rules. An edit might affect only its history or links. A removed ID can mean the subject moved to another rule. The source links let you compare the full text.",
  Metadata:
    "These settings describe a whole group of rules or the release itself. A change here can affect every rule in the group, even when the individual statements stay the same.",
  Pilot:
    "The Phase 4 pilot has separate rules. Only confirmed participants should use this file.",
  Commits:
    "These are the original descriptions of changes to the working draft, newest first. Each short identifier links to the exact changes in that commit.",
  Files:
    "These files differ between the published rules and the draft. For a removed file, the source link opens its version in v33.",
  Narrative:
    "We checked the hand-written pages for rule references and words that signal requirements. A flag means an ID is missing from v34. An old ID may still belong in a quotation or release history.",
};
page(
  "evidence",
  intro(
    "Sources and comparisons",
    "Check a finding",
    'Search by topic or rule ID, or choose a category. Try <a href="?q=MKT-CSO-PMI">MKT-CSO-PMI</a> to follow the Marketplace proposal from the original issue to the draft.',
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
      "Find a rule, file or topic",
    ) +
    join(
      [...grouped],
      ([name, items]) =>
        `<section class="e-group" id="group-${name}"><h2>${name} <span>${items.length}</span></h2><p>${esc(groupIntro[name])}</p><div class="surface">${items.join("")}</div></section>`,
    ),
);
