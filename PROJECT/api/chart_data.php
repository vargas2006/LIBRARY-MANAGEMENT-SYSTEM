<?php
require_once "db.php";

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    try {
        // Books Grouped by Category for Chart 1
        $stmt = $pdo->query("SELECT category, COUNT(*) as count FROM books GROUP BY category");
        $booksByCategory = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Transactions grouped by month for Chart 2 (last 6 months approximation)
        $stmt = $pdo->query("
            SELECT DATE_FORMAT(borrow_date, '%b %Y') as month, COUNT(*) as borrow_count 
            FROM transactions 
            GROUP BY DATE_FORMAT(borrow_date, '%b %Y'), YEAR(borrow_date), MONTH(borrow_date)
            ORDER BY YEAR(borrow_date) DESC, MONTH(borrow_date) DESC 
            LIMIT 6
        ");
        $borrowHistory = array_reverse($stmt->fetchAll(PDO::FETCH_ASSOC));

        // Quick report stats
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM transactions WHERE MONTH(borrow_date) = MONTH(CURRENT_DATE()) AND YEAR(borrow_date) = YEAR(CURRENT_DATE())");
        $monthBorrows = $stmt->fetch()['count'];

        // Overdue Approximation: Borrowed for more than 14 days
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM transactions WHERE status = 'Borrowed' AND borrow_date < NOW() - INTERVAL 14 DAY");
        $overdue = $stmt->fetch()['count'];

        // Active Borrowers: Users who currently hold a book
        $stmt = $pdo->query("SELECT COUNT(DISTINCT user_id) as count FROM transactions WHERE status = 'Borrowed'");
        $activeBorrowers = $stmt->fetch()['count'];

        // Total Available books
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM books WHERE status = 'Available'");
        $availableBooks = $stmt->fetch()['count'];

        echo json_encode([
            "status" => "success",
            "charts" => [
                "booksByCategory" => $booksByCategory,
                "borrowHistory" => $borrowHistory
            ],
            "stats" => [
                "monthBorrows" => $monthBorrows,
                "overdue" => $overdue,
                "activeBorrowers" => $activeBorrowers,
                "availableBooks" => $availableBooks
            ]
        ]);

    }
    catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => $e->getMessage()]);
    }
}
?>
