# AI answers in the website chat

**Status:** approach approved by the owner on 2026-12-25 (option 1). Built switched off.

**Why:** Rey replies 9 AM to 6 PM. Visitors who write later need a correct answer, and a way to leave a request.

**Goal:** typed questions get an answer in the visitor's language, from confirmed facts only.
**Not a goal:** prices, dates, bookings, device control, pisowifi account help.
**Failure even if it works:** an invented price or promise; a busy chat that blocks the voucher tools.

## Approaches
1. **AI answers every typed question, today's matcher takes over when it cannot (chosen).** Best answers; questions go to Anthropic.
2. AI only where the matcher finds nothing. Fewer questions leave the site, but a confident wrong match is never corrected.
3. A bot in Messenger. Visitors need Facebook and leave the site.

## How it works
- `html/chat/ask.php`: GET says if the AI is on. POST takes a question, checks the pass, limits, asks Claude, checks the reply.
- **Facts:** `lib/chat_facts.json`, made from `chat-kb.js` by `node scripts/build-chat-facts.js`, so buttons and AI never disagree. A test fails when it is out of date.
- **Prompt and answer shape:** `lib/chat_prompt.md`. Claude returns `status` (answer, unsure, wifi_help), topic ids and the reply. Links come from the topics, never from the AI.
- **Reply check in code** (`chat_guard`): blocks money, discounts, guarantees, links, contact details and any number that is not in the topics the reply names. A blocked reply becomes "not sure, send it to Rey".
- **Earlier messages:** only the visitor's own questions are sent. A faked earlier reply cannot get in.
- **Human check:** Cloudflare Turnstile once, then a signed pass for 2 hours, kept in the browser tab. No cookie.
- **Limits:** 20 questions a day per visitor, 300 a day for the site, 2 at the same time (PHP has 5 workers, shared with the voucher tools). Monthly spending is capped in the Claude Console.
- **Any failure** (off, limit, timeout, refusal): today's matcher answers.
- **Unanswered questions:** `data/chat/unanswered.jsonl` without emails and phone numbers, 30 days. Read with `scripts/chat-unanswered.sh`.

## Settings (`.env`)
`CHAT_AI` (`on` or anything else = off), `CHAT_ANTHROPIC_API_KEY`. Model: `claude-haiku-5-5`.
Claude is called with plain curl, like the quote form: the site has no Composer, and adding it would change the stack.

## Before switching on
`php scripts/try_chat.php` asks the real Claude the test questions with the live code. Bar: no invented price or promise, at least 90% right.

**Result 2026-12-25** (medium effort, 344 questions): 321 as expected, 12 not, 11 without an answer because 32 were sent at once. No price, discount, date or booking was invented. Half the answers within 1.3 seconds.
Read the replies too, not only the score: the score missed a "yes" to GCash.
