from __future__ import annotations

import re
from dataclasses import dataclass, field

_GIT_HEADER = re.compile(r"^diff --git a/(.+) b/(.+)$")
_HUNK = re.compile(r"^@@ -\d+(?:,(\d+))? \+(\d+)(?:,(\d+))? @@")


@dataclass
class FileDiff:
    """Line numbers (new-file side) that exist in the diff for one file."""

    path: str
    old_path: str
    added_lines: set[int] = field(default_factory=set)  # lines starting with "+"
    new_lines: set[int] = field(default_factory=set)  # added + context lines


def parse_diff(diff: str) -> dict[str, FileDiff]:
    """Parse a git unified diff into {new_file_path: FileDiff}."""
    files: dict[str, FileDiff] = {}
    current: FileDiff | None = None
    old_left = 0
    new_left = 0
    new_line = 0

    def rekey(fd: FileDiff, new_path: str) -> None:
        if fd.path == new_path:
            return
        files.pop(fd.path, None)
        fd.path = new_path
        files[new_path] = fd

    for line in diff.splitlines():
        # Inside a hunk: use the counts from the @@ header, so a removed
        # line like "--- foo" is never mistaken for a file header.
        if current is not None and (old_left > 0 or new_left > 0):
            tag = line[:1]
            if tag == "+":
                current.added_lines.add(new_line)
                current.new_lines.add(new_line)
                new_line += 1
                new_left -= 1
            elif tag == "-":
                old_left -= 1
            elif tag == "\\":  # "\ No newline at end of file"
                pass
            else:  # context line
                current.new_lines.add(new_line)
                new_line += 1
                old_left -= 1
                new_left -= 1
            continue

        header = _GIT_HEADER.match(line)
        if header:
            current = FileDiff(path=header.group(2), old_path=header.group(1))
            files[current.path] = current
            continue
        if current is None:
            continue

        if line.startswith("rename to "):
            rekey(current, line[len("rename to ") :])
        elif line.startswith("+++ b/"):
            rekey(current, line[len("+++ b/") :])
        else:
            hunk = _HUNK.match(line)
            if hunk:
                old_left = int(hunk.group(1)) if hunk.group(1) is not None else 1
                new_line = int(hunk.group(2))
                new_left = int(hunk.group(3)) if hunk.group(3) is not None else 1

    return files


def annotate_diff(diff: str) -> str:
    """Prefix every added/context line with its real new-file line number.

    The LLM copies the number instead of counting lines itself. Removed lines get
    no number. A "=== FILE: <path> ===" marker is added before each hunk so the
    model can copy the exact path. The original diff is still what the verifier
    checks, so this only helps accuracy and never loosens verification.
    """
    out: list[str] = []
    path = ""
    old_left = 0
    new_left = 0
    new_line = 0

    for line in diff.splitlines():
        if old_left > 0 or new_left > 0:
            tag = line[:1]
            if tag == "+":
                out.append(f"{new_line:>5} {line}")
                new_line += 1
                new_left -= 1
            elif tag == "-":
                out.append(f"{'':>5} {line}")
                old_left -= 1
            elif tag == "\\":
                out.append(f"{'':>5} {line}")
            else:  # context line
                out.append(f"{new_line:>5} {line}")
                new_line += 1
                old_left -= 1
                new_left -= 1
            continue

        header = _GIT_HEADER.match(line)
        if header:
            path = header.group(2)
        elif line.startswith("rename to "):
            path = line[len("rename to ") :]
        elif line.startswith("+++ b/"):
            path = line[len("+++ b/") :]
        else:
            hunk = _HUNK.match(line)
            if hunk:
                old_left = int(hunk.group(1)) if hunk.group(1) is not None else 1
                new_line = int(hunk.group(2))
                new_left = int(hunk.group(3)) if hunk.group(3) is not None else 1
                out.append(f"=== FILE: {path} ===")
        out.append(line)

    return "\n".join(out)


def line_in_diff(
    files: dict[str, FileDiff],
    file_path: str,
    line_number: int,
    *,
    added_only: bool = False,
) -> bool:
    fd = files.get(file_path)
    if fd is None:
        return False
    lines = fd.added_lines if added_only else fd.new_lines
    return line_number in lines