<?php
// Include the RouterOS API client from the correct location
require_once('../routeros-api/RouterosAPI.php'); 

// Fetch the parameters from the URL
$user = $_GET['user']; // User is the MAC address
$comment = $_GET['comment'];
$profile = $_GET['profile'];
$ip_suffix = $_GET['ip']; // Get the router IP suffix from the URL

// Validate parameters
if (empty($user) || empty($comment) || empty($profile) || empty($ip_suffix)) {
    echo "Error: All parameters (user, comment, profile, ip) must be provided.";
    exit; // Stop script execution if parameters are missing
}

// Convert MAC address to URL-friendly format (replacing colons with underscores)
$user = str_replace(":", "_", $user);

// Reintroduce colons in the MAC address
$user = implode(":", str_split($user, 2));

// Construct the full router IP address
$router_ip = "lazy3.kurifotremoteall.org:" . $ip_suffix;

// API parameters
require_once __DIR__ . '/../../lib/env.php';
$router_user = env('ROUTER_API_USER'); // Mikrotik router username
$router_pass = env('ROUTER_API_PASS'); // Mikrotik router password

// Initialize the RouterOS API client
$API = new RouterosAPI();

if ($API->connect($router_ip, $router_user, $router_pass)) {

    // Command to add a hotspot user
    $command = "/ip/hotspot/user/add";
    $params = [
        "name" => $user, // MAC Address used as the user name
        "mac-address" => $user, // Using the user (MAC) as the MAC address too
        "comment" => $comment,
        "profile" => $profile
    ];

    // Send the command to RouterOS
    $API->comm($command, $params);

    // Respond back with success
    echo "User added successfully: " . $user;
} else {
    echo "Unable to connect to the router at " . $router_ip;
}

// Disconnect the API connection
$API->disconnect();
?>
