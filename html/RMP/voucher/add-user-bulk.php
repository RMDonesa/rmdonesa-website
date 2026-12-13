<?php
require_once __DIR__ . '/../../../lib/voucher_auth.php';
voucher_require_login();
header('Content-Type: application/json');
$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !isset($data['users'])) {
    echo json_encode(['status' => 'error', 'message' => 'No user data received.']);
    exit;
}

require('routeros_api.class.php'); 
$API = new RouterosAPI();
$API->debug = false;

// Connect ONCE
if ($API->connect($data['ip'], $data['api_user'], $data['api_pass'])) {
    
    // Add all users
    foreach ($data['users'] as $u) {
        $params = array(
            "name"         => $u['username'],
            "password"     => $u['password'],
            "profile"      => $u['profile'],
            "server"       => $u['server'],
            "comment"      => $u['comment'],
            "limit-uptime" => $u['limit_uptime']
        );
        
        if (!empty($u['limit_bytes_total']) && $u['limit_bytes_total'] !== "0") {
            $params["limit-bytes-total"] = $u['limit_bytes_total'];
        }

        $API->comm("/ip/hotspot/user/add", $params);
    }
    
    // Disconnect ONCE
    $API->disconnect();
    echo json_encode(['status' => 'success', 'message' => count($data['users']) . " users added successfully!"]);
} else {
    echo json_encode(['status' => 'error', 'message' => 'MikroTik connection failed.']);
}
?>