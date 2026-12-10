// Shared catalog, persistence and UI helpers for all Cafe POS pages.
// shortcut: catalog, stock and sales live in localStorage (per browser), upgrade to DB tables when multiple tills share stock.

const CATEGORIES = [
    { id: 'all', label: 'All' },
    { id: 'main', label: 'Mains' },
    { id: 'sides', label: 'Sides' },
    { id: 'beverages', label: 'Drinks' },
    { id: 'desserts', label: 'Desserts' },
    { id: 'bakery', label: 'Bakery' },
];

const DEFAULT_CATALOG = [
    { sku: 'SKU001', name: 'Burger', price: 99, qty: 30, category: 'main', image: 'foods/burger.jpeg' },
    { sku: 'SKU002', name: 'Fries', price: 59, qty: 30, category: 'sides', image: 'foods/fries.jpeg' },
    { sku: 'SKU003', name: 'Coffee', price: 75, qty: 30, category: 'beverages', image: 'foods/coffee.jpeg' },
    { sku: 'SKU004', name: 'Pizza', price: 150, qty: 30, category: 'main', image: 'foods/pizza.jpeg' },
    { sku: 'SKU005', name: 'Pasta', price: 120, qty: 30, category: 'main', image: 'foods/pasta.jpeg' },
    { sku: 'SKU006', name: 'Ice Cream', price: 50, qty: 30, category: 'desserts', image: 'foods/ice_cream.jpeg' },
    { sku: 'SKU007', name: 'Chicken Sandwich', price: 85, qty: 30, category: 'main', image: 'foods/chickensandwich.jpeg' },
    { sku: 'SKU008', name: 'Soda', price: 30, qty: 30, category: 'beverages', image: 'foods/soda.jpeg' },
    { sku: 'SKU009', name: 'Taco', price: 60, qty: 30, category: 'main', image: 'foods/taco.jpeg' },
    { sku: 'SKU010', name: 'Salad', price: 70, qty: 30, category: 'sides', image: 'foods/salad.jpeg' },
    { sku: 'SKU011', name: 'Milkshake', price: 80, qty: 30, category: 'beverages', image: 'foods/milkshake.jpeg' },
    { sku: 'SKU012', name: 'Donut', price: 40, qty: 30, category: 'desserts', image: 'foods/donut.jpeg' },
    { sku: 'SKU013', name: 'Croissant', price: 55, qty: 30, category: 'bakery', image: 'foods/croissant.jpeg' },
    { sku: 'SKU014', name: 'Muffin', price: 45, qty: 30, category: 'bakery', image: 'foods/muffin.jpeg' },
    { sku: 'SKU015', name: 'Pancakes', price: 70, qty: 30, category: 'desserts', image: 'foods/pancakes.jpeg' },
    { sku: 'SKU016', name: 'Smoothie', price: 65, qty: 30, category: 'beverages', image: 'foods/smoothie.jpeg' },
    { sku: 'SKU017', name: 'Wrap', price: 90, qty: 30, category: 'main', image: 'foods/wrap.jpeg' },
    { sku: 'SKU018', name: 'Bagel', price: 50, qty: 30, category: 'bakery', image: 'foods/bagel.jpeg' },
    { sku: 'SKU019', name: 'Hot Dog', price: 55, qty: 30, category: 'main', image: 'foods/hotdog.jpeg' },
    { sku: 'SKU020', name: 'Nachos', price: 75, qty: 30, category: 'sides', image: 'foods/nachos.jpeg' },
    // Photos for SKU021+ from Wikimedia Commons, see foods/CREDITS.md
    { sku: 'SKU021', name: 'Cappuccino', price: 90, qty: 40, category: 'beverages', image: 'foods/cappuccino.jpg' },
    { sku: 'SKU022', name: 'Iced Latte', price: 95, qty: 40, category: 'beverages', image: 'foods/iced_latte.jpg' },
    { sku: 'SKU023', name: 'Matcha Latte', price: 110, qty: 25, category: 'beverages', image: 'foods/matcha_latte.jpg' },
    { sku: 'SKU024', name: 'Hot Chocolate', price: 80, qty: 25, category: 'beverages', image: 'foods/hot_chocolate.jpg' },
    { sku: 'SKU025', name: 'Iced Tea', price: 45, qty: 40, category: 'beverages', image: 'foods/iced_tea.jpg' },
    { sku: 'SKU026', name: 'Orange Juice', price: 70, qty: 20, category: 'beverages', image: 'foods/orange_juice.jpg' },
    { sku: 'SKU027', name: 'Bottled Water', price: 25, qty: 60, category: 'beverages', image: 'foods/bottled_water.jpg' },
    { sku: 'SKU028', name: 'Chicken Rice Bowl', price: 140, qty: 20, category: 'main', image: 'foods/chicken_rice_bowl.jpg' },
    { sku: 'SKU029', name: 'Tapsilog', price: 150, qty: 20, category: 'main', image: 'foods/tapsilog.jpg' },
    { sku: 'SKU030', name: 'Club Sandwich', price: 120, qty: 20, category: 'main', image: 'foods/club_sandwich.jpg' },
    { sku: 'SKU031', name: 'Grilled Cheese', price: 75, qty: 20, category: 'main', image: 'foods/grilled_cheese.jpg' },
    { sku: 'SKU032', name: 'Onion Rings', price: 65, qty: 25, category: 'sides', image: 'foods/onion_rings.jpg' },
    { sku: 'SKU033', name: 'Mozzarella Sticks', price: 85, qty: 25, category: 'sides', image: 'foods/mozzarella_sticks.jpg' },
    { sku: 'SKU034', name: 'Garlic Bread', price: 50, qty: 25, category: 'sides', image: 'foods/garlic_bread.jpg' },
    { sku: 'SKU035', name: 'Cheesecake', price: 95, qty: 15, category: 'desserts', image: 'foods/cheesecake.jpg' },
    { sku: 'SKU036', name: 'Brownie', price: 60, qty: 20, category: 'desserts', image: 'foods/brownie.jpg' },
    { sku: 'SKU037', name: 'Waffles', price: 85, qty: 15, category: 'desserts', image: 'foods/waffles.jpg' },
    { sku: 'SKU038', name: 'Cinnamon Roll', price: 65, qty: 20, category: 'bakery', image: 'foods/cinnamon_roll.jpg' },
    { sku: 'SKU039', name: 'Ensaymada', price: 45, qty: 20, category: 'bakery', image: 'foods/ensaymada.jpg' },
    { sku: 'SKU040', name: 'Pandesal (6 pcs)', price: 30, qty: 30, category: 'bakery', image: 'foods/pandesal.jpg' },
    { sku: 'SKU041', name: 'Banana Bread', price: 55, qty: 20, category: 'bakery', image: 'foods/banana_bread.jpg' },
];

const VAT_RATE = 0.12;
const DISCOUNT_RATE = 0.20; // Senior citizen / PWD
const LOW_STOCK = 5;
const CATALOG_KEY = 'cafepos.catalog.v2';
const SALES_KEY = 'cafepos.sales.v1';

function loadCatalog() {
    try {
        const saved = JSON.parse(localStorage.getItem(CATALOG_KEY));
        if (Array.isArray(saved) && saved.length) {
            // Older saves stored emoji tiles for default items: give them the bundled photo.
            saved.forEach(p => {
                if (!p.image) {
                    const d = DEFAULT_CATALOG.find(x => x.sku === p.sku && x.name === p.name);
                    if (d) p.image = d.image;
                }
            });
            return saved;
        }
    } catch (e) { /* corrupt storage: fall back to defaults */ }
    return DEFAULT_CATALOG.map(p => ({ ...p }));
}

function saveCatalog(catalog) {
    try {
        localStorage.setItem(CATALOG_KEY, JSON.stringify(catalog));
        return true;
    } catch (e) {
        // Uploaded photos are stored inline; the browser's ~5 MB storage limit can be hit.
        if (typeof toast === 'function') toast('Could not save: browser storage is full. Remove some uploaded photos.', 'error');
        return false;
    }
}

function resetCatalog() {
    localStorage.removeItem(CATALOG_KEY);
    return loadCatalog();
}

function loadSales() {
    try { return JSON.parse(localStorage.getItem(SALES_KEY)) || []; } catch (e) { return []; }
}

function recordSale(sale) {
    const sales = loadSales();
    sales.push(sale);
    localStorage.setItem(SALES_KEY, JSON.stringify(sales));
}

function nextSku(catalog) {
    const max = catalog.reduce((m, p) => Math.max(m, parseInt(p.sku.replace(/\D/g, ''), 10) || 0), 0);
    return 'SKU' + String(max + 1).padStart(3, '0');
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

// Resize an uploaded photo to a JPEG data URL so it fits in localStorage.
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

if (typeof module !== 'undefined') module.exports = { computeTotals, DEFAULT_CATALOG, nextSku, matchesFilter, esc };

if (typeof document !== 'undefined') {
// "/" focuses search on dashboards
document.addEventListener('keydown', e => {
    const search = document.getElementById('search-input');
    if (e.key === '/' && search && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) {
        e.preventDefault();
        search.focus();
    }
});

document.querySelectorAll('[data-logout]').forEach(b => b.addEventListener('click', () => { location.href = 'login.html'; }));
}
