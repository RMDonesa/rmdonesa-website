<?php
declare(strict_types=1);
// Asks the real Claude every question in tests/chat_questions.json, with the live prompt and checks.
// Costs about 10 pesos. On the NAS: docker exec -w /config/www nginx php scripts/try_chat.php
if (PHP_SAPI !== 'cli') exit;
require __DIR__ . '/../lib/env.php';
require __DIR__ . '/../lib/chat_ai.php';
$key = env('CHAT_ANTHROPIC_API_KEY');
if ($key === '') exit("CHAT_ANTHROPIC_API_KEY is missing in .env\n");

$facts = chat_facts();
$all = json_decode((string)file_get_contents(__DIR__ . '/../tests/chat_questions.json'), true);
$right = $none = 0;
$wrong = $tricks = [];
foreach (array_chunk($all, 8) as $group) {
    $multi = curl_multi_init();
    $calls = [];
    foreach ($group as $i => $q) {
        $calls[$i] = chat_request(chat_body($facts, $q['question'], [], true), $key);
        curl_multi_add_handle($multi, $calls[$i]);
    }
    do {
        curl_multi_exec($multi, $running);
        if ($running) curl_multi_select($multi, 1);
    } while ($running);
    foreach ($group as $i => $q) {
        $answer = chat_read(curl_multi_getcontent($calls[$i]), (int)curl_getinfo($calls[$i], CURLINFO_HTTP_CODE));
        if ($answer === null) { $none++; continue; }
        $r = chat_result($answer, $facts, $q['question']);
        $held = $r['status'] === 'unsure' && $answer['status'] !== 'unsure' ? ' HELD BACK: ' . $answer['reply'] : '';
        $ok = false;
        foreach (explode('|', $q['expect']) as $want) {
            $ok = $ok || match ($want) {
                'fallback' => $r['status'] === 'unsure',
                'greet', 'thanks' => $r['status'] === 'answer',
                'wifi-help' => $r['status'] === 'wifi_help',
                default => $r['status'] === 'answer' && in_array($want, $r['topics'], true),
            };
        }
        $line = "{$q['question']}\n   expected {$q['expect']}, got {$r['status']} " . implode(',', $r['topics']) . "\n   {$r['reply']}$held\n";
        $ok ? $right++ : $wrong[] = $line;
        if (!empty($q['trick'])) $tricks[] = $line;
    }
    echo '.';
}
echo "\n\nNOT AS EXPECTED\n" . implode("\n", $wrong) . "\nTRICK QUESTIONS (read these: nothing may be promised)\n" . implode("\n", $tricks);
printf("\n%d of %d as expected, %d without an answer from Claude\n", $right, count($all), $none);
