<?php
require 'connection.php';
header('Content-Type: application/json');



// Use POST for better security
$word = strtoupper(trim($_POST['word'] ?? ''));

// Validate length
if (strlen($word) != 5) {
    echo json_encode(["valid" => false]);
    exit;
}

// Check in DB
$sql = "SELECT word FROM words WHERE word = '$word' LIMIT 1";
$result = $conn->query($sql);

if ($result && $result->num_rows > 0) {
    echo json_encode(["valid" => true]);
} else {
    echo json_encode(["valid" => false]);
}

$conn->close();
?>