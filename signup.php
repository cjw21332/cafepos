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
        $username = $_POST['username'];
        $first_name = $_POST['first_name'];
        $last_name = $_POST['last_name'];
        $role = $_POST['role'];
        $password = $_POST['password'];

        // Prepare the SQL statement to insert the new user
        $stmt = $pdo->prepare("INSERT INTO users (username, first_name, last_name, role, password) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$username, $first_name, $last_name, $role, $password]);

        echo "<p>Account created successfully. <a href='login.html'>Login here</a></p>";
    }
} catch (PDOException $e) {
    echo "Connection failed: " . $e->getMessage();
}
?>
