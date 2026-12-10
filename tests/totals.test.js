// Run: node tests/totals.test.js
const assert = require('assert');
const { computeTotals, DEFAULT_CATALOG, nextSku, esc } = require('../common.js');

// Burger 99 + Coffee 75 = 174, VAT 12% = 20.88, total 194.88 (matches original app)
assert.deepStrictEqual(computeTotals([{ price: 99, qty: 1 }, { price: 75, qty: 1 }]),
    { subtotal: 174, discount: 0, net: 174, vat: 20.88, total: 194.88 });
// 2 × Pizza 150 with Senior/PWD: 300 − 60 = 240, VAT 28.80, total 268.80
assert.deepStrictEqual(computeTotals([{ price: 150, qty: 2, disc: true }]),
    { subtotal: 300, discount: 60, net: 240, vat: 28.8, total: 268.8 });
assert.strictEqual(computeTotals([]).total, 0);
assert.strictEqual(new Set(DEFAULT_CATALOG.map(p => p.sku)).size, DEFAULT_CATALOG.length, 'duplicate SKU');
assert.strictEqual(nextSku(DEFAULT_CATALOG), 'SKU042');
assert.strictEqual(esc('<img onerror=x>'), '&lt;img onerror=x&gt;');
// Every menu item must ship with a real photo on disk.
const fs = require('fs'), path = require('path');
for (const p of DEFAULT_CATALOG) {
    assert.ok(p.image && !p.emoji, `${p.name} has no photo`);
    const file = path.join(__dirname, '..', p.image);
    assert.ok(fs.existsSync(file), `${p.image} missing`);
    const head = fs.readFileSync(file).subarray(0, 12);
    const isImage = head[0] === 0xff && head[1] === 0xd8                       // JPEG
        || head.toString('latin1', 8, 12) === 'WEBP'                          // WebP
        || head.toString('latin1', 4, 12) === 'ftypavif';                     // AVIF (some originals are named .jpeg)
    assert.ok(isImage, `${p.image} is not a photo`);
}
console.log('totals + photo tests passed');
