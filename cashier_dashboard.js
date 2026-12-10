// Cashier register: tap items to add, adjust in the order panel, take payment, print receipt.
let catalog = [];
let cart = []; // { sku, name, price, qty, disc }
let category = 'all';
let method = 'cash';
let provider = 'GCash';
let lastSale = null;

const $ = id => document.getElementById(id);
const productList = $('product-list');
const orderLines = $('order-lines');
const searchInput = $('search-input');
const modal = createModal($('payment-modal'));

const findProduct = sku => catalog.find(p => p.sku === sku);
const cartQty = sku => (cart.find(l => l.sku === sku) || { qty: 0 }).qty;

// ---------- Menu ----------
function renderProducts() {
    if (!catalog.length) {
        productList.innerHTML = '<li class="empty-state" style="grid-column:1/-1">Loading menu…</li>';
        return;
    }
    const items = catalog.filter(p => matchesFilter(p, category, searchInput.value));
    $('product-count').textContent = `${items.length} item${items.length === 1 ? '' : 's'}`;
    if (!items.length) {
        productList.innerHTML = `<li class="empty-state" style="grid-column:1/-1"><div class="big">🔍</div>No items match “${esc(searchInput.value)}”.</li>`;
        return;
    }
    productList.innerHTML = items.map(p => {
        const left = p.qty - cartQty(p.sku);
        const inCart = cartQty(p.sku);
        const stockCls = left <= 0 ? 'out' : left <= LOW_STOCK ? 'low' : '';
        const stockTxt = p.qty <= 0 ? 'Sold out' : left <= 0 ? 'All in order' : `${left} left`;
        return `<li>
            <button type="button" class="product-card" data-sku="${esc(p.sku)}" ${left <= 0 ? 'disabled' : ''}
                aria-label="Add ${esc(p.name)}, ${peso(p.price)}${inCart ? `, ${inCart} in order` : ''}">
                <div class="thumb">${productThumb(p)}</div>
                ${inCart ? `<span class="in-cart-badge">${inCart}</span>` : ''}
                <div class="product-body">
                    <span class="product-name">${esc(p.name)}</span>
                    <span class="product-meta"><span class="price num">${peso(p.price)}</span><span class="stock ${stockCls}">${stockTxt}</span></span>
                </div>
            </button>
        </li>`;
    }).join('');
}

productList.addEventListener('click', e => {
    const card = e.target.closest('.product-card');
    if (card) addToOrder(card.dataset.sku);
});

function addToOrder(sku, amount = 1) {
    const p = findProduct(sku);
    if (!p) return;
    const line = cart.find(l => l.sku === sku);
    const current = line ? line.qty : 0;
    if (current + amount > p.qty) {
        toast(`Only ${p.qty} ${p.name} in stock`, 'error');
        return;
    }
    if (line) line.qty += amount;
    else cart.push({ sku, name: p.name, price: p.price, qty: amount, disc: false });
    render();
}

// ---------- Order panel ----------
function renderOrder() {
    const t = computeTotals(cart);
    const count = cart.reduce((n, l) => n + l.qty, 0);

    if (!cart.length) {
        orderLines.innerHTML = `<div class="empty-state"><div class="big">🧾</div>No items yet.<br>Tap a menu item to add it.</div>`;
    } else {
        orderLines.innerHTML = cart.map(l => {
            const p = findProduct(l.sku);
            const gross = l.price * l.qty;
            const net = l.disc ? gross * (1 - DISCOUNT_RATE) : gross;
            return `<div class="order-line" data-sku="${esc(l.sku)}">
                <div class="order-line-top">
                    <div><div class="order-line-name">${esc(l.name)}</div><div class="order-line-unit num">${peso(l.price)} each</div></div>
                    <div class="order-line-total num">${peso(net)}${l.disc ? `<s>${peso(gross)}</s>` : ''}</div>
                </div>
                <div class="order-line-controls">
                    <div class="stepper">
                        <button type="button" data-act="dec" aria-label="Decrease ${esc(l.name)}">−</button>
                        <output class="num" aria-live="polite">${l.qty}</output>
                        <button type="button" data-act="inc" aria-label="Increase ${esc(l.name)}" ${p && l.qty >= p.qty ? 'disabled' : ''}>+</button>
                    </div>
                    <button type="button" class="disc-toggle" data-act="disc" aria-pressed="${l.disc}">Senior/PWD −20%</button>
                    <button type="button" class="remove-btn" data-act="remove" aria-label="Remove ${esc(l.name)}">Remove</button>
                </div>
            </div>`;
        }).join('');
    }

    $('t-subtotal').textContent = peso(t.subtotal);
    $('t-disc-row').hidden = !t.discount;
    $('t-discount').textContent = '−' + peso(t.discount);
    $('t-vat').textContent = peso(t.vat);
    $('t-total').textContent = peso(t.total);
    $('checkout-btn').textContent = `Charge ${peso(t.total)}`;
    $('checkout-btn').disabled = !cart.length;
    $('clear-order').disabled = !cart.length;
    $('mobile-cart-bar').dataset.empty = !cart.length;
    $('mobile-cart-count').textContent = `${count} item${count === 1 ? '' : 's'} · View order`;
    $('mobile-cart-total').textContent = `${peso(t.total)} →`;
}

orderLines.addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const sku = btn.closest('.order-line').dataset.sku;
    const line = cart.find(l => l.sku === sku);
    switch (btn.dataset.act) {
        case 'inc': addToOrder(sku); return;
        case 'dec': line.qty -= 1; if (line.qty <= 0) cart = cart.filter(l => l !== line); break;
        case 'remove': cart = cart.filter(l => l !== line); break;
        case 'disc': line.disc = !line.disc; break;
    }
    render();
});

$('clear-order').addEventListener('click', () => {
    if (!cart.length || !confirm('Clear the current order?')) return;
    cart = [];
    render();
});

$('mobile-cart-bar').addEventListener('click', () => $('order-panel').scrollIntoView({ behavior: 'smooth' }));
// Hide the floating "View order" bar once the order panel itself is on screen, so it never covers Charge.
new IntersectionObserver(([entry]) => {
    $('mobile-cart-bar').dataset.panelVisible = entry.isIntersecting;
}).observe($('order-panel'));

function render() {
    renderProducts();
    renderOrder();
}

// ---------- Payment ----------
function setMethod(m) {
    method = m;
    document.querySelectorAll('#method-group [data-method]').forEach(b => b.setAttribute('aria-checked', b.dataset.method === m));
    document.querySelectorAll('[data-pane]').forEach(p => { p.hidden = p.dataset.pane !== m; });
    $('pay-error').textContent = '';
    if (m === 'online') renderQr();
    const first = document.querySelector(`[data-pane="${m}"] input`);
    if (first) first.focus();
}

function renderQr() {
    const t = computeTotals(cart);
    const data = encodeURIComponent(`${provider}|CAFEPOS|${t.total.toFixed(2)}`);
    $('qr-code-container').innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${data}" alt="${esc(provider)} payment QR code for ${peso(t.total)}">`;
}

function tenderOptions(total) {
    const opts = [total, Math.ceil(total / 50) * 50, Math.ceil(total / 100) * 100, 500, 1000]
        .filter(v => v >= total);
    return [...new Set(opts.map(round2))].slice(0, 4);
}

function updateChange() {
    const total = computeTotals(cart).total;
    const raw = $('amount-paid').value;
    const paid = parseFloat(raw);
    const line = $('change-line');
    $('pay-error').textContent = '';
    $('amount-paid').removeAttribute('aria-invalid');
    line.hidden = raw === '' || isNaN(paid);
    if (line.hidden) return;
    const diff = round2(paid - total);
    line.classList.toggle('short', diff < 0);
    $('change-label').textContent = diff < 0 ? 'Still due' : 'Change';
    $('change-amount').textContent = peso(Math.abs(diff));
}

$('checkout-btn').addEventListener('click', openPayment);

function openPayment() {
    if (!cart.length) return;
    const total = computeTotals(cart).total;
    $('amount-due').textContent = peso(total);
    $('amount-paid').value = '';
    ['card-number', 'card-expiry', 'card-cvc'].forEach(id => { $(id).value = ''; });
    $('tender-chips').innerHTML = tenderOptions(total).map((v, i) =>
        `<button type="button" data-tender="${v}">${i === 0 ? 'Exact ' : ''}${peso(v)}</button>`).join('');
    $('pay-step').hidden = false;
    $('receipt-step').hidden = true;
    $('payment-title').textContent = 'Take payment';
    updateChange();
    setMethod('cash');
    modal.open({ onClose: () => { if (lastSale) startNewOrder(); } });
}

$('method-group').addEventListener('click', e => {
    const b = e.target.closest('[data-method]');
    if (b) setMethod(b.dataset.method);
});
$('provider-group').addEventListener('click', e => {
    const b = e.target.closest('[data-provider]');
    if (!b) return;
    provider = b.dataset.provider;
    document.querySelectorAll('#provider-group [data-provider]').forEach(x => x.setAttribute('aria-checked', x === b));
    renderQr();
});
$('tender-chips').addEventListener('click', e => {
    const b = e.target.closest('[data-tender]');
    if (!b) return;
    $('amount-paid').value = b.dataset.tender;
    updateChange();
});
$('amount-paid').addEventListener('input', updateChange);
$('amount-paid').addEventListener('keydown', e => { if (e.key === 'Enter') processPayment(); });
$('card-number').addEventListener('input', e => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
});
$('card-expiry').addEventListener('input', e => {
    const d = e.target.value.replace(/\D/g, '').slice(0, 4);
    e.target.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
});
$('card-cvc').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });

function cardType(num) {
    return { 4: 'Visa', 5: 'Mastercard', 3: 'American Express' }[num.charAt(0)] || 'Card';
}

function cardError() {
    const num = $('card-number').value.replace(/\s/g, '');
    const exp = $('card-expiry').value;
    const cvc = $('card-cvc').value;
    if (!/^\d{15,16}$/.test(num)) return ['card-number', 'Enter a valid 15–16 digit card number.'];
    const m = exp.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
    if (!m) return ['card-expiry', 'Enter the expiry as MM/YY.'];
    const now = new Date();
    if (new Date(2000 + +m[2], +m[1], 0) < new Date(now.getFullYear(), now.getMonth(), 1)) return ['card-expiry', 'This card has expired.'];
    if (!/^\d{3,4}$/.test(cvc)) return ['card-cvc', 'Enter the 3–4 digit CVC.'];
    return null;
}

$('process-payment-btn').addEventListener('click', processPayment);

async function processPayment() {
    const t = computeTotals(cart);
    const err = $('pay-error');
    const btn = $('process-payment-btn');
    if (btn.disabled) return; // prevents double charges from repeated clicks / Enter
    document.querySelectorAll('#pay-step [aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    const body = { items: cart.map(l => ({ sku: l.sku, qty: l.qty, disc: l.disc })), method };

    if (method === 'cash') {
        const paid = round2(parseFloat($('amount-paid').value));
        if (isNaN(paid) || paid < t.total) {
            err.textContent = isNaN(paid) ? 'Enter the cash received.' : `Cash is ${peso(t.total - paid)} short.`;
            $('amount-paid').setAttribute('aria-invalid', 'true');
            $('amount-paid').focus();
            return;
        }
        body.paid = paid;
    } else if (method === 'online') {
        body.provider = provider;
    } else {
        const problem = cardError();
        if (problem) {
            err.textContent = problem[1];
            $(problem[0]).setAttribute('aria-invalid', 'true');
            $(problem[0]).focus();
            return;
        }
        const num = $('card-number').value.replace(/\s/g, '');
        body.card_brand = cardType(num);
        body.card_last4 = num.slice(-4); // the full card number never leaves the browser
    }
    err.textContent = '';
    btn.disabled = true;
    btn.textContent = 'Processing…';
    try {
        // The server re-checks stock and recalculates totals inside a transaction.
        const { sale } = await api('sale', body);
        lastSale = sale;
        showReceipt(sale);
        loadProducts();
    } catch (e) {
        err.textContent = e.message;
        loadProducts();
    } finally {
        btn.disabled = false;
        btn.textContent = 'Complete payment';
    }
}

function receiptHtml(s) {
    const d = new Date(s.at);
    const date = d.toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });
    const time = d.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
    const count = s.items.reduce((n, i) => n + i.qty, 0);
    const row = (label, value, cls = '') => `<div class="rc-row ${cls}"><span>${label}</span><span>${value}</span></div>`;
    return `
        <header class="rc-head">
            <img src="logo.svg" alt="" class="rc-logo">
            <div class="rc-brand">CAFÉ POS</div>
            <div class="rc-tag">Coffee · Kitchen · Bakery</div>
        </header>
        <div class="rc-title">SALES RECEIPT</div>
        <div class="rc-meta">
            <span>Order</span><span>#${esc(s.id)}</span>
            <span>Date</span><span>${date}</span>
            <span>Time</span><span>${time}</span>
            <span>Cashier</span><span>${esc(s.cashier || 'Cashier')}</span>
        </div>
        <div class="rc-rule"></div>
        <div class="rc-items">
            ${s.items.map(i => `
                <div class="rc-item">
                    <div class="rc-row"><span class="rc-name">${esc(i.name)}</span><span>${peso(i.unit * i.qty)}</span></div>
                    <div class="rc-sub">${i.qty} × ${peso(i.unit)}</div>
                    ${i.disc ? `<div class="rc-row rc-sub"><span>Senior/PWD −20%</span><span>−${peso(i.unit * i.qty * DISCOUNT_RATE)}</span></div>` : ''}
                </div>`).join('')}
        </div>
        <div class="rc-rule"></div>
        ${row(`Subtotal (${count} item${count === 1 ? '' : 's'})`, peso(s.subtotal))}
        ${s.discount ? row('Senior/PWD discount', '−' + peso(s.discount)) : ''}
        ${row('VAT (12%)', peso(s.vat))}
        <div class="rc-total"><span>TOTAL</span><span>${peso(s.total)}</span></div>
        ${row(esc(s.method), peso(s.paid))}
        ${s.method === 'Cash' ? row('Change', peso(s.change), 'rc-strong') : ''}
        ${s.ref ? row('Reference', esc(s.ref), 'rc-sub') : ''}
        <div class="rc-rule"></div>
        <footer class="rc-foot">
            <div class="rc-thanks">Thank you, come again!</div>
            <div class="rc-sub">Keep this receipt for returns and exchanges.</div>
        </footer>`;
}

function showReceipt(s) {
    $('receipt-print').innerHTML = receiptHtml(s);
    $('success-text').textContent = s.method === 'Cash' ? `Paid · Give change ${peso(s.change)}` : `Paid via ${s.method}`;
    $('payment-title').textContent = 'Receipt';
    $('pay-step').hidden = true;
    $('receipt-step').hidden = false;
    $('new-order-btn').focus();
}

// Print only the receipt: copy it into a top-level print area so nothing else takes up page space.
$('print-receipt-btn').addEventListener('click', () => {
    let area = document.getElementById('print-area');
    if (!area) {
        area = document.createElement('div');
        area.id = 'print-area';
        document.body.appendChild(area);
    }
    area.innerHTML = `<div class="receipt">${$('receipt-print').innerHTML}</div>`;
    const logo = area.querySelector('img');
    // Wait for the logo so it is not missing from the printout.
    if (logo && !logo.complete) logo.onload = logo.onerror = () => window.print();
    else window.print();
});
$('new-order-btn').addEventListener('click', () => modal.close());

function startNewOrder() {
    lastSale = null;
    cart = [];
    render();
    toast('Sale saved · ready for next order', 'ok');
    searchInput.focus();
}

// ---------- Init ----------
renderCategoryChips($('category-chips'), category, c => { category = c; renderProducts(); });
searchInput.addEventListener('input', renderProducts);
searchInput.addEventListener('keydown', e => {
    // Enter adds the first match: fast keyboard ordering by SKU or name.
    if (e.key !== 'Enter') return;
    const first = productList.querySelector('.product-card:not(:disabled)');
    if (first) { addToOrder(first.dataset.sku); searchInput.select(); }
});
async function loadProducts() {
    try {
        catalog = (await api('products')).products;
        // Keep the open order in line with current names and prices; drop items removed from the menu.
        cart = cart.filter(l => findProduct(l.sku));
        cart.forEach(l => { const p = findProduct(l.sku); l.price = p.price; l.name = p.name; });
        render();
    } catch (e) {
        if (!catalog.length) productList.innerHTML = `<li class="empty-state" style="grid-column:1/-1"><div class="big">⚠️</div>${esc(e.message)}</li>`;
        else toast(e.message, 'error');
    }
}
// Refresh stock when the cashier comes back to this tab (another till or the manager may have changed it).
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('payment-modal').hidden) loadProducts(); });

function tick() {
    $('clock').textContent = new Date().toLocaleString('en-PH', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
}
tick();
setInterval(tick, 30000);
render();
loadProducts();
