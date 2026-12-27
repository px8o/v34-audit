// Portable collector for an agent with the FedRAMP MCP tools. Never accesses GitHub.
// Invoke with a read-only call(tool, arguments) returning structuredContent.
export async function collectDiscussions(
  call,
  previous,
  { full = false, from = "2026-12-03" } = {},
) {
  const status = await call("status", {});
  const query =
    previous.coverage?.query ??
    [
      "a",
      "the",
      "and",
      "to",
      "is",
      "I",
      "we",
      "of",
      "rules",
      "fedramp",
      "how",
      "what",
      "can",
      "are",
      "thank",
      "this",
      "thanks",
      "you",
      "should",
      "yes",
      "no",
      "must",
      "20x",
      "Rev5",
    ]
      .map((x) => '"' + x + '"')
      .join(" OR ");
  const sources = {},
    rows = [],
    missing = [],
    known = new Map((previous.messages ?? []).map((m) => [m.id, m]));
  const resolutions = status.resolutions.excluded_messages,
    qa = status.qa;
  for (const source of [
    "community",
    "commentary",
    "vdr_discussions",
    "youtube",
  ]) {
    const { last_complete, state, active_documents, details } =
      status.sources[source];
    sources[source] = {
      last_complete,
      state,
      active_documents,
      gaps: details.gaps,
    };
    if (state !== "ok" || !last_complete || details.gaps.length)
      throw Error("Check MCP coverage for " + source);
    const prev = previous.coverage;
    if (
      !full &&
      prev?.from === from &&
      prev?.sources[source].last_complete === last_complete &&
      prev?.resolutions === resolutions &&
      JSON.stringify(qa) === JSON.stringify(prev?.qa)
    )
      continue;
    // The server filters on publication date, not last edit. Reconcile result IDs
    // across the window when an import changes. Fetch full text only on a delta.
    const seen = new Set();
    let offset = 0;
    do {
      const opts = { date_from: from, limit: 50, offset };
      const page =
        source === "youtube"
          ? await call("search_qa", opts)
          : await call("search", { ...opts, source, query });
      if (
        page.candidate_limit &&
        page.matched_documents >= page.candidate_limit
      )
        throw Error("Split the date window before accepting capped results");
      for (const item of page.results) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        const prior = known.get(item.id);
        if (
          !full &&
          prior &&
          prior.active &&
          (item.hash
            ? item.hash === prior.hash
            : item.metadata.updated_at &&
              item.metadata.updated_at === prior.updated)
        )
          continue;
        const doc = await call("get_document", { id: item.id, limit: 10000 });
        while (doc.next_offset != null) {
          const more = await call("get_document", {
            id: item.id,
            limit: 10000,
            offset: doc.next_offset,
          });
          doc.text += more.text;
          doc.next_offset = more.next_offset;
        }
        if (
          full ||
          !prior ||
          prior.hash !== doc.hash ||
          prior.updated !== doc.metadata.updated_at ||
          prior.active !== doc.active
        )
          rows.push(doc);
      }
      offset = page.next_offset;
    } while (offset != null);
    for (const item of known.values())
      if (item.source === source && !seen.has(item.id)) missing.push(item.id);
  }
  return { header: { sources, qa, resolutions, query, from }, rows, missing };
}
