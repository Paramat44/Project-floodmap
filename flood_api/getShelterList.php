<?php
header("Content-Type: application/json");
include "db.php";

$sql = "
SELECT 
    s.id, 
    s.name, 
    s.capacity,
    COUNT(e.id) as current
FROM shelters s
LEFT JOIN evacs e ON s.id = e.shelter_id
GROUP BY s.id
";

$result = $conn->query($sql);

$data = [];

while($row = $result->fetch_assoc()){

    // เพิ่ม status
    if ($row['current'] >= $row['capacity']) {
        $row['status'] = "เต็ม";
    } else {
        $row['status'] = "ว่าง";
    }

    $data[] = $row;
}

echo json_encode($data);

$conn->close();
?>