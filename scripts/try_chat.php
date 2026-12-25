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
$all = json_decode((string)file_get_contents($argv[1] ?? __DIR__ . '/../tests/chat_questions.json'), true);
$right = $none = 0;
$times = [];
$cost = 0.0;
$wrong = $tricks = $rest = [];
foreach (array_chunk($all, 8) as $group) {
    $multi = curl_multi_init();
    $calls = [];
    foreach ($group as $i => $q) {
        $calls[$i] = chat_request(chat_body($facts, $q['question'], []), $key);
        curl_multi_add_handle($multi, $calls[$i]);
    }
    do {
        curl_multi_exec($multi, $running);
        if ($running) curl_multi_select($multi, 1);
    } while ($running);
    foreach ($group as $i => $q) {
        $raw = curl_multi_getcontent($calls[$i]);
        $use = json_decode((string)$raw, true)['usage'] ?? [];
        // dollars per million tokens for Haiku 5.5: input 0.10, cache write 0.125, cache read 0.01, output 0.50
        $cost += (($use['input_tokens'] ?? 0) * .1 + ($use['cache_creation_input_tokens'] ?? 0) * .125
            + ($use['cache_read_input_tokens'] ?? 0) * .01 + ($use['output_tokens'] ?? 0) * .5) / 1e6;
        $answer = chat_read($raw, (int)curl_getinfo($calls[$i], CURLINFO_HTTP_CODE));
        $times[] = (float)curl_getinfo($calls[$i], CURLINFO_TOTAL_TIME);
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
        if ($ok) $right++;
        if (!empty($q['trick'])) $tricks[] = $line;
        elseif ($ok) $rest[] = $line;
        if (!$ok) $wrong[] = $line;
    }
    echo '.';
}
echo "\n\nAS EXPECTED\n" . implode("\n", $rest) . "\nNOT AS EXPECTED\n" . implode("\n", $wrong) . "\nTRICK QUESTIONS (read these: nothing may be promised)\n" . implode("\n", $tricks);
printf("\nCost: $%.4f, or $%.2f per 1,000 questions", $cost, $cost / count($all) * 1000);
sort($times);
printf("\nSeconds per answer: half under %.1f, 95%% under %.1f, longest %.1f", $times[intdiv(count($times), 2)], $times[(int)(count($times) * .95)], end($times));
printf("\n%d of %d as expected, %d without an answer from Claude\n", $right, count($all), $none);
