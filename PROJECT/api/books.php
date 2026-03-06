<?php
require_once "db.php";

$method = $_SERVER['REQUEST_METHOD'];

// GET: fetch all books or specific book
if ($method === 'GET') {
    if (isset($_GET['id'])) {
        $stmt = $pdo->prepare("SELECT * FROM books WHERE id = ?");
        $stmt->execute([$_GET['id']]);
        echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
    }
    else {
        $stmt = $pdo->query("SELECT * FROM books ORDER BY added_at DESC");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    }
}

// POST: Add new book
elseif ($method === 'POST') {
    // Check if it's form data with file or raw JSON
    $title = $_POST['title'] ?? null;

    if ($title !== null) {
        // Form Data
        $author = $_POST['author'];
        $category = $_POST['category'];
        $status = $_POST['status'] ?? 'Available';
        $cover_image = $_POST['cover_image'] ?? null;

        $stmt = $pdo->prepare("INSERT INTO books (title, author, category, status, cover_image) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$title, $author, $category, $status, $cover_image]);
        echo json_encode(["status" => "success", "id" => $pdo->lastInsertId()]);
    }
    else {
        // Raw JSON
        $data = json_decode(file_get_contents("php://input"));
        $stmt = $pdo->prepare("INSERT INTO books (title, author, category, status, cover_image) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$data->title, $data->author, $data->category, $data->status ?? 'Available', $data->cover_image ?? null]);
        echo json_encode(["status" => "success", "id" => $pdo->lastInsertId()]);
    }
}
// PUT/PATCH is handled via POST for multipart/form-data with `_method` usually, or raw json
elseif ($method === 'PUT') {
    $data = json_decode(file_get_contents("php://input"));

    $stmt = $pdo->prepare("UPDATE books SET title=?, author=?, category=?, status=?, cover_image=? WHERE id=?");
    $stmt->execute([$data->title, $data->author, $data->category, $data->status, $data->cover_image ?? null, $_GET['id']]);
    echo json_encode(["status" => "success"]);
}
// DELETE: Remove book
elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? json_decode(file_get_contents("php://input"))->id;
    $stmt = $pdo->prepare("DELETE FROM books WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(["status" => "success"]);
}
?>
