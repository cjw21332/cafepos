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

// Initialize order array
let order = [];

// Elements
const productListElement = document.getElementById("product-list");
const orderSummaryElement = document.getElementById("order-summary");
const totalPriceElement = document.createElement("div");
const checkoutButton = document.getElementById("checkout-btn");
const paymentModal = document.getElementById("payment-modal");
const closeModalButton = document.querySelector(".close-btn");
const amountPaidInput = document.getElementById("amount-paid");
const showReceiptButton = document.getElementById("show-receipt-btn");
const paymentReceiptElement = document.getElementById("payment-receipt");
const printReceiptButton = document.getElementById("print-receipt-btn");
const searchInput = document.getElementById("search-input");
const paymentMethodSelect = document.getElementById("payment-method");
const cashPaymentDiv = document.getElementById("cash-payment");
const onlinePaymentDiv = document.getElementById("online-payment");
const cardPaymentDiv = document.getElementById("card-payment");
const onlineProviderSelect = document.getElementById("online-provider");
const cardNumberInput = document.getElementById("card-number");
const cardExpiryInput = document.getElementById("card-expiry");
const cardCvcInput = document.getElementById("card-cvc");
const processPaymentBtn = document.getElementById("process-payment-btn");

// Append total price element to order summary
totalPriceElement.className = "total-price";
orderSummaryElement.appendChild(totalPriceElement);

function renderProducts(filteredProducts = products) {
    productListElement.innerHTML = ''; // Clear the product list before rendering
    filteredProducts.forEach(product => {
        const li = document.createElement("li");
        li.className = "product-item";
        li.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>₱${product.price.toFixed(2)}</p>
                <div class="qty-container">
                    <input type="number" id="qty-${product.sku}" value="1" min="1" max="${product.qty}">
                    <button onclick="addToOrder('${product.sku}')">Add to Order</button>
                    <button onclick="removeFromOrder('${product.sku}')">Remove from Order</button>
                </div>
            </div>
        `;
        productListElement.appendChild(li);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderProducts(); // Render all products on page load
});

function logout() {
    window.location.href = "login.html"; // Redirect to logout.php to destroy session
}

// Event listener for logout button
const logoutBtn = document.querySelector('.logout-btn');
logoutBtn.addEventListener('click', function (event) {
    event.preventDefault(); // Prevent default link behavior
    logout(); // Call logout function
});

function updateOrderSummary() {
    const orderSummaryElement = document.getElementById("order-summary");
    const orderDetailsElement = document.getElementById("order-details");
    const checkoutButton = document.getElementById("checkout-btn");
    
    orderSummaryElement.innerHTML = ''; // Clear the current summary
    
    if (order.length === 0) {
        orderDetailsElement.style.display = 'none';
        checkoutButton.disabled = true;
        orderSummaryElement.innerHTML = '<div class="empty-order">No items in order</div>';
        return;
    }

    order.forEach(item => {
        const orderItem = document.createElement("div");
        orderItem.className = "order-item";
        const displayedPrice = item.discountedPrice ? item.discountedPrice : item.price; // Use discounted price if available

        orderItem.innerHTML = `
            <div class="order-item-details">
                <span class="order-item-name">${item.name}</span>
                <span class="order-item-quantity">x${item.quantity}</span>
                <span class="order-item-price">₱${(displayedPrice * item.quantity).toFixed(2)}</span> <!-- Update total price based on quantity -->
            </div>
            <div class="qty-discount-container">
                <input type="number" id="qty-${item.sku}" value="${item.quantity}" min="1" max="${item.qty}" onchange="updateQuantity('${item.sku}')">
                <select id="discount-${item.sku}" onchange="updateDiscount('${item.sku}')">
                    <option value="0" ${item.discountedPrice ? (item.discountedPrice === item.price ? 'selected' : '') : 'selected'}>No Discount (0%)</option>
                    <option value="20" ${item.discountedPrice && item.discountedPrice < item.price ? 'selected' : ''}>Discount (20%)</option>
                </select>
            </div>
        `;
        orderSummaryElement.appendChild(orderItem);
    });

    // Calculate and display subtotal
    const subtotal = order.reduce((total, item) => {
        const itemTotal = (item.discountedPrice ? item.discountedPrice : item.price) * item.quantity; // Use discounted price if available
        return total + itemTotal;
    }, 0);
    document.getElementById("subtotal-amount").textContent = `₱${subtotal.toFixed(2)}`;
    
    // Show order details and enable checkout
    orderDetailsElement.style.display = 'block';
    checkoutButton.disabled = false;
}

// Add to order function (update existing function)
function addToOrder(sku) {
    const product = products.find(p => p.sku === sku);
    const qtyInput = document.getElementById(`qty-${sku}`);
    const quantity = parseInt(qtyInput.value) || 1; // Get the quantity from input
    const item = order.find(i => i.sku === sku);

    if (item) {
        item.quantity += quantity; // Increase existing item's quantity
    } else {
        order.push({ ...product, quantity }); // Add new item to the order
    }

    updateOrderSummary(); // Update the order summary
    showNotification(`Added ${quantity} ${product.name} to order`); // Optional notification
}

// Remove from order function (update existing function)
function removeFromOrder(sku) {
    const product = products.find(p => p.sku === sku);
    const qtyInput = document.getElementById(`qty-${sku}`);
    const quantity = parseInt(qtyInput.value) || 1;
    const item = order.find(i => i.sku === sku);

    if (item) {
        if (item.quantity > quantity) {
            item.quantity -= quantity;
        } else {
            order = order.filter(i => i.sku !== sku);
        }
        updateOrderSummary();
        showNotification(`Removed ${quantity} ${product.name} from order`);
    }
}

// Optional: Add a notification function
function showNotification(message) {
    // You can implement a notification system here
    console.log(message); // For now, just log to console
}

// Initialize order summary
document.addEventListener('DOMContentLoaded', () => {
    updateOrderSummary();
});

// Event listeners for modal
checkoutButton.onclick = function() {
    paymentModal.style.display = "block";
};

closeModalButton.onclick = function() {
    paymentModal.style.display = "none";
};

showReceiptButton.onclick = function() {
    const subtotal = order.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const vat = subtotal * 0.12;
    const grandTotal = subtotal + vat;
    const amountPaid = parseFloat(amountPaidInput.value);

    if (amountPaid < grandTotal) {
        alert("Amount paid must be at least equal to the grand total.");
        return;
    }

    const cashierName = "Cashier Name";
    const currentDate = new Date();
    const orderNumber = Math.floor(Math.random() * 10000);
    const orderTime = currentDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    paymentReceiptElement.innerHTML = `
        <div class="receipt">
            <h1>CAFE</h1>
            <div class="receipt-user">
                User: ${cashierName}
            </div>
            <div class="receipt-date">
                Date: ${currentDate.toLocaleDateString()}
            </div>
            <div class="receipt-order-info">
                <span>Order #: ${orderNumber}</span>
                <span>Time: ${orderTime}</span>
            </div>
            <div class="receipt-items">
                ${order.map(item => `
                    <div class="receipt-item">
                        <span>${item.name}</span>
                        <span>${item.quantity}</span>
                        <span>₱${(item.price).toFixed(2)}</span>
                        <span>₱${(item.price * item.quantity).toFixed(2)}</span>
                    </div>`).join('')}
            </div>
            <div class="receipt-total">
                <span>Subtotal:</span>
                <span>₱${subtotal.toFixed(2)}</span>
            </div>
            <div class="receipt-total">
                <span>VAT (12%):</span>
                <span>₱${vat.toFixed(2)}</span>
            </div>
            <div class="receipt-total">
                <span>Total:</span>
                <span>₱${grandTotal.toFixed(2)}</span>
            </div>
            <div class="receipt-total">
                <span>Amount Paid:</span>
                <span>₱${amountPaid.toFixed(2)}</span>
            </div>
            <div class="receipt-total">
                <span>Change:</span>
                <span>₱${(amountPaid - grandTotal).toFixed(2)}</span>
            </div>
        </div>
    `;
    printReceiptButton.style.display = "block";
};

// Print receipt function
printReceiptButton.onclick = function() {
    window.print();
};

// Search functionality
searchInput.addEventListener("keyup", () => {
    const activeCategoryButton = document.querySelector('.filter-btn.active');
    const category = activeCategoryButton ? activeCategoryButton.dataset.category : 'all';
    filterProducts(category);
});

// Initial render
renderProducts();

document.addEventListener('DOMContentLoaded', function() {
    const svg = document.querySelector('.halloween-svg');
    const symbolsGroup = svg.querySelector('.halloween-symbols');

    function createRandomSymbol() {
        const randomType = Math.random() > 0.5 ? 'star' : 'bat';
        const element = document.createElementNS("http://www.w3.org/2000/svg", 
            randomType === 'star' ? 'circle' : 'path');
        
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        
        if (randomType === 'star') {
            element.setAttribute('cx', x);
            element.setAttribute('cy', y);
            element.setAttribute('r', Math.random() * 2 + 1);
            element.setAttribute('fill', '#ff4d4d');
            element.classList.add('star');
        } else {
            element.setAttribute('d', `M${x},${y} l5,-5 l5,5 l-5,-5 l5,-5`);
            element.setAttribute('fill', '#ff4d4d');
            element.classList.add('bat');
        }
        
        symbolsGroup.appendChild(element);
        
        // Remove the element after animation
        setTimeout(() => {
            if (symbolsGroup.contains(element)) {
                symbolsGroup.removeChild(element);
            }
        }, 8000);
    }

    // Create new symbols periodically
    setInterval(createRandomSymbol, 1000);

    // Create initial batch of symbols
    for (let i = 0; i < 10; i++) {
        createRandomSymbol();
    }
});

// Add category property to each product
products.forEach(product => {
    if (['Burger', 'Pizza', 'Pasta', 'Chicken Sandwich', 'Taco', 'Wrap', 'Hot Dog'].includes(product.name)) {
        product.category = 'main';
    } else if (['Fries', 'Salad', 'Nachos'].includes(product.name)) {
        product.category = 'sides';
    } else if (['Coffee', 'Soda', 'Milkshake', 'Smoothie'].includes(product.name)) {
        product.category = 'beverages';
    } else if (['Ice Cream', 'Donut', 'Muffin', 'Pancakes'].includes(product.name)) {
        product.category = 'desserts';
    } else if (['Croissant', 'Bagel'].includes(product.name)) {
        product.category = 'bakery';
    }
});

const filterButtons = document.querySelectorAll('.filter-btn');
    // Event listeners for filter buttons
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        filterProducts(button.dataset.category);
    });
});

// Filter products based on category
function filterProducts(category) {
    const query = searchInput.value.toLowerCase();
    const filteredProducts = products.filter(product =>
        (category === 'all' || product.category === category) &&
        (product.sku.toLowerCase().includes(query) || product.name.toLowerCase().includes(query))
    );
    renderProducts(filteredProducts);
}

// Add event listeners to filter buttons
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        filterProducts(button.dataset.category);
    });
});

// Modify the existing search functionality to work with filters
searchInput.addEventListener("keyup", function () {
    const query = searchInput.value.toLowerCase();
    const activeCategory = document.querySelector('.filter-btn.active').dataset.category;
    const filteredProducts = products.filter(product => 
        (activeCategory === 'all' || product.category === activeCategory) &&
        (product.sku.toLowerCase().includes(query) || product.name.toLowerCase().includes(query))
    );
    renderProducts(filteredProducts);
});

// Call this function to initialize the view with all products and 'All' button active
function initializeProductView() {
    filterButtons[0].classList.add('active'); // Set the first button (All) as active
    renderProducts(products); // Render all products initially
}

// Call the initialize function when the page loads
document.addEventListener('DOMContentLoaded', initializeProductView);

// Add this function to handle payment method change
paymentMethodSelect.addEventListener('change', function() {
    cashPaymentDiv.style.display = 'none';
    onlinePaymentDiv.style.display = 'none';
    cardPaymentDiv.style.display = 'none';

    switch(this.value) {
        case 'cash':
            cashPaymentDiv.style.display = 'block';
            break;
        case 'online':
            onlinePaymentDiv.style.display = 'block';
            break;
        case 'card':
            cardPaymentDiv.style.display = 'block';
            break;
    }
});

// Add this function to handle online payment provider change
onlineProviderSelect.addEventListener('change', function() {
    // In a real application, you would call an API to get the QR code
    // For this example, we'll just use a placeholder image
    qrCodeContainer.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${this.value}_payment" alt="${this.value} QR Code">`;
});

// Add this function to handle card number input
cardNumberInput.addEventListener('input', function() {
    // Basic card type detection based on first digit
    const firstDigit = this.value.charAt(0);
    let cardType = 'Unknown';
    if (firstDigit === '4') cardType = 'Visa';
    else if (firstDigit === '5') cardType = 'MasterCard';
    else if (firstDigit === '3') cardType = 'American Express';
    console.log('Card Type:', cardType);
});

// Modify the existing showReceiptButton.onclick function
showReceiptButton.onclick = function() {
    // ... (keep existing code)

    const paymentMethod = paymentMethodSelect.value;
    let paymentDetails = '';
    let transactionNo = '';

    if (paymentMethod === 'cash') {
        paymentDetails = `Cash Payment: ₱${amountPaid.toFixed(2)}`;
    } else if (paymentMethod === 'online') {
        const provider = onlineProviderSelect.value;
        transactionNo = generateTransactionNo();
        paymentDetails = `${provider.toUpperCase()} Payment\nTransaction No: ${transactionNo}`;
    } else if (paymentMethod === 'card') {
        const cardNumber = cardNumberInput.value;
        const cardType = getCardType(cardNumber);
        transactionNo = generateTransactionNo();
        paymentDetails = `${cardType} Card Payment\nCard Number: **** **** **** ${cardNumber.slice(-4)}\nTransaction No: ${transactionNo}`;
    }

    // Add payment details to the receipt
    paymentReceiptElement.innerHTML += `
        <div class="receipt-payment-details">
            <h3>Payment Details</h3>
            <pre>${paymentDetails}</pre>
        </div>
    `;

    printReceiptButton.style.display = "block";
};

// Add these utility functions
function generateTransactionNo() {
    return 'TXN' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

function getCardType(cardNumber) {
    const firstDigit = cardNumber.charAt(0);
    if (firstDigit === '4') return 'Visa';
    if (firstDigit === '5') return 'MasterCard';
    if (firstDigit === '3') return 'American Express';
    return 'Unknown';
}

// Modify the existing checkout button onclick function
checkoutButton.onclick = function() {
    paymentModal.style.display = "block";
    // Reset payment method to cash
    paymentMethodSelect.value = 'cash';
    cashPaymentDiv.style.display = 'block';
    onlinePaymentDiv.style.display = 'none';
    cardPaymentDiv.style.display = 'none';
};

// Process payment button functionality
processPaymentBtn.onclick = function() {
    const paymentMethod = paymentMethodSelect.value;
    let paymentSuccessful = false;
    const subtotal = order.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const vat = subtotal * 0.12;
    const grandTotal = subtotal + vat;
    const amountPaid = parseFloat(amountPaidInput.value);

    if (paymentMethod === 'cash') {
        if (amountPaid >= grandTotal) {
            paymentSuccessful = true;
        } else {
            alert("Insufficient payment amount. Please enter a valid amount.");
        }
    } else if (paymentMethod === 'online') {
        const provider = onlineProviderSelect.value;
        if (provider) {
            paymentSuccessful = true; // Assume payment is successful after provider selection
        } else {
            alert("Please select an online payment provider.");
        }
    } else if (paymentMethod === 'card') {
        const cardNumber = cardNumberInput.value;
        const cardExpiry = cardExpiryInput.value;
        const cardCvc = cardCvcInput.value;

        if (validateCardDetails(cardNumber, cardExpiry, cardCvc)) {
            paymentSuccessful = true;
        } else {
            alert("Invalid card details. Please check your information.");
        }
    }

    if (paymentSuccessful) {
        // Show receipt section and generate receipt
        generateReceipt(subtotal, vat, grandTotal, amountPaid);
        paymentReceiptElement.style.display = 'block'; // Show receipt section
        printReceiptButton.style.display = "block"; // Show print button
    }
};

// Function to validate card details
function validateCardDetails(cardNumber, expiry, cvc) {
    const isValidCardNumber = /^\d{16}$/.test(cardNumber);
    const isValidExpiry = /^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry);
    const isValidCvc = /^\d{3,4}$/.test(cvc);
    return isValidCardNumber && isValidExpiry && isValidCvc;
}

// Function to generate receipt
function generateReceipt(subtotal, vat, grandTotal, amountPaid) {
    const cashierName = "Cashier Name"; // Replace with actual cashier name if available
    const currentDate = new Date();
    const orderNumber = Math.floor(Math.random() * 10000);
    const orderTime = currentDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    paymentReceiptElement.innerHTML = `
        <div class="receipt">
            <h1>CAFE</h1>
            <div class="receipt-user">:User  ${cashierName}</div>
            <div class="receipt-date">Date: ${currentDate.toLocaleDateString()}</div>
            <div class="receipt-order-info">
                <span>Order #: ${orderNumber}</span>
                <span>Time: ${orderTime}</span>
            </div>
            <div class="receipt-items">
                ${order.map(item => `
                    <div class="receipt-item">
                        <span>${item.name}</span>
                        <span>${item.quantity}</span>
                        <span>₱${(item.price).toFixed(2)}</span>
                        <span>₱${(item.price * item.quantity).toFixed(2)}</span>
                    </div>`).join('')}
            </div>
            <div class="receipt-total"><span>Total:</span><span>₱${grandTotal.toFixed(2)}</span></div>
            <div class="receipt-paid"><span>Amount Paid:</span><span>₱${amountPaid.toFixed(2)}</span></div>
            <div class="receipt-change"><span>Change:</span><span>₱${(amountPaid - grandTotal).toFixed(2)}</span></div>
        </div>
    `;
}

// Print receipt functionality
printReceiptButton.onclick = function() {
    window.print();
};

function updateQuantity(sku) {
    const qtyInput = document.getElementById(`qty-${sku}`);
    const newQuantity = parseInt(qtyInput.value) || 1; // Get the new quantity, default to 1 if invalid
    const item = order.find(i => i.sku === sku);

    if (item) {
        item.quantity = newQuantity; // Update the item's quantity
    }

    updateOrderSummary(); // Recalculate and update the order summary
}

function updateDiscount(sku) {
    const item = order.find(i => i.sku === sku);
    const discountSelect = document.getElementById(`discount-${sku}`);
    const discountPercentage = parseFloat(discountSelect.value) || 0; // Get discount percentage

    // Update the item's price based on the selected discount
    if (item) {
        if (discountPercentage === 20) {
            item.discountedPrice = item.price * (1 - discountPercentage / 100); // Apply discount
        } else {
            item.discountedPrice = item.price; // Revert to original price
        }
    }

    // Update the selected value of the discount dropdown
    discountSelect.value = discountPercentage;

    updateOrderSummary(); // Recalculate subtotal whenever discount is updated
}