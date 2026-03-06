<?php
require_once "db.php";
session_start();

$method = $_SERVER['REQUEST_METHOD'];

$userId = $_SESSION['user_id'] ?? null;

if (!$userId) {
    echo json_encode(["status" => "error", "message" => "Unauthorized"]);
    exit;
}

if ($method === 'GET') {
    $stmt = $pdo->prepare("SELECT id, fullname, email, role, student_id, created_at FROM users WHERE id = ?");
    $stmt->execute([$userId]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user) {
        echo json_encode(["status" => "success", "profile" => $user]);
    }
    else {
        echo json_encode(["status" => "error", "message" => "User not found"]);
    }
}

elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    $studentId = $data->student_id ?? null;

    if ($studentId !== null) {
        $stmt = $pdo->prepare("UPDATE users SET student_id = ? WHERE id = ?");
        $stmt->execute([$studentId, $userId]);
        echo json_encode(["status" => "success", "message" => "Profile updated successfully"]);
    }
    else {
        echo json_encode(["status" => "error", "message" => "No student ID provided"]);
    }
}
?>
