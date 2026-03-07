<?php
session_start();

// If logged in → redirect to game page
if (isset($_SESSION['player_id'])) {
    header("Location: game_page.php");
    exit();
}

// If not logged in → redirect to login page
header("Location: login.html");
exit();
?>