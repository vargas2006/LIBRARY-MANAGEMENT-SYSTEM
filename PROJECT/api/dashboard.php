<?php
require_once "db.php";

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    try {
        // Total Books
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM books");
        $totalBooks = $stmt->fetch()['count'];

        // Borrowed Books
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM books WHERE status = 'Borrowed'");
        $borrowedBooks = $stmt->fetch()['count'];

        // Returned (Available) Books
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM books WHERE status = 'Available'");
        $returnedBooks = $stmt->fetch()['count'];

        // Total Borrowers (Users with role 'User')
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM users WHERE role = 'User'");
        $totalBorrowers = $stmt->fetch()['count'];

        echo json_encode([
            "status" => "success",
            "stats" => [
                "totalBooks" => $totalBooks,
                "borrowedBooks" => $borrowedBooks,
                "returnedBooks" => $returnedBooks,
                "totalBorrowers" => $totalBorrowers
            ]
        ]);

    }
    catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => $e->getMessage()]);
    }
}
?>
