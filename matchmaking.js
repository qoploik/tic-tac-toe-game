const { randomUUID } = require('crypto');
const TicTacToeGame = require('./game');

const waitingQueue = [];
const activeGames = new Map();
const socketRooms = new Map();

function addToQueue(socket, io) {
  if (waitingQueue.length > 0) {
    const opponent = waitingQueue.shift();

    const roomId = randomUUID();
    const game = new TicTacToeGame();

    const [xSocket, oSocket] = Math.random() < 0.5
      ? [socket, opponent]
      : [opponent, socket];

    activeGames.set(roomId, {
      game,
      players: { X: xSocket.id, O: oSocket.id },
    });
    socketRooms.set(xSocket.id, roomId);
    socketRooms.set(oSocket.id, roomId);

    xSocket.join(roomId);
    oSocket.join(roomId);

    xSocket.emit('game-start', { symbol: 'X', roomId });
    oSocket.emit('game-start', { symbol: 'O', roomId });
  } else {
    waitingQueue.push(socket);
    socket.emit('waiting');
  }
}

function removeFromQueue(socket) {
  const index = waitingQueue.indexOf(socket);
  if (index !== -1) {
    waitingQueue.splice(index, 1);
  }
}

function handleDisconnect(socket, io) {
  removeFromQueue(socket);

  const roomId = socketRooms.get(socket.id);
  if (!roomId) return;

  const room = activeGames.get(roomId);
  if (room) {
    const opponentId = Object.values(room.players).find(id => id !== socket.id);
    if (opponentId) {
      io.to(opponentId).emit('opponent-left');
    }
    activeGames.delete(roomId);
  }

  socketRooms.delete(socket.id);
}

module.exports = { addToQueue, removeFromQueue, handleDisconnect, activeGames, socketRooms };
