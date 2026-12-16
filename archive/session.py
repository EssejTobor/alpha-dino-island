"""Keep private checkpoints of shared plans between commits. See archive/STANDARDS.md."""

import argparse
import hashlib
import json
import re
import subprocess
from datetime import datetime
from pathlib import Path

from plans import ARCHIVE, BUILD, PLANS, git

LOCAL = ARCHIVE / "sessions"
LOG = "agents-workshop/notes/COORDINATION-LOG.md"


def capture(files):
    """Save bytes for plans only. Extra shared documents get fingerprints."""
    hashes = {}
    copies = {}
    for name in files:
        path = BUILD / name
        if (path.suffix != ".md" or path.resolve() != path or
                not path.is_relative_to(BUILD) or Path(name).is_absolute()):
            raise ValueError(f"Expected a Markdown file relative to the build: {name}")
        if not path.exists():
            hashes[name] = None
            continue
        data = path.read_bytes()
        hashes[name] = hashlib.sha256(data).hexdigest()
        if name in PLANS:
            copies[name] = data
    return hashes, copies


def latest(topic):
    directory = LOCAL / topic
    if directory.resolve() != directory:
        raise ValueError("Use the checkout's own session directory.")
    records = sorted(directory.glob("*/record.json"))
    return json.loads(records[-1].read_text(encoding="utf-8")) if records else None


def changed(old, hashes):
    return [name for name, digest in old["files"].items() if hashes.get(name) != digest]


def active():
    found = False
    owners = {}
    for directory in sorted(LOCAL.glob("*")):
        record = latest(directory.name)
        if record and record["action"] != "finish":
            found = True
            print(directory.name, record["time"], *record["watch"])
            for name in record["watch"]:
                owners.setdefault(Path(name), set()).add(directory.name)
    for path, topics in owners.items():
        if len(topics) > 1:
            print("Shared:", path.as_posix(), " / ".join(sorted(topics)))
    if not found:
        print("No open checkpoints here. Check the coordination log for other sessions.")


def run(action, topic, watch=(), plan=None, unchanged=None):
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,63}", topic):
        raise ValueError("Use a short lowercase topic with letters, numbers and hyphens.")
    old = latest(topic)
    if action == "start":
        if old and old["action"] != "finish":
            raise ValueError("Topic already open. Check it or use a different name.")
    else:
        if not old or old["action"] == "finish":
            raise ValueError("Start this topic first.")
        watch = list(dict.fromkeys([*old["watch"], *watch]))
    hashes, copies = capture(dict.fromkeys([*PLANS, LOG, *watch]))
    differences = changed(old, hashes) if action != "start" else []
    if differences:
        print("Changed since last checkpoint:", ", ".join(differences))
    if action == "check":
        if differences:
            print("Reread the changes before editing. Refresh after reconciling them.")
            return 1
        print("No changes since last checkpoint.")
        return 0
    baseline = {name: hashes[name] for name in PLANS} if action == "start" else old["baseline"]
    if action == "finish":
        if differences:
            raise ValueError("Review and refresh the outstanding changes before finishing.")
        if plan:
            if not hashes.get(plan) or plan not in PLANS or hashes[plan] == baseline[plan]:
                raise ValueError("Name a changed plan or explain why no plan update was needed.")
        elif not (unchanged or "").strip():
            raise ValueError("Use --plan plans/now.md or --unchanged with the reason.")
    now = datetime.now().astimezone()
    folder = LOCAL / topic / now.strftime("%Y%m%d-%H%M%S-%f")
    folder.mkdir(parents=True)
    for name, data in copies.items():
        (folder / (Path(name).name + ".txt")).write_bytes(data)
    record = dict(action=action, time=now.isoformat(), watch=watch, files=hashes,
                  baseline=baseline, plan=plan, unchanged=unchanged)
    # Publish a complete checkpoint only after all copies have been saved.
    temp = folder / "record.tmp"
    temp.write_text(json.dumps(record, indent=2), encoding="utf-8")
    temp.rename(folder / "record.json")
    print(action, topic, folder)
    if action == "start":
        active()
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="action", required=True)
    sub.add_parser("status")
    for action in ("start", "check", "refresh", "finish"):
        command = sub.add_parser(action)
        command.add_argument("topic")
        if action in ("start", "refresh"):
            command.add_argument("watch", nargs="*", help="Shared Markdown paths in this build")
        if action == "finish":
            result = command.add_mutually_exclusive_group(required=True)
            result.add_argument("--plan", choices=PLANS)
            result.add_argument("--unchanged", help="Why the plans are still accurate")
    args = parser.parse_args()
    if (git("rev-parse", "--abbrev-ref", "HEAD").strip() != "development" or
            Path(git("rev-parse", "--show-toplevel").strip()).resolve() != BUILD):
        raise ValueError("Use Alpha Dino Island's development checkout.")
    if args.action == "status":
        active()
        return 0
    return run(**vars(args))


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        raise SystemExit(f"Alpha Dino Island session: {error}") from error
