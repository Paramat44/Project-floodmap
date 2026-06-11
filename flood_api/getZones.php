<?php
header("Content-Type: application/json");
include "db.php";

$sql = "SELECT * FROM zones";
$result = mysqli_query($conn, $sql);

$data = [];

while($row = mysqli_fetch_assoc($result)) {
    $row["coordinates"] = json_decode($row["coordinates"], true);
    $data[] = $row;
}

echo json_encode($data);
?>