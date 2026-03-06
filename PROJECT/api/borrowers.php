<?php
require_once "db.php";

$method = $_SERVER['REQUEST_METHOD'];

// GET: fetch all borrowers (users with role 'User')
if ($method === 'GET') {
    $stmt = $pdo->query("SELECT id, fullname, email, created_at FROM users WHERE role = 'User' ORDER BY created_at DESC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

// DELETE: Remove user
elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? json_decode(file_get_contents("php://input"))->id;
    $stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(["status" => "success"]);
}
?>
