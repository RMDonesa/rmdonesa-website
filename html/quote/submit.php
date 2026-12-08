<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed.']);
    exit;
}

require_once dirname(__DIR__, 2) . '/lib/env.php';

function respond(int $code, array $payload): void
{
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

function clean_str($val, int $max): string
{
    $s = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', (string)$val) ?? '');
    return mb_substr($s, 0, $max, 'UTF-8');
}

$raw = file_get_contents('php://input');
$input = json_decode($raw ?: '', true);
if (!is_array($input)) {
    $input = $_POST;
}

// Honeypot check: silently accept bots without forwarding.
if (trim((string)($input['website'] ?? '')) !== '') {
    respond(200, ['ok' => true, 'message' => 'Quote request received.']);
}

$clientIp = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? $_SERVER['REMOTE_ADDR'] ?? 'unknown';

// Basic per-IP rate limit: 5 requests per 10 minutes.
$rateFile = sys_get_temp_dir() . '/rmd_quote_' . hash('sha256', $clientIp) . '.json';
$now = time();
$hits = [];
if (is_readable($rateFile)) {
    $prev = json_decode((string)file_get_contents($rateFile), true);
    if (is_array($prev)) {
        $hits = array_values(array_filter($prev, fn($t) => is_int($t) && ($now - $t) < 600));
    }
}
if (count($hits) >= 5) {
    respond(429, ['ok' => false, 'error' => 'Too many requests. Please wait a few minutes or email rmdonesa@gmail.com.']);
}
$hits[] = $now;
@file_put_contents($rateFile, json_encode($hits), LOCK_EX);

$serviceMap = [
    'solar' => 'Solar Automation & Monitoring',
    'mikrotik' => 'MikroTik Network / Hotspot / Failover',
    'iot' => 'Offline-First IoT & Smart Controls',
    '3d-printing' => '3D Printing & Prototyping (RM 3D)',
    'other' => 'Other / Multiple Services',
];

$serviceKey = clean_str($input['service'] ?? 'other', 32);
if (!isset($serviceMap[$serviceKey])) {
    $serviceKey = 'other';
}

$allowedPrefs = ['SMS / Call', 'Email', 'Messenger', 'Viber / WhatsApp'];
$name = clean_str($input['name'] ?? '', 100);
$phone = clean_str($input['phone'] ?? '', 40);
$email = clean_str($input['email'] ?? '', 120);
$contactPref = clean_str($input['contact_pref'] ?? 'SMS / Call', 40);
if (!in_array($contactPref, $allowedPrefs, true)) {
    $contactPref = 'SMS / Call';
}
$location = clean_str($input['location'] ?? '', 120);
$details = clean_str($input['details'] ?? '', 3000);
$sourcePage = clean_str($input['source_page'] ?? '', 250);

if ($name === '' || $location === '' || $details === '') {
    respond(400, ['ok' => false, 'error' => 'Please fill in your name, location, and project details.']);
}
if ($contactPref === 'Email') {
    if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(400, ['ok' => false, 'error' => 'Please enter a valid email address so I can reply by email.']);
    }
} elseif ($contactPref === 'Messenger') {
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(400, ['ok' => false, 'error' => 'Please enter a valid email address, or leave it blank.']);
    }
} else {
    if ($phone === '') {
        respond(400, ['ok' => false, 'error' => 'Please enter your mobile / phone number so I can reply via ' . $contactPref . '.']);
    }
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(400, ['ok' => false, 'error' => 'Please enter a valid email address, or leave it blank.']);
    }
}

// Canonical Cloudflare Turnstile siteverify (fail closed).
$turnstileSecret = env('TURNSTILE_SECRET');
if ($turnstileSecret === '') {
    respond(503, ['ok' => false, 'error' => 'Quote form verification is not configured yet. Please email rmdonesa@gmail.com directly.']);
}

$token = trim((string)($input['cf-turnstile-response'] ?? ''));
if ($token === '' || strlen($token) > 2048) {
    respond(403, ['ok' => false, 'error' => 'Verification check failed. Please reload and try again.']);
}

$ch = curl_init('https://challenges.cloudflare.com/turnstile/v0/siteverify');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 10,
    CURLOPT_POSTFIELDS => http_build_query([
        'secret' => $turnstileSecret,
        'response' => $token,
        'remoteip' => $clientIp,
    ]),
]);
$verifyRaw = curl_exec($ch);
$verifyHttp = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$verify = is_string($verifyRaw) ? json_decode($verifyRaw, true) : null;
$allowedHosts = array_filter(array_map('trim', explode(',', env('TURNSTILE_HOSTNAMES', 'rmdonesa.com'))));
$validHost = is_array($verify) && in_array($verify['hostname'] ?? '', $allowedHosts, true);

if (
    $verifyHttp !== 200 ||
    !is_array($verify) ||
    empty($verify['success']) ||
    ($verify['action'] ?? '') !== 'quote' ||
    !$validHost
) {
    respond(403, ['ok' => false, 'error' => 'Verification check failed. Please try again.']);
}

$record = [
    'id' => bin2hex(random_bytes(8)),
    'submitted_at' => gmdate('c'),
    'service_key' => $serviceKey,
    'service' => $serviceMap[$serviceKey],
    'name' => $name,
    'phone' => $phone,
    'email' => $email,
    'contact_pref' => $contactPref,
    'location' => $location,
    'details' => $details,
    'source_page' => $sourcePage,
    'ip' => $clientIp,
];

// Save local backup outside web root (data/quotes.jsonl, gitignored).
$dataDir = dirname(__DIR__, 2) . '/data';
if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0750, true);
}
@file_put_contents(
    $dataDir . '/quotes.jsonl',
    json_encode($record, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "\n",
    FILE_APPEND | LOCK_EX
);

// Forward to n8n webhook if configured.
$webhookUrl = env('QUOTE_WEBHOOK_URL');
if ($webhookUrl !== '') {
    $headers = ['Content-Type: application/json'];
    $webhookSecret = env('QUOTE_WEBHOOK_SECRET');
    if ($webhookSecret !== '') {
        $headers[] = 'X-Quote-Secret: ' . $webhookSecret;
    }
    $wh = curl_init($webhookUrl);
    curl_setopt_array($wh, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 8,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_POSTFIELDS => json_encode($record, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
    ]);
    curl_exec($wh);
    curl_close($wh);
}

$okMessage = $contactPref === 'Messenger'
    ? 'Thanks, ' . $name . '! Quote #' . $record['id'] . ' is saved. Tap below to open Messenger and send it directly.'
    : 'Thanks, ' . $name . '! Your quote request is in. I will reach out via ' . $contactPref . ' soon.';

respond(200, [
    'ok' => true,
    'id' => $record['id'],
    'message' => $okMessage,
]);
