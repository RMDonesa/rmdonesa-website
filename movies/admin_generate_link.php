<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Generate Link</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #121212;
            color: #e0e0e0;
            margin: 0;
            padding: 20px;
        }
        h1 {
            text-align: center;
            color: #f5f5f5;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
        }
        label {
            display: block;
            margin-bottom: 10px;
        }
        input[type="number"] {
            width: 100%;
            padding: 8px;
            margin-bottom: 20px;
        }
        button {
            background-color: #bb86fc;
            border: none;
            border-radius: 5px;
            color: #121212;
            padding: 10px 20px;
            cursor: pointer;
            font-size: 16px;
        }
        button:hover {
            background-color: #a074d4;
        }
        .url-container {
            word-wrap: break-word;
            margin-top: 20px;
            background-color: #2e2e2e;
            border: 1px solid #444;
            border-radius: 5px;
            padding: 10px;
            max-width: 100%;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Generate Auth Link</h1>
        <form method="POST">
            <label for="expiry">Hours Until Expiration:</label>
            <input type="number" id="expiry" name="expiry" min="0" value="1">
            <button type="submit">Generate Link</button>
        </form>

        <?php
require_once __DIR__ . '/../lib/env.php';
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $expiryHours = intval($_POST['expiry']);
            // If expiry is 0, set a large number (99999999)
            $expirySeconds = ($expiryHours > 0) ? $expiryHours * 3600 : 99999999; // Use 99999999 for no expiry

            // Function to encrypt the timestamp and secret key
            function encryptTimestamp($timestamp, $expiry, $key) {
                $cipher = "aes-256-cbc"; // Encryption algorithm
                $ivlen = openssl_cipher_iv_length($cipher); // IV length for the cipher
                $iv = openssl_random_pseudo_bytes($ivlen); // Generate random IV
                $dataToEncrypt = $timestamp . ':' . $expiry . ':' . $key; // Data to encrypt (timestamp + expiry + key)

                $encrypted = openssl_encrypt($dataToEncrypt, $cipher, $key, 0, $iv); // Encrypt
                return base64_encode($iv . $encrypted); // Return base64 encoded IV + encrypted data
            }

            // Generate the auth parameter
            $timestamp = time();
            $secretKey = env('MOVIES_SECRET_KEY');
            $auth = encryptTimestamp($timestamp, $expirySeconds, $secretKey);

            // Generate URL for index without .html
            $url = 'https://momo23.lol/cute/movies/index?auth=' . urlencode($auth);

            echo '<div class="url-container">';
            echo '<strong>Generated Link:</strong><br>';
            echo '<a href="' . htmlspecialchars($url) . '">' . htmlspecialchars($url) . '</a>';
            echo '</div>';

            // Generate a no-expiry link using 99999999
            $noExpiryAuth = encryptTimestamp($timestamp, 99999999, $secretKey); // No expiry link
            $noExpiryUrl = 'https://momo23.lol/cute/movies/index?auth=' . urlencode($noExpiryAuth);

            echo '<div class="url-container">';
            echo '<strong>No Expiry Link:</strong><br>';
            echo '<a href="' . htmlspecialchars($noExpiryUrl) . '">' . htmlspecialchars($noExpiryUrl) . '</a>';
            echo '</div>';
        }
        ?>
    </div>
</body>
</html>
