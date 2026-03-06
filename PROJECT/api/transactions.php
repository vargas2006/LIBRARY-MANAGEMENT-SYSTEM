<?php
require_once "db.php";
session_start();

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// GET: list transactions (all for admin, specific for user)
if ($method === 'GET') {
    if ($action === 'borrowed') {
        // Currently borrowed books (status = 'Borrowed')
        $query = "SELECT t.id as transaction_id, t.borrow_date, b.id as book_id, b.title, b.author, u.id as user_id, u.fullname 
                  FROM transactions t 
                  JOIN books b ON t.book_id = b.id 
                  JOIN users u ON t.user_id = u.id 
                  WHERE t.status = 'Borrowed'";

        if (isset($_GET['user_id'])) {
            $query .= " AND t.user_id = " . intval($_GET['user_id']);
        }

        $stmt = $pdo->query($query);
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    }
    elseif ($action === 'returned') {
        // Returned books (status = 'Returned')
        $query = "SELECT t.id as transaction_id, t.borrow_date, t.return_date, b.id as book_id, b.title, b.author, u.id as user_id, u.fullname 
                  FROM transactions t 
                  JOIN books b ON t.book_id = b.id 
                  JOIN users u ON t.user_id = u.id 
                  WHERE t.status = 'Returned'";

        if (isset($_GET['user_id'])) {
            $query .= " AND t.user_id = " . intval($_GET['user_id']);
        }

        $stmt = $pdo->query($query);
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    }
}
// POST: Borrow or Return
elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input")) ?? (object)$_POST;

    if ($action === 'borrow') {
        $book_id = $data->book_id ?? null;
        $user_id = $data->user_id ?? null;

        if (!$book_id || !$user_id) {
            echo json_encode(["status" => "error", "message" => "Missing parameters"]);
            exit;
        }

        try {
            $pdo->beginTransaction();

            // Check if available
            $stmt = $pdo->prepare("SELECT status FROM books WHERE id = ? FOR UPDATE");
            $stmt->execute([$book_id]);
            $book = $stmt->fetch();

            if ($book && $book['status'] === 'Available') {
                // Record transaction
                $stmt = $pdo->prepare("INSERT INTO transactions (book_id, user_id, status) VALUES (?, ?, 'Borrowed')");
                $stmt->execute([$book_id, $user_id]);

                // Update book status
                $stmt = $pdo->prepare("UPDATE books SET status = 'Borrowed' WHERE id = ?");
                $stmt->execute([$book_id]);

                $pdo->commit();
                echo json_encode(["status" => "success", "message" => "Book borrowed successfully."]);
            }
            else {
                $pdo->rollBack();
                echo json_encode(["status" => "error", "message" => "Book is not available."]);
            }
        }
        catch (Exception $e) {
            $pdo->rollBack();
            echo json_encode(["status" => "error", "message" => $e->getMessage()]);
        }
    }
    elseif ($action === 'return') {
        $transaction_id = $data->transaction_id ?? null;

        if (!$transaction_id) {
            echo json_encode(["status" => "error", "message" => "Missing transaction ID"]);
            exit;
        }

        try {
            $pdo->beginTransaction();

            $stmt = $pdo->prepare("SELECT book_id, status FROM transactions WHERE id = ? FOR UPDATE");
            $stmt->execute([$transaction_id]);
            $trans = $stmt->fetch();

            if ($trans && $trans['status'] === 'Borrowed') {
                $book_id = $trans['book_id'];

                // Update transaction
                $stmt = $pdo->prepare("UPDATE transactions SET status = 'Returned', return_date = CURRENT_TIMESTAMP WHERE id = ?");
                $stmt->execute([$transaction_id]);

                // Update book status
                $stmt = $pdo->prepare("UPDATE books SET status = 'Available' WHERE id = ?");
                $stmt->execute([$book_id]);

                $pdo->commit();
                echo json_encode(["status" => "success", "message" => "Book returned successfully."]);
            }
            else {
                $pdo->rollBack();
                echo json_encode(["status" => "error", "message" => "Invalid transaction."]);
            }
        }
        catch (Exception $e) {
            $pdo->rollBack();
            echo json_encode(["status" => "error", "message" => $e->getMessage()]);
        }
    }
}
?>
