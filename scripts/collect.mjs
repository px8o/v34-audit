// All GitHub access in this collector is GET only. No Git remotes are created.
import { execFileSync } from "node:child_process";
import {
  existsSync as has,
  mkdirSync,
  readFileSync as read,
  writeFileSync as write,
  renameSync,
  rmSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { parse } from "yaml";
import { refs, hash, readJSON, changedKeys } from "./lib.mjs";
const full = process.argv.includes("--full");
const dir = ".audit/";
mkdirSync(dir + "cache", { recursive: true });
function api(path, args = []) {
  if (!/^repos\/FedRAMP\/(rules(-tmp)?|2026)\//.test(path))
    throw Error("Unexpected source");
  return execFileSync(
    "gh",
    ["api", "--hostname", "github.com", "--method", "GET", path, ...args],
    { maxBuffer: 80e6 },
  );
}
function get(path) {
  return JSON.parse(api("repos/FedRAMP/" + path));
}
function pages(path) {
  return JSON.parse(
    api(
      "repos/FedRAMP/" +
        path +
        (path.includes("?") ? "&" : "?") +
        "per_page=100",
      ["--paginate", "--slurp"],
    ),
  ).flat();
}
function cached(path, fn = () => get(path)) {
  const p = dir + "cache/" + hash(path) + ".json";
  if (!full && has(p)) return readJSON(p);
  const result = fn();
  write(p, JSON.stringify(result));
  return result;
}
const cfg = readJSON("sources.json"),
  prev = has(dir + "fetch.json") ? readJSON(dir + "fetch.json") : {};
const { baseline, from } = cfg;
const base = cached("rules/commits/" + baseline).sha;
const draft = get("rules-tmp/commits/" + cfg.branch).sha;
const live = JSON.parse(
  execFileSync("curl", [
    "--fail",
    "--silent",
    "--show-error",
    "https://www.fedramp.gov/2026/sources/latest/manifest.json",
  ]),
);
const upstream = get("rules/commits/main").sha;
const heads = pages("2026/branches");
const prs = pages("2026/pulls?state=all&sort=updated&direction=desc");
const site = heads.find((h) => h.name === "main").commit.sha;
function snapshot(repo, sha, role) {
  if (
    !full &&
    has(dir + role + "/.snapshot") &&
    read(dir + role + "/.snapshot", "utf8") === sha &&
    has(dir + role + "/README.md")
  )
    return;
  const tmp = dir + "cache/" + sha;
  mkdirSync(tmp, { recursive: true });
  const tree = cached(repo + "/git/trees/" + sha + "?recursive=1");
  if (tree.truncated) throw Error("Incomplete tree");
  const data = api("repos/FedRAMP/" + repo + "/tarball/" + sha);
  execFileSync("tar", ["-xzf", "-", "--strip-components=1", "-C", tmp], {
    input: data,
  });
  for (const file of tree.tree.filter((f) => f.type === "blob")) {
    const path = tmp + "/" + file.path;
    if (!has(path)) {
      mkdirSync(path.slice(0, path.lastIndexOf("/")), { recursive: true });
      write(
        path,
        api("repos/FedRAMP/" + repo + "/git/blobs/" + file.sha, [
          "-H",
          "Accept: application/vnd.github.raw+json",
        ]),
      );
    }
    const buf = read(path);
    if (
      createHash("sha1")
        .update("blob " + buf.length + "\0")
        .update(buf)
        .digest("hex") !== file.sha
    )
      throw Error("Blob mismatch " + file.path);
  }
  write(tmp + "/.snapshot", sha);
  rmSync(dir + role, { recursive: true, force: true });
  renameSync(tmp, dir + role);
}
for (const [repo, sha, role] of [
  ["rules", base, "base"],
  ["rules-tmp", draft, "draft"],
  ["2026", site, "site"],
])
  snapshot(repo, sha, role);
function diff(repo, a, b) {
  const key = repo + "/compare/" + a + "..." + b;
  return cached(key, () => {
    const d = get(key + "?per_page=100");
    for (let p = 2; d.commits.length < d.total_commits; p++) {
      const next = get(key + "?per_page=100&page=" + p);
      if (!next.commits.length) throw Error("Incomplete commit range");
      d.commits.push(...next.commits);
    }
    const files = d.files.map((f) => ({ path: f.filename, status: f.status }));
    if (files.length >= 300)
      throw Error(
        "Compare file limit reached. Reconcile full trees before review.",
      );
    return {
      ahead: d.ahead_by,
      behind: d.behind_by,
      base: d.merge_base_commit.sha,
      files,
      commits: d.commits.map((c) => ({
        sha: c.sha,
        date: c.commit.committer.date,
        message: c.commit.message,
      })),
    };
  });
}
const range = diff("rules-tmp", base, draft);
if (range.behind)
  throw Error(
    "Draft no longer descends from baseline. Verify baseline and lineage.",
  );
const lineage =
  prev.draft && prev.draft !== draft
    ? diff("rules-tmp", prev.draft, draft)
    : null;
if (lineage?.behind)
  console.warn("Draft history changed. Reconcile removed records.");
const branches = [];
for (const {
  name,
  commit: { sha },
} of heads) {
  const pin = cached("2026/contents/tools/rules?ref=" + sha).sha;
  const pr = prs.find((p) => p.head.sha === sha);
  const info = name === "main" ? null : diff("2026", site, sha);
  const state = !info
    ? "main"
    : pr?.merged_at || !info.ahead
      ? "merged"
      : "review";
  if (state === "review") snapshot("2026", sha, "branch-" + sha);
  branches.push({
    name,
    sha,
    pin,
    pr: pr?.number,
    merged: pr?.merged_at,
    state,
    ahead: info?.ahead,
    behind: info?.behind,
  });
}
const pulls = prs
  .filter((p) => p.state === "open" || p.updated_at >= from)
  .map((p) => ({
    number: p.number,
    title: p.title,
    sha: p.head.sha,
    repo: p.head.repo?.full_name,
    state: p.state,
    merged: p.merged_at,
    updated: p.updated_at,
  }));
const changelog = parse(read(dir + "draft/CHANGELOG.yml", "utf8"))[
  "fedramp-consolidated-rules"
].find((c) => c.version === cfg.version);
if (!changelog) throw Error("Draft changelog missing");
const sourceLinks = range.files.flatMap(({ path }) => {
  const latest = dir + "draft/" + path,
    original = dir + "base/" + path;
  if (!has(latest) || !/\.(?:md|json|ya?ml|tsx?|mjs|sh|py)$/i.test(path))
    return [];
  const earlier = new Set(
    has(original) ? read(original, "utf8").split("\n") : [],
  );
  return read(latest, "utf8")
    .split("\n")
    .filter((l) => l.includes("FedRAMP/rules/issues/") && !earlier.has(l));
});
const mentions = new Set(
  refs(
    [
      ...range.commits.map((c) =>
        c.message.replace(/^Merge pull request #\d+.*/gm, ""),
      ),
      JSON.stringify(changelog),
      ...sourceLinks,
    ].join("\n"),
  ),
);
const issues = [];
for (const repo of ["rules", "2026", "rules-tmp"]) {
  const rows = new Map(
    [
      ...pages(repo + "/issues?state=open"),
      ...pages(repo + "/issues?state=closed&since=" + from + "T00:00:00Z"),
    ]
      .filter((i) => !i.pull_request)
      .map((i) => [i.number, i]),
  );
  if (repo === "rules")
    for (const id of mentions)
      if (!rows.has(id)) {
        const issue = cached("rules/issues/" + id + "@" + draft, () =>
          get("rules/issues/" + id),
        );
        if (!issue.pull_request) rows.set(id, issue);
      }
  for (const i of rows.values()) {
    const key = repo + "/issues/" + i.number;
    const timeline = cached(key + "@" + i.updated_at, () =>
      pages(key + "/timeline"),
    );
    const evidence = timeline
      .filter((t) => t.commit_id || t.body || t.source?.issue)
      .map((t) => ({
        body: t.body,
        commit: t.commit_id,
        url: t.html_url || t.commit_url || t.source?.issue?.html_url,
      }));
    issues.push({
      repo,
      n: i.number,
      title: i.title,
      body: i.body,
      state: i.state,
      reason: i.state_reason,
      updated: i.updated_at,
      evidence,
    });
  }
}
issues.sort((a, b) => a.repo.localeCompare(b.repo) || a.n - b.n);
const forkRelease = get("rules-tmp/releases/latest");
const release = get("rules/releases/latest");
const result = {
  base,
  draft,
  site,
  upstream,
  live,
  release: release.tag_name,
  test: { tag: forkRelease.tag_name, revision: forkRelease.target_commitish },
  range,
  branches,
  pulls,
  issues,
};
const version = hash(result);
const prior = has("data/audit.json") ? readJSON("data/audit.json") : null;
const last = Object.fromEntries(
  Object.entries(prior?.dependencies ?? {}).filter(
    ([k]) =>
      ["draft", "site", "upstream", "branches", "pulls", "live"].includes(k) ||
      k.includes("#"),
  ),
);
const pending = changedKeys(last, dependencies(result));
write(dir + "fetch.tmp", JSON.stringify(result, null, 2));
renameSync(dir + "fetch.tmp", dir + "fetch.json");
console.log(
  version === prior?.sourceHash
    ? "No GitHub or live manifest changes"
    : pending,
);
function dependencies({
  draft,
  site,
  issues,
  branches,
  pulls,
  live,
  upstream,
}) {
  return {
    draft,
    site,
    upstream,
    branches: hash(branches),
    pulls: hash(pulls),
    live: hash(live),
    ...Object.fromEntries(issues.map((i) => [i.repo + "#" + i.n, hash(i)])),
  };
}
