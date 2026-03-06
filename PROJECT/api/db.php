<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

$host = "localhost";
$user = "root";
$pass = "";
$dbname = "library_db";

try {
    // First connect without dbname to create it if it doesn't exist
    $pdo = new PDO("mysql:host=$host", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Create database if not exists
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `$dbname`");
    $pdo->exec("USE `$dbname`");

    // Check if tables exist, if not, we could execute schema.sql here, but for simplicity we rely on manual import or we add table creation here.
    // To make it seamless:
    $pdo->exec("CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        fullname VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('User', 'Admin') NOT NULL DEFAULT 'User',
        student_id VARCHAR(50) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");

    // Auto-add column to existing DB if missing
    try {
        $pdo->query("SELECT student_id FROM users LIMIT 1");
    }
    catch (PDOException $e) {
        $pdo->exec("ALTER TABLE users ADD COLUMN student_id VARCHAR(50) NULL AFTER role");
    }

    $pdo->exec("CREATE TABLE IF NOT EXISTS books (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        author VARCHAR(255) NOT NULL,
        category VARCHAR(255) NOT NULL,
        status ENUM('Available', 'Borrowed') NOT NULL DEFAULT 'Available',
        cover_image LONGTEXT,
        added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");

    $pdo->exec("CREATE TABLE IF NOT EXISTS transactions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        book_id INT NOT NULL,
        user_id INT NOT NULL,
        borrow_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        return_date TIMESTAMP NULL,
        status ENUM('Borrowed', 'Returned') NOT NULL DEFAULT 'Borrowed',
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )");

    // Insert default admin if users table is empty
    $stmt = $pdo->query("SELECT COUNT(*) FROM users WHERE email = 'admin@library.com'");
    if ($stmt->fetchColumn() == 0) {
        $pdo->exec("INSERT INTO users (fullname, email, password, role) VALUES ('Admin', 'admin@library.com', 'admin123', 'Admin')");
    }

}
catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Connection failed: " . $e->getMessage()]);
    exit();
}
?>
