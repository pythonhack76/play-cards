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

const db = new sqlite3.Database('./casino.db');
db.run(`CREATE TABLE IF NOT EXISTS players (username TEXT PRIMARY KEY, chips INTEGER DEFAULT 1000, wins INTEGER DEFAULT 0, is_premium INTEGER DEFAULT 0)`);

let rooms = {};
let socketRoomMap = {};

// --- HELPERS LOGICA ---
const getCardDamage = (value) => {
    if (value === 'A') return 11;
    if (['K', 'Q', 'J', '10'].includes(value)) return 10;
    return parseInt(value) || 0;
};

const calculateEffect = (card, attacker, defender) => {
    let damage = 0;
    let message = "";
    if (card.value === 'A') damage = 11;
    else if (['K', 'Q', 'J', '10'].includes(card.value)) damage = 10;
    else damage = parseInt(card.value) || 0;

    if (card.suit === '♥') {
        attacker.hp = Math.min(30, attacker.hp + 5);
        message = `❤️ CURA +5`;
    } else if (card.suit === '♦') {
        message = `♦️ PESCA EXTRA`;
    } else if (card.suit === '♣') {
        if (attacker.hp < defender.hp) {
            damage = Math.floor(damage * 1.5);
            message = `♣️ CRITICO!`;
        } else message = `♣️ Attacco`;
    } else {
        message = `♠️ Attacco`;
    }
    return { damage, message };
};

const generateDeck = () => {
    const suits = ['♠', '♥', '♣', '♦'];
    const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    let deck = [];
    let idCounter = 0;
    suits.forEach(suit => values.forEach(value => deck.push({ id: `card-${idCounter++}`, suit, value })));
    return deck.sort(() => Math.random() - 0.5);
};

const createGameState = (roomId, betAmount) => ({
    id: roomId,
    deck: generateDeck(),
    p1: { id: null, username: '', hand: [], field: [], hp: 30, premium: false },
    p2: { id: null, username: '', hand: [], field: [], hp: 30, premium: false },
    currentTurn: null, winner: null,
    pot: betAmount * 2, bet: parseInt(betAmount),
    timeLeft: 30, timerInterval: null,
    lastAction: "In attesa..."
});

// --- GESTIONE STANZE DISPONIBILI ---
const broadcastRooms = () => {
    // Filtra solo le stanze che hanno 1 giocatore (in attesa del secondo)
    const availableRooms = Object.values(rooms)
        .filter(r => r.p1.id && !r.p2.id)
        .map(r => ({
            id: r.id,
            host: r.p1.username,
            bet: r.bet,
            isPremium: r.p1.premium
        }));
    io.emit('rooms_list_update', availableRooms);
};

// --- TIMER & TURNI ---
const startRoomTimer = (roomId) => {
    const room = rooms[roomId];
    if (!room) return;
    clearInterval(room.timerInterval);
    room.timeLeft = 30;
    room.timerInterval = setInterval(() => {
        room.timeLeft--;
        io.to(roomId).emit('timer_tick', room.timeLeft);
        if (room.timeLeft <= 0) switchTurn(roomId);
    }, 1000);
};

const switchTurn = (roomId) => {
    const room = rooms[roomId];
    if (!room || room.winner) return;
    room.currentTurn = room.currentTurn === 'p1' ? 'p2' : 'p1';
    io.to(roomId).emit('state_update', room);
    io.to(roomId).emit('play_sound', 'turn_switch');
    startRoomTimer(roomId);
};

// --- DB HELPERS ---
const getPlayer = (username, callback) => {
    db.get("SELECT * FROM players WHERE username = ?", [username], (err, row) => {
        if (!row) db.run("INSERT INTO players (username, is_premium) VALUES (?, 0)", [username], () => callback({ username, chips: 1000, wins: 0, is_premium: 0 }));
        else callback(row);
    });
};

const updateGameResult = (winnerName, loserName, bet) => {
    db.run("UPDATE players SET chips = chips + ?, wins = wins + 1 WHERE username = ?", [bet, winnerName]);
    db.run("UPDATE players SET chips = chips - ? WHERE username = ?", [bet, loserName]);
};

const getLeaderboard = (cb) => db.all("SELECT username, chips, wins, is_premium FROM players ORDER BY chips DESC LIMIT 5", [], (err, rows) => cb(rows || []));

// --- SOCKET ---
io.on('connection', (socket) => {
    // Appena connesso, manda la lista stanze
    broadcastRooms();

    socket.on('login', (username) => {
        getPlayer(username, (playerData) => {
            socket.emit('login_success', playerData);
            getLeaderboard((rows) => io.emit('leaderboard_update', rows));
            broadcastRooms(); // Aggiorna per sicurezza
        });
    });

    socket.on('create_room', ({ username, bet, isPremium }) => {
        const roomId = Math.random().toString(36).substring(2, 8).toUpperCase(); // ID più corto e leggibile
        rooms[roomId] = createGameState(roomId, bet);
        const room = rooms[roomId];

        room.p1.id = socket.id; room.p1.username = username; room.p1.premium = isPremium;
        room.p1.hand = room.deck.splice(0, 5);

        socket.join(roomId);
        socketRoomMap[socket.id] = roomId;

        socket.emit('room_joined', { roomId, role: 'p1' });
        socket.emit('state_update', room);

        broadcastRooms(); // Aggiorna la lista per gli altri
    });

    socket.on('join_room', ({ roomId, username, isPremium }) => {
        // Normalizza l'ID (rimuovi spazi e metti in maiuscolo)
        const cleanId = roomId.trim().toUpperCase();
        const room = rooms[cleanId];

        if (room && !room.p2.id && room.p1.id !== socket.id) {
            getPlayer(username, (data) => {
                if (data.chips < room.bet) {
                    socket.emit('error_msg', "Non hai abbastanza fiches!");
                    return;
                }
                room.p2.id = socket.id; room.p2.username = username; room.p2.premium = isPremium;
                room.p2.hand = room.deck.splice(0, 5);
                room.currentTurn = 'p1';
                room.lastAction = "Sfidante entrato! Inizia la battaglia.";

                socket.join(cleanId);
                socketRoomMap[socket.id] = cleanId;

                socket.emit('room_joined', { roomId: cleanId, role: 'p2' });
                io.to(cleanId).emit('game_start', room);
                startRoomTimer(cleanId);

                broadcastRooms(); // Rimuove la stanza dalla lista pubblica
            });
        } else {
            socket.emit('error_msg', "Stanza non valida o piena!");
        }
    });

    socket.on('play_card', ({ cardId, role }) => {
        const roomId = socketRoomMap[socket.id];
        const room = rooms[roomId];
        if (!room || room.currentTurn !== role || room.winner) return;
        const player = role === 'p1' ? room.p1 : room.p2;
        const idx = player.hand.findIndex(c => c.id === cardId);
        if (idx > -1) {
            player.field.push(player.hand.splice(idx, 1)[0]);
            io.to(roomId).emit('state_update', room);
            io.to(roomId).emit('play_sound', 'card_place');
        }
    });

    socket.on('attack_opponent', ({ cardId, role }) => {
        const roomId = socketRoomMap[socket.id];
        const room = rooms[roomId];
        if (!room || room.currentTurn !== role || room.winner) return;

        const attacker = role === 'p1' ? room.p1 : room.p2;
        const defender = role === 'p1' ? room.p2 : room.p1;
        const card = attacker.field.find(c => c.id === cardId);

        if (card) {
            const { damage, message } = calculateEffect(card, attacker, defender);
            defender.hp -= damage;
            room.lastAction = `${attacker.username}: ${message} (-${damage})`;

            if (card.suit === '♦' && room.deck.length > 0) attacker.hand.push(room.deck.pop());

            io.to(roomId).emit('play_sound', 'attack_hit');

            if (defender.hp <= 0) {
                room.winner = role;
                clearInterval(room.timerInterval);
                updateGameResult(attacker.username, defender.username, room.bet);
                io.to(roomId).emit('play_sound', 'victory');
                setTimeout(() => getLeaderboard((rows) => io.emit('leaderboard_update', rows)), 500);
            }
            io.to(roomId).emit('state_update', room);
        }
    });

    socket.on('draw_card', ({ role }) => {
        const roomId = socketRoomMap[socket.id];
        const room = rooms[roomId];
        if (!room || room.currentTurn !== role || room.winner) return;
        const player = role === 'p1' ? room.p1 : room.p2;
        if (room.deck.length > 0) {
            player.hand.push(room.deck.pop());
            io.to(roomId).emit('state_update', room);
            io.to(roomId).emit('play_sound', 'card_draw');
        }
    });

    socket.on('end_turn', () => { const r = socketRoomMap[socket.id]; if (r) switchTurn(r); });
    socket.on('restart_game', () => { /* Restart logic */ });
    socket.on('become_premium', (u) => { db.run("UPDATE players SET is_premium = 1, chips = chips - 500 WHERE username = ?", [u], () => getPlayer(u, d => socket.emit('login_success', d))); });

    socket.on('disconnect', () => {
        const roomId = socketRoomMap[socket.id];
        if (roomId) {
            io.to(roomId).emit('player_disconnected');
            clearInterval(rooms[roomId]?.timerInterval);
            delete rooms[roomId];
            delete socketRoomMap[socket.id];
            broadcastRooms(); // Aggiorna la lista
        }
    });
});

httpServer.listen(3000, () => console.log('SERVER ROOMS LIST ON 3000'));