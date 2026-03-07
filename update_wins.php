<?php
session_start();
include "connection.php";

// Make sure the user is logged in
if (!isset($_SESSION['player_id'])) {
    echo json_encode(["success" => false, "msg" => "Not logged in"]);
    exit;
}

$player_id = $_SESSION['player_id'];

// Increment wins (or insert if first win)
$sql = "INSERT INTO leaderboard (player_id, wins) 
        VALUES (?, 0) 
        ON DUPLICATE KEY UPDATE wins = wins + 1";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $player_id);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["success" => false, "msg" => "Failed to update wins"]);
}

$stmt->close();
$conn->close();