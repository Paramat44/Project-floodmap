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

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    echo json_encode([
        "status" => "error",
        "message" => "ไม่มีข้อมูลส่งมา"
    ]);
    exit();
}

$name = $data['name'] ?? '';
$zone = $data['zone'] ?? '';
$capacity = (int)($data['capacity'] ?? 0);
$latitude = (float)($data['latitude'] ?? 0);
$longitude = (float)($data['longitude'] ?? 0);

if ($name == '' || $zone == '') {
    echo json_encode([
        "status" => "error",
        "message" => "ข้อมูลไม่ครบ"
    ]);
    exit();
}

$stmt = $conn->prepare("INSERT INTO shelters (name, zone, capacity, latitude, longitude) VALUES (?, ?, ?, ?, ?)");
$stmt->bind_param("ssidd", $name, $zone, $capacity, $latitude, $longitude);

if ($stmt->execute()) {
    echo json_encode([
        "status" => "success",
        "message" => "เพิ่มข้อมูลเรียบร้อย"
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => $stmt->error
    ]);
}

$stmt->close();
$conn->close();
?>