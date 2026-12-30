#!/usr/bin/env python3
"""Validate and append one advice day to advice.json. Standard library only."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_DATA = ROOT / "advice.json"

REQUIRED = (
    "day",
    "date",
    "postUrl",
    "quote",
    "summary",
    "whyItMatters",
    "practice",
    "links",
    "prompt",
    "difficulty",
    "timeEstimate",
)


def fail(message: str) -> None:
    raise SystemExit(message)


def require_https(url: str, label: str) -> None:
    if not isinstance(url, str) or not url.startswith("https://"):
        fail(f"{label} must be an https URL")


def validate_entry(entry: dict) -> None:
    if not isinstance(entry, dict):
        fail("entry must be a JSON object")
    missing = [key for key in REQUIRED if key not in entry]
    if missing:
        fail("missing fields: " + ", ".join(missing))
    if not isinstance(entry["day"], int) or entry["day"] < 1:
        fail("day must be a positive integer")
    date = entry["date"]
    if not isinstance(date, dict):
        fail("date must be an object with utc and sgt")
    for key in ("utc", "sgt", "labelSgt", "labelUtc"):
        if not date.get(key):
            fail(f"date.{key} is required")
    require_https(entry["postUrl"], "postUrl")
    quote = entry["quote"]
    if not isinstance(quote, dict):
        fail("quote must be an object")
    for key in ("text", "attribution", "url"):
        if not quote.get(key):
            fail(f"quote.{key} is required")
    require_https(quote["url"], "quote.url")
    for key in ("summary", "whyItMatters", "difficulty", "timeEstimate"):
        if not isinstance(entry[key], str) or not entry[key].strip():
            fail(f"{key} must be a non-empty string")
    practice = entry["practice"]
    if not isinstance(practice, dict):
        fail("practice must be an object")
    for key in ("household", "smallBusiness"):
        steps = practice.get(key)
        if not isinstance(steps, list) or not steps or not all(isinstance(s, str) and s.strip() for s in steps):
            fail(f"practice.{key} must be a non-empty list of strings")
    links = entry["links"]
    if not isinstance(links, list) or not links:
        fail("links must be a non-empty list")
    for index, item in enumerate(links):
        if not isinstance(item, dict):
            fail(f"links[{index}] must be an object")
        for key in ("title", "url", "vendor"):
            if not item.get(key):
                fail(f"links[{index}].{key} is required")
        require_https(item["url"], f"links[{index}].url")
    if entry["prompt"] is not None and (not isinstance(entry["prompt"], str) or not entry["prompt"].strip()):
        fail("prompt must be a non-empty string or null")


def load(path: Path) -> dict:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        fail(f"data file not found: {path}")
    except json.JSONDecodeError as exc:
        fail(f"invalid JSON in {path}: {exc}")
    if not isinstance(data, dict) or not isinstance(data.get("days"), list):
        fail("advice.json must be an object with a days array")
    return data


def main() -> None:
    parser = argparse.ArgumentParser(description="Append one validated day to advice.json")
    parser.add_argument("entry", nargs="?", help="JSON file containing one day entry")
    parser.add_argument("--stdin", action="store_true", help="read the entry from stdin")
    parser.add_argument("--data", default=str(DEFAULT_DATA), help="path to advice.json")
    parser.add_argument("--check", action="store_true", help="validate the existing file and exit")
    args = parser.parse_args()

    data_path = Path(args.data)
    data = load(data_path)

    if args.check:
        for entry in data["days"]:
            validate_entry(entry)
        print(f"OK: {len(data['days'])} day(s) in {data_path}")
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

    validate_entry(entry)
    existing_days = {item.get("day") for item in data["days"]}
    existing_urls = {item.get("postUrl") for item in data["days"]}
    if entry["day"] in existing_days:
        fail(f"day {entry['day']} is already recorded")
    if entry["postUrl"] in existing_urls:
        fail("that post URL is already recorded")

    data["days"].append(entry)
    data["days"].sort(key=lambda item: item["day"])
    data_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Appended day {entry['day']} to {data_path}")


if __name__ == "__main__":
    main()
