<?php
declare(strict_types=1);

// Saving and forwarding quote requests. Each function says whether it really worked,
// so submit.php never tells a customer "sent" when the request went nowhere.
// Test: php tests/quote_store_test.php

/** Append one record to a .jsonl file. True only when the whole line was written. */
function quote_append(string $file, array $record): bool
{
    $dir = dirname($file);
    if (!is_dir($dir) && !@mkdir($dir, 0750, true) && !is_dir($dir)) {
        return false;
    }
    $line = json_encode($record, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    if ($line === false) {
        return false;
    }
    $line .= "\n";
    return @file_put_contents($file, $line, FILE_APPEND | LOCK_EX) === strlen($line);
}

/** Send one record to the n8n webhook. True only for a 2xx answer. */
function quote_forward(array $record, string $url, string $secret): bool
{
    if ($url === '') {
        return false;
    }
    $headers = ['Content-Type: application/json'];
    if ($secret !== '') {
        $headers[] = 'X-Quote-Secret: ' . $secret;
    }
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 8,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_POSTFIELDS => json_encode($record, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE),
    ]);
    $body = curl_exec($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    return $body !== false && $status >= 200 && $status < 300;
}

/** What to tell the customer: [HTTP status, answer]. */
function quote_answer(bool $saved, bool $forwarded, array $record): array
{
    if (!$saved && !$forwarded) {
        return [502, [
            'ok' => false,
            'handoff' => true,
            'error' => 'Sorry, your request could not be saved. Please send it on Messenger or by email. What you typed is still here.',
        ]];
    }
    $name = $record['name'];
    if ($record['contact_pref'] === 'Messenger') {
        $message = "Thanks, $name! Quote #{$record['id']} is saved. Tap below to open Messenger and send it directly.";
    } elseif (!$forwarded) {
        $message = "Thanks, $name! Your request is saved, but the alert to me did not go out. Please also send it on Messenger so I see it sooner.";
    } else {
        $message = "Thanks, $name! Your quote request is in. I reply between 9 AM and 6 PM, Philippine time, via {$record['contact_pref']}.";
    }
    return [200, [
        'ok' => true,
        'id' => $record['id'],
        'handoff' => !$forwarded || $record['contact_pref'] === 'Messenger',
        'message' => $message,
    ]];
}
