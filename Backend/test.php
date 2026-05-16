<?php
// backend/test_register.php - TEST FILE
header("Content-Type: application/json");

// Test data
$test_data = [
    "first_name" => "Test",
    "last_name" => "User",
    "email" => "test@example.com",
    "phone" => "0912345678",
    "password" => "password123",
    "city" => "Bahirdar",
    "address" => "Test Address"
];

// Database connection
$host = 'localhost';
$username = 'root';
$password = '';
$database = 'adey_delivery';

$conn = new mysqli($host, $username, $password, $database);

if ($conn->connect_error) {
    die(json_encode(["error" => "Connection failed: " . $conn->connect_error]));
}

// Insert test user
$first_name = $conn->real_escape_string($test_data['first_name']);
$last_name = $conn->real_escape_string($test_data['last_name']);
$email = $conn->real_escape_string($test_data['email']);
$phone = $conn->real_escape_string($test_data['phone']);
$password = password_hash($test_data['password'], PASSWORD_DEFAULT);
$city = $conn->real_escape_string($test_data['city']);
$address = $conn->real_escape_string($test_data['address']);

$sql = "INSERT INTO users (first_name, last_name, email, phone, password, city, address) 
        VALUES ('$first_name', '$last_name', '$email', '$phone', '$password', '$city', '$address')";

if ($conn->query($sql) === TRUE) {
    echo json_encode([
        "success" => true,
        "message" => "Test user created successfully",
        "user_id" => $conn->insert_id
    ]);
} else {
    echo json_encode(["success" => false, "error" => $conn->error]);
}

$conn->close();
