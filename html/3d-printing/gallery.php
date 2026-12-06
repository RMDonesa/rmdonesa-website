<?php
// Lists the workshop photos in gallery/ as JSON for the 3D printing page.
// Drop new images into html/3d-printing/gallery/ on the NAS: no code or config change needed.
// Newest first (by file modified time). Read-only, filenames only.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=300');
header('X-Content-Type-Options: nosniff');

$dir = __DIR__ . '/gallery';
$allowed = '/\.(jpe?g|png|webp|avif|gif)$/i';

if (!is_dir($dir)) {
    echo json_encode(['images' => []]);
    exit;
}

$images = [];
foreach (scandir($dir) ?: [] as $name) {
    if ($name[0] === '.' || !preg_match($allowed, $name)) {
        continue;
    }
    $path = $dir . '/' . $name;
    if (is_file($path)) {
        $images[$name] = filemtime($path) ?: 0;
    }
}

arsort($images);

echo json_encode(
    ['images' => array_keys($images)],
    JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
);
