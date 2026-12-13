<?php
require_once __DIR__ . '/../../../lib/voucher_auth.php';
voucher_require_login();
header('Content-Type: application/json');

// Get JSON input
$input = file_get_contents('php://input');
$data = json_decode($input, true);

$ip = $data['ip'];
$api_user = $data['api_user'];
$api_pass = $data['api_pass'];
$users = $data['users'];

require('routeros_api.class.php'); // Include your MikroTik API class
$API = new RouterosAPI();
$API->debug = false;

// 1. Connect Once
if ($API->connect($ip, $api_user, $api_pass)) {
    
    // 2. Loop and add all users quickly
    foreach ($users as $u) {
        $API->comm("/ip/hotspot/user/add", array(
            "name"              => $u['username'],
            "password"          => $u['password'],
            "profile"           => $u['profile'],
            "server"            => $u['server'],
            "comment"           => $u['comment'],
            "limit-uptime"      => $u['limit_uptime'],
            "limit-bytes-total" => $u['limit_bytes_total'],
        ));
    }
    
    // 3. Disconnect
    $API->disconnect();
    echo json_encode(['status' => 'success', 'message' => 'All vouchers added.']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Connection failed.']);
}
?>