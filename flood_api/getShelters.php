<?php

header("Content-Type: application/json");
include "db.php";

$sql = "
SELECT 
    s.id,
    s.name,
    s.zone,
    s.capacity,
    s.latitude,
    s.longitude,
    COUNT(e.id) AS current
FROM shelters s
LEFT JOIN evacs e 
    ON s.id = e.shelter_id
GROUP BY s.id
";

$result = $conn->query($sql);

$data = [];

while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode($data);

$conn->close();