<?php
header("Content-Type: application/json; charset=utf-8");
include "db.php";

session_start();

if (!isset($_SESSION['role']) || 
    ($_SESSION['role'] !== 'super' && $_SESSION['role'] !== 'shelter')) {
    
    echo json_encode([
        "status" => "error",
        "message" => "ไม่มีสิทธิ์"
    ]);
    exit();
}

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['id'])) {
    echo json_encode([
        "status" => "error",
        "message" => "ไม่พบ ID"
    ]);
    exit();
}

$id = (int)$data['id'];
$name = $data['name'];
$zone = $data['zone'];
$capacity = (int)$data['capacity'];
$latitude = (float)$data['latitude'];
$longitude = (float)$data['longitude'];


$stmt = $conn->prepare("
UPDATE shelters
SET name=?, zone=?, capacity=?, latitude=?, longitude=?
WHERE id=?
");

$stmt->bind_param("ssiddi",
$name,
$zone,
$capacity,
$latitude,
$longitude,
$id
);

if ($stmt->execute()) {

    echo json_encode([
        "status" => "success",
        "message" => "แก้ไขข้อมูลสำเร็จ"
    ]);

} else {

    echo json_encode([
        "status" => "error",
        "message" => "แก้ไขไม่สำเร็จ"
    ]);

}

$stmt->close();
$conn->close();
?>