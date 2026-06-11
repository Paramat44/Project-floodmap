<?php
header("Content-Type: application/json");
include 'db.php';

$data = json_decode(file_get_contents("php://input"), true);

$name = $data['name'];
$volumn = (int)$data['volumn'];

$stmt = $conn->prepare("INSERT INTO levels (name, volumn) VALUES (?, ?)");

$stmt->bind_param("si", $name, $volumn);

if ($stmt->execute()) {
    echo json_encode(["status"=>"success","message"=>"เพิ่มข้อมูลเรียบร้อย"]);
} else {
    echo json_encode(["status"=>"error","message"=>$stmt->error]);
}

$stmt->close();
$conn->close();
?>