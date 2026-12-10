// Shared catalog, persistence and UI helpers for all Cafe POS pages.

const CATEGORIES = [
    { id: 'all', label: 'All' },
    { id: 'main', label: 'Mains' },
    { id: 'sides', label: 'Sides' },
    { id: 'beverages', label: 'Drinks' },
    { id: 'desserts', label: 'Desserts' },
    { id: 'bakery', label: 'Bakery' },
];

const VAT_RATE = 0.12;
const DISCOUNT_RATE = 0.20; // Senior citizen / PWD
const LOW_STOCK = 5;
// All menu, stock and sales data lives in MySQL behind api.php.
async function api(action, body) {
    const opts = body === undefined ? {} : {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    };
    let res;
    try {
        res = await fetch(`api.php?action=${encodeURIComponent(action)}`, opts);
    } catch (e) {
        throw new Error('Cannot reach the server. Check that Apache is running.');
    }
    if (res.status === 401) {
        location.href = 'login.html?error=session';
        throw new Error('Session expired');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
}

const peso = n => '₱' + Number(n).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const round2 = n => Math.round(n * 100) / 100;

function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function productThumb(p) {
    return p.image
        ? `<img src="${esc(p.image)}" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'thumb-missing',textContent:'No photo'}))">`
        : `<span class="thumb-missing">No photo</span>`;
}

// Resize an uploaded photo to a small JPEG data URL before sending it to the server.
function photoToDataUrl(file, maxW = 640) {
    return new Promise((resolve, reject) => {
        if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) return reject(new Error('Choose a JPEG, PNG or WebP photo.'));
        if (file.size > 15 * 1024 * 1024) return reject(new Error('Photo is larger than 15 MB.'));
        const img = new Image();
        img.onload = () => {
            const scale = Math.min(1, maxW / img.width);
            const c = document.createElement('canvas');
            c.width = Math.round(img.width * scale);
            c.height = Math.round(img.height * scale);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            URL.revokeObjectURL(img.src);
            resolve(c.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = () => reject(new Error('That file could not be read as a photo.'));
        img.src = URL.createObjectURL(file);
    });
}

// Toast (transitions.dev "toast" pattern)
function toast(message, tone = 'default') {
    let region = document.getElementById('toast-region');
    if (!region) {
        region = document.createElement('div');
        region.id = 'toast-region';
        region.className = 'toast-region';
        region.setAttribute('role', 'status');
        region.setAttribute('aria-live', 'polite');
        document.body.appendChild(region);
    }
    const el = document.createElement('div');
    el.className = `t-toast toast toast-${tone}`;
    el.textContent = message;
    region.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-open')));
    setTimeout(() => {
        el.classList.remove('is-open');
        setTimeout(() => el.remove(), 300);
    }, 2400);
}

// Modal (transitions.dev "modal" pattern) with Esc, backdrop close and focus return
function createModal(root) {
    const dialog = root.querySelector('.t-modal');
    const closeMs = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--modal-close-dur')) || 150;
    let lastFocus = null;
    let onClose = null;

    function open(opts = {}) {
        onClose = opts.onClose || null;
        lastFocus = document.activeElement;
        root.hidden = false;
        requestAnimationFrame(() => {
            root.classList.add('is-open');
            dialog.classList.remove('is-closing');
            dialog.classList.add('is-open');
            const first = dialog.querySelector('[autofocus]:not([hidden] *), input:not([type=hidden]):not([hidden] *)');
            if (first) first.focus();
        });
    }
    function close() {
        if (root.hidden) return;
        root.classList.remove('is-open');
        dialog.classList.remove('is-open');
        dialog.classList.add('is-closing');
        setTimeout(() => {
            dialog.classList.remove('is-closing');
            root.hidden = true;
            if (lastFocus) lastFocus.focus();
            if (onClose) onClose();
        }, closeMs);
    }
    root.addEventListener('mousedown', e => { if (e.target === root) close(); });
    root.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', close));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !root.hidden) close(); });
    return { open, close };
}

function renderCategoryChips(container, active, onChange) {
    container.innerHTML = CATEGORIES.map(c =>
        `<button type="button" class="chip" data-category="${c.id}" aria-pressed="${c.id === active}">${c.label}</button>`
    ).join('');
    container.addEventListener('click', e => {
        const btn = e.target.closest('.chip');
        if (!btn) return;
        container.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', b === btn));
        onChange(btn.dataset.category);
    });
}

function matchesFilter(p, category, query) {
    const q = query.trim().toLowerCase();
    return (category === 'all' || p.category === category) &&
        (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
}

// Order math: 20% Senior/PWD discount per line, then 12% VAT on the discounted amount.
function computeTotals(lines) {
    const subtotal = round2(lines.reduce((t, l) => t + l.price * l.qty, 0));
    const discount = round2(lines.reduce((t, l) => t + (l.disc ? l.price * l.qty * DISCOUNT_RATE : 0), 0));
    const net = round2(subtotal - discount);
    const vat = round2(net * VAT_RATE);
    return { subtotal, discount, net, vat, total: round2(net + vat) };
}

if (typeof module !== 'undefined') module.exports = { computeTotals, matchesFilter, esc };

if (typeof document !== 'undefined') {
// "/" focuses search on dashboards
document.addEventListener('keydown', e => {
    const search = document.getElementById('search-input');
    if (e.key === '/' && search && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) {
        e.preventDefault();
        search.focus();
    }
});

document.querySelectorAll('[data-logout]').forEach(b => b.addEventListener('click', () => { location.href = 'logout.php'; }));
}
