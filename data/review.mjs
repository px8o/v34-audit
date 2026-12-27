// Human-reviewed conclusions. Keep claim, evidence and follow-up together.
export const themes = [
  [
    "marketplace",
    "One public Marketplace record",
    "Service lists, listing details and reporting dates move into MKT-CSO-PMI.",
    "The draft replaces five separate entries with public, current offering information in human-readable and JSON forms. Providers can no longer infer the listing timetable from Certification Data Sharing adoption. CPO-CSO-OVR now points to the combined record. For Class A, the removed quarterly review date was already outside the profile.",
    "MKT-CSO-PMI CPO-CSO-OVR CDS-CSO-PUB MKT-CSO-MLR CDS-CSO-SVC CCM-OCR-NRD CCM-QTR-NRD",
    "79",
  ],
  [
    "enforcement",
    "Six new enforcement rules",
    "Obtain, maintain, grace and Rev5 closeout now have explicit rule IDs.",
    "The three common ECR rules distinguish new certifications from maintenance and describe a conditional corrective action plan during grace. Three Rev5 rules address the application deadline, a separate exemption request and limited partial implementation. The new release-level adopt_by is a fourth timing concept. The draft needs to explain how that date interacts with ruleset dates.",
    "ECR-OFC-FRO ECR-MFC-FMO ECR-MFC-PIG ECR-ORF-DED ECR-ORF-LAR ECR-ORF-PIG",
    "77 90",
  ],
  [
    "designations",
    "155 rules carry new designations",
    "36 Basic Administrative Rules and 119 Directly Verifiable Rules leave 50 eligible records unclassified.",
    "The definitions and tags are present. The Security Decision Record still calls for information for each applicable rule. Finish the exceptions and independent reviewer completeness checks before telling teams to reduce evidence. SDR-CSO-FRR keeps its ID but changes its name to FedRAMP Rules Record.",
    "FRD-BAR FRD-DVR SDR-CSO-FRR",
    "67",
  ],
  [
    "profiles",
    "Applicability now depends on the path",
    "One declaration ties the stakeholder to the permitted type, path and class combinations.",
    "Flat filters can create combinations the draft never permits. A rule can belong to just the Rev5 Agency path, and an empty profiles map can describe an independent responsibility. Class overrides still apply. The six exported profiles change membership even where total counts match. Read display_order for presentation and the profile declaration for scope.",
    "FRC-APP-AFC AFC-CSO-INB",
    "89 88 91",
  ],
  [
    "data",
    "History and cross-references moved",
    "The site needs version-aware history and enriched data for related rules and terms.",
    "Source rules no longer store computed related or terms lists. Enriched exports derive them and add record indexes and control mappings. Common terms stay available for lookup. The draft standardizes notes arrays, replaces corrective_actions with administrative_actions, and records history by version. CPO and SDR metadata now identify both the document and the rules version used.",
    "CPO-CSO-MTD SDR-CSO-MTD AFC-FRP-AOR VER-RPT-PER",
    "76 78 80 81 83 84 85 86",
  ],
  [
    "tooling",
    "A separate pilot and new release tooling",
    "The Phase 4 overlay has its own scope. The release pipeline now builds one consolidated archive.",
    "The fork moves validation, repair, export and release verification into Bun and replaces the old hook and Python release path. Its test release predates the final 17 commits. Pilot data stays outside the public consolidated ZIP and the source tarball. Use the pinned pilot file only for confirmed participants. The initial overlay commit explicitly deferred RFC edits, so validation alone cannot establish pilot policy coverage.",
    "",
    "87",
  ],
];
export const work = [
  [
    "67",
    "Finish the designation policy",
    "Classify the remaining eligible rules. Decide the evidence and assessor checks that remain for BAR and DVR, then reconcile SDR and IVV. Avoid inferring exemptions from a tag.",
  ],
  [
    "77",
    "Reconcile the adoption clocks",
    "Explain how the March 31 draft adoption target interacts with obtain, maintain, assessment-triggered grace and absolute expiry. Check the limited Rev5 application exception separately.",
  ],
  [
    "91",
    "Review the reading order",
    "The schema verifies membership. Walk each subset as a reader, including mixed-framework lists, and put prerequisite steps before dependent ones.",
  ],
  [
    "57",
    "Explain how to contribute",
    "Document the accepted feedback channel and review process. Keep collaboration guidance distinct from release engineering.",
  ],
];
export const findings = [
  [
    "log-gap",
    "The changelog stops short of the latest work",
    "Its commit pointer is five commits behind the reviewed head, including the changelog update itself. Reconcile the SDR-CSO-FRR title, the two designation definitions and tags, and the adopt_by field. Check CDS-TRC-ACL and CDS-UTC-AGA wording edits before freezing the summary.",
    "SDR-CSO-FRR FRD-BAR FRD-DVR CDS-TRC-ACL CDS-UTC-AGA",
  ],
  [
    "listing-gap",
    "One rule gives two versions of the assessment option",
    "MKT-IIP-DLA allows application or scheduling an initial assessment. Its removal provision names Classes B, C and D specifically. Resolve whether a Class A assessment alone qualifies and align the statement, action and release notes.",
    "MKT-IIP-DLA",
  ],
  [
    "release-gap",
    "The fork’s release is a rehearsal",
    "The test ZIP and current source are different revisions. The draft uses a future update date and release flag. Keep the live manifest authoritative for current publication. Retest the final ZIP, profiles and release metadata together.",
    "",
  ],
  [
    "copy-gap",
    "Finish a wording and history pass",
    "MKT-CSO-PMI repeats “to” in the phrase about GRC tools. The changelog explicitly flags missing update history for terminology and display-name edits. Decide which changes belong in the per-record history before consumers rely on it.",
    "MKT-CSO-PMI AFC-FRP-CDS FRD-FCR VDR-CSO-DET VDR-CSO-RES",
  ],
];
export const compatibility = [
  [
    "Release generation",
    "Incompatible",
    "The baseline built and verified 205 artifacts. The draft stopped at build-sources.ts line 135. Its commit string is treated as a list of release notes. The template also describes any selected checkout as released.",
    "build-sources.ts#L119-L140",
    2,
  ],
  [
    "Provider exports",
    "Supported",
    "Both pinned exporters produced definitions and the six standard provider profiles. The CLI entry point and basic arguments still work. Output semantics need separate checks.",
    "profile-export.ts",
    3,
  ],
  [
    "Profile and path selection",
    "Incompatible",
    "The site reads flat classes, paths, types and affects. The draft supplies stakeholder and profiles. The standalone ECR reference showed Unknown for both overall applicability headings.",
    "build-markdown.ts#L898-L975",
    4,
  ],
  [
    "Display order and designations",
    "Missing",
    "The generator does not consume display_order or designation. Source keys now sort alphabetically. Check mixed buckets before trusting the displayed sequence.",
    "build-markdown.ts",
    5,
  ],
  [
    "Related rules and terms",
    "Incompatible",
    "The generator reads legacy arrays and do_not_link. The new fields live in optional enriched exports and definitions use common. Standard JSON must stay unmodified.",
    "build-markdown.ts#L2742-L2821",
    3,
  ],
  [
    "History and dates",
    "Incompatible",
    "Standalone generation produced 436 Undated entries across top-level reference Markdown files, up from zero. Grace expiry and release adoption need separate rendering.",
    "build-markdown.ts#L2244-L2248",
    6,
  ],
  [
    "Notes, actions and evidence",
    "Partial",
    "Some rule arrays already work. Notifications read a singular note, action lists use corrective_actions, and notes can run into artifacts. Preserve the class-specific replacements.",
    "build-markdown.ts#L2550-L2559",
    7,
  ],
  [
    "Search and release archive",
    "Partial",
    "The current build has downloads and a manifest. Historical releases, distinct class titles and enriched downloads still need work. Search ranking on external services was not tested.",
    "build-sources.ts",
    8,
  ],
  [
    "Complete draft site",
    "Unverified",
    "The standalone Markdown run wrote 212 files, bypassing the failed Sources step. It cannot establish that navigation, links, final HTML or every audience page are correct.",
    "build.ts",
    9,
  ],
];
export const ticketNotes = {
  "rules#57":
    "Still open. The analysis and maintenance guides do not settle the external contribution process.",
  "rules#67":
    "In progress. 155 of 205 eligible rules have BAR or DVR. Evidence reduction and assessor checks remain unsettled.",
  "rules#68":
    "Earlier v33 cleanup. Class applicability now needs to come from declarations and overrides, even when the statement omits class names.",
  "rules#74":
    "VER-RPT-PER drops the CDS dependency. Reporting and activity summaries remain.",
  "rules#75":
    "The removal condition names B, C and D. The main statement leaves the assessment class open. Resolve the boundary.",
  "rules#76":
    "AFC-FRP-AOR replaces AFC-FRP-COR. Eight records use administrative_actions. Update the renderer and check the history omissions.",
  "rules#77":
    "Six ECR rules now cover much of the request. Reconcile adopt_by, grace triggers and enforcement before closing.",
  "rules#78":
    "CPO-CSO-MTD and SDR-CSO-MTD identify the rules baseline and version separately from the document’s own metadata.",
  "rules#79":
    "MKT-CSO-PMI absorbs five entries. Check narrative references, availability and transition messaging.",
  "rules#80":
    "Updated entries now identify versions. Existing site rendering falls back to Undated.",
  "rules#81":
    "The source now uses notes arrays. The site still expects singular notification notes.",
  "rules#82":
    "The SCN-CSO-EVA evidence text now reads “description of the change”.",
  "rules#83":
    "Computed related and terms arrays left the source. The old site reads them directly.",
  "rules#84":
    "Enriched consolidated and provider exports are available. Definitions use their own standard file.",
  "rules#85":
    "The common flag replaces two legacy filters. Keep common definitions discoverable.",
  "rules#86":
    "Legacy status, short names and optional adoption metadata were removed. Generated applicability still shows Unknown.",
  "rules#87":
    "The workflow selects test:full for main, pull requests and manual runs. This is a source review of the workflow, without a hosted run.",
  "rules#88":
    "Stored keys are alphabetical. Subset display_order carries the reading sequence. Editorial review remains under #91.",
  "rules#89":
    "The path-specific matrix landed. Existing site filters assume flat arrays.",
  "rules#90":
    "info.adopt_by is present with the draft value 2027-03-31. The v34 changelog has no corresponding explanation.",
  "rules#91": "Ordering fields exist. A logical reading pass is still open.",
  "2026#167":
    "Partially delivered. The latest downloads, profiles and manifest exist. Check history and the draft parser.",
  "2026#170":
    "Artifact rendering exists. The narrative explanation and separation from notes still need attention.",
  "2026#176":
    "Provider class indexes expose downloads. Keep their links covered by regression tests.",
  "2026#181":
    "The manual deadline guide says completed. The generated Rev5 table uses the assessment start.",
  "2026#182":
    "Review uppercase force in guidance. Keep explanations, quotations and historical records distinct.",
  "2026#183":
    "Test adjacent notes and artifacts under both common and class-specific rendering.",
  "2026#186":
    "Label the phase of assessment guidance. The Rev5 page already separates initial and annual sections.",
  "2026#191":
    "Two older examples need correction now. The draft retires two more IDs in active guidance.",
  "2026#192":
    "Qualify generated page titles by audience and class. Preserve navigation and existing URLs.",
};
