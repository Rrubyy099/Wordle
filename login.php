<?php
session_start();
require 'connection.php';

$username_error = "";
$password_error = "";
$username = "";

if (isset($_POST['login'])) {

    $username = $_POST['username'];
    $password = $_POST['password'];

    $sql = "SELECT * FROM player WHERE username = '$username'";
    $result = mysqli_query($conn, $sql);
	
	if (!$result) {
    die("Query Error: " . mysqli_error($conn));
}

    if (mysqli_num_rows($result) == 1) {

        $row = mysqli_fetch_assoc($result);

        if ($password == $row['password']) {
            session_start();
            $_SESSION['player_id'] = $row['player_id'];
            $_SESSION['username'] = $username;

            // --- INSERT INTO LEADERBOARD IF NOT EXISTS ---
            $player_id = $row['player_id'];
            $sql_lb = "INSERT INTO leaderboard (player_id, wins)
                       VALUES ($player_id, 0)
                       ON DUPLICATE KEY UPDATE wins = wins"; // do nothing if exists
            mysqli_query($conn, $sql_lb);

            header("Location: game_page.php");
            exit();

        }
        else {

            $password_error = " * Incorrect password";

        }

    }
    else {

        $username_error = " * Username not found";

    }

}
?>
