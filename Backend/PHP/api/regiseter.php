<?php
class SessionManager
{

    public function __construct()
    {
        // Start session with secure settings
        if (session_status() === PHP_SESSION_NONE) {
            session_start([
                'cookie_lifetime' => 86400, // 24 hours
                'cookie_secure'   => false, // true for HTTPS
                'cookie_httponly' => true,  // Prevent JavaScript access
                'cookie_samesite' => 'Strict'
            ]);
        }
    }

    // Set session with encryption
    public function set($key, $value)
    {
        $_SESSION[$key] = $this->encryptData($value);
    }

    // Get session with decryption
    public function get($key)
    {
        if (isset($_SESSION[$key])) {
            return $this->decryptData($_SESSION[$key]);
        }
        return null;
    }

    // Destroy session
    public function destroy()
    {
        session_unset();
        session_destroy();
        setcookie(session_name(), '', time() - 3600, '/');
    }

    // Regenerate session ID to prevent fixation
    public function regenerate()
    {
        session_regenerate_id(true);
    }

    private function encryptData($data)
    {
        // Simple encryption for demonstration
        // In production, use proper encryption like openssl_encrypt
        return base64_encode($data);
    }

    private function decryptData($data)
    {
        return base64_decode($data);
    }
}
