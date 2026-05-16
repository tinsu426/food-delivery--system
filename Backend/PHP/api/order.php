<?php
session_start();
header("Content-Type: application/json");

require_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

if (
    isset($data->customer_name) && isset($data->phone) && isset($data->delivery_address) &&
    isset($data->city) && isset($data->payment_method) && isset($data->cart_items)
) {

    // Generate order ID
    $order_id = 'ADY-' . date('YmdHis') . rand(100, 999);

    // Calculate total
    $subtotal = 0;
    foreach ($data->cart_items as $item) {
        $subtotal += $item->price * $item->quantity;
    }
    $total_amount = $subtotal + 50; // Delivery fee

    // Save order
    $userId = isset($_SESSION['user_id']) ? $_SESSION['user_id'] : 0;
    $email = isset($data->email) ? $data->email : '';
    $instructions = isset($data->instructions) ? $data->instructions : '';
    $delivery_time = isset($data->delivery_time) ? $data->delivery_time : 'ASAP';

    $sql = "INSERT INTO orders (order_id, user_id, customer_name, delivery_address, city, 
            phone, email, payment_method, total_amount, instructions, delivery_time) 
            VALUES ('$order_id', $userId, '$data->customer_name', '$data->delivery_address', 
            '$data->city', '$data->phone', '$email', '$data->payment_method', 
            $total_amount, '$instructions', '$delivery_time')";

    if ($db->query($sql)) {
        // Save order items
        foreach ($data->cart_items as $item) {
            $item_total = $item->price * $item->quantity;
            $item_sql = "INSERT INTO order_items (order_id, item_name, price, quantity, total) 
                         VALUES ('$order_id', '$item->name', $item->price, $item->quantity, $item_total)";
            $db->query($item_sql);
        }

        // Clear cart
        unset($_SESSION['cart']);

        echo json_encode([
            "success" => true,
            "message" => "Order placed successfully",
            "order_id" => $order_id,
            "order_total" => $total_amount
        ]);
    } else {
        echo json_encode(["success" => false, "message" => "Failed to place order"]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Missing required fields"]);
}
