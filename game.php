<?php
session_start();

if (!isset($_SESSION['player_id'])) {
    echo json_encode([
        "error" => "not_logged_in"
    ]);
    exit();
}

include "connection.php";

$sql = "SELECT word FROM words ORDER BY RAND() LIMIT 1";
$result = mysqli_query($conn, $sql);

$row = mysqli_fetch_assoc($result);

echo json_encode([
    "word" => $row['word']
]);
?>