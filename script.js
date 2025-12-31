// -------- GAME STATE --------
const game = {
  players: [],
  currentPlayerIndex: 0,
  boardSize: 30
};

let activeTopics = [];
let questionTimer = null;

// -------- QUESTIONS --------
const questions = {
  Cardiology: [
    { q: "What heart sound is associated with mitral stenosis?", options: ["S3", "Opening snap", "Ejection click", "S4"], answer: 1 },
    { q: "Which valve is affected in mitral regurgitation?", options: ["Tricuspid", "Mitral", "Aortic", "Pulmonary"], answer: 1 },
    { q: "Which artery is commonly involved in an MI?", options: ["LAD", "RCA", "LCX", "All of the above"], answer: 3 }
  ],
  Respiratory: [
    { q: "Which condition causes a restrictive lung pattern?", options: ["Asthma", "COPD", "Pulmonary fibrosis", "Bronchitis"], answer: 2 },
    { q: "What is the first-line treatment for asthma?", options: ["SABA", "ICS", "LABA", "Oxygen"], answer: 0 }
  ],
  Renal: [
    { q: "Which electrolyte is most affected in Addison’s disease?", options: ["Sodium", "Potassium", "Calcium", "Chloride"], answer: 1 },
    { q: "Which condition causes nephrotic syndrome?", options: ["Minimal change disease", "Pyelonephritis", "Renal artery stenosis", "UTI"], answer: 0 }
  ]
};

// -------- START GAME --------
document.getElementById("startGame").onclick = () => {
  game.players = [];

  for (let i = 1; i <= 4; i++) {
    const nameInput = document.getElementById(`player${i}`);
    const topicInput = document.getElementById(`topic${i}`);
    if (nameInput && nameInput.value.trim() !== "") {
      game.players.push({
        name: nameInput.value.trim(),
        topic: topicInput.value,
        position: 0,
        timeLeft: 30
      });
    }
  }

  if (game.players.length < 2) {
    alert("Enter at least 2 players.");
    return;
  }

  activeTopics = [...new Set(game.players.map(p => p.topic))];

  document.getElementById("setup").style.display = "none";
  document.getElementById("game").style.display = "block";

  updateUI();
  createBoard();
  askQuestion();
};

// -------- BOARD --------
function createBoard() {
  const boardDiv = document.getElementById("board");
  boardDiv.innerHTML = "";

  for (let i = 0; i < game.boardSize; i++) {
    const tile = document.createElement("div");
    tile.classList.add("tile");
    tile.id = `tile${i}`;
    tile.textContent = i + 1;
    boardDiv.appendChild(tile);
  }

  updateBoard();
}

function updateBoard() {
  for (let i = 0; i < game.boardSize; i++) {
    const tile = document.getElementById(`tile${i}`);
    tile.classList.remove("current-tile");
    tile.innerHTML = "";
    tile.textContent = i + 1;
  }

 game.players.forEach((p, index) => {
  const tile = document.getElementById(`tile${p.position}`);

  // Create a separate token for each player
  const marker = document.createElement("div");
  marker.classList.add("player-marker", `player${index + 1}`);
  tile.appendChild(marker);

  // Highlight current player tile
  if (index === game.currentPlayerIndex) {
    tile.classList.add("current-tile");
  }
});

}

// -------- QUESTION LOGIC --------
function askQuestion() {
  const player = game.players[game.currentPlayerIndex];
  const topic = activeTopics[Math.floor(Math.random() * activeTopics.length)];
  const qList = questions[topic];
  const q = qList[Math.floor(Math.random() * qList.length)];

  const area = document.getElementById("questionArea");
  area.innerHTML = `<p><strong>Topic:</strong> ${topic}</p><p>${q.q}</p>`;

  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.textContent = opt;
    btn.onclick = () => answerQuestion(i, q);
    area.appendChild(btn);
  });

  // Timer
  let timerBar = document.getElementById("timerBar");
  if (!timerBar) {
    timerBar = document.createElement("div");
    timerBar.id = "timerBar";
    timerBar.style.width = "100%";
    timerBar.style.height = "20px";
    timerBar.style.backgroundColor = "#ddd";
    timerBar.style.marginTop = "10px";

    let innerBar = document.createElement("div");
    innerBar.id = "innerTimerBar";
    innerBar.style.height = "100%";
    innerBar.style.width = "100%";
    innerBar.style.backgroundColor = "green";

    timerBar.appendChild(innerBar);
    area.appendChild(timerBar);
  }

  const innerBar = document.getElementById("innerTimerBar");
  innerBar.style.width = `${(player.timeLeft / 30) * 100}%`;
  innerBar.textContent = `${player.timeLeft}s`;

  clearInterval(questionTimer);
  questionTimer = setInterval(() => {
    player.timeLeft--;
    innerBar.style.width = `${(player.timeLeft / 30) * 100}%`;
    innerBar.textContent = `${player.timeLeft}s`;

    if (player.timeLeft <= 0) {
      clearInterval(questionTimer);
      alert("Time's up! Turn over.");
      player.timeLeft = 30;
      nextTurn();
    }
  }, 1000);
}

// -------- ANSWER LOGIC --------
function answerQuestion(choice, q) {
  const player = game.players[game.currentPlayerIndex];
  clearInterval(questionTimer);

  if (choice === q.answer) {
    player.position += 1;
    updateBoard();
    alert(`Correct! Move forward 1 tile.`);

    // Check win condition
    if (player.position >= game.boardSize - 1) {
      alert(`${player.name} wins the game! 🎉`);
      location.reload();
      return;
    }

    // Show pushback options BEFORE asking next question
    showPushbackOptions(player);

  } else {
    alert(`Wrong! Turn over.`);
    player.timeLeft = 30;
    nextTurn();
  }
}

function showPushbackOptions(currentPlayer) {
  const area = document.getElementById("pushbackArea");
  area.innerHTML = "<p>Choose a player to move back:</p>";
  area.style.display = "block";

  game.players.forEach(p => {
    if (p !== currentPlayer) {
      const btn = document.createElement("button");
      btn.textContent = p.name;
      btn.onclick = () => {
        p.position = Math.max(0, p.position - 1);
        updateBoard();
        alert(`${p.name} moves back 1 tile.`);

        area.style.display = "none";
        askQuestion(); // hot streak continues with timer
      };
      area.appendChild(btn);
    }
  });
}

// -------- NEXT TURN --------
function nextTurn() {
  clearInterval(questionTimer);
  game.currentPlayerIndex = (game.currentPlayerIndex + 1) % game.players.length;
  const nextPlayer = game.players[game.currentPlayerIndex];
  if (nextPlayer.timeLeft <= 0) nextPlayer.timeLeft = 30;
  updateUI();
  updateBoard();
  askQuestion();
}

// -------- UI UPDATE --------
function updateUI() {
  const player = game.players[game.currentPlayerIndex];
  document.getElementById("currentPlayer").textContent = `Current player: ${player.name}`;
  document.getElementById("scoreboard").textContent =
    game.players.map(p => `${p.name}: Tile ${p.position + 1}`).join(" | ");
}
