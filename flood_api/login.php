<?php
header("Content-Type: application/json");
session_start();

include 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["success" => false]);
    exit();
}

$data = json_decode(file_get_contents("php://input"));

if (!$data) {
    echo json_encode(["success" => false]);
    exit();
}

$email = $data->email;
$password = md5($data->password);

$stmt = $conn->prepare("SELECT * FROM users WHERE email = ? AND password = ?");
$stmt->bind_param("ss", $email, $password);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {

    $user = $result->fetch_assoc(); // 🔥 ดึง user

    // 🔥 เก็บ session
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['email'] = $user['email'];
    $_SESSION['role'] = $user['role'];

    echo json_encode([
        "success" => true,
        "name" => $user['name'],
        "role" => $user['role'] // ส่งไปใช้ใน JS ได้ด้วย
        ]);

} else {
    echo json_encode([
        "success" => false,
        "message" => "ข้อมูลไม่ถูกต้อง"
        ]);
}

$stmt->close();
$conn->close();
?>