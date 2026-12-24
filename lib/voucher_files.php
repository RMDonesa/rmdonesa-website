<?php
// Changes the voucher lists (Vouchers.json, RefundVouchers.json) safely.
declare(strict_types=1);

/**
 * Deletes one voucher code and says "deleted" only when the saved list no longer has it.
 * The file stays locked from reading to saving, so two changes at once cannot undo each other.
 * A code that is already gone is no error: the Redtop Orange Pi may ask twice.
 *
 * @return array{int, string} HTTP status and text
 */
function voucher_delete(string $path, string $group, string $code): array
{
    if (!is_file($path)) {
        return [404, 'Vouchers file not found.'];
    }
    $notSaved = [500, 'The voucher list could not be saved. The voucher is still in the list.'];
    $file = @fopen($path, 'r+');
    if ($file === false) {
        return $notSaved;
    }
    try {
        if (!flock($file, LOCK_EX)) {
            return $notSaved;
        }
        $old = stream_get_contents($file);
        $list = json_decode((string) $old, true);
        if (!is_array($list)) {
            return [500, 'The voucher list is damaged. Nothing was changed.'];
        }
        if (!isset($list[$group]) || !is_array($list[$group])) {
            return [404, 'Group not found.'];
        }
        if (!in_array($code, $list[$group], true)) {
            return [200, 'Already deleted.'];
        }
        $list[$group] = array_values(array_filter($list[$group], fn($c) => $c !== $code));
        $new = json_encode($list, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
        if ($new === false) {
            return $notSaved;
        }
        if (!voucher_write($file, $new)) {
            voucher_write($file, (string) $old);
            return $notSaved;
        }
        return [200, 'Deleted successfully.'];
    } finally {
        fclose($file);
    }
}

/** @param resource $file */
function voucher_write($file, string $text): bool
{
    return rewind($file)
        && fwrite($file, $text) === strlen($text)
        && ftruncate($file, strlen($text))
        && fflush($file)
        && rewind($file)
        && stream_get_contents($file) === $text;
}
