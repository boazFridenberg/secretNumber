const STORAGE_KEY = 'gtn_highscores_v1';
const DIFFICULTIES = {
  easy: { min: 1, max: 10, maxAttempts: 5 },
  medium: { min: 1, max: 50, maxAttempts: 7 },
  hard: { min: 1, max: 100, maxAttempts: 10 }
};

let target, attemptsLeft, difficulty = 'medium', history = [];

function startGame() {
  const {min, max, maxAttempts} = DIFFICULTIES[difficulty];
  target = Math.floor(Math.random() * (max - min + 1)) + min;
  attemptsLeft = maxAttempts;
  history = [];
  document.getElementById('range-display').textContent = `Number range: ${min}–${max}`;
  updateAttempts();
  clearMessages();
  renderHistory();
  toggleTryAgain(false);
  document.getElementById('guess-input').disabled = false;
  document.getElementById('guess-btn').disabled = false;
}

function updateAttempts() {
  document.getElementById('attempts-display').textContent = `Attempts left: ${attemptsLeft}/${DIFFICULTIES[difficulty].maxAttempts}`;
}

function clearMessages() {
  const feedback = document.getElementById('feedback');
  feedback.textContent = '';
  feedback.className = 'message';
}

function guessNumber() {
  const input = document.getElementById('guess-input');
  const value = parseInt(input.value);
  const {min, max} = DIFFICULTIES[difficulty];

  if (isNaN(value)) {
    return showToast('Please enter a valid number', 'error');
  }
  if (value < min || value > max) {
    return showToast(`Number must be between ${min} and ${max}`, 'error');
  }

  attemptsLeft--;
  if (value === target) {
    showToast(`You guessed it right! The number was ${target}`, 'success');
    input.disabled = true;
    document.getElementById('guess-btn').disabled = true;
    saveScorePrompt();
  } else {
    showToast(value < target ? 'Too low!' : 'Too high!', 'info');
    if (attemptsLeft <= 0) {
      showToast(`You lost! The number was ${target}`, 'error');
      input.disabled = true;
      document.getElementById('guess-btn').disabled = true;
      toggleTryAgain(true);
    }
  }

  history.push({guess: value, result: value === target ? '✔' : value < target ? '⬆' : '⬇'});
  renderHistory();
  updateAttempts();
  input.value = '';
  input.focus();
}

function renderHistory() {
  const historyDiv = document.getElementById('history');
  historyDiv.innerHTML = history.map(h => 
    `<div><span>${h.guess}</span><span>${h.result}</span></div>`
  ).join('');
}

function showToast(message, type) {
  let bgColor = "#333"; 
  if (type === "success") bgColor = "#4caf50";
  else if (type === "error") bgColor = "#f44336"; 
  else if (type === "info") bgColor = "#2196f3"; 

  Toastify({
    text: message,
    duration: 4000,
    close: true,
    gravity: "top",
    position: "center",
    backgroundColor: bgColor,
    stopOnFocus: true,
    style: {
      fontWeight: "700",
      fontSize: "1.2rem",
      borderRadius: "12px",
      boxShadow: "0 4px 14px rgba(0,0,0,0.3)"
    }
  }).showToast();
}

function saveScorePrompt() {
  let name = prompt('You won! Enter your name to save your score:');
  if (!name) {
    name = 'Anonymous';
  }
  saveScore(name);
  startGame();
}

function saveScore(name) {
  const scores = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  scores.push({
    name, 
    difficulty, 
    attempts: DIFFICULTIES[difficulty].maxAttempts - attemptsLeft,
    maxAttempts: DIFFICULTIES[difficulty].maxAttempts,
    date: new Date().toISOString()
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  renderHighscores();
}

function renderHighscores() {
  const scores = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  const scoreboard = document.getElementById('scoreboard');
  if (scores.length === 0) {
    scoreboard.classList.add('hidden');
    return;
  }
  scoreboard.classList.remove('hidden');
  document.getElementById('highscores').innerHTML = scores
    .sort((a,b) => new Date(b.date) - new Date(a.date))
    .map(s => `
      <div>
        <span>${s.name} - ${s.difficulty} - ${s.attempts}/${s.maxAttempts}</span>
        <span>${new Date(s.date).toLocaleDateString()}</span>
      </div>`)
    .join('');
}

function resetScores() {
  if (confirm('Are you sure you want to reset all highscores?')) {
    localStorage.removeItem(STORAGE_KEY);
    renderHighscores();
  }
}

function toggleTryAgain(show) {
  const tryAgainBtn = document.getElementById('try-again');
  tryAgainBtn.classList.toggle('hidden', !show);
}

document.querySelectorAll('.difficulty-selector button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.difficulty-selector button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    difficulty = btn.dataset.difficulty;
    startGame();
  });
});

document.getElementById('guess-btn').addEventListener('click', guessNumber);

document.getElementById('new-game').addEventListener('click', () => {
  startGame();
  toggleTryAgain(false);
});

document.getElementById('try-again').addEventListener('click', () => {
  startGame();
  toggleTryAgain(false);
});

document.getElementById('reset-scores').addEventListener('click', resetScores);

startGame();
renderHighscores();
