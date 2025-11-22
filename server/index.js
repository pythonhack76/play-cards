import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import sqlite3 from 'sqlite3';

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: { origin: "http://localhost:5173", methods: ["GET", "POST"] }
});

// --- DB SETUP ---
const db = new sqlite3.Database('./casino.db');
db.run(`CREATE TABLE IF NOT EXISTS players (username TEXT PRIMARY KEY, chips INTEGER DEFAULT 1000, wins INTEGER DEFAULT 0)`);

// --- STATO GIOCO ---
let connectedSockets = {};
let gameInterval; // Variabile per il Timer

let gameState = {
    deck: [],
    p1: { id: null, username: '', hand: [], field: [], hp: 30 },
    p2: { id: null, username: '', hand: [], field: [], hp: 30 },
    currentTurn: null,
    winner: null,
    pot: 100,
    timeLeft: 30 // 30 Secondi per turno
};

// Helpers
const getCardDamage = (value) => {
    if (value === 'A') return 11;
    if (['K', 'Q', 'J', '10'].includes(value)) return 10;
    return parseInt(value) || 0;
};

const generateDeck = () => {
    const suits = ['♠', '♥', '♣', '♦'];
    const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    let deck = [];
    let idCounter = 0;
    suits.forEach(suit => values.forEach(value => deck.push({ id: `card-${idCounter++}`, suit, value })));
    return deck.sort(() => Math.random() - 0.5);
};

// --- LOGICA TIMER ---
const startTurnTimer = () => {
    clearInterval(gameInterval); // Pulisci timer precedente
    gameState.timeLeft = 30; // Reset a 30 secondi

    gameInterval = setInterval(() => {
        gameState.timeLeft--;

        // Emetti solo il tempo per non intasare la rete con tutto lo stato
        io.emit('timer_tick', gameState.timeLeft);

        if (gameState.timeLeft <= 0) {
            switchTurn(); // Tempo scaduto!
        }
    }, 1000);
};

const switchTurn = () => {
    if (gameState.winner) {
        clearInterval(gameInterval);
        return;
    }
    gameState.currentTurn = gameState.currentTurn === 'p1' ? 'p2' : 'p1';
    io.emit('state_update', gameState);
    io.emit('play_sound', 'turn_switch'); // Suono cambio turno
    startTurnTimer(); // Riavvia timer
};

// DB Helpers
const getPlayer = (username, callback) => {
    db.get("SELECT * FROM players WHERE username = ?", [username], (err, row) => {
        if (!row) {
            db.run("INSERT INTO players (username) VALUES (?)", [username], () => callback({ username, chips: 1000, wins: 0 }));
        } else callback(row);
    });
};

const updateGameResult = (winnerName, loserName) => {
    db.run("UPDATE players SET chips = chips + 50, wins = wins + 1 WHERE username = ?", [winnerName]);
    db.run("UPDATE players SET chips = chips - 50 WHERE username = ?", [loserName]);
};

const getLeaderboard = (cb) => db.all("SELECT username, chips, wins FROM players ORDER BY chips DESC LIMIT 5", [], (err, rows) => cb(rows || []));

const resetGame = () => {
    clearInterval(gameInterval);
    gameState.deck = generateDeck();
    gameState.p1.hand = gameState.deck.splice(0, 5); gameState.p1.field = []; gameState.p1.hp = 30;
    gameState.p2.hand = gameState.deck.splice(0, 5); gameState.p2.field = []; gameState.p2.hp = 30;
    gameState.currentTurn = 'p1'; gameState.winner = null;
    return gameState;
};

io.on('connection', (socket) => {

    socket.on('login', (username) => {
        connectedSockets[socket.id] = username;
        getPlayer(username, (playerData) => {
            socket.emit('login_success', playerData);
            getLeaderboard((rows) => io.emit('leaderboard_update', rows));

            if (!gameState.p1.id) {
                gameState.p1.id = socket.id; gameState.p1.username = username;
                socket.emit('role_assigned', { role: 'p1' });
            } else if (!gameState.p2.id) {
                gameState.p2.id = socket.id; gameState.p2.username = username;
                socket.emit('role_assigned', { role: 'p2' });
                io.emit('game_start', resetGame());
                startTurnTimer(); // Inizia il timer!
            } else socket.emit('lobby_full');
        });
    });

    socket.on('play_card', ({ cardId, role }) => {
        if (gameState.currentTurn !== role || gameState.winner) return;
        const player = role === 'p1' ? gameState.p1 : gameState.p2;
        const idx = player.hand.findIndex(c => c.id === cardId);
        if (idx > -1) {
            player.field.push(player.hand.splice(idx, 1)[0]);
            io.emit('state_update', gameState);
            io.emit('play_sound', 'card_place'); // SFX
        }
    });

    socket.on('attack_opponent', ({ cardId, role }) => {
        if (gameState.currentTurn !== role || gameState.winner) return;
        const attacker = role === 'p1' ? gameState.p1 : gameState.p2;
        const defender = role === 'p1' ? gameState.p2 : gameState.p1;
        const card = attacker.field.find(c => c.id === cardId);

        if (card) {
            defender.hp -= getCardDamage(card.value);
            io.emit('play_sound', 'attack_hit'); // SFX

            if (defender.hp <= 0) {
                gameState.winner = role;
                clearInterval(gameInterval); // Ferma timer
                updateGameResult(attacker.username, defender.username);
                io.emit('play_sound', 'victory'); // SFX Vittoria
                setTimeout(() => getLeaderboard((rows) => io.emit('leaderboard_update', rows)), 500);
            }
            io.emit('state_update', gameState);
        }
    });

    socket.on('draw_card', ({ role }) => {
        if (gameState.currentTurn !== role || gameState.winner) return;
        const player = role === 'p1' ? gameState.p1 : gameState.p2;
        if (gameState.deck.length > 0) {
            player.hand.push(gameState.deck.pop());
            io.emit('state_update', gameState);
            io.emit('play_sound', 'card_draw'); // SFX
        }
    });

    socket.on('end_turn', () => switchTurn()); // Usa la funzione condivisa

    socket.on('restart_game', () => {
        io.emit('game_start', resetGame());
        startTurnTimer();
    });

    socket.on('disconnect', () => {
        if (connectedSockets[socket.id]) delete connectedSockets[socket.id];
        if (gameState.p1.id === socket.id || gameState.p2.id === socket.id) {
            clearInterval(gameInterval);
            gameState.p1.id = null; gameState.p2.id = null; gameState.winner = null;
            io.emit('player_disconnected');
        }
    });
});

httpServer.listen(3000, () => console.log('SERVER + TIMER ON 3000'));