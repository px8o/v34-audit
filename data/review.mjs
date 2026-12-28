export const themes = [
  [
    "marketplace",
    "What must a provider publish on the Marketplace?",
    "Providers would keep the public page and the file that software reads up to date, even while preparing the full certification package.",
    "Suppose a provider adds a service. A customer should be able to recognize it by the name used in the provider’s marketing materials. Under the draft, that name would go on the public page and in the corresponding JSON file. The listing has its own deadlines, even if the provider hasn’t started using Certification Data Sharing.\n\nThe new rule, MKT-CSO-PMI, covers the service list, listing details and any reporting and review dates that apply. The certification package overview points readers there. For example, the old rule about the next quarterly review date already excluded 20x Class A. Removing that rule changes the count for Classes B, C and D only.",
    "MKT-CSO-PMI CPO-CSO-OVR CDS-CSO-PUB MKT-CSO-MLR CDS-CSO-SVC CCM-OCR-NRD CCM-QTR-NRD",
    "79",
  ],
  [
    "enforcement",
    "Which deadline applies to a provider?",
    "Six proposed rules explain when providers must meet requirements. Three of them deal specifically with Rev5 applications.",
    "For a new certification, look for the date labeled “obtain.” For an existing certification, look for “maintain.” If a grace period applies, a provider could leave some work unfinished by supplying a corrective action plan to complete it by the end of that period.\n\nA new Rev5 applicant would need to apply by 2 p.m. Eastern on June 11, 2027. If an agency has an urgent need, the provider could ask to apply late, but the request would have to arrive before 2 p.m. Eastern on May 21. FedRAMP would decide each case individually. A separate provision would allow a provider with an assurance improvement plan to finish a small number of rules by August 27. It wouldn’t extend the application deadline.\n\nThe draft also lists March 31, 2027, for adopting the release as a whole. It doesn’t explain which date takes priority if they differ.",
    "ECR-OFC-FRO ECR-MFC-FMO ECR-MFC-PIG ECR-ORF-DED ECR-ORF-LAR ECR-ORF-PIG",
    "77 90",
  ],
  [
    "designations",
    "Can providers submit less evidence?",
    "The draft labels 155 rules. It still leaves questions about what providers must document and what reviewers must check.",
    "Of 205 rules eligible for a label, 36 are Basic Administrative Rules (BAR). A provider would usually acknowledge the rule and briefly explain how it complies. Another 119 are Directly Verifiable Rules (DVR). FedRAMP can check the action itself, such as whether the provider replied to an email. The remaining 50 have neither label.\n\nThe Security Decision Record still asks providers to account for each applicable rule. Its section called FedRAMP Rules Record keeps the same ID, SDR-CSO-FRR. Until issue #67 settles the exceptions, a label alone gives teams no basis to skip a rule.",
    "FRD-BAR FRD-DVR SDR-CSO-FRR",
    "67",
  ],
  [
    "profiles",
    "How do you tell who a rule applies to?",
    "Two providers in the same class can follow different certification paths and have different responsibilities.",
    "For example, a Rev5 rule can apply only to providers working through an agency. A filter that checks just “Rev5” and “Class B” could also show the rule to Class B providers on the program path.\n\nThe draft lists the permitted combinations of certification type, path and class for each role. Together, the rules for a particular type and class make up a provider profile. Some responsibilities apply regardless of profile. A class can also have its own wording or exceptions. All six sets of provider rules changed, even where the count stayed the same.",
    "FRC-APP-AFC AFC-CSO-INB",
    "89 88 91",
  ],
  [
    "data",
    "Why do dates and links disappear in a preview?",
    "The files now identify edits by release version. The website still looks for a date beside each edit.",
    "To show when a rule changed, the site has to look up its version in the release history. To link related rules and terms, it needs the new “enriched” files, which include those connections. The standard files omit them. Common words remain in the dictionary even when the site skips automatic links.\n\nThe draft also groups notes into lists and calls actions FedRAMP may take “administrative actions.” The Certification Package Overview and Security Decision Record now distinguish the document’s own version from the rules version it follows.",
    "CPO-CSO-MTD SDR-CSO-MTD AFC-FRP-AOR VER-RPT-PER",
    "76 78 80 81 83 84 85 86",
  ],
  [
    "tooling",
    "What’s in the download, and what’s still a pilot?",
    "The public download combines the main rules. Phase 4 participants have a separate file.",
    "The tools that check the files and prepare downloads now run in Bun. They replace the earlier Python release scripts and the automatic checks that ran before a commit. The test download predates the last 17 changes reviewed here. Testing that download alone would miss those changes.\n\nNeither the main ZIP file nor the source archive includes the Phase 4 pilot. Use the reviewed pilot file only for confirmed participants. Its first revision left proposed policy edits for later, so passing the file checks doesn’t show that those proposals made it in.",
    "",
    "87",
  ],
];

export const work = [
  [
    "67",
    "What must a reviewer still check?",
    "Decide which of the 50 remaining rules need a label. For each label, specify what the provider records and what an independent reviewer verifies. The instructions for both groups need to agree.",
  ],
  [
    "77",
    "Which date takes priority?",
    "A provider may see March 31 for the release and a later assessment date for a particular rule. Explain which deadline controls, when any grace period ends and how a provider can demonstrate compliance. Treat requests to apply late for Rev5 separately.",
  ],
  [
    "91",
    "Can someone follow the rules in order?",
    "The file checks confirm that every rule appears in the list. A reviewer still needs to read each group in order, especially where shared rules and rules for one certification type appear together. Do the instructions explain each prerequisite before asking readers to use it?",
  ],
  [
    "57",
    "How can someone suggest a change?",
    "A contributor can find instructions for maintaining the files but still needs to know where to send a proposal, who reviews it and how to follow the decision. Document those steps together.",
  ],
];

export const findings = [
  [
    "log-gap",
    "Which changes are missing from the release notes?",
    "The revision named in the changelog is five commits behind the draft reviewed here. One of the five edits the changelog itself. Check that the notes cover the new name for SDR-CSO-FRR, both labels and their definitions, and the release adoption date. Also compare the wording changes in the two data sharing rules linked below.",
    "SDR-CSO-FRR FRD-BAR FRD-DVR CDS-TRC-ACL CDS-UTC-AGA",
  ],
  [
    "listing-gap",
    "Would scheduling a Class A assessment keep a listing active?",
    "The rule gives a provider two years from its first listing to apply or schedule an initial assessment. But the paragraph about removing listings names only Classes B, C and D. A Class A provider could reasonably reach two different conclusions. Resolve that question in the rule and the release notes.",
    "MKT-IIP-DLA",
  ],
  [
    "release-gap",
    "Which version did the test release use?",
    "The test ZIP comes from an earlier revision. The newer draft has a future update date and a flag that says it’s a release. Neither tells readers what FedRAMP has published. Check the public list of downloads, then test the final ZIP, its version details and each provider file together.",
    "",
  ],
  [
    "copy-gap",
    "Which wording changes should appear in a rule’s history?",
    "The changelog says some edits to terminology and names are missing from individual histories. Decide which to include so a reader can trace a changed name. The Marketplace rule also repeats “to” in the sentence about governance, risk and compliance tools.",
    "MKT-CSO-PMI AFC-FRP-CDS FRD-FCR VDR-CSO-DET VDR-CSO-RES",
  ],
];

export const compatibility = [
  [
    "Can the site build the release page?",
    "Incompatible",
    "The site verified 205 output files with v33. With v34 it stopped at line 135. The code expects every section of the changelog to contain a list of notes, but commit holds one revision number. Even after that fix, the template would describe a local draft as a published release.",
    "build-sources.ts#L119-L140",
    2,
  ],
  [
    "Can providers still download their rules?",
    "Supported",
    "The export tools in both versions produced a definitions file and all six standard provider files with the same basic commands. This checks that the files can be made. Step 4 checks which rules belong in them.",
    "profile-export.ts",
    3,
  ],
  [
    "Can the site identify who a rule applies to?",
    "Incompatible",
    "The old code looks for separate lists of classes, paths, types and affected groups. The draft groups them under stakeholder and profiles. In a partial build, the page for Enforcing Consolidated Rules (ECR) said “Unknown” for both 20x and Rev5.",
    "build-markdown.ts#L898-L975",
    4,
  ],
  [
    "Will the rules appear in the intended order?",
    "Missing",
    "The file now stores rules alphabetically. The generator ignores display_order, which gives the reading order, and designation, which identifies administrative and directly verifiable rules. A page can list every rule and still put the steps in the wrong order.",
    "build-markdown.ts",
    5,
  ],
  [
    "Will links to related rules and definitions work?",
    "Incompatible",
    "The site looks for links in the standard file and uses do_not_link to skip some words. The draft supplies links in separate enriched files and marks common definitions with common. Changing the standard download to put the links back would change what other software receives.",
    "build-markdown.ts#L2742-L2821",
    3,
  ],
  [
    "Can readers see when a rule changed?",
    "Incompatible",
    "The partial build showed “Undated” 436 times in the main reference files, up from zero with v33. The draft gives the version of each change. The site needs to look up the date for that version and keep it separate from deadlines for providers.",
    "build-markdown.ts#L2244-L2248",
    6,
  ],
  [
    "Will readers see all the notes and evidence?",
    "Partial",
    "The site already handles lists of notes on some rules. For notifications it still expects a single note. It also looks for the old corrective_actions field and can run notes and required evidence together in one list. A class may have its own list that replaces the general one.",
    "build-markdown.ts#L2550-L2559",
    7,
  ],
  [
    "Can readers find the right class and release?",
    "Partial",
    "The current site lists downloads for the latest release. It still needs links to available past releases and enriched files. Several class pages share a title, so search results can look identical. We didn’t test how outside search engines rank them.",
    "build-sources.ts",
    8,
  ],
  [
    "Does the complete site work with the draft?",
    "Unverified",
    "Running the Markdown generator separately produced 212 files. That test skipped the step that failed. It tells us where text is missing, but only a full build can check the finished pages, navigation and links for every audience.",
    "build.ts",
    9,
  ],
];

export const ticketNotes = {
  "rules#57":
    "The guides explain how to maintain the files. They still leave an outside contributor guessing where to submit a suggestion and how it will be reviewed.",
  "rules#67":
    "The draft labels 155 of the 205 eligible rules. The issue stays open because providers and assessors still need to know what evidence each label calls for.",
  "rules#68":
    "This cleanup dates to v33. A rule can apply to a class without naming it in the statement. Check the list of permitted classes and any class exceptions.",
  "rules#74":
    "Providers can report without first adopting Certification Data Sharing. The draft keeps the reporting duty and the summaries of activity in VER-RPT-PER.",
  "rules#75":
    "Scheduling an assessment is one way to keep a listing active. The paragraph on removal mentions only Classes B, C and D, leaving the Class A case unclear.",
  "rules#76":
    "FedRAMP renamed the rule about its actions from AFC-FRP-COR to AFC-FRP-AOR. Eight records use administrative_actions. The site still needs to display those actions, and some edits are missing from the history.",
  "rules#77":
    "Six new rules explain deadlines and grace periods. The draft still needs to say how the release adoption date affects a provider whose next assessment falls later.",
  "rules#78":
    "The Certification Package Overview and Security Decision Record now give the rules version separately. A reader can tell which rules the author used even if the document has since been revised.",
  "rules#79":
    "Five rules about the public listing now sit under MKT-CSO-PMI. Guidance that points to the old rules needs to explain which details providers can publish before the full package is ready.",
  "rules#80":
    "The record of an edit now names its release. The current site looks for a date instead and prints “Undated.”",
  "rules#81":
    "Notifications can now have several notes. The website still looks for one, so readers could miss instructions.",
  "rules#82":
    "The evidence requested for SCN-CSO-EVA now says “description of the change”.",
  "rules#83":
    "The standard file no longer lists related rules and terms. The website currently reads those lists directly and will need to get them from the enriched files.",
  "rules#84":
    "The exporter can include cross-references in the complete rules file or in a provider’s file. Definitions still come in a separate standard file.",
  "rules#85":
    "A single field called common now replaces two filters. Readers should still be able to look up a common term even when the site doesn’t automatically link it.",
  "rules#86":
    "The draft drops older fields for status, short names and optional adoption. The site still needs to identify the audience correctly where it now prints “Unknown.”",
  "rules#87":
    "The workflow selects the full test suite for changes to main, pull requests and manual runs. We checked the instructions in the file. We didn’t run the workflow on GitHub.",
  "rules#88":
    "Rules are stored alphabetically. The display_order list tells the website how to present them. Issue #91 asks whether that sequence makes sense to readers.",
  "rules#89":
    "The draft now says which classes go with each certification path. The site checks them separately and can show a rule to the wrong group.",
  "rules#90":
    "The draft sets March 31, 2027 as the release adoption date in info.adopt_by. Its release notes don’t explain what that means for providers.",
  "rules#91":
    "The files now specify an order for each group of rules. Someone still needs to read them in that order to check that each step follows from the previous one.",
  "2026#167":
    "The latest release has downloads, provider files and an index of those files. Access to earlier releases is still incomplete, and the site can’t yet read the draft changelog.",
  "2026#170":
    "The site lists supporting materials under “Artifacts.” The reading guide doesn’t explain the term, and some of those lists run into the preceding notes.",
  "2026#176":
    "Each provider class page now links to its downloads. Check those links again after changing how the site builds the files.",
  "2026#181":
    "The guide tells providers to use the next completed assessment. The Rev5 table uses the start date. An assessment lasting several months makes that difference consequential.",
  "2026#182":
    "Capitalized words like MUST can make advice sound like a separate requirement. Check the writer’s own advice separately from quoted rules and historical text.",
  "2026#183":
    "Check pages with both notes and a list of supporting documents. The site can join them into a single list, especially when one class has different requirements.",
  "2026#186":
    "The Rev5 guide already separates initial and annual assessments. Readers need the same distinction where general guidance could apply to either phase.",
  "2026#191":
    "Two examples already point to the wrong rules in v33. Two more use IDs that the draft retires. Fix the first pair now and change the others when the rules change.",
  "2026#192":
    "Several pages have identical titles in search results. Include the audience and class in titles that the site generates, while keeping current links and menus.",
};

// Tie each heading to the beginning of its source note so reordered notes keep their heading.
export const releaseHeadings = {
  "MKT-CSO-PMI (Public Marketplace Inform":
    "Providers would keep one public listing in two formats",
  "MKT-CSO-PMI incorporates the public se":
    "What the service list and upcoming dates should include",
  "CPO-CSO-OVR (Overview of the Cloud Ser":
    "The package overview points to the public listing",
  "CPO-CSO-MTD (Certification Package Ove":
    "Which version of the rules did the author use?",
  "MKT-IIP-DLA (Deadline for Assessment) ":
    "How a provider can keep or restore a Marketplace listing",
  "AFC-FRP-AOR (Explain Administrative Ac":
    "When FedRAMP needs to explain what action it will take",
  "VER-RPT-PER (Persistent Reporting) rem":
    "Providers still report vulnerability activity",
  "ECR-OFC-FRO (Follow Rules to Obtain Fe":
    "Which dates apply to new and existing certifications?",
  "ECR-ORF-DED (Final Deadline for Rev5 A":
    "Permission to apply late requires an earlier request",
  "ECR-ORF-PIG (Partial Implementation Gr":
    "How an improvement plan can cover a few unfinished rules",
  "VDR-CSO-DET (Vulnerability Detection E":
    "Two vulnerability rules have new names",
  "SCN-CSO-EVA (Evaluate Changes) correct":
    "A correction to the description of evidence",
  "**Breaking change for rule selection.*":
    "Software needs a new way to select rules",
  "Match the responsible party to `applic":
    "Find the responsible party and the allowed classes",
  "In the consolidated source, read `info":
    "Combine shared rules with those for the selected framework",
  "Apply `varies_by_class.<class>.applica":
    "Check whether a class has an exception",
  "Check the path even in a provider expo":
    "A class match alone can give readers the wrong rules",
  "**Breaking change for cross-references": "Where the cross-references went",
  "Open `enriched/fedramp-consolidated-ru":
    "How to find the file that includes links",
  "On each FRR rule or KSI indicator, rea":
    "Where to look up related rules and definitions",
  "Matches come from statements and notes":
    "A link to a rule doesn’t mean it applies to you",
  "Use `info.enriched.index[id].path` as ":
    "How to find a record inside a large file",
  "**Reading order.** Rule IDs are stored":
    "Why alphabetical order can put the steps out of sequence",
  "The new optional `grace.expires` date ":
    "Where to find the last possible day of a grace period",
  "Definitions, rules, indicators and ind":
    "Even a single note now comes in a list",
  "The optional `common` flag replaces `d": "Common words stay in the glossary",
  "Omit `notification` when there are no ":
    "Which details a notification needs",
  "Use object keys for identifiers. Docum":
    "Which names, status fields and dates disappeared",
  "The `administrative_actions` field rep":
    "How FedRAMP’s actions differ from a provider’s corrections",
  "Each `updated` entry now records a ver": "How to tell when a rule changed",
  "The shared schema now accepts uppercas":
    "Where uppercase and lowercase class letters matter",
  "From the repository root, run `bun too":
    "How to create files with cross-references",
  "Validate the original source against t":
    "How to check the source files and the generated files",
  "Bun 1.5.0 replaces the Python release ":
    "How the release tools build a single ZIP file",
  "Every push runs the offline `bun run t":
    "When the automated checks include live links",
  "Repair commands preview proposed chang":
    "How to preview a repair before changing the source",
  "Generated files identify `tools/export":
    "How to recognize a file the exporter created",
};

export const recordNotes = {
  "AFC-CSO-NOC":
    "Notification instructions now point to Public Marketplace Information. Each notification keeps its own list of notes.",
  "AFC-FRP-CDS":
    "The instructions call the actions FedRAMP takes “administrative” to distinguish them from steps a provider takes to correct a problem.",
  "CDS-CSO-AVR":
    "Software can now read the 30-day period directly for each class. The period was already in the text.",
  "CDS-CSO-UTC":
    "Each class now has a list for its notes. The draft keeps the wording of those notes.",
  "CDS-TRC-ACL":
    "The text changes “six months” to “6 months” and adds fields that software can read. Trust centers still need to keep access summaries for at least six months.",
  "CDS-UTC-AGA":
    "The sentence now makes clear that providers should give agencies access to the certification package on request. It still says SHOULD.",
  "CPO-CSO-MTD":
    "The overview now identifies which rules the provider followed. Its own version and update details appear separately.",
  "CPO-CSO-OVR":
    "Instead of listing public information and services separately, the overview points to the combined Marketplace rule. See the list for your class.",
  "FRC-APP-MLF":
    "The application instructions now refer to MKT-CSO-PMI for the public listing. That rule replaces MKT-CSO-MLR.",
  "FRC-CSO-PKG":
    "The package instructions use the full name Ongoing Certification Report for the report they already referenced.",
  "FRD-FCR":
    "The definition uses “administrative” for actions by FedRAMP. This helps distinguish them from a provider’s corrective actions.",
  "MKT-IIP-DLA":
    "Applying is now an explicit alternative to scheduling an assessment. The paragraph about removal names Classes B, C and D. The Class A case remains unclear.",
  "SCN-CSO-EVA":
    "The draft fixes a typo in “description of the change” and removes extra spacing. The list of questions still asks for the same information.",
  "SDR-CSO-MTD":
    "The Security Decision Record now identifies the rules the provider used, separately from the version and dates of the document itself.",
  "SI-08":
    "The guidance differs only in spacing. The wording about how to describe email protection stays the same.",
  "VDR-TFR-MVF":
    "The draft removes a separate exclusion for Class A. This rule belongs to Rev5, whose provider paths already limit this group to Classes B, C and D.",
  "VER-RPT-PER":
    "The draft drops the reference to Certification Data Sharing. Providers still have to report vulnerability activity and summarize what happened since the last report.",
};
