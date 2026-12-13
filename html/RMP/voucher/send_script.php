<?php
require_once __DIR__ . '/../../../lib/voucher_auth.php';
voucher_require_login();
require_once('routeros_api.class.php');

// Check if it's a login request
if (isset($_POST['login']) && $_POST['login'] === 'true') {
    // Handle login attempt
    $ip = $_POST['ip'];
    $username = $_POST['username'];
    $password = $_POST['password'];

    $API = new RouterosAPI();

    if ($API->connect($ip, $username, $password)) {
        echo json_encode(['message' => 'Login successful']);
    } else {
        echo json_encode(['message' => 'Login failed']);
    }
} else {
    // Handle script submission
    $ip = $_POST['ip'];
    $username = $_POST['username'];
    $password = $_POST['password'];
    $script = $_POST['script'];

    $API = new RouterosAPI();

    if ($API->connect($ip, $username, $password)) {
        $commands = explode("\n", $script);
        $responses = [];

        foreach ($commands as $line) {
            $line = trim($line);
            if (empty($line)) continue;

            // Parse path and arguments
            $parts = preg_split('/\s+/', $line);
            $pathParts = [];
            $args = [];

            foreach ($parts as $part) {
                if (strpos($part, '=') !== false) {
                    list($key, $val) = explode('=', $part, 2);
                    $args[$key] = $val;
                } else {
                    $pathParts[] = $part;
                }
            }

            // Build API command path
            $cmd = implode('/', array_map(function ($p) {
                return trim($p, '/');
            }, $pathParts));
            $cmd = '/' . $cmd;

            // Run the command
            $response = $API->comm($cmd, $args);
            $responses[] = $response;
        }

        $API->disconnect();
        echo json_encode(['message' => 'Commands executed successfully', 'responses' => $responses]);
    } else {
        echo json_encode(['message' => 'Unable to connect to MikroTik router']);
    }
}
?>
