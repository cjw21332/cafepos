<?php
session_start();

// Database connection
$host = 'localhost'; // Your MySQL host
$dbname = 'cafe_pos'; // Your database name
$username = 'root'; // Database username
$password = ''; // Database password

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Insert pre-made accounts if they don't exist
    $users = [
        ['username' => 'Manager', 'first_name' => 'Manager', 'last_name' => '', 'role' => 'manager', 'password' => 'Manager123!'],
        ['username' => 'Cashier', 'first_name' => 'Cashier', 'last_name' => '', 'role' => 'cashier', 'password' => 'Cashier123!'],
    ];

    foreach ($users as $user) {
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM users WHERE username = ?");
        $stmt->execute([$user['username']]);
        $exists = $stmt->fetchColumn();

        if (!$exists) {
            $stmt = $pdo->prepare("INSERT INTO users (username, first_name, last_name, role, password) VALUES (?, ?, ?, ?, ?)");
            $stmt->execute([$user['username'], $user['first_name'], $user['last_name'], $user['role'], $user['password']]);
        }
    }

    // Login verification
    if ($_SERVER['REQUEST_METHOD'] == 'POST') {
        $username = trim($_POST['username'] ?? '');
        $password = $_POST['password'] ?? '';

        // Prepare the SQL statement to fetch the user
        $stmt = $pdo->prepare("SELECT password, role FROM users WHERE username = ?");
        $stmt->execute([$username]);
        $user = $stmt->fetch();

        // Verify the password
        if ($user && $user['password'] == $password) {
            $_SESSION['role'] = $user['role'];

            // Redirect based on role
            if ($user['role'] == 'manager') {
                header("Location: manager_dashboard.html");
            } elseif ($user['role'] == 'cashier') {
                header("Location: cashier_dashboard.html");
            }
            exit();
        } else {
            header("Location: login.html?error=invalid&u=" . urlencode($username));
            exit();
        }
    }
} catch (PDOException $e) {
    error_log("cafepos login: " . $e->getMessage());
    header("Location: login.html?error=server");
    exit();
}
?>
