<?php
// Run: php tests/quote_store_test.php   (uses a temporary folder, sends nothing)
require __DIR__ . '/../lib/quote_store.php';

$fails = 0;
function check(string $what, bool $ok): void
{
    global $fails;
    echo ($ok ? 'ok   ' : 'FAIL ') . $what . "\n";
    if (!$ok) $fails++;
}

$dir = sys_get_temp_dir() . '/quote_test_' . bin2hex(random_bytes(4));
$rec = ['id' => 'abc', 'name' => 'Ana', 'contact_pref' => 'SMS / Call', 'details' => 'Niño'];

check('saves and makes the folder', quote_append("$dir/q.jsonl", $rec));
check('second record is added', quote_append("$dir/q.jsonl", $rec) && count(file("$dir/q.jsonl")) === 2);
check('text comes back the same', json_decode(file("$dir/q.jsonl")[0], true) === $rec);
check('a place that cannot be written says false', !quote_append("$dir/q.jsonl/nope/q.jsonl", $rec));
check('no webhook address is not "sent"', !quote_forward($rec, '', ''));
check('a dead webhook is not "sent"', !quote_forward($rec, 'http://127.0.0.1:9/', ''));

[$code, $a] = quote_answer(false, false, $rec);
check('nothing worked: error with another way', $code === 502 && !$a['ok'] && $a['handoff']);
[$code, $a] = quote_answer(true, false, $rec);
check('saved but not sent: ok, asks for Messenger', $code === 200 && $a['ok'] && $a['handoff']);
[$code, $a] = quote_answer(true, true, $rec);
check('all fine: no extra step', $code === 200 && $a['ok'] && !$a['handoff']);
[$code, $a] = quote_answer(true, true, ['contact_pref' => 'Messenger'] + $rec);
check('Messenger choice: button shown', $a['handoff']);

unlink("$dir/q.jsonl");
rmdir($dir);
exit($fails ? 1 : 0);
