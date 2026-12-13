# Interactive Solar tab demo: design
Approved by Rey on 2026-12-13 (chat).

## Why
The Orange Pi dashboard gained panel health, a cleaning advisor, inverter alarms and LAN polling on
2026-12-12. Visitors should be able to try them, so solar owners see what they would get.

## Goals
- The whole Solar tab as a browser-only demo in `/builds/solar-inverter-cooling-dashboard/`, led by panel health.
- Scenarios: Clean, Dusty, Cloudy week, Weak string, Brownout.
- Sample cleaning log and sample recorded brownout, shown so visitors see what they look like.
- Alerts go to the notification apps the client picks (Telegram, Pushover, Discord, email, speaker).
- The existing real-day replay moves inside the demo panel.
- Solar service page, automation page, chat and `llms.txt` mention the feature. Homepage unchanged.

Non-goals: live connection to the Pi, sending any real message, a second solar page.
Anti-goals: passing sample results off as real; suggesting cleaning because of clouds.

## Constraints
- Vanilla JS/CSS, files under 250 lines, works at 375 px, keyboard usable, reduced motion respected.
- Panel is labelled "Sample data"; the replay stays labelled as recorded data.
- No coordinates, addresses, keys or device names in shipped files.
- Same thresholds as the dashboard: 14-day window, 4 clear days minimum, 10 % drop, 5 clear days after a
  cleaning, 10 % string shift for 3 days. Ported from `solar_advisor.py`.
- Days are shown as "N days ago", so the sample never looks out of date.

## Approaches
1. **Merge into the build log (picked).** One strong solar page.
2. Separate page: more room, but splits the story and repeats content.
3. Grow the phone demo on `/automation/`: too cramped for trends and a log.

## Left to the builder
Module split, sample numbers, styling within the site's `.viz` look.
