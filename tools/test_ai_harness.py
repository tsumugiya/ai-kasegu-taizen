"""Exercise the CLI in disposable checkouts without changing the user's skills."""

import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest


class HarnessTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.skills = self.root / ".agents" / "skills"
        self.skills.mkdir(parents=True)
        self.link = self.root / ".claude" / "skills"
        self.script = self.root / "tools" / "ai_harness.py"
        self.script.parent.mkdir()
        shutil.copyfile(Path(__file__).with_name(self.script.name), self.script)

    def run_cli(self, flag, expected=0):
        result = subprocess.run(
            [sys.executable, self.script, flag], capture_output=True, cwd=self.root
        )
        self.assertEqual(result.returncode, expected, result.stderr)

    def test_check_does_not_create_directories(self):
        self.run_cli("--check", 1)
        self.assertFalse(self.link.parent.exists())

    def test_setup_twice_and_check(self):
        self.run_cli("--setup")
        target = os.readlink(self.link)
        self.assertTrue(self.link.samefile(self.skills))
        self.run_cli("--setup")
        self.run_cli("--check")
        self.assertEqual(os.readlink(self.link), target)

    def test_preserve_real_directory(self):
        self.link.mkdir(parents=True)
        marker = self.link / "keep"
        marker.write_bytes(b"original")
        for flag in ("--setup", "--check"):
            self.run_cli(flag, 1)
            self.assertEqual(marker.read_bytes(), b"original")

    def test_preserve_wrong_link(self):
        self.link.parent.mkdir()
        other = self.link.parent / "other"
        other.mkdir()
        if os.name == "nt":
            subprocess.run(
                ["cmd.exe", "/d", "/c", "mklink", "/J", "skills", "other"],
                cwd=self.link.parent, check=True, stdout=subprocess.DEVNULL,
            )
        else:
            self.link.symlink_to(other.name, target_is_directory=True)
        self.run_cli("--setup", 1)
        self.run_cli("--check", 1)
        self.assertTrue(self.link.samefile(other))


if __name__ == "__main__":
    unittest.main()
