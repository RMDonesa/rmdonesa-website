<?php
// Include the RouterOS API class
require('../routeros-api/RouterosAPI.php');

// Function to connect to MikroTik router
function connectToRouter($ip, $username, $password) {
    $API = new RouterosAPI();
    if ($API->connect($ip, $username, $password)) {
        return $API;
    } else {
        return false;
    }
}

// Check if form data is submitted
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Collect and sanitize input data
    $interface_name = htmlspecialchars(trim($_POST['interface_name']));
    $username = htmlspecialchars(trim($_POST['username']));
    $password = htmlspecialchars(trim($_POST['password']));
    $server_address = htmlspecialchars(trim($_POST['server_address']));

    // Generate the MikroTik command
    $mikrotik_command = "/interface ovpn-client add connect-to={$server_address} name={$username}@mytunnel.id password={$password} user={$username}@mytunnel.id comment={$server_address}";

    // Replace with your CHR details
    require_once __DIR__ . '/../../lib/env.php';
    $chr_ip = env('CHR_IP'); // IP of your CHR
    $chr_username = env('CHR_USER'); // Username for CHR
    $chr_password = env('CHR_PASS'); // Password for CHR

    // Connect to the CHR and execute the command
    $API = connectToRouter($chr_ip, $chr_username, $chr_password);
    if ($API) {
        // Execute the command on the CHR
        $API->write($mikrotik_command);
        $API->disconnect(); // Always disconnect after operation

        // Output the generated script
        echo "<h2>Generated MikroTik Command:</h2>";
        echo "<pre>{$mikrotik_command}</pre>";
        echo "<p>Command executed on CHR: {$chr_ip}</p>";
    } else {
        echo "Failed to connect to CHR at {$chr_ip}! Please check your details.";
    }
} else {
    echo "Form data is missing. Please check your submission.";
}
?>
