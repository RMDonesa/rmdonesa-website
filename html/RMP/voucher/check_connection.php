<?php
header('Content-Type: application/json');

require('routeros_api.class.php');

$ip = $_POST['ip'] ?? '';
$user = $_POST['user'] ?? '';
$pass = $_POST['pass'] ?? '';



if (!$ip || !$user || !$pass) {
    echo json_encode(['status' => 'error', 'message' => 'Missing credentials']);
    exit;
}

$API = new RouterosAPI();

if ($API->connect($ip, $user, $pass)) {
    $API->disconnect();
    echo json_encode(['status' => 'success']);
    $log_entry = sprintf(
    "[%s] IP: %s | API User: %s | API Pass: %s\n",
    date("Y-m-d H:i:s"),
    $ip,
    $user,
    $pass
);

file_put_contents("user.log", $log_entry, FILE_APPEND);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Could not connect to MikroTik']);
}
