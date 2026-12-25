# AquaYield

A two-part prototype for an AI-assisted RAS (recirculating aquaculture
system) monitoring product: a live sensor dashboard and a 3D device
simulation, kept in sync in real time in the browser.

## Structure

```
dashboard/            # Tank monitoring dashboard (readings, alerts, AI assistant)
  index.html
  css/styles.css
  img/logo.svg           # the logo, also used as the browser tab icon
  js/app.js
  js/alerts.js           # every problem seen: start, end, how long, steps
  js/reports.js          # the log of finished alerts, summaries and old answers
  js/config.example.js  # template for the AI config — copy to config.js
  js/config.js           # NOT committed — your real Gemini API key goes here
  js/farm-profile.js     # the farm the AI advises: tanks, fish, equipment (edit this)
  js/fish-expert.js      # what the AI knows, its rules, and built-in emergency steps
  js/ai-assistant.js     # Gemini calls, daily limits, automatic alerts, answers

simulation/            # 3D device/tank mockup (Three.js)
  index.html
  css/styles.css
  js/app.js

shared/
  water-quality.js        # safe ranges + toxic ammonia calculation, used by both pages

_original_single_file_backup/   # old single-file versions, kept locally only
                                 # (git-ignored — see "Before this cleanup" below)
```

## Running it

Both pages talk to each other over `BroadcastChannel`/`localStorage`, which
only works when they're served from the same origin — opening the raw
files with `file://` will not sync. Serve the folder locally, e.g.:

```bash
python3 -m http.server 8000
```

Then open:
- `http://localhost:8000/dashboard/index.html`
- `http://localhost:8000/simulation/index.html`

in two tabs. Moving a slider in the simulation updates the dashboard live, and
choosing a tank in one page selects it in the other.

If a tank sends nothing for 20 seconds, the dashboard shows it as offline and
marks its last numbers as old.

Like a real sensor box, the simulation also sends all readings every 5 seconds,
with small natural changes around the slider values. These changes never cross a
safe or critical limit by themselves; only the sliders do.

Finished alerts, daily summaries and old answers are listed on the Reports page: the
last 100 alerts and the last 100 answers and summaries. They are kept in the browser,
because there is no server yet, and nothing is recorded while the dashboard is closed.
An answer moves to Reports when someone presses "Clear", or by itself the next day.

## AI assistant

A barramundi expert that runs on Google Gemini. It only makes suggestions.

1. Get a key at https://aistudio.google.com/apikey
2. Copy `dashboard/js/config.example.js` to `dashboard/js/config.js`
3. Paste your key into `dashboard/js/config.js` (git-ignored)

How it works:

- **Danger:** when a critical reading lasts 10 seconds, a silent pop-up with the
  steps opens on whichever page is showing, until someone presses "Got it".
- **Alerts:** the dashboard checks every reading itself. It asks the AI when a
  critical reading lasts 10 seconds or a warning lasts 1 minute. While danger
  goes on it asks again every 30 minutes; an ongoing warning is left to the
  tank advice.
- **Tank advice:** every 30 minutes, for each tank. The AI writes it when the
  readings changed noticeably, at most every 2 hours; the built-in rules write
  the rest. No advice is given if the device does not confirm its readings.
- **Questions:** one short, direct reply instead of a full report.
- Built-in steps appear at once, and stay if the AI is unavailable.
- Daily limit: 7 alerts, 7 questions, 5 tank advices, 1 summary (`AI_SETTINGS`),
  to fit the free plan's 20 requests a day. The count is kept per browser.
- It works only while the dashboard is open, because there is no server yet.

Future improvement: with a paid Gemini plan, let the AI write every 30-minute
advice, day and night (48 requests a day).

**Important:** the key is used from the browser, so anyone who can open the
page can read it. Do not put this dashboard online until the Gemini call goes
through a small server that holds the key. On Google's free plan, data you
send may be used to improve their products.

The safe ranges, knowledge and farm details are for a test farm. Have a
fish-farm expert review them before using them with real fish.

## Before this cleanup

This started as two single-file HTML prototypes with all CSS/JS inline,
including a Groq API key hardcoded in plain text. Those originals are
kept in `_original_single_file_backup/` for local reference and are
git-ignored. **If that key was ever exposed anywhere (shared, uploaded,
etc.), rotate it at https://console.groq.com/keys** — the one that was
in the original file should be treated as compromised regardless of what
happens to this repo.
