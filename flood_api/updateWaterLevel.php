<?php
header("Content-Type: application/json");
include 'db.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    echo json_encode(["status"=>"error","message"=>"ข้อมูลไม่ถูกต้อง"]);
    exit();
}

$id = (int)$data['id'];
$name = $data['name'];
$volumn = (int)$data['volumn'];

$stmt = $conn->prepare("UPDATE levels SET name=?, volumn=? WHERE id=?");

if (!$stmt) {
    echo json_encode(["status"=>"error","message"=>$conn->error]);
    exit();
}

$stmt->bind_param("sii", $name, $volumn, $id);

if ($stmt->execute()) {
    echo json_encode(["status"=>"success","message"=>"แก้ไขข้อมูลเรียบร้อย"]);
} else {
    echo json_encode(["status"=>"error","message"=>$stmt->error]);
}

$stmt->close();
$conn->close();
?>