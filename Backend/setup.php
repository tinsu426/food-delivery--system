<?php
// Database connection
$host = 'localhost';
$username = 'root';
$password = '';

// Create connection
$conn = new mysqli($host, $username, $password);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Create database
$sql = "CREATE DATABASE IF NOT EXISTS adey_delivery";
if ($conn->query($sql) === TRUE) {
    echo "Database created successfully<br>";
} else {
    echo "Error creating database: " . $conn->error . "<br>";
}

// Select database
$conn->select_db("adey_delivery");

// Create tables
$tables = [
    "CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        first_name VARCHAR(50) NOT NULL,
        last_name VARCHAR(50) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        phone VARCHAR(20) NOT NULL,
        password VARCHAR(255) NOT NULL,
        city VARCHAR(50),
        address TEXT,
        points INT DEFAULT 50,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )",

    "CREATE TABLE IF NOT EXISTS menu_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
        category VARCHAR(50),
        image_url VARCHAR(255),
        available BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )",

    "CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id VARCHAR(50) UNIQUE NOT NULL,
        user_id INT DEFAULT 0,
        customer_name VARCHAR(100),
        delivery_address TEXT NOT NULL,
        city VARCHAR(50),
        phone VARCHAR(20),
        email VARCHAR(100),
        payment_method VARCHAR(50),
        total_amount DECIMAL(10, 2),
        status VARCHAR(20) DEFAULT 'pending',
        instructions TEXT,
        delivery_time VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )",

    "CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id VARCHAR(50),
        item_name VARCHAR(100),
        price DECIMAL(10, 2),
        quantity INT,
        total DECIMAL(10, 2)
    )"
];

foreach ($tables as $sql) {
    if ($conn->query($sql) === TRUE) {
        echo "Table created successfully<br>";
    } else {
        echo "Error creating table: " . $conn->error . "<br>";
    }
}

// Insert sample menu items
$sampleItems = [
    ["Doro-Wat", "Traditional Ethiopian chicken stew", 400, "Traditional", "image/Doro-Wat-.jpg"],
    ["Chechebsa", "Torn flatbread with spiced butter", 80, "Traditional", "image/Chechebsa-Ethiopian-Torn-Flatbread-Breakfast-5-of-7.jpg"],
    ["Kitfo", "Minced raw beef with spices", 850, "Traditional", "image/kitfo.jpg"],
    ["Shiro-Wat", "Chickpea stew", 120, "Traditional", "image/Shiro-Wat.jpg.webp"],
    ["Pizza", "Italian pizza with various toppings", 300, "Fast Food", "image/pizza.jpeg"],
    ["Burger", "Beef burger with cheese and vegetables", 500, "Fast Food", "image/burger.webp"],
    ["Pasta", "Italian pasta with sauce", 100, "Fast Food", "image/pasta.jpeg"],
    ["Sweet Bread", "Delicious sweet bread", 200, "Desserts", "image/sweet-bread2.jpeg"],
    ["Chocolate Cake", "Rich chocolate cake", 700, "Desserts", "image/Chocolate-Cake.jpeg"]
];

foreach ($sampleItems as $item) {
    $name = $conn->real_escape_string($item[0]);
    $desc = $conn->real_escape_string($item[1]);
    $price = $item[2];
    $category = $conn->real_escape_string($item[3]);
    $image = $conn->real_escape_string($item[4]);

    $checkSql = "SELECT id FROM menu_items WHERE name = '$name'";
    $result = $conn->query($checkSql);

    if ($result->num_rows == 0) {
        $sql = "INSERT INTO menu_items (name, description, price, category, image_url) 
                VALUES ('$name', '$desc', $price, '$category', '$image')";
        if ($conn->query($sql)) {
            echo "Added $name to menu<br>";
        }
    }
}

echo "<h3>Database setup completed!</h3>";
echo "<p><a href='../../index.html'>Go to Homepage</a></p>";

$conn->close();
