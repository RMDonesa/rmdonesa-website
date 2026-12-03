<?php
header('Content-Type: application/json');

$data = json_decode(file_get_contents("php://input"), true);
$inputPassword = $data["password"] ?? "";

require_once __DIR__ . '/../../../lib/env.php';
$correctPassword = env('VOUCHER_VIEWER_PASSWORD');

if ($correctPassword !== '' && hash_equals($correctPassword, (string) $inputPassword)) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["success" => false]);
}
?>
