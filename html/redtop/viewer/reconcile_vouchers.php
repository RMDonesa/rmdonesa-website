<?php
// Login required (session from auth.php).
require_once __DIR__ . '/../../../lib/voucher_auth.php';
voucher_require_login();
header('Content-Type: application/json');

$action = $_GET['action'] ?? 'scan'; // 'scan' or 'clean'

// 1. Fetch active codes from Home Orange Pi targeting REDTOP (10.0.0.1)
$opiUrl = 'http://10.0.100.40:5000/api/mikrotik/redtop_active_codes';
$context = stream_context_create(['http' => ['timeout' => 12]]);
$response = @file_get_contents($opiUrl, false, $context);

if ($response === false) {
    http_response_code(502);
    echo json_encode(["success" => false, "error" => "Could not reach Orange Pi at 10.0.100.40 over LAN."]);
    exit;
}

$opiData = json_decode($response, true);
if (!$opiData || !isset($opiData['codes'])) {
    http_response_code(500);
    echo json_encode(["success" => false, "error" => $opiData['error'] ?? "Invalid data format returned by Orange Pi."]);
    exit;
}

// Target Verification
if (($opiData['router_target'] ?? '') !== 'redtop_10.0.0.1') {
    http_response_code(400);
    echo json_encode(["success" => false, "error" => "Router target mismatch. Operation aborted."]);
    exit;
}

$mikrotikCodes = $opiData['codes'];
$activeMikrotikSet = array_flip($mikrotikCodes);

// 2. Resolve relative symlinks to actual files
$vouchersPath = realpath(__DIR__ . "/Vouchers.json");
$refundPath = realpath(__DIR__ . "/RefundVouchers.json");

if (!$vouchersPath || !$refundPath) {
    http_response_code(500);
    echo json_encode(["success" => false, "error" => "Could not resolve JSON target paths through symlinks."]);
    exit;
}

$vouchers = json_decode(file_get_contents($vouchersPath), true) ?: [];
$refunds = json_decode(file_get_contents($refundPath), true) ?: [];

$staleRegular = [];
$staleRefund = [];

// 3. Compare JSON vouchers against MikroTik Redtop codes
foreach ($vouchers as $tier => $codes) {
    if (!is_array($codes)) continue;
    foreach ($codes as $code) {
        if (!isset($activeMikrotikSet[$code])) {
            $staleRegular[] = ["tier" => $tier, "code" => $code];
        }
    }
}

foreach ($refunds as $tier => $codes) {
    if (!is_array($codes)) continue;
    foreach ($codes as $code) {
        if (!isset($activeMikrotikSet[$code])) {
            $staleRefund[] = ["tier" => $tier, "code" => $code];
        }
    }
}

// 4. Action: Clean
if ($action === 'clean') {
    foreach ($vouchers as $tier => &$codes) {
        if (!is_array($codes)) continue;
        $codes = array_values(array_filter($codes, function($c) use ($activeMikrotikSet) {
            return isset($activeMikrotikSet[$c]);
        }));
    }
    unset($codes);

    foreach ($refunds as $tier => &$codes) {
        if (!is_array($codes)) continue;
        $codes = array_values(array_filter($codes, function($c) use ($activeMikrotikSet) {
            return isset($activeMikrotikSet[$c]);
        }));
    }
    unset($codes);

    file_put_contents($vouchersPath, json_encode($vouchers, JSON_PRETTY_PRINT));
    file_put_contents($refundPath, json_encode($refunds, JSON_PRETTY_PRINT));
}

echo json_encode([
    "success" => true,
    "action" => $action,
    "router" => "Redtop MikroTik (10.0.0.1)",
    "total_mikrotik_users" => count($mikrotikCodes),
    "stale_regular_count" => count($staleRegular),
    "stale_refund_count" => count($staleRefund),
    "stale_regular" => $staleRegular,
    "stale_refund" => $staleRefund
]);
