<?php
require_once __DIR__ . '/../../../lib/voucher_auth.php';
voucher_require_login();
$data = json_decode(file_get_contents('php://input'), true);
if ($data) {
    $logData = [
        'commands' => $data['commands'],
        'timestamp' => $data['timestamp']
    ];
    $file = 'script_log_2.json';
    $existingData = json_decode(file_get_contents($file), true);
    $existingData[] = $logData;
    file_put_contents($file, json_encode($existingData, JSON_PRETTY_PRINT));
    echo json_encode(['message' => 'Script logged successfully']);
}
?>
