<?php
// Database connection
$conn = new mysqli("localhost", "username", "password", "database_name");

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Handle actions
if (isset($_POST['action'])) {
    switch ($_POST['action']) {
        case 'update_price':
            $sku = $_POST['sku'];
            $newPrice = floatval($_POST['new_price']);
            $sql = "UPDATE products SET price = ? WHERE sku = ?";
            $stmt = $conn->prepare($sql);
            $stmt->bind_param("ds", $newPrice, $sku);
            if ($stmt->execute()) {
                echo json_encode(['status' => 'success']);
            } else {
                echo json_encode(['status' => 'error']);
            }
            $stmt->close();
            break;

        case 'add_to_stock':
            $sku = $_POST['sku'];
            $quantity = intval($_POST['quantity']);
            $sql = "UPDATE products SET stock = stock + ? WHERE sku = ?";
            $stmt = $conn->prepare($sql);
            $stmt->bind_param("is", $quantity, $sku);
            if ($stmt->execute()) {
                echo json_encode(['status' => 'success']);
            } else {
                echo json_encode(['status' => 'error']);
            }
            $stmt->close();
            break;

        case 'remove_from_stock':
            $sku = $_POST['sku'];
            $quantity = intval($_POST['quantity']);
            $sql = "UPDATE products SET stock = GREATEST(stock - ?, 0) WHERE sku = ?";
            $stmt = $conn->prepare($sql);
            $stmt->bind_param("is", $quantity, $sku);
            if ($stmt->execute()) {
                echo json_encode(['status' => 'success']);
            } else {
                echo json_encode(['status' => 'error']);
            }
            $stmt->close();
            break;
    }
}

$conn->close();
?>