<?php
declare(strict_types=1);

// For the learning hub only, inside the home network, with the key CHAT_LEARN_KEY.
// GET: the chats of the last 30 days. POST {"taught": [...]}: replace the owner's answers.
// POST {"try": "question", "taught": [...]}: what the AI would say with these answers; saves nothing.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

$lib = dirname(__DIR__, 2) . '/lib';
require_once $lib . '/env.php';

function respond(array $payload, int $code = 200): never
{
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

$key = env('CHAT_LEARN_KEY');
$fromInternet = isset($_SERVER['HTTP_CF_CONNECTING_IP']) || isset($_SERVER['HTTP_CF_RAY']) || isset($_SERVER['HTTP_X_FORWARDED_FOR']);
if ($fromInternet || strlen($key) < 32 || !hash_equals($key, (string)($_SERVER['HTTP_X_LEARN_KEY'] ?? ''))) {
    respond(['ok' => false], 404);
}

require_once $lib . '/chat_ai.php';
require_once $lib . '/chat_learn.php';
$dir = dirname(__DIR__, 2) . '/data/chat';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    respond(['ok' => true, 'on' => env('CHAT_AI') === 'on', 'taught' => count(chat_taught($dir)), 'chats' => chat_logged($dir, time())]);
}
$input = json_decode((string)file_get_contents('php://input', false, null, 0, 2_000_000), true);
$taught = chat_taught_check($input['taught'] ?? null);
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || $taught === null) {
    respond(['ok' => false, 'error' => 'The list of answers is not in order.'], 400);
}
if (!isset($input['try'])) {
    chat_taught_save($dir, $taught) ? respond(['ok' => true, 'taught' => count($taught)]) : respond(['ok' => false], 500);
}
$question = is_string($input['try']) ? mb_substr(trim($input['try']), 0, CHAT_MAX_QUESTION) : '';
$facts = [...$taught, ...chat_facts()];
$answer = $question === '' ? null : chat_call(chat_body($facts, $question, []), env('CHAT_ANTHROPIC_API_KEY'));
if ($answer === null) {
    respond(['ok' => false, 'error' => 'Claude did not answer.'], 502);
}
$result = chat_result($answer, $facts, $question);
respond(['ok' => true, 'status' => $result['status'], 'reply' => $result['reply'], 'used' => $result['used'],
    'held_back' => $result['why'] === '' ? null : $result['why']]);
