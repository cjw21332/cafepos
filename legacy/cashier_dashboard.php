<?php
// Database connection
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "cafe_pos";

$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Deduct stock if a checkout request is made
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['cartItems'])) {
    $cartItems = json_decode($_POST['cartItems'], true);
    $errors = [];

    foreach ($cartItems as $item) {
        $sku = $item['sku'];
        $quantity = $item['quantity'];

        // Prepare the stock update query
        $sql = "UPDATE products SET stock_quantity = stock_quantity - ? WHERE sku = ? AND stock_quantity >= ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("isi", $quantity, $sku, $quantity);

        // Execute and check if the stock update was successful
        if (!$stmt->execute() || $stmt->affected_rows === 0) {
            $errors[] = "Failed to update stock for SKU: $sku";
        }
    }

    $stmt->close();

    // Return JSON response for AJAX
    header('Content-Type: application/json');
    echo json_encode(['success' => empty($errors), 'errors' => $errors]);
    exit();
}

// Search and category filter functionality
$search_query = isset($_GET['search']) ? $_GET['search'] : '';
$category = isset($_GET['category']) ? $_GET['category'] : 'all';
$sql = "SELECT * FROM products";

if ($category != 'all') {
    $sql .= " WHERE category = '$category'";
}
if (!empty($search_query)) {
    $search_query = "%" . $search_query . "%";
    if ($category != 'all') {
        $sql .= " AND (sku LIKE ? OR product_name LIKE ?)";
    } else {
        $sql .= " WHERE (sku LIKE ? OR product_name LIKE ?)";
    }
}
$sql .= " ORDER BY sku ASC";
$stmt = $conn->prepare($sql);
if (!empty($search_query)) {
    $stmt->bind_param("ss", $search_query, $search_query);
}
$stmt->execute();
$result = $stmt->get_result();
$products = [];
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $products[] = $row;
    }
}
$stmt->close();
$conn->close();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cashier Dashboard</title>
    <link rel="stylesheet" href="cashier_dashboard.css">
</head>
<body>
    <div class="dashboard-container">
    <header>
    <h1>Manager Dashboard</h1>
    <button class="logout-btn" onclick="logout()">Logout</button>
</header>

        <div class="main-content">
            <div class="left-content">
                <div class="search-container">
                    <form method="get" action="">
                        <input type="text" name="search" id="search-input" placeholder="Search by SKU or product name" value="<?php echo htmlspecialchars($search_query); ?>">
                        <button type="submit">Search</button>
                    </form>
                </div>
    
                <div class="products-container">
                    <h2>Available Products</h2>
                    <ul id="product-list" class="product-grid">
                        <?php foreach ($products as $product): ?>
                            <li class="product-item">
                                <div class="product-info">
                                    <h3><?php echo $product['product_name']; ?></h3>
                                    <p>₱<?php echo number_format($product['price'], 2); ?></p>
                                    <p><strong>Stock Available: </strong><span><?php echo $product['stock_quantity']; ?></span></p>
                                    <div class="qty-container">
                                        <input type="number" id="qty-<?php echo $product['sku']; ?>" value="1" min="1" max="<?php echo $product['stock_quantity']; ?>">
                                        <button onclick="addToCart('<?php echo $product['sku']; ?>', '<?php echo $product['product_name']; ?>', <?php echo $product['price']; ?>)">Add to Cart</button>
                                    </div>
                                </div>
                            </li>
                        <?php endforeach; ?>
                    </ul>
                </div>
            </div>
            <div class="amount-container">
    <label for="amount">Amount Paid:</label>
    <input type="number" id="amount" name="amount" placeholder="Enter amount" />
</div>
            <div class="right-content">
                <div class="order-container">
                    <h2>Cart</h2>
                    <div class="order-list" id="cart-summary"></div>
                    <div class="order-details" id="order-details" style="display: none;">
                        <div class="subtotal-line"></div>
                        <div class="subtotal">
                            <span>Subtotal:</span>
                            <span id="subtotal-amount">₱0.00</span>
                        </div>
                        <div class="vat">
                            <span>VAT (12%):</span>
                            <span id="vat-amount">₱0.00</span>
                        </div>
                        <div class="total">
                            <span>Total:</span>
                            <span id="total-amount">₱0.00</span>
                        </div>
                    </div>
                    <button id="checkout-btn">Checkout</button>
                </div>
            </div>
        </div>
    </div>

<!-- Receipt Modal -->
<div id="receipt-modal" class="modal">
    <div class="modal-content">
        <span class="close-btn" id="close-modal-btn">&times;</span>
        <h2>Receipt</h2>
        
        <div class="receipt-details" id="receipt-details"></div>
        <div class="receipt-summary">
            <p id="receipt-total"></p>
            <p id="receipt-amount-paid"></p> <!-- Amount Paid -->
            <p id="receipt-change"></p> <!-- Change -->
            <p><strong>Date:</strong> <span id="checkout-date"></span></p>
            <button onclick="window.print()">Print Receipt</button>
        </div>
    </div>
</div>



    <?php
// Database connection
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "cafe_pos";

$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Deduct stock if a checkout request is made
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['cartItems'])) {
    $cartItems = json_decode($_POST['cartItems'], true);
    $errors = [];

    foreach ($cartItems as $item) {
        $sku = $item['sku'];
        $quantity = $item['quantity'];

        // Prepare the stock update query
        $sql = "UPDATE products SET stock_quantity = stock_quantity - ? WHERE sku = ? AND stock_quantity >= ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("isi", $quantity, $sku, $quantity);

        // Execute and check if the stock update was successful
        if (!$stmt->execute() || $stmt->affected_rows === 0) {
            $errors[] = "Failed to update stock for SKU: $sku";
        }
    }

    $stmt->close();

    // Return JSON response for AJAX
    header('Content-Type: application/json');
    echo json_encode(['success' => empty($errors), 'errors' => $errors]);
    exit();
}

// Search and category filter functionality
$search_query = isset($_GET['search']) ? $_GET['search'] : '';
$category = isset($_GET['category']) ? $_GET['category'] : 'all';
$sql = "SELECT * FROM products";

if ($category != 'all') {
    $sql .= " WHERE category = '$category'";
}
if (!empty($search_query)) {
    $search_query = "%" . $search_query . "%";
    if ($category != 'all') {
        $sql .= " AND (sku LIKE ? OR product_name LIKE ?)";
    } else {
        $sql .= " WHERE (sku LIKE ? OR product_name LIKE ?)";
    }
}
$sql .= " ORDER BY sku ASC";
$stmt = $conn->prepare($sql);
if (!empty($search_query)) {
    $stmt->bind_param("ss", $search_query, $search_query);
}
$stmt->execute();
$result = $stmt->get_result();
$products = [];
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $products[] = $row;
    }
}
$stmt->close();
$conn->close();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cashier Dashboard</title>
    <link rel="stylesheet" href="cashier_dashboard.css">
</head>
<body>
    <!-- Dashboard content remains unchanged -->

    <script>
        let cartItems = JSON.parse(localStorage.getItem('cart')) || [];

        function addToCart(sku, productName, price) {
            const quantity = parseInt(document.getElementById("qty-" + sku).value);
            if (quantity <= 0 || isNaN(quantity)) {
                alert("Please enter a valid quantity.");
                return;
            }

            const itemTotal = quantity * price;
            const existingItemIndex = cartItems.findIndex(item => item.sku === sku);
            if (existingItemIndex >= 0) {
                cartItems[existingItemIndex].quantity += quantity;
                cartItems[existingItemIndex].total += itemTotal;
            } else {
                cartItems.push({
                    sku: sku,
                    product_name: productName,
                    quantity: quantity,
                    price: price,
                    total: itemTotal
                });
            }

            localStorage.setItem('cart', JSON.stringify(cartItems));
            updateCartSummary();
        }

        function updateCartSummary() {
            let cartSummaryHTML = "";
            let subtotal = 0;

            cartItems.forEach(item => {
                cartSummaryHTML += 
                    <div class="cart-item">
                        <span>${item.sku} - ${item.product_name} (x${item.quantity})</span>
                        <span>₱${item.total.toFixed(2)}</span>
                        <button onclick="removeFromCart('${item.sku}')">Remove</button>
                    </div>
                ;
                subtotal += item.total;
            });

            const vatAmount = subtotal * 0.12;
            const totalAmount = subtotal + vatAmount;

            document.getElementById("cart-summary").innerHTML = cartSummaryHTML;
            document.getElementById("subtotal-amount").textContent = "₱" + subtotal.toFixed(2);
            document.getElementById("vat-amount").textContent = "₱" + vatAmount.toFixed(2);
            document.getElementById("total-amount").textContent = "₱" + totalAmount.toFixed(2);
        }

        document.getElementById("checkout-btn").addEventListener("click", function () {
    const amountPaid = parseFloat(document.getElementById("amount").value);

    if (cartItems.length > 0) {
        let receiptDetails = "<h3>Ordered Products:</h3><ul>";
        cartItems.forEach(item => {
            receiptDetails += `<li>${item.sku} - ${item.product_name} (x${item.quantity}) - ₱${item.total.toFixed(2)}</li>`;
        });
        receiptDetails += `</ul>`;

        const subtotal = cartItems.reduce((acc, item) => acc + item.total, 0);
        const vat = subtotal * 0.12;
        const total = subtotal + vat;

        // Calculate change
        const change = amountPaid - total;

        document.getElementById("receipt-details").innerHTML = receiptDetails;
        document.getElementById("receipt-total").textContent = `Total: ₱${total.toFixed(2)} (Includes VAT)`;

        // Show the amount paid and change
        if (change >= 0) {
            document.getElementById("receipt-amount-paid").textContent = `Amount Paid: ₱${amountPaid.toFixed(2)}`;
            document.getElementById("receipt-change").textContent = `Change: ₱${change.toFixed(2)}`;
        } else {
            alert("Amount paid is less than the total. Please enter a valid amount.");
            return;
        }

        const date = new Date().toLocaleString();
        document.getElementById("checkout-date").textContent = date;

        fetch('', {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                cartItems: JSON.stringify(cartItems)
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert("Stock updated successfully!");
                cartItems = [];
                localStorage.removeItem('cart');
                updateCartSummary();
            } else {
                alert("Error updating stock: " + data.errors.join(', '));
            }
        });

        document.getElementById("receipt-modal").style.display = "block";
    } else {
        alert("No products in cart!");
    }
});


        document.getElementById("close-modal-btn").addEventListener("click", function () {
            document.getElementById("receipt-modal").style.display = "none";
        });

        updateCartSummary();

        function logout() {
            localStorage.removeItem('cart');
            window.location.href = "login.html";
        }
    </script>
</body>
</html>