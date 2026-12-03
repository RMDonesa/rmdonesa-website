<?php
// Login required (session from auth.php).
require_once __DIR__ . '/../../../lib/voucher_auth.php';
voucher_require_login();
header('Content-Type: application/json');

// Pull daily wifi codes directly from Orange Pi Flask server
$opiUrl = 'http://10.0.100.40:5000/api/guestvoucher';
$context = stream_context_create(['http' => ['timeout' => 3]]);
$data = @file_get_contents($opiUrl, false, $context);

if ($data === false) {
    // Fallback if network or Flask server is temporarily unreachable
    echo json_encode(["guest" => "UNAVAILABLE", "error" => "Could not reach Orange Pi"]);
    exit;
}

echo $data;
?>