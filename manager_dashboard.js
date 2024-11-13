// Product Data
const products = [
    { sku: 'SKU001', name: 'Burger', price: 99, qty: 30, image: 'foods/burger.jpeg', category: 'main' },
    { sku: 'SKU002', name: 'Fries', price: 59, qty: 30, image: 'foods/fries.jpeg', category: 'sides' },
    { sku: 'SKU003', name: 'Coffee', price: 75, qty: 30, image: 'foods/coffee.jpeg', category: 'beverages' },
    { sku: 'SKU004', name: 'Pizza', price: 150, qty: 30, image: 'foods/pizza.jpeg', category: 'main' },
    { sku: 'SKU005', name: 'Pasta', price: 120, qty: 30, image: 'foods/pasta.jpeg', category: 'main' },
    { sku: 'SKU006', name: 'Ice Cream', price: 50, qty: 30, image: 'foods/ice_cream.jpeg', category: 'desserts' },
    { sku: 'SKU007', name: 'Chicken Sandwich', price: 85, qty: 30, image: 'foods/chickensandwich.jpeg', category: 'main' },
    { sku: 'SKU008', name: 'Soda', price: 30, qty: 30, image: 'foods/soda.jpeg', category: 'beverages' },
    { sku: 'SKU009', name: 'Taco', price: 60, qty: 30, image: 'foods/taco.jpeg', category: 'main' },
    { sku: 'SKU010', name: 'Salad', price: 70, qty: 30, image: 'foods/salad.jpeg', category: 'sides' },
    { sku: 'SKU011', name: 'Milkshake', price: 80, qty: 30, image: 'foods/milkshake.jpeg', category: 'beverages' },
    { sku: 'SKU012', name: 'Donut', price: 40, qty: 30, image: 'foods/donut.jpeg', category: 'desserts' },
    { sku: 'SKU013', name: 'Croissant', price: 55, qty: 30, image: 'foods/croissant.jpeg', category: 'bakery' },
    { sku: 'SKU014', name: 'Muffin', price: 45, qty: 30, image: 'foods/muffin.jpeg', category: 'desserts' },
    { sku: 'SKU015', name: 'Pancakes', price: 70, qty: 30, image: 'foods/pancakes.jpeg', category: 'desserts' },
    { sku: 'SKU016', name: 'Smoothie', price: 65, qty: 30, image: 'foods/smoothie.jpeg', category: 'beverages' },
    { sku: 'SKU017', name: 'Wrap', price: 90, qty: 30, image: 'foods/wrap.jpeg', category: 'main' },
    { sku: 'SKU018', name: 'Bagel', price: 50, qty: 30, image: 'foods/bagel.jpeg', category: 'bakery' },
    { sku: 'SKU019', name: 'Hot Dog', price: 55, qty: 30, image: 'foods/hotdog.jpeg', category: 'main' },
    { sku: 'SKU020', name: 'Nachos', price: 75, qty: 30, image: 'foods/nachos.jpeg', category: 'sides' }
];

// Elements
const productListElement = document.getElementById("product-list");
const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelectorAll('.filter-btn');

// Render products
function renderProducts(productsToRender) {
    productListElement.innerHTML = '';
    productsToRender.forEach(product => {
        const li = document.createElement("li");
        li.className = "product-item";
        li.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>₱<span id="price-${product.sku}">${product.price.toFixed(2)}</span></p>
                <div class="qty-container">
                    <input type="number" id="qty-${product.sku}" value="1" min="1" max="${product.qty}">
                    <button onclick="addToStock('${product.sku}')">Add to Stock</button>
                    <button onclick="removeFromStock('${product.sku}')">Remove from Stock</button>
                </div>
                <div class="update-price">
                    <input type="number" id="update-price-${product.sku}" placeholder="New Price" min="0" step="0.01">
                    <button onclick="updatePrice('${product.sku}')">Update Price</button>
                </div>
            </div>
        `;
        productListElement.appendChild(li);
    });
}

// Filter products based on category
function filterProducts(category) {
    const filteredProducts = category === 'all' 
        ? products 
        : products.filter(product => product.category === category);
    renderProducts(filteredProducts);
}

// Initialize the product view with all products and set the 'All' button active
function initializeProductView() {
    filterButtons[0].classList.add('active'); // Set the first button (All) as active
    renderProducts(products); // Render all products initially
}

// Call the initialize function when the page loads
document.addEventListener('DOMContentLoaded', () => {
    initializeProductView(); // Initialize product view
    // Add event listeners to filter buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            filterProducts(button.dataset.category);
        });
    });

    // Search functionality
    searchInput.addEventListener("keyup", function () {
        const query = searchInput.value.toLowerCase();
        const activeCategory = document.querySelector('.filter-btn.active').dataset.category;
        const filteredProducts = products.filter(product => 
            (activeCategory === 'all' || product.category === activeCategory) &&
            (product.sku.toLowerCase ().includes(query) || product.name.toLowerCase().includes(query))
        );
        renderProducts(filteredProducts);
    });
});

// Add to stock function
function addToStock(sku) {
    const qtyInput = document.getElementById(`qty-${sku}`);
    const quantity = parseInt(qtyInput.value) || 1;
    const product = products.find(p => p.sku === sku);
    
    product.qty += quantity; // Increase stock
    alert(`Added ${quantity} of ${sku} to stock! Current stock: ${product.qty}`);
    renderProducts(products); // Re-render products to update the stock display
}

// Remove from stock function
function removeFromStock(sku) {
    const qtyInput = document.getElementById(`qty-${sku}`);
    const quantity = parseInt(qtyInput.value) || 1;
    const product = products.find(p => p.sku === sku);
    
    if (quantity > product.qty) {
        alert(`Cannot remove more than current stock (${product.qty}).`);
        return;
    }

    product.qty -= quantity; // Decrease stock
    alert(`Removed ${quantity} of ${sku} from stock! Current stock: ${product.qty}`);
    renderProducts(products); // Re-render products to update the stock display
}

// Update price function
function updatePrice(sku) {
    const priceInput = document.getElementById(`update-price-${sku}`);
    const newPrice = parseFloat(priceInput.value);
    const product = products.find(p => p.sku === sku);
    
    if (!isNaN(newPrice) && newPrice > 0) {
        product.price = newPrice; // Update product price
        alert(`Updated price of ${product.name} to ₱${newPrice.toFixed(2)}`);
        renderProducts(products); // Re-render products to reflect the new price
    } else {
        alert("Please enter a valid price.");
    }
}

// Search functionality
searchInput.addEventListener('input', function() {
    const filter = searchInput.value.toLowerCase();
    const items = productListElement.getElementsByTagName("li");

    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const productName = item.querySelector(".product-info h3").innerText.toLowerCase();
        const productSKU = item.querySelector(".qty-container input").id.replace('qty-', '').toLowerCase();

        if (productName.includes(filter) || productSKU.includes(filter)) {
            item.style.display = "";
        } else {
            item.style.display = "none";
        }
    }
});

// Initialize
renderProducts();

document.addEventListener('DOMContentLoaded', function() {
    const productGrid = document.querySelector('.product-grid');
    const searchInput = document.querySelector('#searchInput');
    const addProductBtn = document.querySelector('#addProductBtn');

    // Sample product data (replace with your actual data)
    const products = [
        { id: 1, name: "Coffee", price: 2.50, image: "coffee.jpg" },
        { id: 2, name: "Tea", price: 2.00, image: "tea.jpg" },
        { id: 3, name: "Croissant", price: 3.00, image: "croissant.jpg" },
        // Add more products as needed
    ];

    function renderProducts(productsToRender) {
        productGrid.innerHTML = '';
        productsToRender.forEach(product => {
            const productElement = document.createElement('div');
            productElement.classList.add('product-item');
            productElement.innerHTML = `
                <img src="${product.image}" alt="${product.name}">
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p>$${product.price.toFixed(2)}</p>
                </div>
                <button onclick="editProduct(${product.id})">Edit</button>
            `;
            productGrid.appendChild(productElement);
        });
    }

    // Initial render
    renderProducts(products);

    // Background effects
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute('class', 'halloween-svg');
    svg.innerHTML = '<g class="halloween -svg-group"><circle cx="50" cy="50" r="40" fill="orange" /><text x="50%" y="50%" text-anchor="middle" stroke="#51c5cf" stroke-width="1px" dy=".3em">🎃</text></g>';
    document.body.appendChild(svg);
}); 

