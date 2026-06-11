<?php
header("Content-Type: application/json");
include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$name = $data['name'];
$age = $data['age'];
$gender = $data['gender'];
$phone = $data['phone'];
$shelter_id = $data['shelter_id'];

// 🔥 เช็คจำนวนคนใน shelter
$sqlCheck = "
SELECT 
    s.capacity,
    COUNT(e.id) AS current
FROM shelters s
LEFT JOIN evacs e ON e.shelter_id = s.id
WHERE s.id = $shelter_id
GROUP BY s.id
";

$result = $conn->query($sqlCheck);
$row = $result->fetch_assoc();

if ($row['current'] >= $row['capacity']) {
    echo json_encode([
        "status" => "error",
        "message" => "ศูนย์อพยพเต็มแล้ว"
    ]);
    exit;
}

// ✅ insert ได้
$sql = "INSERT INTO evacs (name, age, gender, phone, shelter_id)
VALUES ('$name','$age','$gender','$phone','$shelter_id')";

if ($conn->query($sql)) {
    echo json_encode([
        "status" => "success",
        "message" => "เพิ่มข้อมูลสำเร็จ"
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => "เกิดข้อผิดพลาด"
    ]);
}
?>