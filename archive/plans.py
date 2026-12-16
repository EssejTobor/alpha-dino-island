"""Index Alpha Dino Island plan revisions and preserve sections that leave. See archive/STANDARDS.md."""

from __future__ import annotations

import argparse
import re
import subprocess
from collections import Counter
from dataclasses import dataclass
from pathlib import Path

ARCHIVE = Path(__file__).resolve().parent
BUILD = ARCHIVE.parent
PLANS = (
    "plans/now.md", "plans/next.md", "plans/questions.md", "plans/on-hold.md",
    "plans/animal-development.md",
)


@dataclass
class Section:
    path: tuple[str, ...]
    start: int
    end: int


def sections(text: str) -> list[Section]:
    """Read the plans' Markdown headings, keeping nested text with its parent."""
    result = []
    parents = []
    fence = ""
    offset = 0
    header = re.match(r"\A\ufeff?---\r?\n.*?\n---(?:\r?\n|$)", text, re.S)
    if header:
        offset = header.end()
    elif text.lstrip("\ufeff").startswith(("---\n", "---\r\n")):
        raise ValueError("Unclosed plan metadata. Check the header before closing an item.")
    for line in text[offset:].splitlines(keepends=True):
        start = offset
        offset += len(line)
        if fence:
            if re.fullmatch(r" {0,3}" + fence + r"+[ \t]*", line.rstrip("\r\n")):
                fence = ""
            continue
        if match := re.match(r" {0,3}(`{3,}|~{3,})", line):
            fence = match[1]
            continue
        match = re.match(r" {0,3}(#{1,6})[ \t]+(.+)", line)
        if not match:
            continue
        level = len(match[1])
        while parents and parents[-1][0] >= level:
            parents.pop()[1].end = start
        if level > 1:
            title = re.sub(r"[ \t]+#+$", "", match[2].strip())
            path = parents[-1][1].path if parents else ()
            section = Section((*path, title), start, len(text))
            result.append(section)
            parents.append((level, section))
    if fence:
        raise ValueError("Unclosed code block. Check the section boundaries before closing an item.")
    return result


def removed(before: str, after: str) -> list[Section]:
    """If a whole branch of headings leaves, keep its contents together just once."""
    current = sections(after)
    remaining = Counter(item.path for item in current)
    # Two items may share a title. Match unchanged copies before matching edits.
    exact = Counter((item.path, after[item.start:item.end].rstrip()) for item in current)
    changed = []
    for item in sections(before):
        key = (item.path, before[item.start:item.end].rstrip())
        if exact[key]:
            exact[key] -= 1
            remaining[item.path] -= 1
        else:
            changed.append(item)
    gone = []
    for item in changed:
        if gone and item.start < gone[-1].end:
            continue
        if remaining[item.path]:
            remaining[item.path] -= 1
        else:
            gone.append(item)
    return gone


def append_removed(log: Path, before: str, after: str, label: str) -> int:
    items = removed(before, after)
    if not items:
        return 0
    parts = [f"--- {label} ---"]
    for item in items:
        if item.path[:-1]:
            parts.append("Under " + " / ".join(item.path[:-1]))
        parts.append(before[item.start:item.end].rstrip("\r\n"))
    return len(items) if append_once(log, "\n\n".join(parts) + "\n\n") else 0


def append_once(log: Path, text: str) -> bool:
    if log.resolve() != log:
        raise ValueError(f"Refusing to follow a link at {log}")
    record = text.encode("utf-8")
    with log.open("a+b") as stream:
        stream.seek(0)
        if record in stream.read():
            return False
        stream.write(record)
    return True


def git(*args: str) -> str:
    return subprocess.check_output(["git", *args], cwd=BUILD).decode("utf-8")


def archive_commit(revision: str, directory: Path) -> int:
    """Compare saved Git trees only. A merge follows the development parent."""
    commit, parents, when, subject = git(
        "show", "-s", "--format=%H%x00%P%x00%cI%x00%s", revision
    ).rstrip("\r\n").split("\x00", 3)
    base = parents.split()[:1]
    changes = git("diff-tree", "--root", "-r", "--no-commit-id", "--name-status",
                  "--no-renames", *base, commit, "--", *PLANS)
    summary = []
    count = 0
    for line in changes.splitlines():
        status, path = line.split("\t")
        if path not in PLANS or status not in ("A", "M", "D"):
            continue
        summary.append(f"{status} {path}")
        if status == "A":
            continue
        before = git("show", f"{base[0]}:{path}")
        after = "" if status == "D" else git("show", f"{commit}:{path}")
        log = directory / (Path(path).stem + ".log")
        count += append_removed(log, before, after, f"{when} · {commit[:12]}")
    if summary:
        record = f"{when}  {commit}  {subject}\n" + "".join(f"    {s}\n" for s in summary)
        append_once(directory / "history.log", record + "\n")
    return count


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--replay", action="store_true", help="Recover missing history from Git")
    args = parser.parse_args()
    if git("rev-parse", "--abbrev-ref", "HEAD").strip() != "development":
        return
    if Path(git("rev-parse", "--show-toplevel").strip()).resolve() != BUILD:
        raise ValueError("Run from the Alpha Dino Island checkout.")
    # Include earlier project history, even before this tool was installed.
    commits = git("rev-list", "--first-parent", "--reverse", "HEAD").splitlines() if args.replay else ["HEAD"]
    count = sum(archive_commit(commit, ARCHIVE) for commit in commits)
    if count or args.replay:
        print(f"Alpha Dino Island plan sections appended: {count}")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        raise SystemExit(f"Alpha Dino Island plan archive: {error}") from error
