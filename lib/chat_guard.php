<?php
declare(strict_types=1);

// The last check of an AI reply. Money, promises and ways to pay pass only when the owner wrote
// them in one of their own answers (facts whose id starts with "own-") and the reply uses that answer.

const CHAT_WAYS_TO_PAY = '/\b(g-?cash|maya|paymaya|credit card|debit card|card|bank|bdo|bpi|paypal|crypto|cheque|check)\b/iu';

function chat_numbers(string $text): array
{
    preg_match_all('/\d+(?:[.,:]\d+)*/', preg_replace('/\b3-?D\b/i', '', $text), $m); // "3D" is a word
    return $m[0];
}

/** True when everything the pattern finds in the reply is also in the owner's words. */
function chat_owner_said(string $pattern, string $reply, string $own): bool
{
    preg_match_all($pattern, $reply, $m);
    foreach ($m[0] as $found) {
        if (mb_stripos($own, trim($found)) === false) {
            return false;
        }
    }
    return true;
}

/** Why a reply may not be shown, or '' when it is fine. $facts: only those the reply is based on. */
function chat_guard(string $reply, array $facts, string $visitorText): string
{
    $own = $known = '';
    foreach ($facts as $fact) {
        if (str_starts_with($fact['id'], 'own-')) { // its question may hold a wrong number: "is it 5000?"
            $own .= ' ' . $fact['answer'];
            $known .= ' ' . $fact['answer'];
        } else {
            $known .= ' ' . $fact['question'] . ' ' . $fact['answer'];
        }
    }
    $known = chat_numbers($known);
    $numbers = chat_numbers($reply);

    if (trim($reply) === '' || mb_strlen($reply) > 900) {
        return 'length';
    }
    $money = '/₱|\$|\b(php|pesos?|piso(?!\s*wi-?fi)|usd|dollars?)\b/iu';
    if (preg_match($money, $reply) && (!preg_match($money, $own) || array_diff($numbers, $known))) {
        return 'money';
    }
    if (!chat_owner_said('/\b(discount\w*|promo\w*|tawad|refund\w*|guarantee\w*|garantisado)\b|%\s*(off|less)/iu', $reply, $own)) {
        return 'promise';
    }
    $yes = preg_match('/^\W*(yes|opo|oo|sure|pwede|puwede)\b/iu', $reply);
    if (($yes && !chat_owner_said(CHAT_WAYS_TO_PAY, $visitorText, $own))
        || !chat_owner_said('/\b(g-?cash|paymaya|paypal)\b/iu', $reply, $own)) {
        return 'payment';
    }
    if (preg_match('~https?:|www\.|\S@\S|\b[a-z0-9-]+\.(com|ph|net|me)\b~i', preg_replace('~\brmdonesa\.com\b(?!/)~i', 'this site', $reply))) {
        return 'link';
    }
    $count = 'one|two|three|four|five|six|seven|eight|nine|ten|isa|dalawa|tatlo|apat|lima|anim|pito|walo|siyam|sampu|isang|dalawang|tatlong|apat na|limang';
    if (!chat_owner_said("/\\b($count)\\s+(hours?|days?|weeks?|oras|araw|linggo|adlaw|semana)\\b/iu", $reply, $own)) {
        return 'time';
    }
    $asked = chat_numbers($visitorText);
    foreach ($numbers as $number) {
        // Repeating the visitor's "5" in "5 kW" is fine; confirming their "20%" is not.
        if (!in_array($number, $known, true)
            && (!in_array($number, $asked, true) || preg_match('/' . preg_quote($number, '/') . '\s*%/', $reply))) {
            return 'number';
        }
    }
    return '';
}
