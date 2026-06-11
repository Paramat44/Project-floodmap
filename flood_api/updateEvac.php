<?php
header("Content-Type: application/json; charset=utf-8");
include "db.php";

session_start();
if (!isset($_SESSION['role']) || ($_SESSION['role'] != 'evac' && $_SESSION['role'] != 'super')) {
    header("Location: login.html");
    exit();
}

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['id'])) {
    echo json_encode([
        "status" => "error",
        "message" => "ไม่พบข้อมูล"
    ]);
    exit();
}

$id = (int)$data['id'];
$name = $data['name'] ?? '';
$age = (int)($data['age'] ?? 0);
$gender = $data['gender'] ?? '';
$phone = $data['phone'] ?? '';
$shelter_id = (int)($data['shelter_id'] ?? 0);

$stmt = $conn->prepare(
"UPDATE evacs 
SET name=?, age=?, gender=?, phone=?, shelter_id=? 
WHERE id=?"
);

$stmt->bind_param("sissii", $name, $age, $gender, $phone, $shelter_id, $id);

if ($stmt->execute()) {

    echo json_encode([
        "status" => "success",
        "message" => "แก้ไขข้อมูลเรียบร้อย"
    ]);

} else {

    echo json_encode([
        "status" => "error",
        "message" => "แก้ไขข้อมูลไม่สำเร็จ"
    ]);

}

$stmt->close();
$conn->close();
?>