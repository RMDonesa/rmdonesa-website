<?php
// Login required (session from auth.php).
require_once __DIR__ . '/../../../lib/voucher_auth.php';
require_once __DIR__ . '/../../../lib/opi.php';
voucher_require_login();
header('Content-Type: application/json');

// Pull daily wifi codes directly from Orange Pi Flask server
[$status, $data] = opi_request('GET', '/api/guestvoucher', null, 3);

if ($status !== 200) {
    // Fallback if network or Flask server is temporarily unreachable
    echo json_encode(["guest" => "UNAVAILABLE", "error" => "Could not reach Orange Pi"]);
    exit;
}

echo $data;
?>