# Tic Tac Toe

Real-time multiplayer tic-tac-toe in the browser, powered by WebSockets.

## How to Play

1. Open the game in two browser tabs (or share the URL with a friend).
2. Click **Find Game** in both tabs — the server pairs you automatically.
3. Take turns clicking cells. X always goes first.
4. First to get three in a row wins. If the board fills with no winner, it's a draw.
5. Click **Play Again** to start a new match.

## Tech Stack

- **Node.js** — server runtime
- **Express** — serves static files
- **Socket.io** — real-time bidirectional communication
- **HTML / CSS / JS** — no frontend framework

## Run Locally

```bash
git clone https://github.com/your-username/tic-tac-toe.git
cd tic-tac-toe
npm install
node server.js
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How It Works

The server keeps all game state — the board, whose turn it is, and win detection live in `game.js` on the server. The client sends moves via WebSocket (`make-move`) and only updates the UI when the server confirms them (`move-made`). This prevents cheating and keeps both players in sync.

Matchmaking is handled by a waiting queue: the first player to click Find Game waits, the second triggers a pairing. Both are assigned to a private Socket.io room so events are only broadcast to the two players in that game.
