// Run: node tests/totals.test.js
const assert = require('assert');
const fs = require('fs'), path = require('path');
const { computeTotals, esc } = require('../common.js');

// Burger 99 + Coffee 75 = 174, VAT 12% = 20.88, total 194.88 (matches original app)
assert.deepStrictEqual(computeTotals([{ price: 99, qty: 1 }, { price: 75, qty: 1 }]),
    { subtotal: 174, discount: 0, net: 174, vat: 20.88, total: 194.88 });
// 2 × Pizza 150 with Senior/PWD: 300 − 60 = 240, VAT 28.80, total 268.80
assert.deepStrictEqual(computeTotals([{ price: 150, qty: 2, disc: true }]),
    { subtotal: 300, discount: 60, net: 240, vat: 28.8, total: 268.8 });
assert.strictEqual(computeTotals([]).total, 0);
assert.strictEqual(esc('<img onerror=x>'), '&lt;img onerror=x&gt;');

// Every seeded menu item must ship with a real photo on disk.
const seed = fs.readFileSync(path.join(__dirname, '..', 'database', '002_products_sales.sql'), 'utf8');
const rows = [...seed.matchAll(/\('(SKU\d+)', '((?:[^']|'')*)', '\w+', [\d.]+, \d+, '([^']+)'\)/g)];
assert.strictEqual(rows.length, 41, 'expected 41 seeded products');
assert.strictEqual(new Set(rows.map(r => r[1])).size, rows.length, 'duplicate SKU');
for (const [, , name, image] of rows) {
    const file = path.join(__dirname, '..', image);
    assert.ok(fs.existsSync(file), `${name}: ${image} missing`);
    const head = fs.readFileSync(file).subarray(0, 12);
    const isImage = head[0] === 0xff && head[1] === 0xd8                       // JPEG
        || head.toString('latin1', 8, 12) === 'WEBP'                          // WebP
        || head.toString('latin1', 4, 12) === 'ftypavif';                     // AVIF (some originals are named .jpeg)
    assert.ok(isImage, `${image} is not a photo`);
}
console.log('totals + photo tests passed');
