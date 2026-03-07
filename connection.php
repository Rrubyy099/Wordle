<?php
$servername = "sql213.infinityfree.com";
$username = "if0_41324011";
$password = "rubyy099";
$database = "if0_41324011_wordle";

// Create connection
$conn = mysqli_connect($servername, $username, $password, $database);

// Check connection
if (!$conn) {
   
    die("Connection failed: " . mysqli_connect_error());
}
?>
