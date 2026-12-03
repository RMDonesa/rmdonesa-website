<?php
// redirect.php

// Secret key used for encryption/decryption
require_once __DIR__ . '/../lib/env.php';
$secretKey = env('MOVIES_SECRET_KEY');

// Function to encrypt the auth parameter
function encryptAuthParam($data, $secretKey) {
    $cipher = "aes-256-cbc";
    $ivlen = openssl_cipher_iv_length($cipher);
    $iv = openssl_random_pseudo_bytes($ivlen); // Generate a random IV

    // Encrypt the data
    $encryptedData = openssl_encrypt($data, $cipher, $secretKey, 0, $iv);
    if ($encryptedData === false) {
        file_put_contents('redirect_log.txt', "Encryption failed for data: " . $data . PHP_EOL, FILE_APPEND);
        return false;
    }
    
    // Return the IV concatenated with the encrypted data, base64 encoded
    return base64_encode($iv . $encryptedData);
}

// Set the expiry duration (6 hours)
$expiryTime = 21600; // 6 hours in seconds

// Generate timestamp and create the auth string with expiry
$timestamp = time(); // Current timestamp
$authString = "$timestamp:$expiryTime:$secretKey"; // Include expiry in the auth string

// Encrypt the auth string
$auth = encryptAuthParam($authString, $secretKey);
if ($auth === false) {
    echo "Error generating auth code.";
    exit;
}

// Generate the redirect URL
$redirectURL = "https://momo23.lol/cute/movies/index?auth=" . urlencode($auth);

// Log the generated URL (for debugging purposes)
file_put_contents('redirect_log.txt', "Generated Redirect URL: " . $redirectURL . PHP_EOL, FILE_APPEND);

// Redirect to the generated URL
header("Location: $redirectURL");
exit;
?>
