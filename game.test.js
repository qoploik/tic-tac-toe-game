const { test } = require('node:test');
const assert = require('node:assert/strict');
const TicTacToeGame = require('./game');

test('X always goes first', () => {
  const g = new TicTacToeGame();
  const result = g.makeMove(0, 'X');
  assert.equal(result.symbol, 'X');
});

test('placing a move on an occupied cell returns valid: false', () => {
  const g = new TicTacToeGame();
  g.makeMove(0, 'X');
  const result = g.makeMove(0, 'O');
  assert.equal(result.valid, false);
});

test('playing out of turn returns valid: false', () => {
  const g = new TicTacToeGame();
  g.makeMove(0, 'X');
  const result = g.makeMove(1, 'X'); // X tries to play again before O
  assert.equal(result.valid, false);
});

test('after a win no more moves are allowed', () => {
  const g = new TicTacToeGame();
  g.makeMove(0, 'X');
  g.makeMove(3, 'O');
  g.makeMove(1, 'X');
  g.makeMove(4, 'O');
  g.makeMove(2, 'X'); // X wins (top row)
  const result = g.makeMove(5, 'O');
  assert.equal(result.valid, false);
});

test('a full board with no winner reports a draw', () => {
  const g = new TicTacToeGame();
  // X O X
  // X X O
  // O X O  — no winner
  g.makeMove(0, 'X');
  g.makeMove(1, 'O');
  g.makeMove(2, 'X');
  g.makeMove(5, 'O');
  g.makeMove(3, 'X');
  g.makeMove(6, 'O');
  g.makeMove(4, 'X');
  g.makeMove(8, 'O');
  const result = g.makeMove(7, 'X'); // last cell
  assert.equal(result.isDraw, true);
  assert.equal(result.winner, null);
});
