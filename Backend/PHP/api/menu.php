<?php
header("Content-Type: application/json");

require_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();

$category = isset($_GET['category']) ? $_GET['category'] : 'all';

if ($category == 'all') {
    $sql = "SELECT * FROM menu_items WHERE available = 1";
} else {
    $sql = "SELECT * FROM menu_items WHERE category = '$category' AND available = 1";
}

$result = $db->query($sql);
$items = [];

while ($row = $result->fetch_assoc()) {
    $items[] = $row;
}

echo json_encode([
    "success" => true,
    "items" => $items
]);
