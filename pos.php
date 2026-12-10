<?php
// Pure POS rules shared by api.php and tests/pos_test.php. Money is handled in integer centavos.
const VAT_RATE_PCT = 12;
const DISCOUNT_PCT = 20; // Senior citizen / PWD
const CATEGORIES = ['main', 'sides', 'beverages', 'desserts', 'bakery'];

function to_cents($amount): int {
    return (int) round(((float) $amount) * 100);
}

function from_cents(int $cents): float {
    return $cents / 100;
}

/** @param array $lines each ['price_cents' => int, 'qty' => int, 'disc' => bool] */
function compute_totals(array $lines): array {
    $subtotal = 0;
    $discountExact = 0;
    foreach ($lines as $l) {
        $gross = $l['price_cents'] * $l['qty'];
        $subtotal += $gross;
        if (!empty($l['disc'])) $discountExact += $gross * DISCOUNT_PCT;
    }
    $discount = (int) round($discountExact / 100);
    $net = $subtotal - $discount;
    $vat = (int) round($net * VAT_RATE_PCT / 100);
    return ['subtotal' => $subtotal, 'discount' => $discount, 'net' => $net, 'vat' => $vat, 'total' => $net + $vat];
}

/** Validates the cart sent by the browser; returns [sku => ['qty' => int, 'disc' => bool]] or throws. */
function parse_cart($items): array {
    if (!is_array($items) || count($items) < 1 || count($items) > 100) throw new InvalidArgumentException('The order is empty or too large.');
    $cart = [];
    foreach ($items as $it) {
        $sku = is_array($it) ? ($it['sku'] ?? null) : null;
        $qty = is_array($it) ? ($it['qty'] ?? null) : null;
        if (!is_string($sku) || !preg_match('/^SKU\d{3,6}$/', $sku)) throw new InvalidArgumentException('Invalid item in the order.');
        if (!is_int($qty) || $qty < 1 || $qty > 999) throw new InvalidArgumentException('Invalid quantity in the order.');
        if (isset($cart[$sku])) throw new InvalidArgumentException('Duplicate item in the order.');
        $cart[$sku] = ['qty' => $qty, 'disc' => !empty($it['disc'])];
    }
    return $cart;
}

/** Validates an uploaded photo data URL (JPEG/PNG/WebP, max 2 MB decoded). */
function valid_photo($image): bool {
    if (!is_string($image) || !preg_match('#^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$#', $image, $m)) return false;
    $bytes = base64_decode($m[2], true);
    return $bytes !== false && strlen($bytes) <= 2 * 1024 * 1024 && @getimagesizefromstring($bytes) !== false;
}
