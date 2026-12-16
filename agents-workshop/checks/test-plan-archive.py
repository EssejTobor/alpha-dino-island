"""Exercise the plan archive in a temporary directory, never the build's own logs."""

import io
import sys
from contextlib import redirect_stdout
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

BUILD = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(BUILD / "archive"))
import plans
import session


class ArchiveTest(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.archive = Path(tmp.name).resolve()
        self.log = self.archive / "now.log"

    def test_only_island_plans_and_no_duplicate_replay(self):
        paths = ("plans/now.md", "plans/next.md", "plans/questions.md", "plans/on-hold.md",
                 "plans/animal-development.md")
        original = {p: (BUILD / p).read_text(encoding="utf-8") for p in paths}
        extra = "## A finished item\n\n### Outcome\n\nReady for a pilot.\n"
        commit = "a" * 40

        def git(*args):
            if args[0] == "diff-tree":
                self.assertEqual(set(args[args.index("--") + 1:]), set(paths))
                self.assertEqual(args[args.index("--") - 2:args.index("--")], ("first", commit))
                return "".join(f"M\t{p}\n" for p in (*paths, "plans/STANDARDS.md", "../other/plans/now.md"))
            if args[1] == "-s":
                return "\x00".join([commit, "first second", "2026-12-15T17:00:00-05:00", "Closing"])
            revision, path = args[1].split(":")
            self.assertIn(revision, (commit, "first"))
            return original[path] + ("\n" + extra if revision == "first" else "")

        with patch.object(plans, "git", git):
            self.assertEqual(plans.archive_commit("HEAD", self.archive), len(paths))
            self.assertEqual(plans.archive_commit("HEAD", self.archive), 0)
        self.assertEqual({p.name for p in self.archive.iterdir()},
                         {"now.log", "next.log", "on-hold.log", "questions.log",
                          "animal-development.log", "history.log"})
        for log in self.archive.iterdir():
            body = log.read_text(encoding="utf-8")
            if log.name == "history.log":
                self.assertEqual(body.count(commit), 1)
                self.assertNotIn("STANDARDS", body)
            else:
                self.assertEqual(body.count(extra), 1)
                self.assertNotIn("version:", body)

    def test_edit_under_same_heading_keeps_revision(self):
        with patch.object(plans, "git", side_effect=[
                "two\0one\0today\0Review", "M\tplans/now.md\n",
                "## Rescue\nPending", "## Rescue\nReady"]):
            self.assertEqual(plans.archive_commit("HEAD", self.archive), 0)
        self.assertFalse(self.log.exists())
        self.assertIn("two  Review\n    M plans/now.md", (self.archive / "history.log").read_text())

    def test_create_delete_and_rename(self):
        with patch.object(plans, "git", side_effect=[
                "one\0\0today\0Start", "A\tplans/now.md\n",
                "two\0one\0today\0Rename", "M\tplans/now.md\n", "## Old", "## New",
                "three\0two\0today\0Delete", "D\tplans/now.md\n", "## New"]):
            for expected in (0, 1, 1):
                self.assertEqual(plans.archive_commit("HEAD", self.archive), expected)
        self.assertIn("## Old", self.log.read_text())
        self.assertIn("## New", self.log.read_text())
        self.assertIn("D plans/now.md", (self.archive / "history.log").read_text())

    def test_child_keeps_context_and_code_example(self):
        intro = "---\n## comment in metadata\n---\n# Next\nOpening\n## Camp\n"
        item = "### Return\n\nJesse’s μ-test\n```md\n## Example\n```\n"
        keep = "## Lake\n\n### Return\n\nKeep this.\n"
        old = intro + item + keep
        new = intro + keep
        self.assertEqual(plans.append_removed(self.log, old, new, "First"), 1)
        saved = self.log.read_bytes()
        self.assertIn(("Under Camp\n\n" + item).encode(), saved)
        self.assertNotIn(b"Lake", saved)
        self.assertNotIn(b"metadata", saved)
        self.assertEqual(plans.append_removed(self.log, new, "", "Later"), 2)
        self.assertTrue(self.log.read_bytes().startswith(saved))
        self.assertIn(keep.encode(), self.log.read_bytes())

    def test_edits_and_reordering_are_quiet(self):
        old = "# Now\r\n## One\r\nHello\r\n## Two\r\nWorld"
        new = "# Now\nNew intro\n## Two\nEdited\n## One\nHello"
        self.assertEqual(plans.append_removed(self.log, old, new, "No closures"), 0)
        self.assertFalse(self.log.exists())

    def test_repeated_heading_keeps_the_item_that_left(self):
        old = "## Check\nCamp\n## Check\nLake\n"
        new = "## Check\nLake\n"
        self.assertEqual(plans.append_removed(self.log, old, new, "Retired"), 1)
        self.assertIn(b"Camp", self.log.read_bytes())
        self.assertNotIn(b"Lake", self.log.read_bytes())

    def test_unclear_boundaries_do_not_create_logs(self):
        for incomplete in ("---\n## Item\n", "## Item\n~~~text\n## Open question\n"):
            with self.subTest(text=incomplete), self.assertRaises(ValueError):
                plans.append_removed(self.log, incomplete, "", "Broken")
        self.assertFalse(self.log.exists())

    def test_branch_and_replay_boundary(self):
        with patch.object(plans, "git", return_value="other"), patch.object(
            plans, "archive_commit"
        ) as write, patch.object(sys, "argv", ["plans.py"]):
            plans.main()
            write.assert_not_called()
        with patch.object(plans, "git", side_effect=["development", str(BUILD), "first\nsecond\n"]) as git, \
                patch.object(plans, "archive_commit", return_value=0) as write, \
                patch.object(sys, "argv", ["plans.py", "--replay"]), redirect_stdout(io.StringIO()):
            plans.main()
            self.assertEqual(git.call_args.args, ("rev-list", "--first-parent", "--reverse", "HEAD"))
            self.assertEqual([call.args[0] for call in write.call_args_list], ["first", "second"])


class SessionTest(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()
        self.local = self.root / "archive/sessions"
        self.plan = self.root / "plans/now.md"
        self.plan.parent.mkdir()
        self.before = "# Now\r\n## Walk\r\nPending.\r\n## Art\r\nPending.\r\n".encode()
        self.plan.write_bytes(self.before)
        for context in (patch.object(session, "BUILD", self.root),
                        patch.object(session, "LOCAL", self.local),
                        redirect_stdout(io.StringIO())):
            context.__enter__()
            self.addCleanup(context.__exit__, None, None, None)

    def test_overlapping_sessions_and_recovery(self):
        session.run("start", "walk")
        session.run("start", "art")
        self.plan.write_bytes(self.before.replace(b"Pending.", b"Review.", 1))
        session.run("refresh", "walk")
        session.run("finish", "walk", plan="plans/now.md")
        self.assertEqual(session.run("check", "art"), 1)
        with self.assertRaisesRegex(ValueError, "refresh"):
            session.run("finish", "art", plan="plans/now.md")
        # The second author reads the newer plan and edits just the remaining section.
        session.run("refresh", "art")
        self.plan.write_bytes(self.plan.read_bytes().replace(b"Pending.", b"Measured."))
        session.run("refresh", "art")
        self.assertEqual(session.run("check", "art"), 0)
        session.run("finish", "art", plan="plans/now.md")
        recovered = [p.read_bytes() for p in sorted((self.local / "art").glob("*/now.md.txt"))]
        self.assertEqual(recovered[0], self.before)
        self.assertIn(b"Review.", recovered[1])
        self.assertIn(b"Measured.", recovered[-1])
        self.assertIn(b"Review.", recovered[-1])
        self.assertEqual(recovered[-1], self.plan.read_bytes())

    def test_only_open_sessions_list_shared_files(self):
        session.run("start", "art", ["plans/now.md", "README.md"])
        session.run("start", "walk", ["plans/now.md"])
        with redirect_stdout(io.StringIO()) as out:
            session.active()
        self.assertIn("Shared: plans/now.md art / walk", out.getvalue())
        self.assertNotIn("Shared: README.md", out.getvalue())
        session.run("finish", "walk", unchanged="Evidence only.")
        with redirect_stdout(io.StringIO()) as out:
            session.active()
        self.assertNotIn("Shared:", out.getvalue())
        self.assertNotIn("walk", out.getvalue())

    def test_guidance_change_requires_plan_review(self):
        session.run("start", "docs", ["README.md"])
        with self.assertRaisesRegex(ValueError, "already open"):
            session.run("start", "docs")
        (self.root / "README.md").write_text("Changed", encoding="utf-8")
        self.assertEqual(session.run("check", "docs"), 1)
        session.run("refresh", "docs")
        with self.assertRaisesRegex(ValueError, "changed plan"):
            session.run("finish", "docs", plan="plans/now.md")
        session.run("finish", "docs", unchanged="Typo only.")
        self.assertEqual(session.latest("docs")["unchanged"], "Typo only.")
        self.assertFalse(list(self.local.rglob("README.md.txt")))

    def test_external_paths_are_rejected(self):
        for name in ("../outside.md", "game/index.html", str(self.plan)):
            with self.subTest(name=name), self.assertRaises(ValueError):
                session.run("start", "bad", [name])
        self.assertFalse(self.local.exists())


if __name__ == "__main__":
    unittest.main()
