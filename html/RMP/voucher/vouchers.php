<?php
// Serves the voucher lists to logged-in users only (the .json files are blocked in nginx).
require_once __DIR__ . '/../../../lib/voucher_auth.php';
voucher_require_login();

header('Content-Type: application/json');
header('Cache-Control: no-store');

$files = ['regular' => 'Vouchers.json', 'refund' => 'RefundVouchers.json', 'guest' => 'guestvoucher.json'];
$name = $files[$_GET['type'] ?? 'regular'] ?? null;
$path = $name ? __DIR__ . '/' . $name : null;

if (!$path || !is_readable($path)) {
    http_response_code(404);
    echo json_encode(['success' => false, 'error' => 'Voucher list not found.']);
    exit;
}
readfile($path);
