"""Set up or verify the shared skills directory with Python 3.11+."""

import argparse
import os
from pathlib import Path
import stat
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[1]
SKILLS = ROOT / ".agents" / "skills"
LINK = ROOT / ".claude" / "skills"


def is_link(info: os.stat_result) -> bool:
    return stat.S_ISLNK(info.st_mode) or (
        os.name == "nt"
        and bool(info.st_file_attributes & stat.FILE_ATTRIBUTE_REPARSE_POINT)
    )


def ensure_skills(setup: bool) -> None:
    # Keep both the source and any writes inside the checkout.
    for directory in (SKILLS.parent, SKILLS, LINK.parent):
        if setup and directory == LINK.parent:
            directory.mkdir(exist_ok=True)
        info = directory.lstat()
        if is_link(info) or not stat.S_ISDIR(info.st_mode):
            raise ValueError(f"Expected a local directory: {directory.name}")

    try:
        info = LINK.lstat()
    except FileNotFoundError:
        if not setup:
            raise ValueError("Missing .claude/skills. Run --setup first.") from None
        target = os.path.relpath(SKILLS, LINK.parent)
        if os.name == "nt":
            subprocess.run(
                ["cmd.exe", "/d", "/c", "mklink", "/J", LINK.name, target],
                cwd=LINK.parent,
                check=True,
                stdout=subprocess.DEVNULL,
            )
        else:
            LINK.symlink_to(target, target_is_directory=True)
        info = LINK.lstat()

    if not is_link(info):
        raise ValueError("Refusing to overwrite a real file or directory at .claude/skills.")
    # readlink returns an absolute path for junctions and may be relative on POSIX.
    if not (LINK.parent / os.readlink(LINK)).samefile(SKILLS):
        raise ValueError(".claude/skills points to a different directory.")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--setup", action="store_true", help="create the link if missing")
    mode.add_argument("--check", action="store_true", help="verify without writing")
    args = parser.parse_args()
    try:
        ensure_skills(args.setup)
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1
    print("OK: .claude/skills -> .agents/skills")
    return 0


if __name__ == "__main__":
    sys.exit(main())
