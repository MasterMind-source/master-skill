"""Validate published run records and regenerate a descriptive summary."""
import argparse
from collections import defaultdict
from hashlib import sha256
import json
from math import isfinite
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parent


def summarize(root):
    groups = defaultdict(list)
    seen = set()
    for f in sorted((root / "records").glob("*/*/record.json")):
        row = json.loads(f.read_text())
        for key in ("experiment", "run_id", "stage", "sample", "arm", "model", "protocol", "block", "status"):
            if not isinstance(row.get(key), str) or not row[key].strip():
                raise ValueError(f"{f}: missing {key}")
        if (row["run_id"] in seen or row["run_id"] != f.parent.name
                or row["experiment"] != f.parent.parent.name):
            raise ValueError(f"{f}: inconsistent identity")
        seen.add(row["run_id"])
        if row["status"] not in ("passed", "failed", "error", "excluded", "unrated"):
            raise ValueError(f"{f}: invalid status")
        if row["status"] != "passed" and not row.get("reason"):
            raise ValueError(f"{f}: missing reason")
        for key in ("seconds", "input_tokens", "output_tokens"):
            n = row[key]
            if n is not None and (type(n) not in (int, float) or not isfinite(n) or n < 0
                                  or (key.endswith("tokens") and type(n) is not int)):
                raise ValueError(f"{f}: invalid {key}")
        if not row["evidence"]:
            raise ValueError(f"{f}: no evidence")
        for name, digest in row["evidence"].items():
            path = (f.parent / name).resolve()
            if not path.is_relative_to(f.parent.resolve()) or sha256(path.read_bytes()).hexdigest() != digest:
                raise ValueError(f"{f}: invalid evidence {name}")
        key = tuple(row[k] for k in ("experiment", "protocol", "model", "stage", "arm"))
        groups[key].append(row)
    result = []
    for key, rows in sorted(groups.items()):
        counts = {s: sum(r["status"] == s for r in rows) for s in
                  ("passed", "failed", "error", "excluded", "unrated")}
        observed = counts["passed"] + counts["failed"]
        data = dict(zip(("experiment", "protocol", "model", "stage", "arm"), key))
        data.update(attempts=len(rows), counts=counts, scored=observed,
                    pass_fraction=counts["passed"]/observed if observed else None)
        for k in ("seconds", "input_tokens", "output_tokens"):
            v = [r[k] for r in rows if r[k] is not None]
            data[k] = {"known": len(v), "sum": sum(v) if v else None,
                       "median": median(v) if v else None}
        result.append(data)
    return json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    target = ROOT / "summary.json"
    content = summarize(ROOT)
    if args.check:
        if not target.is_file() or target.read_text() != content:
            raise SystemExit("Stale summary. Regenerate it with summarize.py")
    else:
        target.write_text(content)
