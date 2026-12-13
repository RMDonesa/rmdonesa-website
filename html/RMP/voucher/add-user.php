<?php
require_once __DIR__ . '/../../../lib/voucher_auth.php';
voucher_require_login();
header('Content-Type: application/json');



// Collect the parameters sent via POST with logs
$username = $_POST['username'] ?? '';
$password = $_POST['password'] ?? '';
$profile = $_POST['profile'] ?? '';
$server = $_POST['server'] ?? '';
$limit_uptime = $_POST['limit_uptime'] ?? '';
$limit_bytes_total = $_POST['limit_bytes_total'] ?? '';
$comment = $_POST['comment'] ?? '';

// Router credentials (should match what's in localStorage) with logs
$ip = $_POST['ip'] ?? '';
$api_user = $_POST['api_user'] ?? '';
$api_pass = $_POST['api_pass'] ?? '';


// Include the routeros_api.class.php file with a check if it exists
if (!file_exists('routeros_api.class.php')) {
    file_put_contents("api_debug.log", "ERROR: routeros_api.class.php not found!\n", FILE_APPEND);
    echo json_encode(['status' => 'error', 'message' => 'API file not found']);
    exit;
}

require('routeros_api.class.php'); // Make sure this file is included

// Initialize the RouterosAPI object
$API = new RouterosAPI();

// Try to connect to the MikroTik router with logs
if ($API->connect($ip, $api_user, $api_pass)) {

    // Simple test command to verify API connection
    $API->write('/system/identity/print');
    $identityResponse = $API->read();

    // Building the request parameters dynamically
    $params = [
        'name' => $username,
        'profile' => $profile,
        'server' => $server,
        'comment' => $comment,
    ];
if (!empty($password)) {
        $params['password'] = $password;
    }
    // Include the optional fields if they exist
    if (!empty($limit_uptime)) {
        $params['limit-uptime'] = $limit_uptime;
    }

    if (!empty($limit_bytes_total)) {
        $params['limit-bytes-total'] = $limit_bytes_total;
    }

    // Log the parameters being sent to MikroTik

   $API->comm("/ip/hotspot/user/add", $params);

// Skip reading response, logging, sleeping, and disconnecting
echo json_encode(['status' => 'success', 'message' => 'User added.']);



} else {
    // Log the error and return failure if connection fails
    echo json_encode(['status' => 'error', 'message' => 'Could not connect to MikroTik.']);
}
?>
