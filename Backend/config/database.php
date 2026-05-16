<?php
class Database
{
    private $host = "localhost";
    private $db_name = "adey_delivery_db";
    private $username = "root";
    private $password = "";
    public $conn;

    // Database connection with error handling
    public function getConnection()
    {
        $this->conn = null;
        try {
            $this->conn = new mysqli($this->host, $this->username, $this->password, $this->db_name);

            if ($this->conn->connect_error) {
                throw new Exception("Connection failed: " . $this->conn->connect_error);
            }

            // Set charset to UTF-8
            $this->conn->set_charset("utf8mb4");
        } catch (Exception $e) {
            // Log error for production
            error_log("Database connection error: " . $e->getMessage());
            // Return user-friendly message
            die("Database connection error. Please try again later.");
        }
        return $this->conn;
    }
}
