<?php
declare(strict_types=1);

// Limits, the visitor's pass, and the list of unanswered questions for the AI chat.
// Everything is kept in data/chat/ (outside the web root, gitignored).

const CHAT_PER_VISITOR = 20;   // questions a day
const CHAT_PER_DAY = 300;      // whole site
const CHAT_AT_ONCE = 2;        // PHP has 5 workers, shared with the voucher tools
const CHAT_PASS_SECONDS = 7200;
const CHAT_KEEP_DAYS = 30;

function chat_pass_make(string $secret, int $now): string
{
    $until = (string)($now + CHAT_PASS_SECONDS);
    return $until . '.' . hash_hmac('sha256', 'chat-pass|' . $until, $secret);
}

function chat_pass_ok(string $pass, string $secret, int $now): bool
{
    [$until, $sign] = array_pad(explode('.', $pass, 2), 2, '');
    return $secret !== '' && ctype_digit($until) && (int)$until >= $now
        && hash_equals(hash_hmac('sha256', 'chat-pass|' . $until, $secret), $sign);
}

/** One visitor = one address; for IPv6 the /64, because phones change the rest all the time. */
function chat_visitor(string $ip, string $secret): string
{
    $packed = @inet_pton($ip);
    if ($packed !== false && strlen($packed) === 16) {
        $packed = substr($packed, 0, 8);
    }
    return substr(hash_hmac('sha256', $packed === false ? $ip : $packed, 'chat-visitor|' . $secret), 0, 16);
}

/** Counts this question. False when a daily limit is reached or the count cannot be kept. */
function chat_count(string $dir, string $visitor, string $day): bool
{
    if (!is_dir($dir) && !@mkdir($dir, 0750, true) && !is_dir($dir)) {
        return false;
    }
    $file = @fopen($dir . '/usage.json', 'c+');
    if (!$file || !flock($file, LOCK_EX)) {
        return false;
    }
    $use = json_decode((string)stream_get_contents($file), true);
    if (!is_array($use) || ($use['day'] ?? '') !== $day) {
        $use = ['day' => $day, 'total' => 0, 'visitors' => []];
    }
    $mine = $use['visitors'][$visitor] ?? 0;
    $ok = $use['total'] < CHAT_PER_DAY && $mine < CHAT_PER_VISITOR;
    if ($ok) {
        $use['total']++;
        $use['visitors'][$visitor] = $mine + 1;
        rewind($file);
        ftruncate($file, 0);
        $ok = fwrite($file, json_encode($use)) !== false;
    }
    fclose($file); // also unlocks
    return $ok;
}

/** A free place to ask Claude, or null when all are taken. Keep the handle; closing it frees the place. */
function chat_place(string $dir)
{
    for ($i = 1; $i <= CHAT_AT_ONCE; $i++) {
        $file = @fopen("$dir/place$i.lock", 'c');
        if ($file && flock($file, LOCK_EX | LOCK_NB)) {
            return $file;
        }
    }
    return null;
}

function chat_redact(string $text): string
{
    $text = preg_replace('/\S+@\S+/u', '[email]', $text) ?? '';
    return preg_replace('/\+?\d(?:[\s().-]*\d){6,}/u', '[number]', $text) ?? '';
}

/** Drops unanswered questions older than 30 days, and adds one when given. */
function chat_unanswered(string $dir, ?string $question, int $now): void
{
    $file = @fopen($dir . '/unanswered.jsonl', 'c+');
    if (!$file || !flock($file, LOCK_EX)) {
        return;
    }
    $oldest = gmdate('c', $now - CHAT_KEEP_DAYS * 86400);
    $lines = array_filter(explode("\n", (string)stream_get_contents($file)),
        fn($line) => (json_decode($line, true)['at'] ?? '') >= $oldest);
    if ($question !== null) {
        $lines[] = json_encode(['at' => gmdate('c', $now), 'question' => chat_redact($question)], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
    rewind($file);
    ftruncate($file, 0);
    fwrite($file, $lines ? implode("\n", array_slice($lines, -1000)) . "\n" : '');
    fclose($file);
}
