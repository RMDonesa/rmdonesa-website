<?php
// Server-side login for the redtop voucher viewer and generator.
// One session cookie on /redtop/ covers both. Password: VOUCHER_VIEWER_PASSWORD in .env.
require_once __DIR__ . '/env.php';

const VOUCHER_SESSION_DAYS = 30;

function voucher_session_start(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    // Own save path, so other PHP apps' session cleanup can't log us out early.
    $dir = sys_get_temp_dir() . '/redtop_sessions';
    if (!is_dir($dir)) {
        mkdir($dir, 0700, true);
    }
    session_save_path($dir);
    $lifetime = VOUCHER_SESSION_DAYS * 86400;
    ini_set('session.gc_maxlifetime', (string) $lifetime);
    $https = ($_SERVER['HTTPS'] ?? '') === 'on'
        || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
    session_name('redtop_sess');
    session_set_cookie_params([
        'lifetime' => $lifetime,
        'path' => '/redtop/',
        'secure' => $https,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function voucher_logged_in(): bool
{
    voucher_session_start();
    return !empty($_SESSION['redtop_auth']);
}

function voucher_login(string $password): bool
{
    $correct = env('VOUCHER_VIEWER_PASSWORD');
    if ($correct === '' || !hash_equals($correct, $password)) {
        usleep(500000); // slow down guessing
        return false;
    }
    voucher_session_start();
    session_regenerate_id(true);
    $_SESSION['redtop_auth'] = true;
    return true;
}

function voucher_logout(): void
{
    voucher_session_start();
    $_SESSION = [];
    session_destroy();
}

// Stop with 401 unless logged in. Closes the session so parallel requests don't queue.
function voucher_require_login(): void
{
    if (voucher_logged_in()) {
        session_write_close();
        return;
    }
    http_response_code(401);
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'status' => 'error',
        'error' => 'Login required.',
        'message' => 'Login required.',
    ]);
    exit;
}
