import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { isDeepStrictEqual as eq } from "node:util";
export const readJSON = (p) => JSON.parse(readFileSync(p));
export const hash = (v) =>
  createHash("sha256").update(JSON.stringify(v)).digest("hex");
export function refs(s) {
  return [
    ...new Set(
      [
        ...s.matchAll(/(?:FedRAMP\/rules\/issues\/|(?:^|\s|[([])#)(\d+)\b/gi),
      ].map((m) => +m[1]),
    ),
  ];
}
export const changedKeys = (a, b) =>
  [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(
    (k) => !eq(a[k], b[k]),
  );

export function index(doc) {
  const result = {};
  function add(root, path) {
    for (const [id, value] of Object.entries(root ?? {}))
      result[id] = { path: path + "." + id, value };
  }
  for (const [bucket, items] of Object.entries(doc.FRD?.data ?? {}))
    add(items, "FRD.data." + bucket);
  for (const [p, group] of Object.entries(doc.FRR ?? {}))
    for (const [type, buckets] of Object.entries(group.data))
      for (const [s, items] of Object.entries(buckets))
        add(items, ["FRR", p, "data", type, s].join("."));
  for (const [p, g] of Object.entries(doc.KSI ?? {}))
    add(g.indicators, "KSI." + p + ".indicators");
  for (const [p, g] of Object.entries(doc.CTL ?? {})) add(g, "CTL." + p);
  return result;
}
export function compare(a, b) {
  const out = [];
  for (const id of changedKeys(a, b).sort()) {
    const before = a[id],
      after = b[id],
      { path, value } = after ?? before;
    const fields = changedKeys(before?.value ?? {}, after?.value ?? {});
    if (before && after && before.path !== after.path) fields.push("location");
    out.push({
      id,
      path,
      name:
        value.name ||
        value.term ||
        value.title ||
        value.statement?.slice(0, 95) ||
        id,
      state: !before ? "Added" : !after ? "Removed" : "Changed",
      fields,
      ...(fields.includes("designation") && { designation: value.designation }),
      ...(fields.includes("name") &&
        before?.value.name && { was: before.value.name }),
      ...(value.updated?.some((u) => u.version === "34") && { history: true }),
    });
  }
  return out;
}
export function mergeRows(old, rows, full = false) {
  const table = new Map((full ? [] : old).map((r) => [r.id, r]));
  for (const { id, hash, source, metadata: m, url, active } of rows) {
    if (!hash || !id || !url?.startsWith("https://"))
      throw Error("Incomplete MCP record");
    table.set(id, {
      id,
      hash,
      source,
      url,
      date: m.meeting_date || m.published_at,
      updated: m.updated_at,
      active,
      basis: m.date_basis,
      thread: m.thread_id || m.video_id,
    });
  }
  return [...table.values()].sort((a, b) => a.id.localeCompare(b.id));
}
export function affected(old, next, graph) {
  const changes = new Set(changedKeys(old, next));
  let prior = -1;
  while (changes.size !== prior) {
    prior = changes.size;
    for (const [id, keys] of Object.entries(graph))
      if (keys.some((k) => changes.has(k))) changes.add(id);
  }
  return [...changes];
}
