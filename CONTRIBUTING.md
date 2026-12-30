# Data format

Keep each log in its JSON file. Append one entry with the matching script rather than editing the page.

## advice.json

Top level:

- `schemaVersion`: number
- `site`: title, tagline, author, intro post, overview, `lastChecked`, disclaimer
- `days`: array of day entries

Each day entry:

| Field | Meaning |
| --- | --- |
| `day` | Day number, positive integer |
| `date.utc` | Post time in UTC |
| `date.sgt` | Post time in Singapore time |
| `date.labelSgt` | Display label, SGT |
| `date.labelUtc` | Display label, UTC |
| `postUrl` | URL of Mike’s advice post |
| `quote.text` | Mike’s exact words |
| `quote.attribution` | Display attribution |
| `quote.url` | Link to the post |
| `summary` | One-line summary |
| `whyItMatters` | Why the tip is useful |
| `practice.household` | Steps for a household or individual |
| `practice.smallBusiness` | Steps for a small business or IT team |
| `links` | Official vendor docs only: `title`, `url`, `vendor` |
| `prompt` | Suggested AI prompt, or `null` |
| `difficulty` | Difficulty label |
| `timeEstimate` | Time estimate |

Quote only the short advice post. Do not add replies.

## incidents-sg.json and incidents-global.json

Top level: `schemaVersion`, `lastUpdated`, `note`, `incidents`.

Each incident:

| Field | Meaning |
| --- | --- |
| `id` | Stable unique id |
| `organisation` | Organisation or, for a national alert, the agency |
| `whatHappened` | What was publicly reported |
| `dateDisclosed` | `YYYY-MM-DD` |
| `dateDetected` | `YYYY-MM-DD`, or `null` if not stated |
| `scale` | Sourced scale, or a statement that the number was not disclosed |
| `dataTypes` | List of data types, or a note that it was not a data breach |
| `status` | Current public status or PDPC outcome |
| `sources` | At least two objects with `title` and `https` `url` |
| `whySignificant` | Required for global entries only |

Do not add a figure that is not in a cited source. Prefer CSA, PDPC, the organisation’s own statement, The Straits Times and CNA.

## trackers.json

Holds the coverage answer, one note per tracker, and the cross-check table. Update `checkedOn` when the comparison is redone. Point to trackers; do not copy their incident lists into this file.
