<?php
require_once('routeros_api.class.php');

// Initialize RouterOS API object
$API = new RouterosAPI();

// Try connecting to the MikroTik router
require_once __DIR__ . '/../../../lib/env.php';
$ip = env('LAZY_ROUTER_HOST');
$username = env('LAZY_ROUTER_USER');
$password = env('LAZY_ROUTER_PASS');

if ($API->connect($ip, $username, $password)) {
    echo "Successfully connected to the MikroTik router.";
} else {
    echo "Failed to connect to the MikroTik router.";
}
?>
