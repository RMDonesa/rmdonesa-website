<?php
require_once __DIR__ . '/../lib/env.php';
// validate_auth.php

// Extract the parameters (handle both ?auth= and _auth_)
$file = isset($_GET['file']) ? $_GET['file'] : 'index.html'; // Default to index.html if not set

if (strpos($file, '_auth_') !== false) {
    list($fileWithoutAuth, $auth) = explode('_auth_', $file, 2);
    $file = $fileWithoutAuth;
    $auth = urldecode($auth); // Handle the _auth_ part
} else {
    $auth = isset($_GET['auth']) ? urldecode($_GET['auth']) : '';
}

// Retry counter cookie setup
$retryCounter = isset($_COOKIE['auth_retry_counter']) ? (int)$_COOKIE['auth_retry_counter'] : 0;

// Function to log errors for debugging
function logError($message) {
    file_put_contents('auth_log.txt', "[" . date('Y-m-d H:i:s') . "] " . $message . PHP_EOL, FILE_APPEND);
}

// Function to load master keys from JSON
function loadMasterKeys() {
    // MOVIES_MASTER_KEYS in .env: "key:expires_at,key:expires_at" (0 = never expires)
    $keys = [];
    foreach (array_filter(explode(',', env('MOVIES_MASTER_KEYS'))) as $pair) {
        [$key, $exp] = array_pad(explode(':', trim($pair), 2), 2, '0');
        $keys[] = ['key' => $key, 'expires_at' => (int) $exp];
    }
    return $keys;
}

// Function to validate if a master key is valid
function isMasterKeyValid($auth) {
    $masterKeys = loadMasterKeys();

    foreach ($masterKeys as $keyData) {
        if ($keyData['key'] === $auth) {
            $expiresAt = $keyData['expires_at'];

            if ($expiresAt == 0) {
                logError("Master key $auth is unlimited and valid.");
                return true; // Unlimited key, always valid
            }

            if (time() <= $expiresAt) {
                logError("Master key $auth is valid. Expiration: " . date('Y-m-d H:i:s', $expiresAt));
                return true; // Valid within expiration time
            } else {
                logError("Master key $auth has expired. Expired at: " . date('Y-m-d H:i:s', $expiresAt));
                return false; // Expired key
            }
        }
    }

    logError("Master key $auth not found in master keys.");
    return false; // Key not found
}

// Function to decrypt the auth parameter
function decryptAuthParam($encryptedAuth, $secretKey) {
    $cipher = "aes-256-cbc";
    $data = base64_decode($encryptedAuth, true);

    if ($data === false) {
        logError("Base64 decoding failed. Invalid input: " . $encryptedAuth);
        return false;
    }

    $ivlen = openssl_cipher_iv_length($cipher);
    $iv = substr($data, 0, $ivlen);
    $encryptedData = substr($data, $ivlen);

    $decrypted = openssl_decrypt($encryptedData, $cipher, $secretKey, 0, $iv);

    if ($decrypted === false) {
        logError("Decryption failed. Data: " . $encryptedData);
        return false;
    }

    return $decrypted;
}

// Function to validate the auth parameter
function isValidAuth($auth) {
    $secretKey = env('MOVIES_SECRET_KEY');

    if (isMasterKeyValid($auth)) {
        return true;
    }

    logError("Attempting to decrypt auth: " . $auth);

    $decryptedAuth = decryptAuthParam($auth, $secretKey);

    if ($decryptedAuth === false) {
        logError("Decryption failed or invalid auth parameter.");
        return false;
    }

    logError("Decryption succeeded. Decrypted data: " . $decryptedAuth);

    if (substr_count($decryptedAuth, ':') < 2) {
        logError("Decrypted data format invalid.");
        return false;
    }

    list($timestamp, $expiryTime, $secret) = explode(':', $decryptedAuth, 3);

    $allowedDrift = 300; // 5 minutes
    if ($expiryTime != 0 && (abs(time() - $timestamp) > $expiryTime + $allowedDrift)) {
        logError("Timestamp expired. Current time: " . time() . ", Auth time: " . $timestamp);
        return false;
    }

    if ($secret !== $secretKey) {
        logError("Secret key mismatch. Expected: " . $secretKey . ", Got: " . $secret);
        return false;
    }

    logError("Auth is valid.");
    return true;
}

// Validate the auth parameter
if (!isValidAuth($auth)) {
    logError("Authentication failed for auth: " . $auth);

    if ($retryCounter < 2) {
        $retryCounter++;
        setcookie('auth_retry_counter', $retryCounter, time() + 300); // Set cookie with 5 minutes expiry
        echo "<html>
                <head>
                    <style>
                        body {
                            background-color: #000;
                            color: #ff5722;
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            height: 100vh;
                            margin: 0;
                            font-family: Arial, sans-serif;
                            font-size: 2em;
                            font-weight: bold;
                        }
                        .message {
                            color: #ff5722;
                            text-align: center;
                        }
                    </style>
                </head>
                <body>
                    <div class='message'><Strong>Authentication Failed</Strong><br>Retrying ($retryCounter/3)...</div>
                    <script>setTimeout(() => location.reload(), 2000);</script>
                </body>
              </html>";
    } else {
        setcookie('auth_retry_counter', '', time() - 3600); // Clear cookie
        echo "<html>
                <head>
                    <style>
                        body {
                            background-color: #000;
                            color: #ff5722;
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            height: 100vh;
                            margin: 0;
                            font-family: Arial, sans-serif;
                            font-size: 2em;
                            font-weight: bold;
                        }
                        .message {
                            color: #ff5722;
                            text-align: center;
                        }
                    </style>
                </head>
                <body>
                    <div class='message'>Authentication failed after 3 attempts. Redirecting...</div>
                    <script>setTimeout(() => window.location.href='https://momo23.lol/NA', 2000);</script>
                </body>
              </html>";
    }
    exit;
}

// Clear the retry counter cookie if authentication is successful
setcookie('auth_retry_counter', '', time() - 3600);

// Serve the requested file
$filePath = __DIR__ . '/' . $file;
if (file_exists($filePath)) {
    header('Content-Type: text/html');
    readfile($filePath);
} else {
    header("HTTP/1.1 404 Not Found");
    exit;
}
?>
