#!/usr/bin/env python3
"""check_report.py path/to/REPORT.md - broken links, unused screenshots, index and issues that disagree."""
import pathlib
import re
import sys

SEVERITIES = ["Critical", "High", "Medium", "Low", "Suggestion"]


def check(report):
    text = re.sub(r"^ *```.*?^ *```", "", report.read_text(), flags=re.M | re.S)
    problems = []
    index = re.findall(r"^\| *\[(\d+)\]\(#issue-\d+\) *\| *\**(\w+)\**", text, re.M)
    issues = re.findall(r"^## ISSUE-(\d+)\s+\*\*(\w+)", text, re.M)
    if index != issues:
        problems.append("index and issue sections differ: %s vs %s" % (index, issues))
    for number, severity in issues:
        if severity not in SEVERITIES:
            problems.append("ISSUE-%s: unknown severity %s" % (number, severity))
    ranks = [SEVERITIES.index(s) for _, s in issues if s in SEVERITIES]
    if ranks != sorted(ranks):
        problems.append("issues are not sorted by severity")
    used = set()
    for target in re.findall(r"\]\(([^)\s]+)\)", text):
        if re.match(r"#|https?:|mailto:", target):
            continue
        path = (report.parent / target).resolve()
        used.add(path)
        if not path.is_file():
            problems.append("missing file: " + target)
    for shot in sorted((report.parent / "screenshots").glob("*")):
        if shot.name != ".DS_Store" and shot.resolve() not in used:
            problems.append("unused screenshot: " + shot.name)
    return problems, len(issues)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    problems, count = check(pathlib.Path(sys.argv[1]))
    print("\n".join(problems) or "ok: %d issues" % count)
    sys.exit(1 if problems else 0)
