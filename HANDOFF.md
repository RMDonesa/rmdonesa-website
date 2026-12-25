# HANDOFF

**Date:** 2026-12-25
**Current branch:** `chore/handoff-2026-12-25-b` (this handoff commit only; all work below is merged to `main` and deployed, NAS at `2511ead`)
**Last AI used:** Claude Code desktop, Claude Opus 5.6

## Completed & verified
- Quote form, phone menu, Messenger links, corrected claims, better chat matching, terms (3-month warranty, 50/50, free visits with online first), old `/api/` pages removed. Live.
- AI answers in the "Ask Rey" chat (Claude Haiku 5.5). **Live and on** since 2026-12-25; the owner asked it 2 questions from a phone.
- Learning hub `https://learning.rmdonesa.com` (project `rm-3d-print-bot`, behind Cloudflare Access): the owner answers what the AI could not. This site's side: `html/chat/learn.php`, `lib/chat_learn.php`, `lib/chat_guard.php`. Design and results: `docs/superpowers/specs/2026-12-25-chat-ai-design.md`.
- Tests: 32 pass (`node --test tests/`), `tests/chat_ai_test.php` passes in the NAS container, 16 + 28 browser checks passed with a stand-in AI on 2026-12-25.
- Real Claude: 321 of 344 questions as expected, 11 without an answer (32 sent at once), no invented price or booking found.
- Live checks after the deploy: pages 200, private files 404, `/chat/learn.php` is 404 from the internet.

## Files modified
`html/chat/ask.php`, `lib/chat_*`, `html/assets/portfolio/chat-{ai,widget,match,kb}.js`, `html/privacy/`, `html/quote/`, `lib/quote_store.php`, `scripts/{build-chat-facts.js,try_chat.php,chat-unanswered.sh}`, `tests/`, `docs/CODEMAP*.md`.

## Not verified / risks
- The hub needs `CHAT_LEARN_KEY` in the NAS `.env` (same value as the shop's `WEBSITE_CHAT_KEY`); not there yet on 2026-12-25.
- The site offers PLA and TPU, but the shop's notes say PETG only. Asked, not answered.
- Not confirmed by the owner: the $5 monthly limit in the Claude Console; a real quote request and its alert; the Messenger link on a phone.
- `.env.example` lacks `CHAT_AI` and `CHAT_ANTHROPIC_API_KEY` unless the owner added them: Claude may not read `.env.*`.
- Accepted payment methods are unknown, so the bot says the quote lists them. When known: edit `chat-kb.js`, `node scripts/build-chat-facts.js`, the GCash lines in `lib/chat_prompt.md` and `chat_guard` in `lib/chat_ai.php`, then `scripts/stamp-assets.sh`.
- After changing the prompt or facts, run `scripts/try_chat.php` and read the replies, not only the score.
- Run `cf` from outside the repo. The pre-commit hook blocks the owner's email.

## Current bug / blocker
None. Waiting for the owner to add the shared key.

## Exact next step
After the key: open AI learning in the hub, check that no red message shows, save one answer and see that `data/chat/taught.json` on the NAS has it.

## Suggested model for next step
Sonnet 5.6 (routine check).
