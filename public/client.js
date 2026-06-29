const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const socket = io();

const findGameBtn = document.getElementById('find-game-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const statusEl = document.getElementById('status');
const cells = Array.from(document.querySelectorAll('.cell'));

let mySymbol = null;
let myTurn = false;

function setStatus(text, classes = '') {
  statusEl.textContent = text;
  statusEl.className = classes;
}

function resetBoard() {
  cells.forEach(cell => {
    cell.textContent = '';
    cell.classList.remove('x', 'o', 'winner');
    cell.disabled = true;
  });
}

function setBoardActive(active) {
  cells.forEach(cell => {
    cell.disabled = !active || cell.textContent !== '';
  });
}

function setSearching(on) {
  findGameBtn.disabled = on;
  findGameBtn.classList.toggle('searching', on);
}

function startSearch() {
  resetBoard();
  playAgainBtn.hidden = true;
  setSearching(true);
  setStatus('Searching for opponent...');
  socket.emit('find-game');
}

findGameBtn.addEventListener('click', startSearch);

playAgainBtn.addEventListener('click', () => {
  playAgainBtn.hidden = true;
  startSearch();
});

cells.forEach(cell => {
  cell.addEventListener('click', () => {
    if (!myTurn || cell.textContent !== '' || cell.disabled) return;
    const index = parseInt(cell.dataset.index, 10);
    socket.emit('make-move', { index });
  });
});

socket.on('waiting', () => {
  setStatus('Waiting for another player...');
});

socket.on('game-start', ({ symbol }) => {
  mySymbol = symbol;
  myTurn = symbol === 'X';
  findGameBtn.classList.remove('searching'); // remove spinner, but keep button disabled during game
  const cls = `turn-${myTurn ? mySymbol.toLowerCase() : 'x'}${myTurn ? ' my-turn' : ''}`;
  setStatus(myTurn ? `Your turn (${mySymbol})` : "Opponent's turn (X goes first)", cls);
  setBoardActive(myTurn);
});

socket.on('move-made', ({ index, symbol, nextTurn }) => {
  const cell = cells[index];
  cell.textContent = symbol;
  cell.classList.add(symbol.toLowerCase());
  cell.disabled = true;

  myTurn = nextTurn === mySymbol;
  const cls = nextTurn ? `turn-${nextTurn.toLowerCase()}${myTurn ? ' my-turn' : ''}` : '';
  setStatus(myTurn ? `Your turn (${mySymbol})` : "Opponent's turn", cls);
  setBoardActive(myTurn);
});

socket.on('game-over', ({ winner, isDraw }) => {
  setBoardActive(false);

  if (isDraw) {
    setStatus("It's a draw!");
  } else if (winner === mySymbol) {
    setStatus('You win!', `turn-${mySymbol.toLowerCase()}`);
    highlightWinner();
  } else {
    setStatus('You lose!');
    highlightWinner();
  }

  playAgainBtn.hidden = false;
  findGameBtn.disabled = false;
});

socket.on('opponent-left', () => {
  setBoardActive(false);
  setStatus('Opponent disconnected.');
  playAgainBtn.hidden = false;
  findGameBtn.disabled = false;
});

function highlightWinner() {
  const board = cells.map(c => c.textContent || null);
  for (const [a, b, c] of WINNING_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      cells[a].classList.add('winner');
      cells[b].classList.add('winner');
      cells[c].classList.add('winner');
      return;
    }
  }
}
