<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Save the JSON file in the same /api folder
$dataFile = __DIR__ . '/router_data.json';
$data = ['router1' => 'No data', 'router2' => 'No data', 'router3' => 'No data'];

// Check if the file exists and read existing data
if (file_exists($dataFile)) {
    $data = json_decode(file_get_contents($dataFile), true);
}

// Get the router and data from the URL (GET parameters from MikroTik)
$router = isset($_GET['router']) ? $_GET['router'] : null;
$code = isset($_GET['code']) ? $_GET['code'] : null;

// If valid data, update the corresponding router's data and save
if ($router && $code && array_key_exists($router, $data)) {
    $data[$router] = htmlspecialchars($code); // Sanitize input
    file_put_contents($dataFile, json_encode($data)); 
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>RM Wifi Codes</title>
    <style>
        body {
            background-color: #121212;
            color: #e0e0e0;
            font-family: 'Arial', sans-serif;
            margin: 0;
            padding: 20px;
            display: flex;
            flex-direction: column;
            align-items: center;
            min-height: 100vh;
        }

        h1 {
            text-align: center;
            font-size: 1.5rem;
            color: #bb86fc;
            margin: 1.5rem 0;
        }

        code {
            display: block;
            background-color: #2e2e2e;
            color: #f5f5f5;
            padding: 1.5rem;
            border-radius: 8px;
            font-size: 1.5rem;
            margin: 1rem auto;
            width: 90%;
            max-width: 400px;
            text-align: center;
            cursor: pointer;
            box-shadow: 0 0 10px rgba(255, 255, 255, 0.2);
            transition: all 0.3s ease;
        }

        code:hover {
            box-shadow: 0 0 15px rgba(187, 134, 252, 0.6);
            color: #bb86fc;
        }

        .copy-message {
            display: none;
            color: #28a745;
            font-size: 1rem;
            margin-top: 0.5rem;
            text-align: center;
            font-weight: bold;
        }
    </style>
</head>
<body>

    <div class="container">
        <h1>Voucher Code for Redtop Guest</h1>
        <code id="code1" onclick="copyCode('code1', 'copyMessage1')"><?= $data['router1'] ?></code>
        <div id="copyMessage1" class="copy-message">Code copied!</div>

        <h1>Voucher Code for Home Guest</h1>
        <code id="code2" onclick="copyCode('code2', 'copyMessage2')"><?= $data['router2'] ?></code>
        <div id="copyMessage2" class="copy-message">Code copied!</div>

        <h1>Voucher Code for Home Helper</h1>
        <code id="code3" onclick="copyCode('code3', 'copyMessage3')"><?= $data['router3'] ?></code>
        <div id="copyMessage3" class="copy-message">Code copied!</div>
    </div>

<script>
    function copyCode(codeId, msgId) {
        var codeText = document.getElementById(codeId).innerText;
        navigator.clipboard.writeText(codeText).then(() => {
            var message = document.getElementById(msgId);
            message.style.display = 'block';
            setTimeout(() => {
                message.style.display = 'none';
            }, 2000);
        });
    }
</script>
</body>
</html>