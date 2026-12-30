# Daily Cyber Advice

Independent companion to Mike’s daily cybersecurity advice series on X. Mike posts as [mlo (@mlosap)](https://x.com/mlosap). This site is not affiliated with him.

Live site: https://kr48vr.github.io/daily-cyber-advice/

## What the site does

- **Advice** (`#advice`) records only Mike’s daily advice posts. Each day quotes his short post, explains why it matters, and gives practical steps for a household and for a small business or IT team, plus official vendor links and a copyable prompt where that helps.
- **Incidents** (`#incidents`) points to existing trackers, checks how complete they are, and keeps two curated logs: Singapore incidents and a short list of major global incidents.

His replies, including thanks to other people, are not advice and are not recorded here.

## Data files

| File | Purpose |
| --- | --- |
| `advice.json` | Series metadata and one entry per advice day |
| `trackers.json` | Tracker notes and the December 2026 Singapore cross-check |
| `incidents-sg.json` | Curated Singapore incident log |
| `incidents-global.json` | Curated major global incidents, not a complete count |

The page renders from these files. No build step, trackers, or external CDNs.

## Add a day

```bash
python3 scripts/add_day.py path/to/day.json
python3 scripts/add_day.py --stdin < path/to/day.json
python3 scripts/add_day.py --check
```

The script uses only the Python standard library. It rejects a duplicate day number or post URL, and it requires the fields listed in [CONTRIBUTING.md](CONTRIBUTING.md).

## Add an incident

```bash
python3 scripts/add_incident.py --log sg path/to/incident.json
python3 scripts/add_incident.py --log global path/to/incident.json
python3 scripts/add_incident.py --log sg --check
```

Each incident needs at least two `https` source links. Global entries also need `whySignificant`.

## Local preview

```bash
python3 -m http.server 8000
```

Then open `http://127.0.0.1:8000/#advice`.
