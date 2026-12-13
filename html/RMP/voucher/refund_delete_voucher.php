<?php
require_once __DIR__ . '/../../../lib/voucher_auth.php';
voucher_require_login();
$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['group']) || !isset($data['code'])) {
    http_response_code(400);
    echo "Invalid request.";
    exit;
}

$file = "RefundVouchers.json";
if (!file_exists($file)) {
    http_response_code(404);
    echo "Vouchers file not found.";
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

// Remove code
$json[$group] = array_values(array_filter($json[$group], fn($c) => $c !== $code));

// Save updated data
file_put_contents($file, json_encode($json, JSON_PRETTY_PRINT));
echo "Deleted successfully.";
