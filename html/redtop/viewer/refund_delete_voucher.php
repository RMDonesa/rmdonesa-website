<?php
// Login required (session from auth.php).
require_once __DIR__ . '/../../../lib/voucher_auth.php';
require_once __DIR__ . '/../../../lib/voucher_files.php';
voucher_require_login();
$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !is_scalar($data['group'] ?? null) || !is_scalar($data['code'] ?? null)) {
    http_response_code(400);
    echo "Invalid request.";
    exit;
}

[$status, $text] = voucher_delete(__DIR__ . '/RefundVouchers.json', (string) $data['group'], (string) $data['code']);
http_response_code($status);
echo $text;
