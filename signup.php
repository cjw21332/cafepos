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

    // Check if the form is submitted
    if ($_SERVER['REQUEST_METHOD'] == 'POST') {
        $username = trim($_POST['username'] ?? '');
        $first_name = trim($_POST['first_name'] ?? '');
        $last_name = trim($_POST['last_name'] ?? '');
        $role = trim($_POST['role'] ?? '');
        $password = $_POST['password'] ?? '';

        // Server-side validation (mirrors auth.js)
        $validRole = in_array($role, ['cashier', 'manager'], true);
        $validPw = preg_match('/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$/', $password);
        if (trim($username) === '' || strlen($username) > 50 || trim($first_name) === '' || trim($last_name) === '' || !$validRole || !$validPw) {
            header("Location: signup.html?error=input");
            exit();
        }
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM users WHERE username = ?");
        $stmt->execute([$username]);
        if ($stmt->fetchColumn()) {
            header("Location: signup.html?error=taken");
            exit();
        }

        // Prepare the SQL statement to insert the new user
        $stmt = $pdo->prepare("INSERT INTO users (username, first_name, last_name, role, password) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$username, $first_name, $last_name, $role, $password]);

        header("Location: login.html?registered=1&u=" . urlencode($username));
        exit();
    }
} catch (PDOException $e) {
    error_log("cafepos signup: " . $e->getMessage());
    header("Location: signup.html?error=server");
    exit();
}
?>
