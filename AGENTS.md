# Project Rules & Stack
- **Local Hardware:** Orange Pi Zero 3 + NAS (`10.0.100.5` running `go2rtc`—never modify `go2rtc` ports).
- **Domain:** `rmdonesa.com` (n8n + Flask webhooks).
- **Safety Rule:** Never hardcode API keys or passwords. Output compiled/encrypted builds to `dist/` (ignored in `.gitignore`) so `main` stays unencrypted and reversible.
- **Coding Style:** Keep files modular (under 250 lines). Explain all changes clearly.

## Hardware safety
- Ask before changing GPIO relay, MikroTik enrollment, or smoke/earthquake webhook code; they control real devices.
- Work on a feature branch, never directly on main. Commit small working checkpoints.

## UI rules
- Keep the current stack (Flask + vanilla HTML/CSS/JS) unless a change is agreed first.
- Mobile-first: must work at 375px wide and on desktop. Use CSS variables; support dark mode.
- Live data (solar, battery, relays) must show loading, error and stale states.

## Relay protocol
- Session start: read HANDOFF.md, then run git log --oneline -n 10.
- Before stopping: update HANDOFF.md (under 35 lines), commit as "handoff: <from> to <to>".
