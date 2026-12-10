// Manager inventory: edit stock and prices, add or remove menu items, see today's sales.
let catalog = loadCatalog();
let category = 'all';

const $ = id => document.getElementById(id);
const tbody = $('product-list');
const searchInput = $('search-input');
const addModal = createModal($('add-modal'));
const catLabel = id => (CATEGORIES.find(c => c.id === id) || { label: id }).label;

function status(p) {
    if (p.qty <= 0) return '<span class="badge badge-danger">Out of stock</span>';
    if (p.qty <= LOW_STOCK) return '<span class="badge badge-warn">Low stock</span>';
    return '<span class="badge badge-ok">In stock</span>';
}

function renderKpis() {
    const today = new Date().toDateString();
    const sales = loadSales().filter(s => new Date(s.at).toDateString() === today);
    $('kpi-revenue').textContent = peso(sales.reduce((t, s) => t + s.total, 0));
    $('kpi-orders').textContent = sales.length;
    $('kpi-items').textContent = catalog.length;
    const low = catalog.filter(p => p.qty <= LOW_STOCK).length;
    $('kpi-low').textContent = low;
    $('kpi-low-card').classList.toggle('warn', low > 0);
}

function renderTable() {
    const lowOnly = $('low-only').checked;
    const items = catalog.filter(p => matchesFilter(p, category, searchInput.value) && (!lowOnly || p.qty <= LOW_STOCK));
    $('product-count').textContent = `${items.length} of ${catalog.length} items`;
    if (!items.length) {
        tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state">No items match these filters.</div></td></tr>`;
        return;
    }
    tbody.innerHTML = items.map(p => `
        <tr data-sku="${esc(p.sku)}">
            <td><div class="inv-item"><button type="button" class="inv-thumb-btn" data-act="photo" aria-label="Change photo for ${esc(p.name)}"><div class="inv-thumb">${productThumb(p)}</div></button>
                <div><div class="inv-name">${esc(p.name)}</div><div class="inv-sku">${esc(p.sku)}</div></div></div></td>
            <td data-label="Category">${esc(catLabel(p.category))}</td>
            <td data-label="Status">${status(p)}</td>
            <td data-label="Stock"><div class="stock-edit">
                <input class="input input-sm num" type="number" min="0" step="1" value="${p.qty}" data-field="qty" aria-label="Stock for ${esc(p.name)}">
                <button type="button" class="btn btn-secondary" style="min-height:34px;padding:0 10px" data-act="restock" title="Add 10">+10</button>
            </div></td>
            <td data-label="Price"><div class="price-edit"><span aria-hidden="true">₱</span>
                <input class="input input-sm num" type="number" min="0.01" step="0.01" value="${p.price}" data-field="price" aria-label="Price for ${esc(p.name)}">
            </div></td>
            <td><div class="row-actions">
                <button type="button" class="btn btn-primary" style="min-height:34px" data-act="save" disabled>Save</button>
                <button type="button" class="btn btn-danger" style="min-height:34px" data-act="delete" aria-label="Delete ${esc(p.name)}">Delete</button>
            </div></td>
        </tr>`).join('');
}

function render() {
    renderKpis();
    renderTable();
}

function commit(msg) {
    if (saveCatalog(catalog)) toast(msg, 'ok');
    render();
}

function rowDirty(tr) {
    const p = catalog.find(x => x.sku === tr.dataset.sku);
    const qty = tr.querySelector('[data-field="qty"]').value;
    const price = tr.querySelector('[data-field="price"]').value;
    const dirty = Number(qty) !== p.qty || Number(price) !== p.price;
    tr.classList.toggle('is-dirty', dirty);
    tr.querySelector('[data-act="save"]').disabled = !dirty;
}

function saveRow(tr) {
    const p = catalog.find(x => x.sku === tr.dataset.sku);
    const qtyEl = tr.querySelector('[data-field="qty"]');
    const priceEl = tr.querySelector('[data-field="price"]');
    const qty = Number(qtyEl.value);
    const price = round2(Number(priceEl.value));
    if (!Number.isInteger(qty) || qty < 0) { toast('Stock must be a whole number, 0 or more', 'error'); qtyEl.focus(); return; }
    if (!(price > 0)) { toast('Price must be more than ₱0', 'error'); priceEl.focus(); return; }
    p.qty = qty;
    p.price = price;
    commit(`${p.name} updated`);
}

tbody.addEventListener('input', e => { const tr = e.target.closest('tr[data-sku]'); if (tr) rowDirty(tr); });
tbody.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('[data-field]')) saveRow(e.target.closest('tr'));
});
tbody.addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const tr = btn.closest('tr');
    const p = catalog.find(x => x.sku === tr.dataset.sku);
    if (btn.dataset.act === 'save') saveRow(tr);
    if (btn.dataset.act === 'photo') { photoTarget = p.sku; $('row-photo').value = ''; $('row-photo').click(); }
    if (btn.dataset.act === 'restock') { p.qty += 10; commit(`${p.name} restocked to ${p.qty}`); }
    if (btn.dataset.act === 'delete' && confirm(`Remove ${p.name} from the menu?`)) {
        catalog = catalog.filter(x => x !== p);
        commit(`${p.name} removed`);
    }
});

// ---------- Photos ----------
let photoTarget = null;
let newPhoto = null;
$('row-photo').addEventListener('change', async e => {
    const p = catalog.find(x => x.sku === photoTarget);
    if (!p || !e.target.files[0]) return;
    try {
        const prev = p.image;
        p.image = await photoToDataUrl(e.target.files[0]);
        if (saveCatalog(catalog)) { render(); toast(`Photo updated for ${p.name}`, 'ok'); }
        else p.image = prev;
    } catch (err) { toast(err.message, 'error'); }
});
$('new-photo').addEventListener('change', async e => {
    newPhoto = null;
    $('new-photo-preview').innerHTML = '<span class="thumb-missing">No photo</span>';
    if (!e.target.files[0]) return;
    try {
        newPhoto = await photoToDataUrl(e.target.files[0]);
        $('new-photo-preview').innerHTML = `<img src="${newPhoto}" alt="Preview">`;
        $('add-error').textContent = '';
    } catch (err) { $('add-error').textContent = err.message; }
});

// ---------- Add item ----------
$('new-category').innerHTML = CATEGORIES.filter(c => c.id !== 'all').map(c => `<option value="${c.id}">${c.label}</option>`).join('');
$('add-btn').addEventListener('click', () => {
    $('add-form').reset();
    newPhoto = null;
    $('new-photo-preview').innerHTML = '<span class="thumb-missing">No photo</span>';
    $('add-error').textContent = '';
    if (category !== 'all') $('new-category').value = category;
    addModal.open();
});
$('add-form').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('new-name').value.trim();
    const price = round2(Number($('new-price').value));
    const qty = Number($('new-qty').value);
    let error = '';
    if (!name) error = 'Enter a name.';
    else if (catalog.some(p => p.name.toLowerCase() === name.toLowerCase())) error = 'An item with that name already exists.';
    else if (!(price > 0)) error = 'Enter a price above ₱0.';
    else if (!Number.isInteger(qty) || qty < 0) error = 'Opening stock must be a whole number, 0 or more.';
    else if (!newPhoto) error = 'Add a photo of the item.';
    if (error) { $('add-error').textContent = error; return; }
    catalog.push({ sku: nextSku(catalog), name, price, qty, category: $('new-category').value, image: newPhoto });
    if (!saveCatalog(catalog)) { catalog.pop(); $('add-error').textContent = 'Browser storage is full. Remove some uploaded photos first.'; return; }
    addModal.close();
    render();
    toast(`${name} added to the menu`, 'ok');
});

$('reset-btn').addEventListener('click', () => {
    if (!confirm('Reset the menu, stock and prices to the defaults? Custom items will be removed.')) return;
    catalog = resetCatalog();
    render();
    toast('Menu reset to defaults', 'ok');
});

// ---------- Init ----------
renderCategoryChips($('category-chips'), category, c => { category = c; renderTable(); });
searchInput.addEventListener('input', renderTable);
$('low-only').addEventListener('change', renderTable);
window.addEventListener('storage', e => {
    if (e.key === CATALOG_KEY) catalog = loadCatalog();
    if (e.key === CATALOG_KEY || e.key === SALES_KEY) render();
});
render();
