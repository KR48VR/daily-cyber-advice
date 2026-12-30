#!/usr/bin/env python3
"""Validate and append one incident to a Singapore or global incident log."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LOGS = {
    "sg": ROOT / "incidents-sg.json",
    "global": ROOT / "incidents-global.json",
}

REQUIRED = (
    "id",
    "organisation",
    "whatHappened",
    "dateDisclosed",
    "dateDetected",
    "scale",
    "dataTypes",
    "status",
    "sources",
)


def fail(message: str) -> None:
    raise SystemExit(message)


def require_https(url: str, label: str) -> None:
    if not isinstance(url, str) or not url.startswith("https://"):
        fail(f"{label} must be an https URL")


def validate_entry(entry: dict, log_name: str) -> None:
    if not isinstance(entry, dict):
        fail("entry must be a JSON object")
    missing = [key for key in REQUIRED if key not in entry]
    if missing:
        fail("missing fields: " + ", ".join(missing))
    for key in ("id", "organisation", "whatHappened", "dateDisclosed", "scale", "status"):
        if not isinstance(entry[key], str) or not entry[key].strip():
            fail(f"{key} must be a non-empty string")
    if entry["dateDetected"] is not None and (
        not isinstance(entry["dateDetected"], str) or not entry["dateDetected"].strip()
    ):
        fail("dateDetected must be a string or null")
    types = entry["dataTypes"]
    if not isinstance(types, list) or not types or not all(isinstance(item, str) and item.strip() for item in types):
        fail("dataTypes must be a non-empty list of strings")
    sources = entry["sources"]
    if not isinstance(sources, list) or len(sources) < 2:
        fail("sources must contain at least two links")
    for index, source in enumerate(sources):
        if not isinstance(source, dict) or not source.get("title") or not source.get("url"):
            fail(f"sources[{index}] needs title and url")
        require_https(source["url"], f"sources[{index}].url")
    if log_name == "global":
        if not isinstance(entry.get("whySignificant"), str) or not entry["whySignificant"].strip():
            fail("global entries need whySignificant")


def load(path: Path) -> dict:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        fail(f"data file not found: {path}")
    except json.JSONDecodeError as exc:
        fail(f"invalid JSON in {path}: {exc}")
    if not isinstance(data, dict) or not isinstance(data.get("incidents"), list):
        fail(f"{path} must be an object with an incidents array")
    return data


def main() -> None:
    parser = argparse.ArgumentParser(description="Append one validated incident")
    parser.add_argument("entry", nargs="?", help="JSON file containing one incident")
    parser.add_argument("--log", choices=sorted(LOGS), required=True, help="sg or global")
    parser.add_argument("--stdin", action="store_true", help="read the entry from stdin")
    parser.add_argument("--check", action="store_true", help="validate the existing log and exit")
    args = parser.parse_args()

    path = LOGS[args.log]
    data = load(path)

    if args.check:
        for entry in data["incidents"]:
            validate_entry(entry, args.log)
        print(f"OK: {len(data['incidents'])} incident(s) in {path}")
        return

    if args.stdin:
        raw = sys.stdin.read()
    elif args.entry:
        raw = Path(args.entry).read_text(encoding="utf-8")
    else:
        fail("provide an entry file, or --stdin, or --check")

    try:
        entry = json.loads(raw)
    except json.JSONDecodeError as exc:
        fail(f"invalid entry JSON: {exc}")

    validate_entry(entry, args.log)
    ids = {item.get("id") for item in data["incidents"]}
    if entry["id"] in ids:
        fail(f"id {entry['id']} is already recorded")

    data["incidents"].append(entry)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Appended {entry['id']} to {path}")


if __name__ == "__main__":
    main()
