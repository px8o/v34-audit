// Agent-side adapter. Provide readJSON, save, call and collectDiscussions.
async function refreshCommunity({
  readJSON,
  save,
  call,
  collectDiscussions,
  full = false,
}) {
  const prior = await readJSON("data/audit.json");
  const config = await readJSON("sources.json");
  const result = await collectDiscussions(call, prior, {
    full,
    from: config.from,
  });
  const { header, rows, missing } = result;
  if (missing.length) {
    await save(".audit/missing.json", JSON.stringify(missing));
    if (!full)
      throw Error(
        "Reconcile missing evidence with resolution history before the full import.",
      );
  }
  await save(
    ".audit/messages.ndjson",
    rows.map((row) => JSON.stringify(row)).join("\n") + "\n",
  );
  await save(".audit/mcp.json", JSON.stringify(header));
  return { changes: rows.length, missing: missing.length };
}
