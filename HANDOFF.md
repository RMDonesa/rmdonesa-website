# HANDOFF

- **Date:** 2026-12-25
- **Current branch:** `chore/handoff-2026-12-25-c`, merged to local `main`, not pushed (this file only). All site work is on `main` and deployed, NAS at `cbee8c3`
- **Last AI used:** Claude Code desktop, Claude Opus 5.6

## Completed & verified
- AI answers in the "Ask Rey" chat (Claude Haiku 5.5): live and on. 333 of 348 test questions as expected before the last deploy, none without an answer.
- Learning hub `https://learning.rmdonesa.com` (project `rm-3d-print-bot`): live, behind Cloudflare Access for the owner's email only; strangers were refused in tests. Separate knowledge for the website, WiFi and 3D printing bots, and 140 suggested questions without answers. This site's side: `html/chat/learn.php`, `lib/chat_learn.php`, `lib/chat_guard.php`.
- The owner's first answer (MikroTik model) is in `data/chat/taught.json`, and the live AI used it when tried through the hub, in English and Tagalog.
- PETG only, on every page, the PDF and in the AI. Privacy text about WiFi questions. Both live and checked.
- WiFi bot (project `redtop-opi`): its n8n workflow 2 asks the hub for general questions and sends the owner's exact words. Installed with the bot **off**; n8n reaches the hub with its key. 90 conversations pass in a test n8n.
- Last check 2026-12-25 14:05: pages 200, `/chat/learn.php` 404 from the internet, containers up, nothing uncommitted in the three projects.

## Files modified
Here: `html/chat/`, `lib/chat_*`, `html/3d-printing/`, `html/assets/portfolio/chat-*.js`, `html/privacy/`, `html/portfolio/`, `html/llms.txt`, `tests/`, `docs/CODEMAP*.md`. The other two projects have their own `HANDOFF.md` (in `redtop-opi` on branch `feat/support-learning`).

## Not verified / risks
- The owner's saved answer in the public chat window, and a real boarder's question through the WiFi bot.
- Not confirmed by the owner: the $5 monthly limit in the Claude Console; a real quote request and its alert.
- Payment methods are unknown to the AI until the owner answers them in the hub (no code change needed).
- The Claude account allows 500,000 input tokens a minute for Haiku, shared by the website chat, the hub and tests. Keep big test runs to one round a minute, or visitors get the ready-made answers.
- `.env.example` may lack `CHAT_AI`, `CHAT_ANTHROPIC_API_KEY`, `CHAT_LEARN_KEY`; Claude may not read `.env.*`, so the owner adds them.
- `rm-3d-print-bot` and the new `redtop-opi` branches exist only on this Mac (not pushed).
- Run `cf` from outside the repo. The pre-commit hook blocks the owner's email.

## Current bug / blocker
None here. The WiFi bot waits for the Orange Pi to be back at Redtop.

## Exact next step
The owner answers the suggested questions in the hub, payment methods first; then ask one of them in the chat on rmdonesa.com and compare the reply.

## Suggested model for next step
Sonnet 5.6 (routine check). Opus 5.6 for the WiFi bot's start at Redtop.
