<?php
// Login required (session from auth.php).
require_once __DIR__ . '/../../../lib/voucher_auth.php';
voucher_require_login();
$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['group']) || !isset($data['code'])) {
    http_response_code(400);
    echo "Invalid request.";
    exit;
}

$file = realpath(__DIR__ . "/RefundVouchers.json");
if (!$file || !file_exists($file)) {
    http_response_code(404);
    echo "Refund vouchers file not found.";
    exit;
}

$json = json_decode(file_get_contents($file), true);
$group = $data['group'];
$code = $data['code'];

if (!isset($json[$group])) {
    http_response_code(404);
    echo "Group not found.";
    exit;
}

$json[$group] = array_values(array_filter($json[$group], fn($c) => $c !== $code));
file_put_contents($file, json_encode($json, JSON_PRETTY_PRINT));
echo "Deleted successfully.";
