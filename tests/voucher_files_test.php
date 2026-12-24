<?php
// Run: php tests/voucher_files_test.php   (made-up codes, in a temporary folder)
declare(strict_types=1);
require __DIR__ . '/../lib/voucher_files.php';

$dir = sys_get_temp_dir() . '/voucher_test_' . getmypid();
mkdir($dir);
$file = "$dir/Vouchers.json";
$failed = 0;

function check(string $what, bool $ok): void
{
    global $failed;
    echo $ok ? "ok    $what\n" : "WRONG $what\n";
    $failed += $ok ? 0 : 1;
}
function fill(string $file, string $text = '{"5": ["aa-1", "bb-2"], "10": ["cc/3"]}'): void
{
    file_put_contents($file, $text);
}
$read = fn() => json_decode(file_get_contents($file), true);

fill($file);
check('a voucher is deleted', voucher_delete($file, '5', 'aa-1') === [200, 'Deleted successfully.']);
check('only that one is gone', $read() === [5 => ['bb-2'], 10 => ['cc/3']]);
check('asking again is no error', voucher_delete($file, '5', 'aa-1') === [200, 'Already deleted.']);
check('the last one of a group leaves an empty group', voucher_delete($file, '10', 'cc/3')[0] === 200 && $read() === [5 => ['bb-2'], 10 => []]);

fill($file);
check('an unknown group', voucher_delete($file, '99', 'aa-1')[0] === 404);
check('a missing file', voucher_delete("$dir/none.json", '5', 'aa-1')[0] === 404 && !file_exists("$dir/none.json"));

fill($file, '{"5": ["aa-1"');
check('a damaged list is an error and stays as it was', voucher_delete($file, '5', 'aa-1')[0] === 500 && file_get_contents($file) === '{"5": ["aa-1"');

fill($file);
symlink($file, "$dir/link.json");
check('through a link', voucher_delete("$dir/link.json", '5', 'aa-1')[0] === 200 && is_link("$dir/link.json") && $read()[5] === ['bb-2']);

fill($file);
chmod($file, 0444);
if (is_writable($file)) {
    check('a list that cannot be saved: run this test as a normal user, not root', false);
} else {
    [$status, $text] = voucher_delete($file, '5', 'aa-1');
    check('a list that cannot be saved is an error', $status === 500 && !str_contains($text, 'Deleted'));
    check('and the voucher is still there', $read()[5] === ['aa-1', 'bb-2']);
}

// Ten requests at the same moment: none may bring back a voucher another one deleted.
chmod($file, 0644);
$codes = array_map(fn($i) => "x-$i", range(1, 10));
fill($file, json_encode(['5' => [...$codes, 'stays']]));
$running = array_map(fn($code) => proc_open([PHP_BINARY, '-r', 'require $argv[1]; voucher_delete($argv[2], "5", $argv[3]);', '--', __DIR__ . '/../lib/voucher_files.php', $file, $code], [], $pipes), $codes);
array_map('proc_close', $running);
check('ten at the same moment', $read() === [5 => ['stays']]);

array_map('unlink', glob("$dir/*"));
rmdir($dir);
exit($failed ? 1 : 0);
