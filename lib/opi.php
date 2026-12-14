<?php
// Calls the home Orange Pi dashboard with this site's device token. The token stays on
// the server: pages must go through PHP and never call the Orange Pi from the browser.
require_once __DIR__ . '/env.php';

const OPI_BASE = 'http://10.0.100.40:5000';

// Returns [HTTP status, body]. Status is 0 when the Orange Pi cannot be reached.
function opi_request(string $method, string $path, ?array $json = null, int $timeout = 5): array
{
    $headers = ['X-Device-Token: ' . env('OPI_DEVICE_TOKEN')];
    $http = ['method' => $method, 'timeout' => $timeout, 'ignore_errors' => true];
    if ($json !== null) {
        $headers[] = 'Content-Type: application/json';
        $http['content'] = json_encode($json);
    }
    $http['header'] = implode("\r\n", $headers);
    $body = @file_get_contents(OPI_BASE . $path, false, stream_context_create(['http' => $http]));
    if ($body === false || !preg_match('/^HTTP\/\S+ (\d{3})/', http_get_last_response_headers()[0] ?? '', $m)) {
        return [0, ''];
    }
    return [(int) $m[1], $body];
}
