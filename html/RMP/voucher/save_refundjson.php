<?php
require_once __DIR__ . '/../../../lib/voucher_auth.php';
voucher_require_login();
$incomingData = file_get_contents("php://input");

if (!$incomingData) {
    http_response_code(400);
    echo "No data received.";
    exit;
}

$newData = json_decode($incomingData, true);
if (!is_array($newData)) {
    http_response_code(400);
    echo "Invalid JSON format.";
    exit;
}

// Path to the vouchers file
$file = "RefundVouchers.json";

// Load existing data if the file exists
if (file_exists($file)) {
    $existingData = json_decode(file_get_contents($file), true);
    if (!is_array($existingData)) {
        $existingData = [];
    }
} else {
    $existingData = [];
}

// Merge new data into existing data
foreach ($newData as $group => $names) {
    if (!isset($existingData[$group])) {
        $existingData[$group] = [];
    }

    // Append only unique names
    foreach ($names as $name) {
        if (!in_array($name, $existingData[$group])) {
            $existingData[$group][] = $name;
        }
    }
}

// Save merged result
if (file_put_contents($file, json_encode($existingData, JSON_PRETTY_PRINT))) {
    echo "JSON merged and saved successfully.";
} else {
    http_response_code(500);
    echo "Failed to save JSON.";
}
?>
