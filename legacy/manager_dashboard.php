<?php
// Database connection
$servername = "localhost";
$username = "root"; // Default MySQL username
$password = ""; // Default MySQL password (no password for localhost)
$dbname = "cafe_pos";

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Fetch categories for filter buttons
$categories_query = "SELECT * FROM categories";
$categories_result = $conn->query($categories_query);

// Fetch products based on selected category
$selected_category = isset($_GET['category']) ? $_GET['category'] : 'all';
$search_query = isset($_GET['search']) ? $_GET['search'] : '';

$where_clause = "";
if ($selected_category !== 'all') {
    $category_id_query = "SELECT category_id FROM categories WHERE category_name = '$selected_category'";
    $category_id_result = $conn->query($category_id_query);
    if ($category_id_result->num_rows > 0) {
        $category_row = $category_id_result->fetch_assoc();
        $where_clause = "WHERE category_id = " . $category_row['category_id'];
    }
}

if ($search_query) {
    $where_clause .= $where_clause ? " AND (product_name LIKE '%$search_query%' OR sku LIKE '%$search_query%')" : " WHERE product_name LIKE '%$search_query%' OR sku LIKE '%$search_query%'";
}

$products_query = "SELECT * FROM products $where_clause"; // Updated to include where clause
$products_result = $conn->query($products_query);

// Process stock or price updates
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (isset($_POST['update_stock'])) {
        $product_id = $_POST['product_id'];
        $new_stock = $_POST['new_stock'];
        
        // Update stock in the database
        $update_stock_query = "UPDATE products SET stock_quantity = $new_stock WHERE product_id = $product_id";
        $conn->query($update_stock_query);
    }

    if (isset($_POST['update_price'])) {
        $product_id = $_POST['product_id'];
        $new_price = $_POST['new_price'];
        
        // Update price in the database
        $update_price_query = "UPDATE products SET price = $new_price WHERE product_id = $product_id";
        $conn->query($update_price_query);
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Manager Dashboard</title>
    <link rel="stylesheet" href="manager_dashboard.css">
    <style>
        /* Button Styling */
        .product-actions button {
            width: 100%;
            padding: 12px 15px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            transition: all 0.3s ease;
        }

        /* Update Stock Button */
        .product-actions button[name="update_stock"] {
            background-color: #8b0000; /* Dark red */
            color: white;
        }

        .product-actions button[name="update_stock"]:hover {
            background-color: #ff4d4d; /* Lighter red on hover */
            transform: translateY(-2px);
        }

        /* Update Price Button */
        .product-actions button[name="update_price"] {
            background-color: #333; /* Dark gray */
            color: white;
        }

        .product-actions button[name="update_price"]:hover {
            background-color: #cc0000; /* Lighter red on hover */
            transform: translateY(-2px);
        }
    </style>
</head>
<body>
<div class="dashboard-container">
    <header>
        <h1>Manager Dashboard</h1>
        <button class="logout-btn" onclick="logout()">Logout</button>
    </header>
    
    <div class="main-content">
        <div class="filter-container">
            <button class="filter-btn active" data-category="all">All</button>
            <?php while ($category = $categories_result->fetch_assoc()): ?>
                <button class="filter-btn" data-category="<?php echo $category['category_name']; ?>">
 <?php echo $category['category_name']; ?>
                </button>
            <?php endwhile; ?>
        </div>

        <div class="search-container">
            <input type="text" id="search-input" placeholder="Search by SKU or product name">
        </div>

        <div class="products-container">
            <h2>Available Products</h2>
            <ul id="product-list" class="product-grid">
                <?php while ($product = $products_result->fetch_assoc()): ?>
                    <li class="product-item">
                        <div class="product-info">
                            <h3><?php echo $product['product_name']; ?></h3>
                            <p>₱<?php echo number_format($product['price'], 2); ?></p>
                            <p>Stock: <?php echo $product['stock_quantity']; ?> units</p>
                        </div>
                        <div class="product-actions">
                            <form method="post">
                                <input type="hidden" name="product_id" value="<?php echo $product['product_id']; ?>">
                                <input type="number" name="new_stock" value="<?php echo $product['stock_quantity']; ?>" min="0" required>
                                <button type="submit" name="update_stock">Update Stock</button>
                            </form>
                            <form method="post">
                                <input type="hidden" name="product_id" value="<?php echo $product['product_id']; ?>">
                                <input type="number" name="new_price" value="<?php echo $product['price']; ?>" step="0.01" min="0" required>
                                <button type="submit" name="update_price">Update Price</button>
                            </form>
                        </div>
                    </li>
                <?php endwhile; ?>
            </ul>
        </div>
    </div>
</div>
<script>
function logout() {
    window.location.href = "login.html"; // Redirect to logout.php to destroy session
}

// Event listener for logout button
const logoutBtn = document.querySelector('.logout-btn');
logoutBtn.addEventListener('click', function (event) {
    event.preventDefault(); // Prevent default link behavior
    logout(); // Call logout function
});
</script>
</body>
</html>