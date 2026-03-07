<?php
session_start();

if (!isset($_SESSION['player_id'])) {
    header("Location: login.php");
    exit();
}

// Placeholder – replace with real DB fetch later
$player_name = "Alex";   // ← swap for $_SESSION['player_name'] or a DB query
?>


<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MINIWORDLE</title>
  <link rel="stylesheet" href="game.css" />
</head>
<body>

  <!-- ── TOAST ──────────────────────────────────────────────────── -->
  <div id="toast"></div>

  <!-- ── WELCOME OVERLAY ────────────────────────────────────────── -->
  <div class="overlay" id="welcome-overlay">
    <div class="dialogue" style="padding:36px 44px;">
      <span class="dialogue-emoji">🟩</span>
      <div class="dialogue-title" style="font-size:1.5rem;">Guess the Word!</div>
      <p class="dialogue-sub " style="margin-bottom:0;">You have <strong>6 tries</strong> to find the hidden 5-letter word.<br>Good luck! 🍀</p>
    </div>
  </div>

  <!-- ── WIN OVERLAY ────────────────────────────────────────────── -->
  <div class="overlay" id="win-overlay">
    <div class="dialogue">
      <span class="dialogue-emoji">🎉</span>
      <div class="dialogue-title">CONGRATULATIONS!!!</div>
      <p class="dialogue-sub">You nailed it! Amazing word skills! ✨</p>
      <button class="btn-new-game" onclick="newGame()">🔄 New Game</button>
    </div>
  </div>

  <!-- ── LOSE OVERLAY ───────────────────────────────────────────── -->
  <div class="overlay" id="lose-overlay">
    <div class="dialogue">
      <span class="dialogue-emoji" style="animation:none;font-size:2.5rem;">😔</span>
      <div class="dialogue-title" style="font-size:1.55rem;">Game Over!</div>
      <p class="dialogue-sub">The word was</p>
      <div class="dialogue-word" id="lose-word"></div>
      <button class="btn-new-game" onclick="newGame()">🔄 New Game</button>
    </div>
  </div>

  <!-- ── LEADERBOARD OVERLAY ────────────────────────────────────── -->
  <div class="overlay" id="leaderboard-overlay">
    <div class="dialogue" style="max-width:440px; padding:36px 36px 32px;">
      <button class="close-btn" onclick="closeLeaderboard()" title="Close">✕</button>
      <span class="dialogue-emoji" style="font-size:2.2rem; animation:none;">🏆</span>
      <div class="dialogue-title" style="font-size:1.5rem; margin-bottom:14px;">Leaderboard</div>
      <table class="leaderboard-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Player</th>
            <th>Wins / Games</th>
          </tr>
        </thead>
        <tbody id="lb-body">
          <tr><td colspan="4" style="text-align:center;color:#aaa;padding:20px;">Loading…</td></tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- ── HEADER ──────────────────────────────────────────────────── -->
  <header>

    <!-- top row: title centred, user pill absolute right -->
    <div class="header-top">
      <div class="title-wrapper">
        <div class="title-bg"></div>
        <h1 class="game-title">MINI<span class="title-dot">W</span>ORDLE</h1>
      </div>

      <div class="user-pill">
        <div class="user-pill-inner">
          
          <a href="logout.php" class="logout-btn" title="Logout">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Logout
          </a>
        </div>
      </div>
    </div>

    <div class="header-divider"></div>

    <button class="leaderboard-btn" onclick="openLeaderboard()">
      <span class="icon">🏆</span> Leaderboard
    </button>

  </header>

  <!-- ── MAIN GAME ────────────────────────────────────────────────── -->
  <main class="game-container">
    <div id="board-container">
      <div id="board"></div>
    </div>
    <div id="keyboard"></div>
  </main>

  <script src="game.js"></script>
</body>
</html>