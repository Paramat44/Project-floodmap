<?php
header("Content-Type: application/json; charset=utf-8");
include "db.php";

session_start();
if (!isset($_SESSION['role']) || ($_SESSION['role'] != 'evac' && $_SESSION['role'] != 'super')) {
    header("Location: login.html");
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

$stmt = $conn->prepare("DELETE FROM evacs WHERE id=?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {

    echo json_encode([
        "status" => "success",
        "message" => "ลบข้อมูลเรียบร้อย"
    ]);

} else {

    echo json_encode([
        "status" => "error",
        "message" => "ลบข้อมูลไม่สำเร็จ"
    ]);

}

$stmt->close();
$conn->close();
?>