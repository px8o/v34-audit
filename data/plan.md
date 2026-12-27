# Prepare the 2026 generator for CR26.v34

Work only in an independent local copy of FedRAMP/2026. This is a compatibility exercise for an unpublished draft. Leave a reviewed local diff and verification report. Never write to any FedRAMP GitHub repository, create issues or pull requests, comment, push, merge, trigger workflows or publish. Do not commit.

**Protected material.** Read the repository instructions first. Keep all human-written content unchanged, including `content/`, explanatory prose in templates, documentation, rule text and release notes. Do not suggest edits to that material in this task. If generation conflicts with a protected file, report the path and stop that portion. Do not override a copied page or hand-edit `src/` or `html/`.

## 1. Pin inputs and record the baseline

- Start with `git status --short --branch` and `git rev-parse HEAD`. The audited site revision is `{{site}}`. Check local instructions and compare any newer generator changes before proceeding. Preserve user work. Use disposable copies without writable remotes.
- Use verified read-only source snapshots of FedRAMP/rules at `{{base}}` (CR26.v33) and FedRAMP/rules-tmp at `{{draft}}` (draft CR26.v34). The fork test release is older. Do not substitute a tag or the pilot overlay.
- Prepare separate v33 and draft builds, each with its matching schema, changelog, exporter and lockfiles under `tools/rules/`. Never change the tracked submodule pointer, .gitmodules, CI sync, production host or deployment workflows. Do not run sync or build-ci during these tests.
- From each copy’s `tools/` directory, select the exact Python and Bun pins in .tool-versions. The audited versions are Python 3.15.3 and Bun 1.5.0. Use the project’s hashed requirements.

```sh
python -m venv .venv
.venv/bin/python -m pip install --require-hashes -r requirements.txt
.venv/bin/python -m pip check
bun install --frozen-lockfile --ignore-scripts
bun install --cwd rules/tools --frozen-lockfile --ignore-scripts
bun run scripts/config.ts
bun run build
bun run check:site
```

Record which command failed. At the audited revisions, v33 verified 205 artifacts and v34 failed parsing the changelog’s commit field. Reproduce that distinction before changing code. Never freeze those counts in production tests.

## 2. Unblock release generation

- In `tools/scripts/build-sources.ts`, separate scalar metadata from lists in the selected consolidated changelog entry. Accept its commit identifier as metadata. Keep validation for malformed entries and missing target versions. Handle tooling and contributor lists deliberately.
- Derive the release identifier from baseline and version. Use explicit local preview state when rendering a draft. Do not treat a date, release flag, fork tag or changelog commit as proof of publication. Preserve the existing published behavior for v33.
- Test matching and nonmatching entries, scalar commit metadata, invalid list values and pilot sections. Re-run `bun run scripts/build-sources.ts` in each disposable copy. Inspect the generated release page, manifest and generated navigation references. Keep any build-derived version substitution out of the final source diff.

## 3. Separate downloads from rendering data

- Extend `tools/scripts/profile-export.ts` and the Sources build to use the matching checked-out exporter. Preserve standard consolidated, definitions and provider downloads byte for byte. Keep their existing URLs. Load each export once per build and share the parsed results.
- For v34 call `bun rules/tools/export-profile.ts consolidated --enriched` and the corresponding profile command such as `bun rules/tools/export-profile.ts 20x A --enriched`. Use enriched data for presentation. Definitions have no enriched variant. Keep v33 on its standard exporter. Treat a failed v34 enrichment as a build error.
- In `rule-downloads.ts` generate additive enriched downloads and manifest entries in a separate namespace with formatted and minified pairs, checksums and byte counts. Keep the source schema tied to the canonical input. Recompute hashes on emitted bytes.
- Read optional enriched.related and enriched.terms arrays. Keep v33 legacy related and terms behavior. Honor common definitions for lookup but exclude them from automated matching. Resolve references outside a profile to a valid full reference without expanding profile membership.

## 4. Resolve applicability before filtering

- In `tools/scripts/build-markdown.ts` introduce one normalized selection layer for v33 flat applicability and v34 declarations. Validate the selected format and reject unknown shapes. Do not silently default missing draft fields to all classes.
- For each matching shared and framework declaration, select stakeholder, type, valid path and its own class list. Keep those combinations together. An empty profiles map denotes a profile-independent responsibility. Restrict framework-only rules to their own type.
- Apply lowercase class overrides after selecting valid paths. False removes the class. True adds it only where permitted. Omission inherits. Replace supplied arrays and objects in full. Preserve conditional force and distinguish optional from inapplicable.
- For provider pages use the official profile export for membership and retain path restrictions. Apply the same selection to summaries, trigrams, related pages, links and deadline rows. Preserve separate agency, advisor, assessor and program responsibilities.
- Test a Rev5 Agency-only subset, a Program-only 20x subset, shared declarations, an independent responsibility, exclusions, inherited values and an invalid combination. Check the ECR common rules on both frameworks and its Rev5 closing subset only on Rev5.

## 5. Restore ordering and identity

- Iterate each subset’s display_order across its shared and matching framework buckets. Filter to selected IDs without sorting again. Fail on duplicates, missing members and foreign IDs. Maintain existing v33 order when the field is absent from legacy input.
- Use object keys for stable IDs and display names for headings. Include ECR through the existing mappings in `tools/config.json`. Check the Marketplace consolidation, administrative action rename and changed SDR heading in trigrams, anchors and related links. Preserve standard URLs wherever a target still exists.
- Render a supplied designation using its same-release definition. Leave untagged records unclassified. Never change force, hide evidence, or infer an assessment exemption from BAR or DVR.
- Test complete and filtered mixed-bucket sequences, changed names and a count-neutral profile substitution. Inspect actual Markdown and final HTML anchor targets.

## 6. Preserve history and every timing condition

- Update the changelog view model and date sorting to retain historical version identifiers as strings. Use the matching dataset changelog to look up dates. Render the version even without a known date. Keep legacy dated updates and historical IDs intact.
- Retire dependencies on removed status and optional adoption fields for v34. Omit unsupported columns and labels. Handle the release adoption target separately from rule dates, effective obtain, maintain, default grace, assessment trigger and grace expiry.
- Preserve the May request window, June cutoff, Eastern time, exemption conditions and separate August improvement-plan condition from ECR. Never synthesize missing dates or apply a provider-specific exception globally.
- Test a legacy entry, leading zeros, a missing version lookup and combined trigger plus expiry. Check the generated reference and profile pages for missing history labels, spurious Unknown values and empty deadline headers.

## 7. Carry supporting detail through the templates

- Normalize legacy note and ordered notes arrays in rule, KSI, definition and notification models. Keep notification notes with their own destination and replace inherited notes on class override.
- Render administrative_actions as its own structured field in the draft and preserve the legacy action model for v33. Keep provider corrective plans separate. Honor class artifacts, defaults, conditions, timeframes and evidence links.
- Update the structural branches of `tools/templates/partials/requirement.hbs` and the corresponding definition and indicator rendering. Insert explicit Markdown block boundaries between notes and artifacts in both common and class-specific paths.
- Test two notifications with different notes, a class replacement list, a common definition, absent optional fields and a rule with both notes and artifacts. Inspect the rendered DOM for merged lists and dropped items.

## 8. Verify discoverability and release history

- Derive audience, framework and class from existing mappings when generating machine page titles. Preserve navigation labels, URLs, authored headings and historical source wording. Check multiple class pages that previously shared the same search title.
- Build the machine release index only from verified available sources. Keep current downloads stable and versioned files immutable. Never manufacture an archive from current data or advertise the fork test ZIP as official.
- Check each generated page’s ownership before writing. Detect collisions with protected source paths, duplicate outputs and unresolved destinations. Include each intended generated page in the existing navigation model. Keep pilot data outside consolidated navigation and downloads.
- Check canonical hosts, manifest URLs, JSON/HTML cross-links, reference counts, profile indexes, control pages, KSI groups and generated search metadata. Keep external services unchanged.

## 9. Run both builds and return the local diff

Run these commands in `tools/` for both pinned inputs after applying the same generator changes. Use small synthetic fixtures for edge cases. Derive expectations independently from each checked-out dataset and exporter, including all six profiles.

```sh
bun run build
bun run check
bun run check:site
bunx tsc -p tsconfig.json --noEmit
git -C .. status --short
git -C .. diff --check
git -C .. diff -- content .gitmodules tools/rules .github
```

- Compare protected files with the initial snapshot, including untracked files and staged changes. Check that the diff is limited to maintenance code, structural templates, configuration and tests. Preserve any pre-existing edits.
- Record the site and rules SHAs, commands, actual outcomes, profile deltas, remaining warnings and unverified behavior. Report draft failures separately from regressions in v33. A successful Markdown-only run is insufficient.
- Return the local maintenance diff for review. Do not run release, deployment, publication or upstream write operations.
