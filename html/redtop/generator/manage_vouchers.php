<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$dir = __DIR__;
$files = [
    'regular' => $dir . '/Vouchers.json',
    'refund'  => $dir . '/RefundVouchers.json'
];

$printDir = $dir . '/voucherprint';
if (!is_dir($printDir)) {
    mkdir($printDir, 0777, true);
}

function read_json($path) {
    if (!file_exists($path)) return [];
    $data = json_decode(file_get_contents($path), true);
    return is_array($data) ? $data : [];
}

function write_json($path, $data) {
    return file_put_contents($path, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX);
}

$action = $_GET['action'] ?? '';
$input = json_decode(file_get_contents('php://input'), true) ?? [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $input['action'] ?? $action;
}

// Everything except 'consume' needs the voucher login. 'consume' is called by the
// Redtop MikroTik router (no cookie) and only removes a code the caller already knows.
if ($action !== 'consume') {
    require_once __DIR__ . '/../../../lib/voucher_auth.php';
    voucher_require_login();
}

// 1. GENERATE / ADD VOUCHERS
if ($action === 'generate') {
    $type = ($input['type'] ?? 'regular') === 'refund' ? 'refund' : 'regular';
    $targetFile = $files[$type];
    $price = (string)($input['price'] ?? '5');
    $users = $input['users'] ?? [];

    if (empty($users)) {
        echo json_encode(['status' => 'error', 'message' => 'No users provided.']);
        exit;
    }

    // Save to active pool (Vouchers.json or RefundVouchers.json)
    $data = read_json($targetFile);
    if (!isset($data[$price]) || !is_array($data[$price])) {
        $data[$price] = [];
    }

    $addedCodes = [];
    foreach ($users as $u) {
        $code = is_array($u) ? ($u['username'] ?? '') : (string)$u;
        $code = trim($code);
        if ($code) {
            if (!in_array($code, $data[$price])) {
                $data[$price][] = $code;
            }
            $addedCodes[] = $code;
        }
    }
    write_json($targetFile, $data);

    // Save/append to voucherprint/{price}-{YYYYMMDD}.json with batch metadata
    $timeStr = date('Ymd-His');
    $printFileName = "{$price}-{$timeStr}.json";
    $printFilePath = $printDir . '/' . $printFileName;

    $vendo = trim($input['vendo'] ?? 'JuanFi');
    $duration = trim($input['duration'] ?? '');

    $printData = read_json($printFilePath);
    if (!isset($printData['codes']) || !is_array($printData['codes'])) {
        $printData = [
            'vendo'    => $vendo,
            'amount'   => number_format((float)$price, 2, '.', ''),
            'duration' => $duration,
            'codes'    => []
        ];
    } else {
        if (!empty($vendo)) $printData['vendo'] = $vendo;
        if (!empty($duration)) $printData['duration'] = $duration;
    }

    foreach ($addedCodes as $c) {
        if (!in_array($c, $printData['codes'])) {
            $printData['codes'][] = $c;
        }
    }
    write_json($printFilePath, $printData);

    echo json_encode([
        'status' => 'success',
        'message' => "Saved to $type list & archived to voucherprint/$printFileName",
        'print_file' => $printFileName
    ]);
    exit;
}

// 1.5 PURGE PRINTED VOUCHERS FROM ACTIVE POOL
if ($action === 'purge_printed') {
    $codes = $input['codes'] ?? [];
    if (empty($codes)) {
        echo json_encode(['status' => 'error', 'message' => 'No codes provided to purge.']);
        exit;
    }

    $purgedCount = 0;
    foreach ($files as $name => $filePath) {
        $data = read_json($filePath);
        $modified = false;

        foreach ($data as $tier => &$list) {
            foreach ($codes as $code) {
                $pos = array_search(trim($code), $list);
                if ($pos !== false) {
                    array_splice($list, $pos, 1);
                    $modified = true;
                    $purgedCount++;
                }
            }
        }
        unset($list);

        if ($modified) {
            write_json($filePath, $data);
        }
    }

    echo json_encode(['status' => 'success', 'purged' => $purgedCount]);
    exit;
}

// 2. LIST PRINT ARCHIVES
if ($action === 'list_print_batches') {
    $filesFound = glob($printDir . '/*.json');
    $result = [];
    foreach ($filesFound as $f) {
        $result[] = basename($f);
    }
    rsort($result);
    echo json_encode(['status' => 'success', 'files' => $result]);
    exit;
}

// 3. GET SINGLE PRINT ARCHIVE
if ($action === 'get_print_batch') {
    $file = basename($_GET['file'] ?? '');
    $fullPath = $printDir . '/' . $file;
    if ($file && file_exists($fullPath)) {
        echo file_get_contents($fullPath);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'File not found.']);
    }
    exit;
}

// 4. CONSUME / REMOVE VOUCHER (Called by MikroTik)
if ($action === 'consume') {
    $code = trim($_GET['code'] ?? ($input['code'] ?? ''));
    if (!$code) {
        echo json_encode(['status' => 'error', 'message' => 'Missing code parameter.']);
        exit;
    }

    $foundFile = null;
    $foundTier = null;

    foreach ($files as $name => $filePath) {
        $data = read_json($filePath);
        $modified = false;

        foreach ($data as $tier => &$list) {
            $pos = array_search($code, $list);
            if ($pos !== false) {
                array_splice($list, $pos, 1);
                $modified = true;
                $foundFile = $name;
                $foundTier = $tier;
                break;
            }
        }
        unset($list);

        if ($modified) {
            write_json($filePath, $data);
            break;
        }
    }

    if ($foundFile) {
        echo json_encode([
            'status' => 'success',
            'message' => "Consumed code $code from $foundFile list (tier $foundTier)."
        ]);
    } else {
        echo json_encode([
            'status' => 'ignored',
            'message' => "Code $code not found in active voucher files."
        ]);
    }
    exit;
}

echo json_encode(['status' => 'error', 'message' => 'Invalid action.']);