<?php
require_once __DIR__ . '/../../../lib/voucher_auth.php';
voucher_require_login();
// Read the raw POST data
$data = $_POST; // Use $_POST to get data instead of json_decode

if (!$data) {
    echo json_encode(['error' => 'Invalid request data']);
    exit;
}

$logData = [
    'username' => $data['username'],
    'status' => $data['status'],
    'timestamp' => date('Y-m-d H:i:s')
];

// Read existing log file
$file = 'user_log_2.json';
$existingData = json_decode(file_get_contents($file), true);

// Add new log entry
$existingData[] = $logData;

// Write updated log to file
file_put_contents($file, json_encode($existingData, JSON_PRETTY_PRINT));

echo json_encode(['message' => 'Login logged successfully']);
?>
