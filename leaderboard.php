<?php
include 'connection.php';

$sql = "SELECT p.username, l.wins 
        FROM leaderboard l 
        JOIN player p ON l.player_id = p.player_id 
        ORDER BY l.wins DESC, p.username ASC";

$result = mysqli_query($conn, $sql);

$rows = [];
while ($row = mysqli_fetch_assoc($result)) {
    $rows[] = $row;
}

echo json_encode($rows);