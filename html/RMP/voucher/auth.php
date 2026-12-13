<?php
// Voucher login. POST JSON: {password} to log in, {action:"status"} to check, {action:"logout"}.
header('Content-Type: application/json');
header('Cache-Control: no-store');
require_once __DIR__ . '/../../../lib/voucher_auth.php';

$data = json_decode(file_get_contents('php://input'), true) ?: [];
$action = $data['action'] ?? 'login';

if ($action === 'status') {
    echo json_encode(['success' => voucher_logged_in()]);
} elseif ($action === 'logout') {
    voucher_logout();
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => voucher_login((string) ($data['password'] ?? ''))]);
}
