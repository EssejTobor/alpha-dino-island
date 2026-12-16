---
id: alpha-dino-island-archive-standards
version: "0.1.1"
title: Plan history
type: standard
summary: "How to coordinate shared edits and recover earlier plan sections and drafts."
created: 2026-12-15 11:54 PM EST
updated: 2026-12-15 11:58 PM EST
tags: [archive, plans, history, sessions]
related: [alpha-dino-island-handbook-workflow, alpha-dino-island-plans-standards]
---

# Plan history

Use the [plans](../plans/STANDARDS.md) for the current assignment. Use this archive to answer what changed, when it changed and what a previous draft said. A closed heading can mean the work moved, changed name or was abandoned. The plan and [changelog](../CHANGELOG.md) explain the outcome.

## How work is done here

### Between commits

Follow [Working alongside other sessions](../handbook/workflow.md#working-alongside-other-sessions). The contributor runs [session.py](session.py) from the game checkout. Jesse can keep working and committing as usual. The example follows a session called `trail` that shares a handbook page and updates Now.

```powershell
uv run --project C:/Programming/ADF --locked python -B archive/session.py status
uv run --project C:/Programming/ADF --locked python -B archive/session.py start trail plans/now.md handbook/workflow.md
uv run --project C:/Programming/ADF --locked python -B archive/session.py check trail
```

Use a unique short topic. Name the files you expect to share. The status report groups open topics that name the same document. Check the log for section ownership and work that started without a checkpoint. All five plans and the coordination log are checked automatically. A changed fingerprint returns exit code 1, including after your own edits. Reread the changed files, reconcile the relevant sections and check that the other contributor’s work survived. A check cannot prevent a later save. Always reread immediately before patching.

```powershell
uv run --project C:/Programming/ADF --locked python -B archive/session.py refresh trail
uv run --project C:/Programming/ADF --locked python -B archive/session.py finish trail --plan plans/now.md
```

`refresh` takes a fresh checkpoint after review. It can add shared Markdown paths. Use it before resuming after a warning and after the final edits. `finish` requires a reviewed state. Name the plan you updated. If existing plans still give the correct next action, use `finish trail --unchanged "Only a broken link changed."` with the actual reason. Confirm the meaning of the change yourself. The tool can only compare bytes.

`start`, `refresh` and `finish` save dated copies under `archive/sessions/<topic>/`. Look in a completed folder containing `record.json` for the original plan bytes in files such as `now.md.txt`. Compare the relevant passage with today’s plan before recovering it. Other documents have fingerprints only. These local checkpoints capture selected drafts. Edits made and lost between checkpoints cannot be recovered this way. If a session stopped early, inspect its log entry and current work before resuming that topic.

### After a commit

On this checkout’s `development` branch the local Git hook calls [post-commit](post-commit), which runs [plans.py](plans.py) for plan changes. The hook compares the committed tree with its first parent. Unrelated working edits stay out. These are the five plans.

- [Now](../plans/now.md) and [Next](../plans/next.md)
- [Questions](../plans/questions.md) and [On hold](../plans/on-hold.md)
- [Animal development](../plans/animal-development.md)

Search `archive/history.log` for the plan path. Each entry gives the time, commit, subject and affected files, including edits under unchanged headings. Replace `REV` in the following commands with that commit. For a deletion use the earlier version.

```powershell
git show REV:plans/now.md
git show REV^1:plans/now.md
```

Search the relevant `.log` such as `now.log` or `animal-development.log` for a retired heading. When a heading disappears or changes name, its previous text and children are preserved together. An individual child keeps the parent names. The files appear when needed. All generated history stays local, outside Git and the family’s game.

### Recovery and installation

After a skipped hook, a rebase or a missing log, run the following from the game checkout. It appends missing records across the first-parent history, including earlier work. Existing records stay intact. Git holds the committed source text.

```powershell
uv run --project C:/Programming/ADF --locked python -B archive/plans.py --replay
```

The local hook lives outside the tracked checkout. To inspect its location use `git rev-parse --git-path hooks/post-commit`. This machine’s original is backed up beside it as `post-commit.before-plan-archive`. On a new checkout, preserve any existing hook. With authority to change it, add the following call from the root of the intended checkout before publication steps. Adjust the checkout path if it moved. Test the launcher separately. Running the entire local hook can push commits.

```sh
if [ "$(git rev-parse --show-toplevel)" = "C:/Programming/ADF/builds/alpha-dino-island" ] && [ -f archive/post-commit ]; then
    sh archive/post-commit
fi
```

### Original handoffs

Keep original handoffs and design material in place unless Jesse authorizes retirement. Before an approved move, [review the replacement](../handbook/audit.md#how-to-investigate) against the original. Preserve the exact bytes and supporting assets in a dated folder, keeping Markdown originals as `.md.txt` outside metadata rewrites. In its `ARCHIVE.md`, record the date, original path and revision, decision status, reason for retirement, replacement links and review result. Check recovered hashes against the originals and repair working links before retiring anything. Keep private material local.

## Good enough

Two sessions can see what they share and detect an intervening edit. An earlier plan passage is recoverable without overwriting the current file. A second replay adds no duplicate records. A new contributor can act on today’s plan without reading the archive.

## How we check

Run [the tests](../agents-workshop/checks/test-plan-archive.py) in temporary directories. They cover overlapping sessions, stale copies, plan review, changed and retired sections, repeated headings, branch scope and replay. For a hook change, check shell syntax and exercise only the archive launcher. Confirm a second replay leaves log hashes unchanged.

```powershell
uv run --project C:/Programming/ADF --locked python -B agents-workshop/checks/test-plan-archive.py
```
