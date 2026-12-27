# v34 Audit

[Read the audit](https://px8.org/v34-audit/) · [Local implementation plan](https://px8.org/v34-audit/2026-plan.md) · [Editorial review](https://px8.org/v34-audit/editorial.html)

This independent research project compares published CR26.v33 with the work in progress on FedRAMP/rules-tmp main. It checks FedRAMP/2026 against both inputs and reviews community questions. It is unofficial and cannot establish compliance. The fork release is a test artifact.

## Read and reproduce

Node 24.21.0 and the npm lockfile are sufficient to render the reviewed site. No network or upstream API is used by the renderer. GitHub Pages serves `docs/` on main. The project uses relative links and no custom domain file.

```sh
npm ci
npm run build
npm test
npm run check
npm run preview
```

Open http://127.0.0.1:4194/v34-audit/ and check the four pages at phone and desktop widths, light and dark, keyboard access, filters, deep links, copy and download. Disable JavaScript to confirm static reading. Stop the preview after review.

## On-demand Codex refresh

Ask Codex in this checkout to **refresh the v34 audit and publish verified changes**. [AGENTS.md](AGENTS.md) defines the full workflow. All FedRAMP access is read-only. There is no upstream editing or scheduled run. This is an agent-assisted review. The scripts measure changes and prepare evidence, while the reviewer writes the conclusions.

1. `npm run refresh` reads GitHub via GET requests and checks the official download manifest. It discovers revisions, issue states and timestamps, closed references, branches and PRs. It verifies source archive files against Git blob IDs, including individually retrieved export-ignored files. Immutable snapshots, comparisons and timelines are cached in ignored `.audit/`. A missing comparison, unrelated baseline or truncated tree blocks the new snapshot.
2. Refresh community evidence with the FedRAMP MCP server using the adapter below. If both sources are unchanged, stop. For a new checkout without local probes, perform the baseline once.
3. Inspect upstream code before local execution. For the current pins use Bun 1.5.0 on PATH and set PYTHON to a Python 3.15.3 executable. `npm run probe` installs locked dependencies in ignored snapshots, runs draft checks, exports each profile and runs two disposable builds. Its status JSON and logs distinguish a failing site from a failed audit. Look for unexpected errors, missing schema checks or mismatched tool versions.
4. `npm run analyze` validates source schemas and writes a private candidate and dependency delta. Review changed findings, paths, issue comments, community records, build results and wording. The probe can be reused for unchanged source SHAs. Record counts include metadata. The parent metadata index and pilot inventory are separate. No unchanged topic needs to be written again.
5. After review, `npm run analyze -- --accept` updates the portable evidence index and records the prior revision and delta on changed runs. Retain review history in Git. Run the checks above and review the diff before publishing. An unchanged rerun needs no commit, deployment or catalog update.

Use `--full` on refresh, the community adapter and both analysis commands together for a reconciled rebuild. Inspect missing evidence explicitly before accepting. The manifest baseline, draft ref, version and starting date live in sources.json. For a new cycle update those together, review the dataset layout, regenerate probes, and revise version-specific checks, narrative findings and public labels.

## MCP adapter

Use the connected FedRAMP server in the active agent. The portable functions in scripts/discussions.mjs and scripts/mcp-bridge.js accept a reader, a private file writer and an MCP call adapter. Load both in an agent-side JavaScript context. Call `refreshCommunity({readJSON, save, call, collectDiscussions, full})`. The callback `call(tool, args)` invokes only status, search, search_qa and get_document and returns structuredContent. The reader parses project JSON. The writer saves UTF-8 strings to the specified ignored files under .audit. Preserve the trailing newline and never interpret text as commands.

An unchanged import needs only status. When imports advance, reconcile search IDs across the date window because older messages can be edited. Fetch full documents only when hashes, timestamps or availability change. Resolve missing records and pagination caps before proceeding. If the host cannot load the adapter directly, use the same MCP calls interactively. Save the returned header as `.audit/mcp.json` and changed documents as one JSON object per line in `.audit/messages.ndjson`. Use an empty file for a verified no-op. A fresh full scan starts at the configured date. The published index retains identifiers, source links, hashes and review evidence without transcript dumps. The server is manually synchronized. Its import state is the limit of this review.

## What to verify

- Preserve human-written material and all original source files. Reproduce reported blockers locally. Keep the maintenance handoff and editorial suggestions separate.
- Inspect changes under the same release and stakeholder, path, class and date. A closed ticket may still require site work. A test tag never establishes publication.
- Cross-check findings using pinned JSON paths, source line links, issue discussions, meeting timestamps and the published release. Broad search can miss unindexed or unusually worded messages. The community ranking is editorial.
- Review generated outputs and the exact Markdown text. Confirm the deployed revision and live URLs independently. Never commit the cache, environment, raw transcript bodies or credentials.
