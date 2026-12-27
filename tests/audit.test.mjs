import test from "node:test";
import assert from "node:assert/strict";
import {
  index,
  compare,
  refs,
  mergeRows,
  affected,
  readJSON,
} from "../scripts/lib.mjs";
import { collectDiscussions } from "../scripts/discussions.mjs";
const current = readJSON("data/audit.json");
test("issue IDs are deduplicated and repository links are scoped", () => {
  assert.deepEqual(
    refs(
      "fixes #82 and #82, (#90) https://github.com/FedRAMP/rules/issues/85 https://github.com/FedRAMP/2026/issues/181",
    ),
    [82, 90, 85],
  );
});
test("renames and changed class force remain traceable", () => {
  const map = (o) => index({ FRR: { ABC: { data: { all: { DEF: o } } } } });
  const result = compare(
    map({ old: {}, keep: { varies_by_class: { a: { force: "MAY" } } } }),
    map({ new: {}, keep: { varies_by_class: { a: { force: "MUST" } } } }),
  );
  assert.deepEqual(
    result.map((r) => r.state),
    ["Changed", "Added", "Removed"],
  );
  assert.deepEqual(result[0].fields, ["varies_by_class"]);
  assert.equal(result[0].path, "FRR.ABC.data.all.DEF.keep");
});
test("carried findings survive no-op refresh and dependency changes invalidate related work only", () => {
  const deps = { topic: ["record"], edit: ["topic"], unrelated: ["other"] };
  assert.deepEqual(affected({ record: 1 }, { record: 1 }, deps), []);
  assert.deepEqual(affected({ record: 1 }, { record: 2 }, deps), [
    "record",
    "topic",
    "edit",
  ]);
  assert.deepEqual(affected({ record: 1 }, {}, deps), [
    "record",
    "topic",
    "edit",
  ]);
});
test("a repeat import needs only status and preserves messages", async () => {
  const prev = {
    ...current.coverage,
    sources: Object.fromEntries(
      Object.entries(current.coverage.sources).map(([k, v]) => [
        k,
        { ...v, details: { gaps: v.gaps } },
      ]),
    ),
    resolutions: { excluded_messages: current.coverage.resolutions },
  };
  const r = await collectDiscussions(async (name) => {
    assert.equal(name, "status");
    return prev;
  }, current);
  assert.deepEqual(r.rows, []);
  assert.deepEqual(mergeRows(current.messages, r.rows), current.messages);
  prev.sources.community.state = "failed";
  await assert.rejects(
    collectDiscussions(async () => prev, current),
    /coverage/,
  );
});
test("edited exchanges replace prior evidence, retired entries can be reconciled", () => {
  const a = {
    id: "a",
    metadata: { published_at: "2026-12-15" },
    url: "https://example.org",
    hash: "a",
    active: 1,
  };
  const rows = mergeRows([], [a, a, { ...a, id: "b" }]);
  assert.equal(rows.length, 2);
  assert.equal(mergeRows(rows, [{ ...a, hash: "b" }])[0].hash, "b");
  assert.deepEqual(mergeRows(rows, [], true), []);
});
test("site branch previously merged, closed issue gap and equal profile count with changed scope", () => {
  assert(current.branches.some((b) => b.pr === 177 && b.state === "merged"));
  assert(
    current.issues.some(
      (i) =>
        i.repo === "rules" && i.n === 90 && !i.logged && i.state === "closed",
    ),
  );
  const p = current.profiles["20x-A"];
  assert(p.from === p.to && p.added.length && p.removed.length);
});
test("consolidated and overlay stay separate", () => {
  assert(current.pilot.ids.length);
  assert(
    current.changes.every(
      (r) => current.locations[r.id]?.base || current.locations[r.id]?.draft,
    ),
  );
  assert(
    current.changes.some((r) => r.fields.includes("administrative_actions")),
  );
});
