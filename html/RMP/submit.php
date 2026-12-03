<?php
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Gather form data
    $user_ip = $_POST['user_ip'];
    $username = $_POST['username'];
    $password = $_POST['password'];
    $openvpn_password = $_POST['secret'];
    $server_address = $_POST['server_address'];

    // Generate commands for the MikroTik user device
    $mikrotik_command = "
    /interface ovpn-client add connect-to=$server_address name={$username}@mytunnel.id password=$openvpn_password user=$username comment=$server_address
    ";

    // Here you would send this command to the MikroTik device
    // Example using routeros-api (you would need to adjust this based on your current setup):
    // require('routeros-api/autoloader.php');
    // use RouterOS\Client;
    // use RouterOS\Exceptions;

    // $client = new Client([
    //     'host' => $user_ip,
    //     'user' => $username,
    //     'pass' => $password,
    // ]);

    // try {
    //     $client->connect();
    //     $client->query($mikrotik_command)->read();
    //     echo "Command executed on MikroTik: $user_ip";
    // } catch (Exception $e) {
    //     echo "Error: " . $e->getMessage();
    // }

    // Output the generated command
    echo "Generated MikroTik Command:<br>";
    echo nl2br(htmlspecialchars($mikrotik_command));
}
?>
