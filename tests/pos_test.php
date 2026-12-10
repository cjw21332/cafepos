<?php
// Run: C:\xampp\php\php.exe tests/pos_test.php
require __DIR__ . '/../pos.php';
function check($cond, $msg) { if (!$cond) { fwrite(STDERR, "FAIL: $msg\n"); exit(1); } }
function throws($fn) { try { $fn(); return false; } catch (InvalidArgumentException $e) { return true; } }

// Same cases as tests/totals.test.js so browser and server agree.
$t = compute_totals([['price_cents' => 9900, 'qty' => 1], ['price_cents' => 7500, 'qty' => 1]]);
check($t === ['subtotal' => 17400, 'discount' => 0, 'net' => 17400, 'vat' => 2088, 'total' => 19488], 'plain totals');
$t = compute_totals([['price_cents' => 15000, 'qty' => 2, 'disc' => true]]);
check($t['discount'] === 6000 && $t['vat'] === 2880 && $t['total'] === 26880, 'discounted totals');
// 2 Waffles + 2 Cinnamon Rolls + 1 discounted Cappuccino = 416.64 (receipt sample)
$t = compute_totals([['price_cents' => 8500, 'qty' => 2], ['price_cents' => 6500, 'qty' => 2], ['price_cents' => 9000, 'qty' => 1, 'disc' => true]]);
check($t['total'] === 41664, 'receipt sample total');
check(to_cents('105.50') === 10550 && to_cents(0.1 + 0.2) === 30, 'to_cents');

check(parse_cart([['sku' => 'SKU001', 'qty' => 2, 'disc' => true]]) === ['SKU001' => ['qty' => 2, 'disc' => true]], 'valid cart');
check(throws(fn() => parse_cart([])), 'empty cart rejected');
check(throws(fn() => parse_cart([['sku' => 'SKU001', 'qty' => 0]])), 'zero qty rejected');
check(throws(fn() => parse_cart([['sku' => 'SKU001', 'qty' => '2']])), 'string qty rejected');
check(throws(fn() => parse_cart([['sku' => "1' OR 1=1", 'qty' => 1]])), 'bad sku rejected');
check(throws(fn() => parse_cart([['sku' => 'SKU001', 'qty' => 1], ['sku' => 'SKU001', 'qty' => 1]])), 'duplicate sku rejected');

$png = 'data:image/png;base64,' . base64_encode(base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='));
check(valid_photo($png), 'png data url accepted');
check(!valid_photo('data:image/png;base64,' . base64_encode('not an image')), 'fake image rejected');
check(!valid_photo('data:text/html;base64,PGI+'), 'non-image type rejected');
check(!valid_photo('javascript:alert(1)'), 'script url rejected');
echo "pos tests passed\n";
