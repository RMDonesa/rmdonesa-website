<?php
declare(strict_types=1);

// What the learning hub (learning.rmdonesa.com, project rm-3d-print-bot) and the AI chat share.
// data/chat/chats.jsonl: questions and replies of the last 30 days, for the hub to read.
// data/chat/taught.json: the owner's own answers, written by the hub, used by the AI as facts.

const CHAT_KEEP_DAYS = 30;
const CHAT_KEEP_MOST = 2000;
const CHAT_TAUGHT_MOST = 300;

function chat_redact(string $text): string
{
    $text = preg_replace('/\S+@\S+/u', '[email]', $text) ?? '';
    return preg_replace('/\+?\d(?:[\s().-]*\d){6,}/u', '[number]', $text) ?? '';
}

/** Drops chats older than 30 days, and adds one when given. */
function chat_log(string $dir, ?array $chat, int $now): void
{
    $file = @fopen($dir . '/chats.jsonl', 'c+');
    if (!$file || !flock($file, LOCK_EX)) {
        return;
    }
    $oldest = gmdate('c', $now - CHAT_KEEP_DAYS * 86400);
    $lines = array_filter(explode("\n", (string)stream_get_contents($file)),
        fn($line) => (json_decode($line, true)['at'] ?? '') >= $oldest);
    if ($chat !== null) {
        $lines[] = json_encode([
            'id' => bin2hex(random_bytes(8)),
            'at' => gmdate('c', $now),
            'question' => chat_redact($chat['question']),
            'status' => $chat['status'],
            'reply' => chat_redact($chat['reply']),
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
    rewind($file);
    ftruncate($file, 0);
    fwrite($file, $lines ? implode("\n", array_slice($lines, -CHAT_KEEP_MOST)) . "\n" : '');
    fclose($file); // also unlocks
}

function chat_logged(string $dir, int $now): array
{
    chat_log($dir, null, $now);
    $rows = array_map(fn($line) => json_decode($line, true), @file($dir . '/chats.jsonl', FILE_IGNORE_NEW_LINES) ?: []);
    return array_values(array_filter($rows, 'is_array'));
}

/** The owner's answers from the hub as facts, or null when the list is not in order. */
function chat_taught_check(mixed $list): ?array
{
    if (!is_array($list) || !array_is_list($list) || count($list) > CHAT_TAUGHT_MOST) {
        return null;
    }
    $facts = [];
    foreach ($list as $one) {
        $id = $one['id'] ?? null;
        $question = $one['question'] ?? null;
        $answer = $one['answer'] ?? null;
        if (!is_int($id) || $id < 1 || !is_string($question) || !is_string($answer)
            || trim($question) === '' || trim($answer) === '' || mb_strlen($question) > 500 || mb_strlen($answer) > 1500) {
            return null;
        }
        $facts["own-$id"] = ['id' => "own-$id", 'question' => trim($question), 'answer' => trim($answer)];
    }
    return array_values($facts);
}

function chat_taught(string $dir): array
{
    return json_decode((string)@file_get_contents($dir . '/taught.json'), true) ?: [];
}

/** Written whole and then moved in place, so the chat never reads half a list. */
function chat_taught_save(string $dir, array $facts): bool
{
    if (!is_dir($dir) && !@mkdir($dir, 0750, true) && !is_dir($dir)) {
        return false;
    }
    $part = $dir . '/taught.' . bin2hex(random_bytes(4)) . '.part';
    $text = json_encode($facts, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    return $text !== false && @file_put_contents($part, $text) === strlen($text) && rename($part, $dir . '/taught.json');
}
