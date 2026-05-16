<?php
// backend/api/register.php - SIMPLE VERSION
header("Content-Type: application/json");

// Database connection
$host = 'localhost';
$username = 'root';
$password = '';
$database = 'adey_delivery';

// Create connection
$conn = new mysqli($host, $username, $password, $database);

// Check connection
if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit();
}

// Get the POST data
$data = json_decode(file_get_contents("php://input"), true);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Get form data
    $first_name = $conn->real_escape_string(trim($data['first_name']));
    $last_name = $conn->real_escape_string(trim($data['last_name']));
    $email = $conn->real_escape_string(strtolower(trim($data['email'])));
    $phone = $conn->real_escape_string(preg_replace('/\D/', '', $data['phone']));
    $password = password_hash($data['password'], PASSWORD_DEFAULT);
    $city = $conn->real_escape_string($data['city']);
    $address = $conn->real_escape_string($data['address']);

    // Check if email exists
    $check_sql = "SELECT id FROM users WHERE email = '$email'";
    $check_result = $conn->query($check_sql);

    if ($check_result->num_rows > 0) {
        echo json_encode(["success" => false, "message" => "Email already registered"]);
        exit();
    }

    // Insert user
    $sql = "INSERT INTO users (first_name, last_name, email, phone, password, city, address) 
            VALUES ('$first_name', '$last_name', '$email', '$phone', '$password', '$city', '$address')";

    if ($conn->query($sql) === TRUE) {
        // Get the new user ID
        $user_id = $conn->insert_id;

        // Start session (simple version)
        session_start();
        $_SESSION['user_id'] = $user_id;
        $_SESSION['user_name'] = "$first_name $last_name";
        $_SESSION['user_email'] = $email;

        echo json_encode([
            "success" => true,
            "message" => "Registration successful",
            "user" => [
                "id" => $user_id,
                "name" => "$first_name $last_name",
                "email" => $email,
                "phone" => $phone
            ]
        ]);
    } else {
        echo json_encode(["success" => false, "message" => "Error: " . $conn->error]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Invalid request"]);
}

$conn->close();
