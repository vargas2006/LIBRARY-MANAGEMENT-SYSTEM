<?php
require_once "db.php";

session_start();

$action = $_POST['action'] ?? json_decode(file_get_contents("php://input"))->action ?? '';

if ($action === 'register') {
    $data = json_decode(file_get_contents("php://input"));
    $fullname = $data->fullname ?? $_POST['fullname'] ?? '';
    $email = $data->email ?? $_POST['email'] ?? '';
    $password = $data->password ?? $_POST['password'] ?? '';
    $role = $data->role ?? $_POST['role'] ?? 'User';

    if (empty($fullname) || empty($email) || empty($password)) {
        echo json_encode(["status" => "error", "message" => "All fields are required."]);
        exit;
    }

    try {
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$email]);
        if ($stmt->rowCount() > 0) {
            echo json_encode(["status" => "error", "message" => "Email already exists."]);
            exit;
        }

        // Just using plain text for now as per simple project specs, but ideally password_hash
        $stmt = $pdo->prepare("INSERT INTO users (fullname, email, password, role) VALUES (?, ?, ?, ?)");
        $stmt->execute([$fullname, $email, $password, $role]);

        echo json_encode(["status" => "success", "message" => "Registration successful"]);
    }
    catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => $e->getMessage()]);
    }
}

elseif ($action === 'login') {
    $data = json_decode(file_get_contents("php://input"));
    $email = $data->email ?? $_POST['email'] ?? '';
    $password = $data->password ?? $_POST['password'] ?? '';
    $role = $data->role ?? $_POST['role'] ?? '';

    try {
        $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ? AND password = ?");
        $stmt->execute([$email, $password]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user) {
            // Check role if provided, though typically login just gives role
            if ($role && $user['role'] !== $role) {
                echo json_encode(["status" => "error", "message" => "Invalid role for this account."]);
                exit;
            }

            $_SESSION['user_id'] = $user['id'];
            $_SESSION['role'] = $user['role'];
            $_SESSION['fullname'] = $user['fullname'];

            echo json_encode([
                "status" => "success",
                "message" => "Login successful",
                "user" => [
                    "id" => $user['id'],
                    "fullname" => $user['fullname'],
                    "role" => $user['role']
                ]
            ]);
        }
        else {
            echo json_encode(["status" => "error", "message" => "Invalid credentials."]);
        }
    }
    catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => $e->getMessage()]);
    }
}
elseif ($action === 'logout') {
    session_destroy();
    echo json_encode(["status" => "success", "message" => "Logged out successfully."]);
}
?>
