<?php
header("Content-Type: application/json");
include "db.php";

$result = $conn->query("
SELECT 
    l.id,
    l.name,
    l.volumn,
    l.lat,
    l.lng,
    l.record_date,
    z.zone_name
FROM levels l
LEFT JOIN zones z 
ON l.zone_id = z.id
");

$data = [];

while($row = $result->fetch_assoc()){
    $data[] = $row;
}

echo json_encode($data);
?>