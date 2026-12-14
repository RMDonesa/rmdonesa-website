<?php
// Voucher generator -> home Orange Pi. Login required.
// GET: is the Orange Pi up? POST {price, users}: send new vouchers to the Redtop MikroTik.
require_once __DIR__ . '/../../../lib/voucher_auth.php';
require_once __DIR__ . '/../../../lib/opi.php';
voucher_require_login();
header('Content-Type: application/json');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input) || empty($input['users']) || !is_array($input['users'])) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'No users provided.']);
        exit;
    }
    $body = ['price' => (string) ($input['price'] ?? '5'), 'users' => $input['users']];
    [$status, $reply] = opi_request('POST', '/api/vouchers/generate', $body, 45);
} else {
    // PING_PROBE is not a real code, so this changes nothing.
    [$status, $reply] = opi_request('POST', '/api/vouchers/consume?code=PING_PROBE');
}

if ($status === 0) {
    http_response_code(502);
    echo json_encode(['status' => 'error', 'message' => 'Could not reach the Orange Pi.']);
    exit;
}
http_response_code($status);
echo $reply;
