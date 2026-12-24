---
id: alpha-dino-island-handbook-documents
version: "0.8.0"
title: Documents
type: standard
summary: "Where guidance belongs, how to write folder standards and how to maintain document identity."
created: 2026-12-08 6:39 PM EST
updated: 2026-12-24 10:49 AM EST
tags: [handbook, documentation, metadata, naming, versions, standards]
related: [alpha-dino-island-handbook-writing, alpha-dino-island-handbook-verification]
---

# Documents

Begin with the [reader’s question](knowledge.md#where-knowledge-belongs). Update the existing explanation wherever possible. Use [Writing](writing.md) to preserve the reason for a choice and [Verification](verification.md#documentation-checks) to check the result.

## Metadata

Every Markdown document starts with this header. The two instruction files are exceptions. Agents read `AGENTS.md` directly, and `CLAUDE.md` loads it with `@AGENTS.md`. Both keep their shorter headers.

The [GitHub welcome page](../.github/README.md) wraps its complete header in an HTML comment so families see the game first. Read the YAML inside that comment when checking its revision. The [root README](../README.md) keeps its opening YAML for workspace discovery and owns the detailed instructions. Link to those steps from the welcome page so a change to the controls needs only one explanation.

```yaml
---
id: alpha-dino-island-plans-next
version: "0.1.0"
title: Next
type: plan
summary: The roadmap distinguishes selected work from suggestions for later playtests.
created: 2026-12-06 9:15 AM EST
updated: 2026-12-06 9:15 AM EST
tags: [plan, next]
related: [alpha-dino-island-plans-standards]
---
```

| Field | What it holds |
|---|---|
| `id` | Keep permanent IDs, including older prefixes, when moving or renaming a file. New IDs use lowercase words joined by hyphens and begin with `alpha-dino-island-`. |
| `version` | A document revision in quotes, such as `"0.1.0"`. Raise it for a change to the document. The README text and release headings identify the released game. A plan can name a target version. See [Versions](#versions). |
| `title` | The document's name as a reader would search for it. |
| `type` | What kind of document it is: `index`, `standard`, `plan`, `changelog`, `credits`, `playtest`, `check`, `note`, `reference` or `template`. |
| `summary` | One or two sentences saying what the document is, as a search result would show it. |
| `created` | When it was first written. Set once. |
| `updated` | When it last changed in substance. |
| `tags` | Lowercase words someone might search for. |
| `related` | The `id`s of closely connected documents. |

Write dates as `YYYY-MM-DD h:MM AM/PM TZ`, for example `2026-12-06 9:15 AM EST`, taken from the computer's clock.

Code files and model files do not carry this header. They are described by the `STANDARDS.md` of the folder they live in.

## Names

- **Name the thing what it is, or use the name the games industry already uses.** Test a name by describing it: if the first word of the description is a better name, use that word.
- **Folders:** lowercase words joined by hyphens, for example `visitor-centre`, `tyrannosaurus-rex`.
- **Standard documents:** capital letters, always the same name for the same job:
  - `README.md`: what something is and how to use it;
  - `STANDARDS.md`: what belongs in a folder;
  - `CHANGELOG.md`: finished changes;
  - `AGENTS.md`: how to work on the game, for agents and people alike;
  - `CREDITS.md`: credits for work made by others.
- **Other documents and code files:** lowercase words joined by hyphens, for example `camp.js`, `chunk-generator.js`. The documents in `plans/` are named in `plans/STANDARDS.md`.
- **Headings:** use words someone could find by looking for their question. The first sentence under a heading should make sense to someone who followed a direct link.
- **A document covers one subject.** Give a subject a separate document when its decisions need independent maintenance and the project structure provides for it. Link from the original. Length alone is no reason to split.

## The files at the repository's root

| File | Holds |
|---|---|
| `README.md` | What the game is, the game's version (in its text), how to open and play it, and how the repository and the game are organized. Read by anyone, including the public. `type: index`. |
| `CHANGELOG.md` | Released versions and separately dated working-environment changes. |
| `AGENTS.md` | Where to start, who decides, how to follow a request and where to check the result. |
| `CLAUDE.md` | Loads `AGENTS.md` for Claude Code. |
| `CREDITS.md` | Every model made by someone else: title, author, source, licence and what we changed. Ships with the game. `type: credits`. |
| `LICENSE` | What others may do with the game's own code (MIT). Licences for others' work sit with that work. |
| `.gitignore`, `.gitattributes` | What git leaves out of the public repository (test results, recordings, downloaded source models), and how it stores line endings. |

Use [Plans](../plans/STANDARDS.md) for unfinished work. Before proposing removal, trace incoming links, tools, portable copies, credits and any use as historical evidence. A template can guide every new species without ever loading in the game. Preserve lasting decisions, repair links and establish [authority to remove it](../AGENTS.md#decision-needed-flag). Follow [Plan history](../archive/STANDARDS.md#original-handoffs) to protect original material. Git history can recover only committed versions.

## Versions

Versions are three numbers, `MAJOR.MINOR.PATCH`. The same scheme applies to the game and to every document:
- **Major** (`1.4.2` → `2.0.0`): what it is or how it is used changed; old saves, habits or references may not carry over.
- **Minor** (`0.10.1` → `0.11.0`): something new or noticeably different.
- **Patch** (`0.11.0` → `0.11.1`): a fix or cleanup that doesn't change how it is used.

Below `1.0.0` it is still taking shape; `1.0.0` marks the point the user considers it settled. New documents start at `0.1.0`.

## Folder standards

A shared standard describes the part it governs. The nearest one above a folder applies where the folder has none. Give a folder a standard only for responsibilities it owns. Keep individual definitions such as `SPECIES.md` with their subjects. A template prompts design choices. Check the finished definition against the particular animal.

| Section | Reader’s question |
| --- | --- |
| **How work is done here** | What belongs together, who makes each decision and what depends on it? |
| **Good enough** | What must hold and why would a plausible alternative fail? |
| **How we check** | What should someone try, what would pass and whose judgment matters? |

### Shared rules and individual cases

Check where a future correction would have to go. If every animal definition would need the same edit, explain the rule in the shared standard. Each definition can then explain what distinguishes that animal and how to recognize a mistake. A template should lead the writer through decisions in the order they depend on one another. Remove the prompts from the finished account.

For instance, establish how an animal moves before specifying the space it needs to turn. Explain how to check a long tail beside a tree. For an animal that swims, a useful check may instead depend on the depth of the water. Keep a deliberate absence when losing it would change play, such as a control that must stay unavailable while answering a letter question.

### When responsibility changes

Place a shared rule at the narrowest level that covers everyone who needs it. Explain consequences and link across folders where a contributor could miss a dependency. Keep reasons, exceptions and examples that change the reader’s decision.

Identify gaps between requirements and the working game. When describing a move, name the present owner and the intended destination. Explain when an earlier limitation must survive a comparison so a repair can be judged separately. Link future changes to plans until they take effect. When a responsibility changes, follow [AGENTS.md](../AGENTS.md#decision-needed-flag) and update its standard and the project map together. A new instance of a documented pattern can use the existing map entry. Preserve an empty `.gitkeep` in each approved empty folder.
