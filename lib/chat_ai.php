<?php
declare(strict_types=1);

require_once __DIR__ . '/chat_guard.php';

// The AI part of the website chat: asks Claude, then checks the reply before anyone sees it.
// Design: docs/superpowers/specs/2026-12-25-chat-ai-design.md. Test: php tests/chat_ai_test.php

const CHAT_MODEL = 'claude-haiku-5-5';
const CHAT_API = 'https://api.anthropic.com/v1/messages';
const CHAT_MAX_QUESTION = 500;
const CHAT_STATUSES = ['answer', 'unsure', 'wifi_help'];

function chat_facts(): array
{
    return json_decode((string)file_get_contents(__DIR__ . '/chat_facts.json'), true) ?: [];
}

/** The visitor's own questions only: earlier replies come from the browser and could be faked. */
function chat_body(array $facts, string $question, array $earlier): array
{
    $list = '';
    foreach ($facts as $fact) {
        $list .= "\n[{$fact['id']}] {$fact['question']}\n{$fact['answer']}\n";
    }
    $clean = fn(string $s): string => str_replace(['<', '>'], ' ', $s);
    $text = '';
    foreach ($earlier as $one) {
        $text .= '<earlier_question>' . $clean($one) . "</earlier_question>\n";
    }
    $text .= '<question>' . $clean($question) . "</question>\nWrite the reply in the language of the question.";

    return [
        'model' => CHAT_MODEL,
        'max_tokens' => 3000, // its thinking counts too
        'system' => [[
            'type' => 'text',
            'text' => file_get_contents(__DIR__ . '/chat_prompt.md') . $list,
            'cache_control' => ['type' => 'ephemeral'],
        ]],
        'output_config' => [
            'effort' => 'medium', // low was shyer and once said Rey was still at work
            'format' => ['type' => 'json_schema', 'schema' => [
                'type' => 'object',
                'properties' => [
                    'status' => ['type' => 'string', 'enum' => CHAT_STATUSES],
                    'topics' => ['type' => 'array', 'items' => ['type' => 'string', 'enum' => array_column($facts, 'id')]],
                    'reply' => ['type' => 'string'],
                ],
                'required' => ['status', 'topics', 'reply'],
                'additionalProperties' => false,
            ]],
        ],
        'messages' => [['role' => 'user', 'content' => $text]],
    ];
}

function chat_request(array $body, string $key, string $url = CHAT_API): CurlHandle
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'anthropic-version: 2026-10-21', 'x-api-key: ' . $key],
        CURLOPT_POSTFIELDS => json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE),
    ]);
    return $ch;
}

/** Claude's answer as an array, or null when there is none to trust. */
function chat_call(array $body, string $key, string $url = CHAT_API): ?array
{
    $ch = chat_request($body, $key, $url);
    $raw = curl_exec($ch);
    return chat_read($raw, (int)curl_getinfo($ch, CURLINFO_HTTP_CODE));
}

function chat_read(mixed $raw, int $status): ?array
{
    $data = is_string($raw) ? json_decode($raw, true) : null;
    if ($status !== 200 || !is_array($data)) {
        error_log('chat: Claude answered ' . $status . ' ' . ($data['error']['type'] ?? ''));
        return null;
    }
    if (($data['stop_reason'] ?? '') !== 'end_turn') { // refusal, max_tokens, schema failure
        error_log('chat: Claude stopped with ' . ($data['stop_reason'] ?? 'nothing'));
        return null;
    }
    $text = '';
    foreach ($data['content'] ?? [] as $block) {
        if (($block['type'] ?? '') === 'text') {
            $text .= $block['text'];
        }
    }
    $answer = json_decode($text, true);
    $ok = is_array($answer) && in_array($answer['status'] ?? null, CHAT_STATUSES, true)
        && is_array($answer['topics'] ?? null) && is_string($answer['reply'] ?? null);
    return $ok ? $answer : null;
}

/** The checked answer. `unsure` has no text: the page has its own words for it. `why`: what held a reply back. */
function chat_result(array $answer, array $facts, string $visitorText): array
{
    $topics = array_slice(array_values(array_unique(array_intersect($answer['topics'], array_column($facts, 'id')))), 0, 3);
    $status = $answer['status'];
    $why = '';
    if ($status !== 'unsure') {
        // A number counts only when it comes from a topic the reply names; the reply hours always do.
        $used = array_filter($facts, fn($f) => $f['id'] === 'hours' || in_array($f['id'], $topics, true));
        $reply = $answer['reply'];
        if ($status === 'wifi_help') { // may repeat the amount the customer says they paid, or "piso" for the coin
            $reply = preg_match('/\bpiso\b/iu', $visitorText) ? preg_replace('/\bpiso\b/iu', '', $reply) : $reply;
            foreach (chat_numbers($visitorText) as $n) {
                $reply = preg_replace('/(?<![\d.,])₱?\s?' . preg_quote($n, '/') . '(?![\d.,]\d)(\s*(pesos?|piso|php))?/iu', ' ', $reply);
            }
        }
        $why = chat_guard($reply, $used, $visitorText);
        if ($why !== '') {
            error_log('chat: reply held back (' . $why . ')');
            // A pisowifi customer who writes "refund" still needs the way to the right page.
            $safe = $status === 'wifi_help' ? array_column($facts, 'answer', 'id')['wifi-help'] ?? '' : '';
            $status = $safe === '' ? 'unsure' : 'wifi_help';
            $answer['reply'] = $safe;
        }
    }
    // The page knows only its own topics, for the buttons below the reply.
    $shown = $status === 'unsure' ? [] : array_values(array_filter($topics, fn($id) => !str_starts_with($id, 'own-')));
    return ['status' => $status, 'topics' => $shown, 'used' => $topics, 'why' => $why,
        'reply' => $status === 'unsure' ? '' : trim($answer['reply'])];
}
