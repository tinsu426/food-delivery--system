<?php
session_start();
header("Content-Type: application/json");

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // Get cart from session
        $cart = isset($_SESSION['cart']) ? $_SESSION['cart'] : [];

        echo json_encode([
            "success" => true,
            "cart" => $cart,
            "count" => count($cart)
        ]);
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));

        if (!isset($_SESSION['cart'])) {
            $_SESSION['cart'] = [];
        }

        // Check if item exists
        $found = false;
        foreach ($_SESSION['cart'] as &$item) {
            if ($item['name'] == $data->name) {
                $item['quantity'] += isset($data->quantity) ? $data->quantity : 1;
                $found = true;
                break;
            }
        }

        if (!$found) {
            $_SESSION['cart'][] = [
                'id' => uniqid(),
                'name' => $data->name,
                'price' => $data->price,
                'image' => isset($data->image) ? $data->image : 'image/default-food.jpg',
                'quantity' => isset($data->quantity) ? $data->quantity : 1
            ];
        }

        echo json_encode([
            "success" => true,
            "message" => "Item added to cart",
            "cart_count" => count($_SESSION['cart'])
        ]);
        break;

    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));

        if (isset($_SESSION['cart']) && isset($data->itemId)) {
            foreach ($_SESSION['cart'] as $key => $item) {
                if ($item['id'] == $data->itemId) {
                    unset($_SESSION['cart'][$key]);
                    $_SESSION['cart'] = array_values($_SESSION['cart']);
                    break;
                }
            }
        }

        echo json_encode([
            "success" => true,
            "message" => "Item removed from cart"
        ]);
        break;
}
