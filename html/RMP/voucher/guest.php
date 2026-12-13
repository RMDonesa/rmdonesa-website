<?php
require_once __DIR__ . '/../../../lib/voucher_auth.php';
voucher_require_login();
// guest.php
header('Content-Type: application/json');

// Ensure params exist
if (!isset($_GET['guest']) || !isset($_GET['code'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing parameters']);
    exit;
}

$guest = 'guest' . intval($_GET['guest']);
$code = trim($_GET['code']);

// Load current data
$file = 'guestvoucher.json';
$data = [];
if (file_exists($file)) {
    $data = json_decode(file_get_contents($file), true) ?: [];
}

// Save/Update the guest code
$data[$guest] = [
    'code' => $code,
    'updated' => date('Y-m-d H:i:s')
];

// Write to JSON
file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT));

echo json_encode(['success' => true, 'guest' => $guest, 'code' => $code]);
