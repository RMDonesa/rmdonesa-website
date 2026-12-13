<?php
require_once __DIR__ . '/../../../lib/voucher_auth.php';
voucher_require_login();
// Make sure this file is only called when you want to disconnect

// Include the Routeros API class
require('routeros_api.class.php');

// Collect the parameters from POST (you may want to pass these as needed)
$ip = $_POST['ip'] ?? '';
$api_user = $_POST['api_user'] ?? '';
$api_pass = $_POST['api_pass'] ?? '';

// Initialize the RouterosAPI object
$API = new RouterosAPI();

// Try to connect to the MikroTik router
if ($API->connect($ip, $api_user, $api_pass)) {
    // Disconnect from MikroTik after all operations are done
    $API->disconnect();
    echo json_encode(['status' => 'success', 'message' => 'Disconnected from MikroTik.']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Could not connect to MikroTik for disconnection.']);
}
?>
