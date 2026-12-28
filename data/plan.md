# Test the 2026 website with the draft CR26.v34 rules

The website builds its reference pages and downloads from FedRAMP’s rules files. With the published v33 files, the build finishes. With the v34 draft, it stops while reading the release notes. Fix that failure in a local copy, then check that readers see the right rules, dates and downloads in both versions. Return the changes and test results for review.

**Work locally.** Read the repository instructions first. Never write to any FedRAMP GitHub repository. Do not open issues or pull requests, comment, commit, push, merge, trigger workflows or publish.

**Limit changes to site maintenance and generated output.** Keep all human-written content unchanged, including `content/`, explanations in templates, documentation, rule text and release notes. Don’t suggest wording changes. If a generated file would overwrite a page someone wrote, report its path and stop that part of the work. Don’t hand-edit `src/` or `html/`.

## 1. Reproduce the failure

Use two disposable copies of the same website with no writable remotes. Change only the rules input between them. That way, if one build fails, you can trace the difference to the input.

- Start with `git status --short --branch` and `git rev-parse HEAD`. Save the initial state, including user edits and untracked files. The audit used FedRAMP/2026 at `{{site}}`. If your copy is newer, check what has changed in the generator before you begin.
- In the first copy, use the verified read-only snapshot of FedRAMP/rules at `{{base}}` for CR26.v33.
- In the second, use FedRAMP/rules-tmp at `{{draft}}` for the draft. The test release in that repository is older. The pilot file serves a different audience.
- In each copy, put the matching rules, schema, changelog, exporter and lockfiles under `tools/rules/`. Leave the tracked submodule revision, .gitmodules, continuous integration settings, production host and deployment workflows alone. Don’t run sync or build-ci. They can change which rules you’re testing.

From `tools/` in each copy, use the Python and Bun versions in .tool-versions. This audit used Python 3.15.3 and Bun 1.5.0. Install the dependencies with the project’s recorded hashes, then run the build and site checks in order.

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

Record the first command that fails in each copy. In the audit, the site verified 205 files for v33. The draft stopped at the commit field in CHANGELOG.yml. If your results differ, explain the difference before changing code. The file count describes these inputs and will change over time.

## 2. Let the site read the draft release notes

The code in `tools/scripts/build-sources.ts` expects each section to contain a list of notes. The draft adds commit, a single value identifying a revision. It fails the list check even though it’s valid.

- Read commit as release information. Keep separate checks for lists of changes, tooling notes and contributors. Reject malformed lists and report a missing target version. Test a matching entry, a different version, an invalid list, a commit value and a pilot section.
- Build the release ID from the baseline and version. Give local previews an explicit draft setting. A date, a flag in a file, a test tag or a commit number can’t establish that FedRAMP published a release.
- Run `bun run scripts/build-sources.ts` in both copies. Check the release page, the manifest that lists the downloads and the links in the menu. The draft should appear as a preview and v33 should keep its published behavior. Exclude version substitutions made by the build from the final code changes.

## 3. Keep standard downloads stable and restore links

The draft moves cross-references into optional files called enriched exports. Use them to build links on the website. People whose software reads the standard downloads should still receive the original files.

- In `tools/scripts/profile-export.ts` and the Sources build, call the exporter from the rules version under test. Read each export once and share the result. Compare the standard consolidated, definitions and provider downloads byte for byte with the exporter’s output. Keep their URLs.
- For v34, use `bun rules/tools/export-profile.ts consolidated --enriched` and the matching provider command, such as `bun rules/tools/export-profile.ts 20x A --enriched`. Stop the build if enrichment fails. Definitions use the standard file in both versions. For v33, keep the standard exporter and the existing related and terms lists.
- Read enriched.related and enriched.terms when present. Allow readers to look up common definitions without automatically linking every occurrence. If a reference falls outside a provider’s set of rules, link to the full reference page without adding that rule to the provider’s set.
- In `rule-downloads.ts` give enriched files their own download paths and manifest entries. Offer formatted and minified versions. Calculate the byte count and checksum from each file you actually write. Validate the original input against its own schema.

## 4. Match each rule to the right audience

A provider profile is the set of rules for a certification type and class. It can still contain rules for different paths. For example, two Rev5 Class B providers can both see FRC.APP. Only the provider on the agency path should see FRC.APS.

- In `tools/scripts/build-markdown.ts` make one function read either the separate v33 lists or the grouped v34 declarations. Reject unfamiliar formats. Missing information in a draft declaration is no reason to show a rule to everyone.
- Check the responsible party in each shared declaration and each declaration for the selected framework. Keep each certification type, path and list of classes together. An empty profiles object means the responsibility is independent of a provider profile. Keep rules specific to one framework within it.
- Apply class exceptions using lowercase keys after you select valid paths. False excludes a class. True includes it only on a permitted path. If the value is absent, inherit the general setting. When a class supplies a list or object, replace the whole original. A rule that’s optional or conditional can still apply.
- Start provider pages with the IDs from the matching official export. Preserve path limits in the summaries, three-part rule IDs, related pages, links and deadline tables. Keep the duties of agencies, advisors, assessors and the program separate.
- Test the Rev5 example above and the program-only 20x Class A group AFC.CSO. Include shared rules, independent duties, exclusions, inherited values and a combination that isn’t allowed. Both frameworks should show the common Enforcing Consolidated Rules (ECR). Only Rev5 should show its closing provisions.

## 5. Put rules in reading order and keep links working

The draft stores IDs alphabetically. A separate list gives the order in which readers should encounter the rules.

- Follow display_order across the shared and framework-specific rules in each group. Keep the selected IDs in that order. Reject repeated or missing IDs and IDs belonging to another group. For v33, preserve the existing order when the list is absent.
- Build stable links from the object keys and headings from display names. Include ECR through `tools/config.json`. Test the combined Marketplace rule, the renamed administrative action rule and the new heading for the FedRAMP Rules Record. Keep existing URLs where the target survives.
- Show each designation with the definition from that release. Leave unlabeled rules alone. The labels BAR and DVR don’t authorize the site to weaken a requirement, hide evidence or excuse an assessment.
- Compare the full list and a filtered list with rules from both groups. Follow links in the Markdown and final HTML. Check the actual IDs in 20x Class A. Both versions have 117 records, but four IDs leave and four others take their place.

## 6. Separate edit history from provider deadlines

The old generator prints “Undated” when it finds a version where it expected a date. Even when you recover that date, it only tells the reader when the rule changed.

- Keep version IDs as strings so leading zeros and older formats survive. Look up the date in the changelog for that dataset before sorting. If there’s no match, show the version anyway. Preserve older updates that already give a date.
- Remove draft dependencies on the retired status and optional adoption fields. Omit empty columns. Keep the release adoption date separate from the dates for obtaining and maintaining certification, the default grace date, an assessment that ends grace and its absolute end date.
- For Rev5, preserve the distinction between requesting an exemption **before 2 p.m. Eastern on May 21, 2027** and applying **by 2 p.m. Eastern on June 11, 2027**. Keep the urgent agency need and case-by-case conditions. August 27, 2027 concerns finishing a small number of rules under an assurance improvement plan. It doesn’t extend the application deadline.
- Test an older dated entry, a version with a leading zero, an unknown version and a grace period with both an assessment trigger and an expiry date. Inspect the reference and provider pages for missing history, unexplained “Unknown” labels and empty deadline headings. Never invent a date or give everyone an individual exception.

## 7. Keep notes with the right instructions

If a note runs into a list of required evidence, a reader could mistake an explanation for something they have to submit.

- Accept both the old single note and the new ordered notes lists on rules, Key Security Indicators, definitions and notifications. Keep each notification’s notes with its own destination. Where a class supplies its own notes, replace the general list.
- Render administrative_actions separately for v34 and keep the older action format for v33. Distinguish actions FedRAMP may take from a provider’s plan to correct a problem. Preserve class-specific evidence, default values, conditions, time limits and links.
- In `tools/templates/partials/requirement.hbs` and the templates for definitions and indicators, change only the structure. Give notes and artifacts separate Markdown blocks in both the shared and class-specific cases.
- Check the resulting HTML with two notifications that have different notes, a class that replaces a list, a common definition, missing optional fields and a rule with both notes and artifacts. Count the items and check where each list ends.

## 8. Check what readers can find and download

Similar titles make it hard to choose the right class from search results. An old release link can be just as misleading if it downloads today’s rules.

- Use the existing mappings to include audience, framework and class in generated page titles. Compare pages that used to have identical titles. Preserve menu labels, URLs, authored headings and historical wording.
- Include only releases you can verify in the generated index. Keep current download links stable and leave files for earlier versions intact. Never reconstruct an older release from current files or present the test ZIP as official.
- Before writing each page, check for a hand-written page or another generated file at that path. Report conflicts. Verify that the intended pages appear in navigation and every destination exists. Exclude pilot data from the main downloads and menus.
- Check the host in canonical links, URLs in the manifest, links between JSON and HTML, reference counts, class indexes, control pages, indicator groups and generated search information. Leave external services unchanged.

## 9. Test both versions and return the changes

Apply the same generator changes to both local copies. Run the following from `tools/` in each one. Use small sample files for unusual cases. For all six provider profiles, compare the generated pages with the source data and matching exporter independently of the generator.

```sh
bun run build
bun run check
bun run check:site
bunx tsc -p tsconfig.json --noEmit
git -C .. status --short
git -C .. diff --check
git -C .. diff -- content .gitmodules tools/rules .github
```

- Compare the starting and ending state, including staged changes and untracked files. Preserve prior work. Your changes should cover only maintenance code, template structure, configuration and tests.
- Report the exact site and rules revisions, commands, results, profile differences, warnings and anything you couldn’t verify. Separate draft failures from anything that used to work in v33 and now fails. If you generated Markdown but never built the final pages, say which checks remain.
- Return the local diff and test report for review. Stop there. Don’t run a release, deploy the site, publish files or send changes upstream.
