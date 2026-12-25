<?php
declare(strict_types=1);

// AI answers for the "Ask Rey" chat. GET: is it on? POST {question, earlier[], pass | token}: an answer.
// Every failure says fallback:true, and the page then answers with its ready-made answers.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

$lib = dirname(__DIR__, 2) . '/lib';
require_once $lib . '/env.php';

function respond(array $payload, int $code = 200): never
{
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}
function fallback(string $why): never
{
    respond(['ok' => false, 'fallback' => true, 'why' => $why]);
}

$key = env('CHAT_ANTHROPIC_API_KEY');
$secret = env('TURNSTILE_SECRET');
$on = env('CHAT_AI') === 'on' && $key !== '' && $secret !== '';
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    respond(['on' => $on]);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['ok' => false], 405);
}
if (!$on) {
    fallback('off');
}

require_once $lib . '/chat_ai.php';
require_once $lib . '/chat_limits.php';
require_once $lib . '/chat_learn.php';

function human_check(string $token, string $secret, string $ip): bool
{
    if ($token === '' || strlen($token) > 2048) {
        return false;
    }
    $ch = curl_init('https://challenges.cloudflare.com/turnstile/v0/siteverify');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 6,
        CURLOPT_POSTFIELDS => http_build_query(['secret' => $secret, 'response' => $token, 'remoteip' => $ip]),
    ]);
    $reply = json_decode((string)curl_exec($ch), true);
    curl_close($ch);
    $hosts = array_map('trim', explode(',', env('TURNSTILE_HOSTNAMES', 'rmdonesa.com')));
    return is_array($reply) && !empty($reply['success']) && ($reply['action'] ?? '') === 'chat'
        && in_array($reply['hostname'] ?? '', $hosts, true);
}

$input = json_decode((string)file_get_contents('php://input', false, null, 0, 20000), true);
$tidy = fn($v): string => is_string($v)
    ? mb_substr(trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v) ?? ''), 0, CHAT_MAX_QUESTION) : '';
$question = $tidy($input['question'] ?? '');
if ($question === '') {
    fallback('empty');
}
$earlier = is_array($input['earlier'] ?? null) ? $input['earlier'] : [];
$earlier = array_values(array_filter(array_map($tidy, array_slice($earlier, -4))));

$ip = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? $_SERVER['REMOTE_ADDR'] ?? '';
$now = time();
$pass = is_string($input['pass'] ?? null) ? $input['pass'] : '';
if (!chat_pass_ok($pass, $secret, $now)) {
    $token = is_string($input['token'] ?? null) ? $input['token'] : '';
    if ($token === '') {
        respond(['ok' => false, 'check' => true]); // the page shows the human check, then asks again
    }
    if (!human_check($token, $secret, $ip)) {
        fallback('check');
    }
    $pass = chat_pass_make($secret, $now);
}

$dir = dirname(__DIR__, 2) . '/data/chat';
if (!chat_count($dir, chat_visitor($ip, $secret), gmdate('Y-m-d', $now + 8 * 3600))) {
    fallback('limit');
}
$place = chat_place($dir);
if (!$place) {
    fallback('busy');
}
$facts = [...chat_taught($dir), ...chat_facts()];
$answer = chat_call(chat_body($facts, $question, $earlier), $key);
fclose($place);
if ($answer === null) {
    fallback('claude');
}
$result = chat_result($answer, $facts, implode(' ', [...$earlier, $question]));
chat_log($dir, ['question' => $question, 'status' => $result['status'], 'reply' => $result['reply']], $now);
respond(['ok' => true, 'status' => $result['status'], 'topics' => $result['topics'], 'reply' => $result['reply'], 'pass' => $pass]);
