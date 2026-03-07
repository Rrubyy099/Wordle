<?php
require 'connection.php';
if (isset($_POST['register']))
    {
         $username = $_POST['username'];
         $password = $_POST['password'];
         
         $sql="INSERT INTO player(username, password)
                VALUES ('$username', '$password');";
                
        if(mysqli_query($conn, $sql))
            {
                echo "Data inserted Successfully";
                header("Refresh:3; url=login.html");
            }
    }
mysqli_close($conn);
?>