<?php
header("Content-Type: application/json");
include "db.php";

$result = $conn->query("
SELECT 
    evacs.*,
    shelters.name AS shelter_name
FROM evacs
LEFT JOIN shelters 
ON evacs.shelter_id = shelters.id
");

$data = [];

while($row = $result->fetch_assoc()){
    $data[] = $row;
}

echo json_encode($data);
exit;
?>