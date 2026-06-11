<?php
header("Content-Type: application/json");
include 'db.php';

session_start();

if (!isset($_SESSION['role']) || 
    ($_SESSION['role'] !== 'super' && $_SESSION['role'] !== 'shelter')) {
    
    echo json_encode([
        "status" => "error",
        "message" => "ไม่มีสิทธิ์"
    ]);
    exit();
}

if (!isset($_GET['id'])) {
    echo json_encode([
        "status" => "error",
        "message" => "ไม่พบ ID"
    ]);
    exit();
}

$id = (int)$_GET['id'];

$stmt = $conn->prepare("DELETE FROM shelters WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo json_encode([
        "status" => "success",
        "message" => "ลบข้อมูลเรียบร้อย"
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => "เกิดข้อผิดพลาด"
    ]);
}

$stmt->close();
$conn->close();
?>