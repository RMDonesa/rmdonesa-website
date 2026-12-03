<?php
// Minimal .env loader. The .env file sits at the repo root (/config/www on the
// NAS), which is outside both web roots (html/ and movies/), so it is never served.
function env(string $key, string $default = ''): string
{
    static $vars = null;
    if ($vars === null) {
        $vars = [];
        $file = dirname(__DIR__) . '/.env';
        if (is_readable($file)) {
            foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
                $line = trim($line);
                if ($line === '' || $line[0] === '#' || strpos($line, '=') === false) {
                    continue;
                }
                [$k, $v] = explode('=', $line, 2);
                $vars[trim($k)] = trim(trim($v), "\"'");
            }
        }
    }
    if (isset($vars[$key])) {
        return $vars[$key];
    }
    $fromProcess = getenv($key);
    return $fromProcess !== false ? $fromProcess : $default;
}
