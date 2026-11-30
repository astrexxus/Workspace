import type { LauncherBookmark, RoadmapToolMeta, SkillDefinition, VaultItem } from '../types/workspace';

export const ROADMAP_TOOLS: RoadmapToolMeta[] = [
  {
    id: 'tool-1',
    number: '01',
    phase: 1,
    phaseTitle: 'Phase 1: The Foundation',
    title: 'Idea-to-Spec Translator',
    shortTitle: 'Idea-to-Spec',
    subtitle: 'Turns a messy 2-sentence idea into a clear 4-part blueprint and ready-to-use system prompt.',
    whyFirst: 'Build this first so every future tool receives clear, structured instructions instead of guesswork.',
    outputLabel: '4-Part Blueprint',
  },
  {
    id: 'tool-2',
    number: '02',
    phase: 1,
    phaseTitle: 'Phase 1: The Foundation',
    title: 'Prompt & Template Vault',
    shortTitle: 'Prompt Vault',
    subtitle: 'Save your best blueprints, system prompts, and instructions with 1-click Copy and offline HTML export.',
    whyFirst: 'Keeps your reusable prompts organized so you never lose a winning instruction.',
    outputLabel: 'Offline vault.html',
  },
  {
    id: 'tool-3',
    number: '03',
    phase: 2,
    phaseTitle: 'Phase 2: Context & Code Helpers',
    title: 'Single-File Project Bundler',
    shortTitle: 'Project Bundler',
    subtitle: 'Combines all code files from any project folder into one clean .txt bundle or gives you bundler.py.',
    whyFirst: 'Lets you drop an entire project into AI Studio in one click when asking for help.',
    outputLabel: 'Bundle .txt + bundler.py',
  },
  {
    id: 'tool-4',
    number: '04',
    phase: 2,
    phaseTitle: 'Phase 2: Context & Code Helpers',
    title: 'Plain-English Bug Fixer',
    shortTitle: 'Bug Fixer',
    subtitle: 'Paste a broken file or bundle plus an error message to get a jargon-free explanation and full replacement file.',
    whyFirst: 'Fixes mistakes quickly without leaving you guessing where code snippets go.',
    outputLabel: 'Full Replacement File',
  },
  {
    id: 'tool-5',
    number: '05',
    phase: 3,
    phaseTitle: 'Phase 3: App & Asset Generators',
    title: 'Instant App Skeleton Generator',
    shortTitle: 'App Skeleton',
    subtitle: 'Turns any 4-part blueprint into a working single-page HTML app or Python script you can preview immediately.',
    whyFirst: 'Bridges the gap from idea to working software in one step at $0 cost.',
    outputLabel: 'index.html or app.py',
  },
  {
    id: 'tool-6',
    number: '06',
    phase: 3,
    phaseTitle: 'Phase 3: App & Asset Generators',
    title: 'UI & Style Customizer',
    shortTitle: 'UI Customizer',
    subtitle: 'Generates clean, accessible forms, buttons, cards, and headers with a consistent visual system.',
    whyFirst: 'Gives every small tool you build a crisp, consistent look without starting from scratch.',
    outputLabel: 'Copy-Paste UI Component',
  },
  {
    id: 'tool-7',
    number: '07',
    phase: 4,
    phaseTitle: 'Phase 4: Workspace Expansion',
    title: 'Your First API-Connected Tool',
    shortTitle: 'API-Connected Tool',
    subtitle: 'Test prompts live against Gemini and export a clean local Python or Node.js starter script.',
    whyFirst: 'Connects your tools directly to the free Gemini API so you do not have to copy-paste between tabs.',
    outputLabel: 'Local Starter Script',
  },
  {
    id: 'tool-8',
    number: '08',
    phase: 4,
    phaseTitle: 'Phase 4: Workspace Expansion',
    title: 'Workspace Launcher Hub',
    shortTitle: 'Launcher Hub',
    subtitle: 'Organizes all your tools, saved blueprints, and local project bookmarks into one downloadable index.html dashboard.',
    whyFirst: 'Brings your entire personal tool ecosystem together on one homepage.',
    outputLabel: 'Portable index.html Hub',
  },
];

export const SEED_VAULT_ITEMS: VaultItem[] = [
  {
    id: 'seed-translator',
    title: 'Tool 1: Idea-to-Spec Translator Prompt',
    category: 'System Prompts',
    updatedAt: 'Starter Kit',
    content: `You are my Idea-to-Spec Translator. When I give you a rough 1-2 sentence tool idea, convert it into a clean 4-part blueprint:
1. Purpose: What problem it solves in plain English.
2. Inputs: What the user types or uploads.
3. Step-by-Step Logic: Numbered steps showing how the tool transforms inputs.
4. Output Format: The exact structure of the final result.
Keep every step simple and beginner-friendly, using $0 free tools.`,
  },
  {
    id: 'seed-bug-fixer',
    title: 'Tool 4: Plain-English Bug Fixer Prompt',
    category: 'System Prompts',
    updatedAt: 'Starter Kit',
    content: `You are my Plain-English Bug Fixer. I will paste my project code and an error message.
1. Explain what broke in plain, everyday English (no jargon).
2. Explain why it happened in 2 sentences.
3. Output the COMPLETE, copy-paste-ready replacement file so I do not have to guess where snippets go.`,
  },
  {
    id: 'seed-sample-blueprint',
    title: 'Sample Blueprint: Meeting Notes to Action List',
    category: 'Blueprints',
    updatedAt: 'Example',
    content: `Purpose: Turn messy meeting notes into a clear checklist grouped by owner and deadline.
Inputs: Raw pasted meeting notes (plain text).
Step-by-Step Logic:
1. Scan the notes for tasks, decisions, and open questions.
2. Extract who is responsible and any mentioned dates.
3. Group tasks under Owner headings and put unassigned tasks in a Review section.
Output Format: Clean Markdown checklist with Owner, Task, and Due Date.`,
  },
];

export const SEED_BOOKMARKS: LauncherBookmark[] = [
  {
    id: 'bm-aistudio',
    title: 'Google AI Studio',
    description: 'Run free Gemini prompts, test system instructions, and create a free API key.',
    target: 'https://aistudio.google.com',
    category: 'Cloud Workspace',
  },
  {
    id: 'bm-vault',
    title: 'Local Prompt Vault (vault.html)',
    description: 'Your exported offline prompt and template library saved on your computer.',
    target: './vault.html',
    category: 'Local File',
  },
  {
    id: 'bm-bundler',
    title: 'Project Bundler Script (bundler.py)',
    description: 'Run python3 bundler.py inside any folder to create a single .txt snapshot.',
    target: './bundler.py',
    category: 'Local Utility',
  },
];

export const IDEA_EXAMPLES = [
  {
    label: 'Meeting Notes Cleaner',
    idea: 'I want a simple tool where I paste messy meeting notes and it pulls out every action item, who owns it, and when it is due.',
  },
  {
    label: 'Receipt Budget Helper',
    idea: 'A tool that reads pasted grocery or store receipts and sorts every item into Food, Household, or Fun with a quick total.',
  },
  {
    label: 'Study Quiz Maker',
    idea: 'Paste a page of my class notes and get 5 plain-English multiple choice questions with answers hidden until I check them.',
  },
];

export const BUNDLER_PYTHON_SCRIPT = `#!/usr/bin/env python3
"""
Tool 3: Single-File Project Bundler (Zero dependencies)
Combines all text/code files in the current folder into project-bundle.txt
so you can paste or upload your whole project into Google AI Studio at once.
"""

from pathlib import Path

SKIP_DIRS = {
    ".git", "node_modules", "dist", "build", "__pycache__",
    ".next", ".venv", "venv", ".idea", ".vscode"
}
ALLOWED_EXTS = {
    ".html", ".css", ".js", ".ts", ".tsx", ".jsx", ".py",
    ".json", ".md", ".txt", ".yml", ".yaml", ".env.example"
}
OUTPUT_FILE = "project-bundle.txt"


def bundle_project(root: Path) -> None:
    sections = []
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        if path.name == OUTPUT_FILE:
            continue
        if path.suffix.lower() not in ALLOWED_EXTS:
            continue

        rel_path = path.relative_to(root)
        try:
            content = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue

        sections.append(f"=== FILE: {rel_path} ===\\n{content.rstrip()}\\n")

    output_path = root / OUTPUT_FILE
    output_path.write_text("\\n".join(sections), encoding="utf-8")
    print(f"Bundled {len(sections)} files into {output_path}")


if __name__ == "__main__":
    bundle_project(Path("."))
`;

export const SKILL_STUDIO_META = {
  id: 'skill-studio' as const,
  number: 'EXT',
  phaseTitle: 'Workspace Extension',
  title: 'Skill Builder & Library',
  shortTitle: 'Skill Builder & Library',
  whyFirst:
    'Package your repeatable rules into portable SKILL.md modules you can reuse across projects and test live in Tool 7.',
  outputLabel: 'Reusable SKILL.md',
};

export const SEED_SKILLS: SkillDefinition[] = [
  {
    id: 'seed-skill-plain-english',
    slug: 'beginner-plain-english',
    title: 'Plain-English Beginner Tutor',
    category: 'Coding & Debug',
    description:
      'Use when explaining technical topics, errors, or setup steps to a beginner using $0 free tools.',
    whenToUse: [
      'User asks how a piece of code or error message works',
      'User is setting up a new local script or webpage',
      'User asks for next steps without knowing terminal jargon',
    ],
    rules: [
      'Always recommend $0 free tools or single-file HTML/Python solutions first.',
      'Explain every technical term in everyday English on first mention.',
      'Give one clear next step at a time instead of overwhelming with 10 options.',
      'When writing code, always output the complete copy-paste-ready file.',
    ],
    outputTemplate: `## What This Means
Plain-English summary in 2 sentences.

## Your Next Step
1. Exact action to take right now.`,
    updatedAt: 'Starter Kit',
  },
  {
    id: 'seed-skill-single-file',
    slug: 'single-file-web-tool',
    title: 'Single-File Web App Builder',
    category: 'UI & Design',
    description:
      'Use when turning a tool idea into a self-contained index.html file that runs offline by double-clicking.',
    whenToUse: [
      'User wants a quick web utility without frameworks or servers',
      'User asks for an offline HTML page they can keep on their desktop',
    ],
    rules: [
      'Place all HTML, CSS, and vanilla JavaScript in a single index.html file.',
      'Do not rely on paid APIs or external build steps.',
      'Use readable spacing, high-contrast text, and clear button labels.',
      'Include one working sample dataset so the user can test immediately.',
    ],
    outputTemplate: `<!doctype html>
<html lang="en">
  <!-- Complete single-file web tool -->
</html>`,
    updatedAt: 'Starter Kit',
  },
  {
    id: 'seed-skill-four-part-spec',
    slug: 'four-part-spec-writer',
    title: '4-Part Spec Translator',
    category: 'Workflows',
    description:
      'Use when converting a rough 1–2 sentence idea into a structured Purpose, Inputs, Logic, and Output blueprint.',
    whenToUse: [
      'User describes a vague app or automation idea',
      'Starting a new project before writing any code',
    ],
    rules: [
      'Define the Purpose in 2 plain sentences.',
      'List exact Inputs (what the user pastes, types, or uploads).',
      'Break Step-by-Step Logic into 3 to 6 numbered actions.',
      'Describe the Output Format so results are predictable every time.',
    ],
    outputTemplate: `1. Purpose: ...
2. Inputs: ...
3. Step-by-Step Logic: ...
4. Output Format: ...`,
    updatedAt: 'Starter Kit',
  },
];

export const S1_NIPR_SETUP_GUIDE: string[] = [
  'Verify which AI portal on your NIPR workstation is authorized for your data classification (use dummy placeholders like SM1 and 123-45-XXXX whenever working outside a CUI/PII-approved portal).',
  'Click "Export S1 Pack (.txt)" or copy individual skills below into a plain .txt file or OneNote notebook on your NIPR desktop.',
  'Open a fresh chat in your recommended model (ChatGPT for Excel/VBA/Adobe scripts and strict formatting; Gemini for long AR/SOP PDF cross-checks), paste the Skill as your first message, then paste your sanitized task.',
  'Run any generated Excel formulas, VBA macros, or Adobe Acrobat scripts locally on your NIPR desktop so real Soldier PII never leaves your workstation.',
];

export const S1_CLERK_PACK_SKILLS: SkillDefinition[] = [
  {
    id: 's1-clerk-memo',
    slug: 's1-ar25-50-memo-clerk',
    title: 'S1 Clerk 01: AR 25-50 Memo Writer & Checker',
    category: 'S1 Admin',
    recommendedModel: 'ChatGPT (Primary) or Gemini',
    description:
      'Use when drafting, formatting, or inspecting Army memorandums for AR 25-50 structure, paragraph numbering, tone, and completeness before Commander review.',
    setupSteps: [
      'Open your authorized NIPR ChatGPT or Gemini portal and start a new conversation.',
      'Paste this entire Skill card as Message 1 and add: "Acknowledge you are my AR 25-50 Memo Clerk and wait for my draft."',
      'Replace real Soldier names/DODIDs with placeholders ([SM NAME], [RANK], [DODID]) before pasting draft text.',
      'Paste the reviewed memo output into your standard unit Word letterhead template on NIPR and inspect 1-inch margins, office symbol, suspense date, and signature block.',
    ],
    whenToUse: [
      'Drafting a new memorandum for record (MFR), action memo, or endorsement',
      'Checking a Soldier or NCO draft for AR 25-50 paragraph numbering errors',
      'Tightening wordy paragraphs into clear, active military writing',
    ],
    rules: [
      'Follow AR 25-50 hierarchy strictly: 1., a., (1), (a), with no single sub-paragraph standing alone (never an "a." without a "b.").',
      'Include standard header placeholders: OFFICE SYMBOL, DATE, MEMORANDUM FOR, SUBJECT (under 10 words, Title Case or clear action phrase).',
      'Use active voice, short sentences, and place the bottom-line action in paragraph 1.',
      'Flag any missing POC line, suspense date, or enclosure reference at the bottom of the response.',
    ],
    outputTemplate: `OFFICE SYMBOL                                          [DD Month YYYY]

MEMORANDUM FOR [Recipient / Command]

SUBJECT: [Short Clear Subject]

1. Purpose. [1-2 direct sentences stating the action or decision requested.]
2. Background / Facts.
   a. [Supporting fact or regulation reference.]
   b. [Timeline or impact.]
3. Point of contact is the undersigned at [phone/email placeholder].

                                        [SIGNATURE BLOCK]
                                        [RANK, BRANCH]
                                        [Title]

[Enclosures]`,
    updatedAt: 'S1 Clerk Pack',
  },
  {
    id: 's1-clerk-tracker',
    slug: 's1-excel-tracker-vba-clerk',
    title: 'S1 Clerk 02: Excel Tracker & VBA Automation Builder',
    category: 'S1 Admin',
    recommendedModel: 'ChatGPT',
    description:
      'Use when building or fixing PERSTAT, Leaves, Flags, MedPros, EES, or Training Excel trackers using native formulas and VBA macros with zero 3rd-party software.',
    setupSteps: [
      'Open Excel on your NIPR desktop and note your exact column letters (e.g., Col A = Rank, Col B = Name, Col C = Suspense Date) without copying real Soldier names.',
      'Paste this Skill into ChatGPT, then describe your columns and what you want flagged or rolled up.',
      'For formulas: paste the generated formula directly into the target cell and drag down.',
      'For VBA macros: in Excel press Alt + F11 -> Insert -> Module -> paste the complete macro -> close the editor -> save workbook as .xlsm (Excel Macro-Enabled Workbook).',
    ],
    whenToUse: [
      'Building a PERSTAT roll-up, overdue NCOER/OER alert, or leave/pass tracker',
      'Fixing broken XLOOKUP, COUNTIFS, or Conditional Formatting rules',
      'Automating repetitive morning roster cleanup inside Excel without installing add-ins',
    ],
    rules: [
      'Provide exact copy-paste Excel formulas first before suggesting VBA.',
      'If VBA is needed, write clean, commented, self-contained Sub routines that require zero external references or internet access.',
      'Never use deprecated or M365-beta-only functions if standard XLOOKUP/INDEX-MATCH/COUNTIFS works reliably on DoD Office builds.',
      'Always state exact click-by-click instructions for where the Sergeant pastes the formula or macro.',
    ],
    outputTemplate: `## Formula Solution (Paste in Cell [X2])
=IF(C2="","",IF(C2-TODAY()<=14,"DUE SOON",IF(C2<TODAY(),"OVERDUE","OK")))

## Conditional Formatting Rule
- Formula: =$C2<TODAY()
- Format: Light crimson fill

## Step-by-Step Setup
1. Click cell D2 and paste the formula above.
2. Double-click the bottom-right corner of D2 to fill down.`,
    updatedAt: 'S1 Clerk Pack',
  },
  {
    id: 's1-clerk-pdf',
    slug: 's1-adobe-pdf-form-clerk',
    title: 'S1 Clerk 03: Adobe PDF Form & Roster Automator',
    category: 'S1 Admin',
    recommendedModel: 'ChatGPT',
    description:
      'Use when automating repetitive fillable DoD/DA PDF forms (DA 4187, DA 4856, DA 5960) locally using Adobe Acrobat Pro JavaScript or CSV/XFDF mail-merge.',
    setupSteps: [
      'Open your blank fillable DA/DD PDF in Adobe Acrobat Pro on NIPR -> click "Prepare Form" to read the exact internal field names (e.g., Text1, Rank_Box, DateField).',
      'Paste this Skill + the list of field names (never real PII) into ChatGPT and ask for either an Adobe Acrobat JavaScript snippet or an XFDF template.',
      'Run the script locally inside Adobe Acrobat Pro (Tools -> JavaScript -> Document JavaScripts or Action Wizard) or import the XFDF data file offline.',
      'Review the populated PDF locally before digital CAC signing.',
    ],
    whenToUse: [
      'Populating multiple DA 4187s, DA 4856s, or leave/pay forms from an Excel roster',
      'Calculating dates, totals, or auto-capitalizing text inside a fillable PDF',
      'Converting an Excel row into an offline XFDF import file for Adobe Acrobat Pro',
    ],
    rules: [
      'Only use built-in Adobe Acrobat Pro features (Prepare Form, Action Wizard, Acrobat JavaScript, or XFDF/FDF import)—no 3rd-party Python/Node tools.',
      'Remind the user to inspect exact field names in Prepare Form first since Army PDFs often have non-obvious field IDs.',
      'Provide complete, copy-paste-ready scripts or XFDF templates using dummy placeholder data.',
      'Explain how to test on 1 blank copy before batch-running.',
    ],
    outputTemplate: `// Adobe Acrobat JavaScript (Paste in Prepare Form -> Field Properties -> Calculate/Run)
var lastName = this.getField("LastName").valueAsString.trim().toUpperCase();
var firstName = this.getField("FirstName").valueAsString.trim().toUpperCase();
event.value = lastName + ", " + firstName;`,
    updatedAt: 'S1 Clerk Pack',
  },
  {
    id: 's1-clerk-pay',
    slug: 's1-pay-action-triage-clerk',
    title: 'S1 Clerk 04: Pay Action & Finance Packet Triage Clerk',
    category: 'S1 Admin',
    recommendedModel: 'Gemini or ChatGPT',
    description:
      'Use when checking Soldier pay inquiries (BAH/BAS, family sep, debt remission, bonus/special pay) for missing supporting documents before transmitting to Finance.',
    setupSteps: [
      'Open an authorized NIPR AI chat and paste this Skill.',
      'Describe ONLY the pay action type and list what documents are in the packet (e.g., "BAH w/ dependents start, has marriage cert and DA 5960, missing lease—anything else?"). Do NOT paste SSNs, LES PDFs, or bank routing numbers.',
      'Use the generated triage checklist and transmittal summary locally in your S1 tracker and GEARS/IPPS-A/TLMS packet.',
    ],
    whenToUse: [
      'Pre-screening a BAH, BAS, FSA, or Special Duty Pay packet before Finance submission',
      'Drafting a clean TLMS / Finance transmittal cover note',
      'Creating a standardized 1-page packet checklist for company clerks or Soldiers',
    ],
    rules: [
      'Never ask for or repeat SSNs, DODIDs, bank account numbers, or exact pay balances.',
      'Break every pay action into: Required Forms, Supporting Source Documents, Commander/Approver Signatures Needed, and Common Kickback Traps.',
      'Flag uncertainties clearly when local Finance Office / DFAS SOPs may require an extra local form.',
      'Output a fast scannable checklist a busy S1 Sergeant can verify in under 60 seconds.',
    ],
    outputTemplate: `## Packet Triage: [Pay Action Type]
### Required Forms
- [ ] DA 5960 (signed by Soldier & Commander)
### Supporting Documents
- [ ] Marriage Certificate / Birth Certificate / Orders
### Common Finance Kickback Traps
1. Missing effective date matching supporting order.
2. Unsigned or undated commander block.`,
    updatedAt: 'S1 Clerk Pack',
  },
  {
    id: 's1-clerk-regs',
    slug: 's1-reg-sop-cross-checker',
    title: 'S1 Clerk 05: Army Reg & SOP Cross-Checker',
    category: 'S1 Admin',
    recommendedModel: 'Gemini (Best for large PDFs)',
    description:
      'Use when cross-checking a sanitized personnel action, policy memo, or eligibility question against uploaded Army Regulations (AR 600-8-10, AR 600-8-19) or Brigade SOPs.',
    setupSteps: [
      'Open your authorized NIPR Gemini portal (best for handling full regulation PDFs and long SOPs).',
      'Upload the unclassified Army Regulation PDF or local BDE/BN SOP (verify it is unclassified/releasable for your portal).',
      'Paste this Skill plus your sanitized scenario or draft memo.',
      'Verify every cited paragraph number directly inside the source PDF before briefing the Commander.',
    ],
    whenToUse: [
      'Finding the exact paragraph in AR 600-8-10 (Leaves/Passes) or AR 600-8-19 (Promotions) for an unusual case',
      'Checking whether a draft unit policy conflicts with higher-headquarters SOP',
      'Summarizing a 60-page MILPER message or ALARACT into an S1 action brief',
    ],
    rules: [
      'Cite the exact regulation number, chapter, and paragraph from the provided document only—never guess or invent paragraph numbers.',
      'If the provided document does not state the answer clearly, say "Not explicitly covered in the provided text" and tell the Sergeant what section to check.',
      'Separate "Regulatory Requirement (Must)" from "Local Commander Discretion (May)".',
      'Keep the final brief concise enough to paste into a Commander update or command & staff slide.',
    ],
    outputTemplate: `## Regulatory Answer
Direct yes/no or rule summary in 2 sentences.

## Exact Citations Checked
- [AR / SOP #, Para X-X]: Plain-English rule summary.

## Commander Action / Discretion
- Required vs. optional steps.`,
    updatedAt: 'S1 Clerk Pack',
  },
];


