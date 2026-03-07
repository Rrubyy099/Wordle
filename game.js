// ── CONFIG ─────────────────────────────────────────────
const WORD_LEN = 5;
const MAX_ROWS = 6;

let secretWord = "";
let currentRow = 0;
let currentCol = 0;
let currentGuess = [];

let gameOver = false;
let inputLocked = false;

let kbState = {};

const board = document.getElementById("board");
const keyboard = document.getElementById("keyboard");

const winOverlay = document.getElementById("win-overlay");
const loseOverlay = document.getElementById("lose-overlay");

// ── FETCH SECRET WORD ─────────────────────────────────
async function fetchWord() {
    try {
        const res = await fetch("game.php");
        const data = await res.json();
         if (data.error === "not_logged_in") {
            window.location.href = "login.php";
            return;
        }
        secretWord = data.word.toUpperCase(); // UPPERCASE
    } catch {
        secretWord = "CRANE"; // fallback
    }
}

// ── BUILD BOARD ───────────────────────────────────────
function buildBoard() {
    board.innerHTML = "";

    for (let r = 0; r < MAX_ROWS; r++) {
        const row = document.createElement("div");
        row.className = "row";
        row.id = "row-" + r;

        for (let c = 0; c < WORD_LEN; c++) {
            const tile = document.createElement("div");
            tile.className = "tile";
            tile.id = `tile-${r}-${c}`;
            row.appendChild(tile);
        }

        board.appendChild(row);
    }
}

// ── BUILD KEYBOARD ───────────────────────────────────
function buildKeyboard() {
    keyboard.innerHTML = "";

    const layout = [
        "QWERTYUIOP".split(""),
        "ASDFGHJKL".split(""),
        ["ENTER","Z","X","C","V","B","N","M","⌫"]
    ];

    layout.forEach(row => {
        const div = document.createElement("div");
        div.className = "keyboard-row";

        row.forEach(key => { // use forEach directly, no .split here
            const btn = document.createElement("button");
            btn.className = "key";
            btn.textContent = key;
            btn.dataset.key = key;

            // make ENTER and backspace wider
            if (key === "ENTER" || key === "⌫") btn.classList.add("wide");

            btn.onclick = () => handleKey(key);
            div.appendChild(btn);
        });

        keyboard.appendChild(div);
    });
}

// ── KEY INPUT ────────────────────────────────────────
function handleKey(key) {
    if (gameOver || inputLocked) return;

    if (key === "ENTER") {
        submitGuess();
        return;
    }

    if (key === "⌫") {
        deleteLetter();
        return;
    }

    if (currentCol < WORD_LEN && /^[A-Z]$/.test(key)) {
        addLetter(key);
    }
}

document.addEventListener("keydown", e => {
    let key = e.key.toUpperCase();
    if (key === "BACKSPACE") key = "⌫";
    if (key === "ENTER") key = "ENTER";
    handleKey(key);
});

// ── TILE HELPERS ─────────────────────────────────────
function getTile(r, c) {
    return document.getElementById(`tile-${r}-${c}`);
}

// ── ADD / DELETE LETTER ─────────────────────────────
function addLetter(letter) {
    const tile = getTile(currentRow, currentCol);
    tile.textContent = letter;
    currentGuess.push(letter);
    currentCol++;
}

function deleteLetter() {
    if (currentCol === 0) return;
    currentCol--;
    getTile(currentRow, currentCol).textContent = "";
    currentGuess.pop();
}

// ── CHECK WORD IN DATABASE ──────────────────────────
async function checkWordExists(word) {
    try {
        const res = await fetch("check_word.php", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: "word=" + word
        });
        const data = await res.json();
        return data.valid;
    } catch {
        return false;
    }
}

// ── EVALUATE GUESS ──────────────────────────────────
function evaluateGuess(guess, secret) {
    const result = Array(WORD_LEN).fill("absent");
    const secretLetters = secret.split("");

    // PASS 1 → correct letters
    for (let i = 0; i < WORD_LEN; i++) {
        if (guess[i] === secret[i]) {
            result[i] = "correct";
            secretLetters[i] = null;
        }
    }

    // PASS 2 → present letters
    for (let i = 0; i < WORD_LEN; i++) {
        if (result[i] === "correct") continue;
        const index = secretLetters.indexOf(guess[i]);
        if (index !== -1) {
            result[i] = "present";
            secretLetters[index] = null;
        }
    }

    return result;
}

// ── SUBMIT GUESS ───────────────────────────────────
async function submitGuess() {
    if (currentGuess.length !== WORD_LEN) {
        shakeRow(currentRow);
        return;
    }

    const guess = currentGuess.join("").toUpperCase();

    inputLocked = true;

    

    const result = evaluateGuess(guess, secretWord);

    await flipRow(currentRow, result);
    colorKeyboard(guess, result);

    if (guess === secretWord) {
        gameOver = true;
        showWinDialogue();
        return;
    }

    currentRow++;
    currentCol = 0;
    currentGuess = [];
    inputLocked = false;

    if (currentRow === MAX_ROWS) {
        gameOver = true;
        showLoseDialogue();
    }
}

// ── TILE ANIMATIONS ────────────────────────────────
function flipRow(row, result) {
    return new Promise(resolve => {
        for (let c = 0; c < WORD_LEN; c++) {
            const tile = getTile(row, c);
            const delay = c * 300;
            setTimeout(() => {
                tile.classList.add("flip");
                setTimeout(() => tile.classList.add(result[c]), 250);
            }, delay);
        }
        setTimeout(resolve, WORD_LEN * 300 + 350);
    });
}

function shakeRow(row) {
    const el = document.getElementById("row-" + row);
    el.classList.add("shake");
    setTimeout(() => el.classList.remove("shake"), 600);
}

// ── KEYBOARD COLORS ───────────────────────────────
function colorKeyboard(guess, result) {
    const priority = { correct: 3, present: 2, absent: 1 };

    for (let i = 0; i < WORD_LEN; i++) {
        const L = guess[i].toUpperCase();
        const cur = kbState[L] || "none";
        if ((priority[result[i]] || 0) > (priority[cur] || 0)) {
            kbState[L] = result[i];
        }
    }

    document.querySelectorAll(".key").forEach(btn => {
        const k = btn.dataset.key;
        if (kbState[k]) {
            btn.className = "key";
            if (k === "ENTER" || k === "⌫") btn.classList.add("wide");
            btn.classList.add(kbState[k]);
        }
    });
}

// ── TOAST ─────────────────────────────────────────
function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2000);
}

// ── WIN / LOSE OVERLAYS ───────────────────────────
function showWinDialogue() {
    winOverlay.classList.add("visible");
    launchConfetti();

    // Update wins in database
    fetch("update_wins.php", { method: "POST" })
        .then(res => res.json())
        .then(data => {
            if (!data.success) console.log("Failed to update wins:", data.msg);
        });
}

function showLoseDialogue() {
    document.getElementById("lose-word").textContent = secretWord;
    loseOverlay.classList.add("visible");
}

// ── NEW GAME ─────────────────────────────────────
function newGame() {
    currentRow = 0;
    currentCol = 0;
    currentGuess = [];
    gameOver = false;
    inputLocked = false;
    kbState = {};

      // HIDE OVERLAYS
    document.getElementById("win-overlay").classList.remove("visible");
    document.getElementById("lose-overlay").classList.remove("visible");

    buildBoard();
    buildKeyboard();
    fetchWord();
}

// ── CONFETTI ─────────────────────────────────────
function launchConfetti() {
    const colors = ['#FF8C00','#98D831','#553A41','#E7DADD','#B3B5BC','#fff'];
    for (let i = 0; i < 72; i++) {
        const el = document.createElement("div");
        el.classList.add("confetti-piece");
        el.style.left = Math.random() * 100 + "vw";
        el.style.top = "-10px";
        el.style.background = colors[i % colors.length];
        el.style.width = (Math.random() * 9 + 5) + "px";
        el.style.height = (Math.random() * 9 + 5) + "px";
        el.style.borderRadius = Math.random() > 0.5 ? "50%" : "3px";
        el.style.animationDelay = (Math.random() * 1.2) + "s";
        el.style.animationDuration = (Math.random() * 1.5 + 1.8) + "s";
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 3500);
    }
}

// ── START GAME ────────────────────────────────────
async function startGame() {
    buildBoard();
    buildKeyboard();
    await fetchWord();
}

startGame();
function openLeaderboard() {
    const lbBody = document.getElementById("lb-body");
    lbBody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:#aaa;padding:20px;">Loading…</td></tr>`;
    
    fetch("leaderboard.php")
        .then(res => res.json())
        .then(data => {
            if (!data.length) {
                lbBody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:#aaa;padding:20px;">No entries yet</td></tr>`;
                return;
            }

            lbBody.innerHTML = "";
            data.forEach((row, index) => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${row.username}</td>
                    <td>${row.wins}</td>
                   
                `;
                lbBody.appendChild(tr);
            });
        });

    document.getElementById("leaderboard-overlay").classList.add("visible");
}

function closeLeaderboard() {
    document.getElementById("leaderboard-overlay").classList.remove("visible");
}