<?php
// JSON API for menu, stock and sales. Requires a signed-in session (set by login.php).
session_start();
require __DIR__ . '/db.php';
require __DIR__ . '/pos.php';

header('Content-Type: application/json');
header('Cache-Control: no-store');

function respond($data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data);
    exit();
}
function fail(string $message, int $status = 400): void {
    respond(['error' => $message], $status);
}

$role = $_SESSION['role'] ?? null;
if (!in_array($role, ['cashier', 'manager'], true)) fail('Please sign in again.', 401);
$action = $_GET['action'] ?? '';
$isPost = $_SERVER['REQUEST_METHOD'] === 'POST';
$body = [];
if ($isPost) {
    // JSON-only POSTs: a cross-site form cannot send this content type without a CORS preflight.
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) fail('Unsupported request.', 415);
    $body = json_decode(file_get_contents('php://input'), true);
    if (!is_array($body)) fail('Invalid request body.');
}
function require_manager(): void {
    global $role;
    if ($role !== 'manager') fail('Only managers can do that.', 403);
}
function product_row(array $p): array {
    return ['sku' => $p['sku'], 'name' => $p['name'], 'category' => $p['category'],
            'price' => (float) $p['price'], 'qty' => (int) $p['qty'], 'image' => $p['image']];
}
function find_product(PDO $pdo, string $sku): array {
    $st = $pdo->prepare('SELECT * FROM products WHERE sku = ? AND active = 1');
    $st->execute([$sku]);
    $p = $st->fetch();
    if (!$p) fail('That item no longer exists.', 404);
    return $p;
}

try {
    $pdo = db();
    switch ("$action:" . ($isPost ? 'POST' : 'GET')) {

        case 'me:GET':
            respond(['role' => $role, 'username' => $_SESSION['username'] ?? '']);

        case 'products:GET':
            $rows = $pdo->query('SELECT * FROM products WHERE active = 1 ORDER BY sku')->fetchAll();
            respond(['products' => array_map('product_row', $rows)]);

        case 'summary:GET':
            require_manager();
            $r = $pdo->query('SELECT COUNT(*) AS orders, COALESCE(SUM(total), 0) AS revenue FROM sales WHERE created_at >= CURDATE()')->fetch();
            respond(['orders' => (int) $r['orders'], 'revenue' => (float) $r['revenue']]);

        case 'sale:POST':
            try { $cart = parse_cart($body['items'] ?? null); }
            catch (InvalidArgumentException $e) { fail($e->getMessage()); }
            $method = $body['method'] ?? '';
            if (!in_array($method, ['cash', 'online', 'card'], true)) fail('Choose a payment method.');

            $pdo->beginTransaction();
            $skus = array_keys($cart);
            $st = $pdo->prepare('SELECT * FROM products WHERE active = 1 AND sku IN (' . implode(',', array_fill(0, count($skus), '?')) . ') FOR UPDATE');
            $st->execute($skus);
            $found = [];
            foreach ($st->fetchAll() as $p) $found[$p['sku']] = $p;
            $lines = [];
            foreach ($cart as $sku => $c) {
                $p = $found[$sku] ?? null;
                if (!$p) { $pdo->rollBack(); fail('An item in this order was removed from the menu. Refresh and try again.', 409); }
                if ((int) $p['qty'] < $c['qty']) { $pdo->rollBack(); fail("Only {$p['qty']} {$p['name']} left in stock. Adjust the order and try again.", 409); }
                $lines[] = ['sku' => $sku, 'name' => $p['name'], 'qty' => $c['qty'], 'disc' => $c['disc'], 'price_cents' => to_cents($p['price'])];
            }
            $t = compute_totals($lines);

            $ref = null;
            if ($method === 'cash') {
                $paid = to_cents($body['paid'] ?? 0);
                if ($paid < $t['total']) { $pdo->rollBack(); fail('Cash received is less than the total.'); }
                $label = 'Cash';
            } else {
                $paid = $t['total'];
                $ref = 'TXN' . strtoupper(bin2hex(random_bytes(5)));
                if ($method === 'online') {
                    $provider = $body['provider'] ?? '';
                    if (!in_array($provider, ['GCash', 'Maya'], true)) { $pdo->rollBack(); fail('Choose an e-wallet.'); }
                    $label = $provider;
                } else {
                    // Only the brand and last 4 digits ever reach the server.
                    $brand = $body['card_brand'] ?? '';
                    $last4 = $body['card_last4'] ?? '';
                    if (!in_array($brand, ['Visa', 'Mastercard', 'American Express', 'Card'], true) || !preg_match('/^\d{4}$/', $last4)) { $pdo->rollBack(); fail('Invalid card details.'); }
                    $label = "$brand •••• $last4";
                }
            }
            $change = $paid - $t['total'];

            $upd = $pdo->prepare('UPDATE products SET qty = qty - ? WHERE sku = ?');
            foreach ($lines as $l) $upd->execute([$l['qty'], $l['sku']]);
            $pdo->prepare('INSERT INTO sales (cashier, subtotal, discount, vat, total, method, paid, change_due, ref) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
                ->execute([$_SESSION['username'] ?? $role, from_cents($t['subtotal']), from_cents($t['discount']), from_cents($t['vat']),
                           from_cents($t['total']), $label, from_cents($paid), from_cents($change), $ref]);
            $saleId = (int) $pdo->lastInsertId();
            $ins = $pdo->prepare('INSERT INTO sale_items (sale_id, sku, name, qty, unit_price, discounted) VALUES (?, ?, ?, ?, ?, ?)');
            foreach ($lines as $l) $ins->execute([$saleId, $l['sku'], $l['name'], $l['qty'], from_cents($l['price_cents']), $l['disc'] ? 1 : 0]);
            $at = $pdo->query("SELECT DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%s') FROM sales WHERE id = $saleId")->fetchColumn();
            $pdo->commit();

            respond(['sale' => [
                'id' => str_pad((string) $saleId, 5, '0', STR_PAD_LEFT), 'at' => $at, 'cashier' => $_SESSION['username'] ?? $role,
                'items' => array_map(fn($l) => ['sku' => $l['sku'], 'name' => $l['name'], 'qty' => $l['qty'], 'unit' => from_cents($l['price_cents']), 'disc' => $l['disc']], $lines),
                'subtotal' => from_cents($t['subtotal']), 'discount' => from_cents($t['discount']), 'net' => from_cents($t['net']),
                'vat' => from_cents($t['vat']), 'total' => from_cents($t['total']),
                'method' => $label, 'paid' => from_cents($paid), 'change' => from_cents($change), 'ref' => $ref,
            ]]);

        case 'update_product:POST':
            require_manager();
            $sku = (string) ($body['sku'] ?? '');
            $qty = $body['qty'] ?? null;
            $price = $body['price'] ?? null;
            if (!is_int($qty) || $qty < 0 || $qty > 100000) fail('Stock must be a whole number, 0 or more.');
            if (!is_numeric($price) || $price <= 0 || $price > 100000) fail('Price must be more than ₱0.');
            find_product($pdo, $sku);
            $pdo->prepare('UPDATE products SET qty = ?, price = ? WHERE sku = ?')->execute([$qty, round((float) $price, 2), $sku]);
            respond(['product' => product_row(find_product($pdo, $sku))]);

        case 'restock:POST':
            require_manager();
            $sku = (string) ($body['sku'] ?? '');
            $amount = $body['amount'] ?? null;
            if (!is_int($amount) || $amount < 1 || $amount > 10000) fail('Invalid restock amount.');
            find_product($pdo, $sku);
            $pdo->prepare('UPDATE products SET qty = qty + ? WHERE sku = ?')->execute([$amount, $sku]); // atomic, safe alongside sales
            respond(['product' => product_row(find_product($pdo, $sku))]);

        case 'set_photo:POST':
            require_manager();
            $sku = (string) ($body['sku'] ?? '');
            if (!valid_photo($body['image'] ?? null)) fail('Choose a JPEG, PNG or WebP photo under 2 MB.');
            find_product($pdo, $sku);
            $pdo->prepare('UPDATE products SET image = ? WHERE sku = ?')->execute([$body['image'], $sku]);
            respond(['product' => product_row(find_product($pdo, $sku))]);

        case 'add_product:POST':
            require_manager();
            $name = trim((string) ($body['name'] ?? ''));
            $category = $body['category'] ?? '';
            $price = $body['price'] ?? null;
            $qty = $body['qty'] ?? null;
            if ($name === '' || mb_strlen($name) > 60) fail('Enter a name (up to 60 characters).');
            if (!in_array($category, CATEGORIES, true)) fail('Choose a category.');
            if (!is_numeric($price) || $price <= 0 || $price > 100000) fail('Enter a price above ₱0.');
            if (!is_int($qty) || $qty < 0 || $qty > 100000) fail('Opening stock must be a whole number, 0 or more.');
            if (!valid_photo($body['image'] ?? null)) fail('Add a JPEG, PNG or WebP photo under 2 MB.');

            $pdo->beginTransaction();
            $st = $pdo->prepare('SELECT sku, active FROM products WHERE name = ? FOR UPDATE');
            $st->execute([$name]);
            $existing = $st->fetch();
            if ($existing && $existing['active']) { $pdo->rollBack(); fail('An item with that name already exists.', 409); }
            if ($existing) {
                // Re-adding a removed item: bring it back with the new details (keeps its SKU and sales history).
                $sku = $existing['sku'];
                $pdo->prepare('UPDATE products SET category = ?, price = ?, qty = ?, image = ?, active = 1 WHERE sku = ?')
                    ->execute([$category, round((float) $price, 2), $qty, $body['image'], $sku]);
            } else {
                $max = (int) $pdo->query("SELECT COALESCE(MAX(CAST(SUBSTRING(sku, 4) AS UNSIGNED)), 0) FROM products FOR UPDATE")->fetchColumn();
                $sku = 'SKU' . str_pad((string) ($max + 1), 3, '0', STR_PAD_LEFT);
                $pdo->prepare('INSERT INTO products (sku, name, category, price, qty, image) VALUES (?, ?, ?, ?, ?, ?)')
                    ->execute([$sku, $name, $category, round((float) $price, 2), $qty, $body['image']]);
            }
            $pdo->commit();
            respond(['product' => product_row(find_product($pdo, $sku))], 201);

        case 'delete_product:POST':
            require_manager();
            $sku = (string) ($body['sku'] ?? '');
            find_product($pdo, $sku);
            $pdo->prepare('UPDATE products SET active = 0 WHERE sku = ?')->execute([$sku]); // soft delete keeps sales history intact
            respond(['ok' => true]);

        default:
            fail('Unknown action.', 404);
    }
} catch (PDOException $e) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    error_log('cafepos api: ' . $e->getMessage());
    fail('Database error. Make sure MySQL is running and database/002_products_sales.sql has been imported.', 500);
}
