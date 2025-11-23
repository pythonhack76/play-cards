import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import sqlite3 from 'sqlite3';

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: { origin: "http://localhost:5173", methods: ["GET", "POST"] }
});

// --- DATABASE SCHEMA COMPLETO ---
const db = new sqlite3.Database('./casino_complete.db');

// Tabelle principali
db.serialize(() => {
    // Giocatori con sistema XP e avatar
    db.run(`CREATE TABLE IF NOT EXISTS players (
        username TEXT PRIMARY KEY, 
        password TEXT DEFAULT NULL,
        email TEXT DEFAULT NULL,
        chips INTEGER DEFAULT 1000, 
        wins INTEGER DEFAULT 0,
        losses INTEGER DEFAULT 0,
        total_games INTEGER DEFAULT 0,
        level INTEGER DEFAULT 1,
        xp INTEGER DEFAULT 0,
        avatar TEXT DEFAULT 'default',
        is_premium INTEGER DEFAULT 0,
        created_at INTEGER DEFAULT (strftime('%s', 'now')),
        last_login INTEGER DEFAULT (strftime('%s', 'now')),
        last_daily_bonus INTEGER DEFAULT 0
    )`);

    // Inventario giocatore (skin, sfondi, effetti)
    db.run(`CREATE TABLE IF NOT EXISTS inventory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT,
        item_type TEXT,
        item_id TEXT,
        purchased_at INTEGER DEFAULT (strftime('%s', 'now')),
        FOREIGN KEY (username) REFERENCES players(username)
    )`);

    // Achievement del giocatore
    db.run(`CREATE TABLE IF NOT EXISTS player_achievements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT,
        achievement_id TEXT,
        unlocked_at INTEGER DEFAULT (strftime('%s', 'now')),
        FOREIGN KEY (username) REFERENCES players(username)
    )`);

    // Statistiche dettagliate
    db.run(`CREATE TABLE IF NOT EXISTS stats (
        username TEXT PRIMARY KEY,
        total_damage_dealt INTEGER DEFAULT 0,
        total_damage_received INTEGER DEFAULT 0,
        cards_played INTEGER DEFAULT 0,
        total_playtime INTEGER DEFAULT 0,
        win_streak INTEGER DEFAULT 0,
        best_win_streak INTEGER DEFAULT 0,
        FOREIGN KEY (username) REFERENCES players(username)
    )`);

    console.log('✅ Database inizializzato con schema completo');
});

// --- CONFIGURAZIONE SHOP ---
const SHOP_ITEMS = {
    card_backs: [
        { id: 'dragon', name: 'Drago Rosso', price: 500, description: 'Dorso carte con drago' },
        { id: 'cyber', name: 'Cyberpunk', price: 750, description: 'Stile futuristico neon' },
        { id: 'gold', name: 'Oro Reale', price: 1000, description: 'Lusso massimo' },
        { id: 'nature', name: 'Natura', price: 500, description: 'Foglie e fiori' }
    ],
    table_bg: [
        { id: 'casino', name: 'Casino Classico', price: 300, description: 'Feltro rosso elegante' },
        { id: 'space', name: 'Spazio', price: 600, description: 'Galassia stellata' },
        { id: 'wood', name: 'Legno Antico', price: 400, description: 'Tavolo in legno' }
    ],
    effects: [
        { id: 'fire', name: 'Fiamme', price: 800, description: 'Particelle di fuoco' },
        { id: 'lightning', name: 'Fulmini', price: 800, description: 'Scariche elettriche' },
        { id: 'sparkle', name: 'Scintille', price: 500, description: 'Effetto brillantini' }
    ]
};

// --- CONFIGURAZIONE ACHIEVEMENTS ---
const ACHIEVEMENTS = [
    { id: 'first_win', name: 'Prima Vittoria', description: 'Vinci la tua prima partita', reward: 100 },
    { id: 'win_5', name: 'Vincitore', description: 'Vinci 5 partite', reward: 250 },
    { id: 'win_10', name: 'Veterano', description: 'Vinci 10 partite', reward: 500 },
    { id: 'win_streak_3', name: 'Serie', description: 'Vinci 3 partite di fila', reward: 300 },
    { id: 'rich', name: 'Ricco', description: 'Accumula 5000 fiches', reward: 500 },
    { id: 'dealer', name: 'Mazziere', description: 'Gioca 100 carte', reward: 200 },
    { id: 'critical', name: 'Critico', description: 'Fai 10 danni critici (Fiori)', reward: 300 },
    { id: 'healer', name: 'Guaritore', description: 'Cura 50 HP totali (Cuori)', reward: 250 }
];

// --- SISTEMA XP E LIVELLI ---
const getXpForLevel = (level) => level * 100; // 100 XP per livello 1, 200 per livello 2, etc.

const addXp = (username, xpAmount, callback) => {
    db.get("SELECT level, xp FROM players WHERE username = ?", [username], (err, row) => {
        if (!row) return callback(null);

        let newXp = row.xp + xpAmount;
        let newLevel = row.level;
        let leveledUp = false;

        while (newXp >= getXpForLevel(newLevel)) {
            newXp -= getXpForLevel(newLevel);
            newLevel++;
            leveledUp = true;
        }

        db.run("UPDATE players SET level = ?, xp = ? WHERE username = ?", [newLevel, newXp, username], () => {
            if (leveledUp) {
                // Ricompensa per level up: 100 fiches
                db.run("UPDATE players SET chips = chips + 100 WHERE username = ?", [username]);
            }
            callback({ leveledUp, newLevel, newXp });
        });
    });
};

// --- LOGICA DI GIOCO (COME PRIMA) ---
const getCardDamage = (value) => {
    if (value === 'A') return 11;
    if (['K', 'Q', 'J', '10'].includes(value)) return 10;
    return parseInt(value) || 0;
};

const calculateEffect = (card, attacker, defender) => {
    let damage = 0;
    let message = "";
    let isCritical = false;

    if (card.value === 'A') damage = 11;
    else if (['K', 'Q', 'J', '10'].includes(card.value)) damage = 10;
    else damage = parseInt(card.value) || 0;

    if (card.suit === '♥') {
        const healAmount = Math.min(5, 30 - attacker.hp);
        attacker.hp = Math.min(30, attacker.hp + 5);
        message = `❤️ CURA +${healAmount}`;
        // Traccia healing per achievement
        attacker.totalHealing = (attacker.totalHealing || 0) + healAmount;
    } else if (card.suit === '♦') {
        message = `♦️ PESCA`;
    } else if (card.suit === '♣') {
        if (attacker.hp < defender.hp) {
            damage = Math.floor(damage * 1.5);
            message = `♣️ CRITICO!`;
            isCritical = true;
            attacker.criticalHits = (attacker.criticalHits || 0) + 1;
        } else message = `♣️ Attacco`;
    } else {
        message = `♠️ Attacco`;
    }

    return { damage, message, isCritical };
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
    p1: {
        id: null, username: '', hand: [], field: [], hp: 30, premium: false,
        cardsPlayed: 0, totalHealing: 0, criticalHits: 0
    },
    p2: {
        id: null, username: '', hand: [], field: [], hp: 30, premium: false,
        cardsPlayed: 0, totalHealing: 0, criticalHits: 0
    },
    currentTurn: null,
    winner: null,
    pot: betAmount * 2,
    bet: parseInt(betAmount),
    timeLeft: 30,
    lastAction: "In attesa...",
    startTime: Date.now()
});

const getSerializableState = (room) => ({
    id: room.id,
    deck: room.deck,
    p1: room.p1,
    p2: room.p2,
    currentTurn: room.currentTurn,
    winner: room.winner,
    pot: room.pot,
    bet: room.bet,
    timeLeft: room.timeLeft,
    lastAction: room.lastAction
});

// Versione che nasconde le carte in mano dell'avversario
const getStateForPlayer = (room, role) => {
    const state = {
        id: room.id,
        deck: { length: room.deck.length },  // Solo numero di carte, non il contenuto
        currentTurn: room.currentTurn,
        winner: room.winner,
        pot: room.pot,
        bet: room.bet,
        timeLeft: room.timeLeft,
        lastAction: room.lastAction
    };

    if (role === 'p1') {
        // P1 vede le sue carte in mano, ma non quelle di P2
        state.p1 = room.p1;
        state.p2 = {
            ...room.p2,
            hand: room.p2.hand.map(c => ({ id: c.id, faceDown: true }))  // Dorso carta
        };
    } else {
        // P2 vede le sue carte in mano, ma non quelle di P1
        state.p2 = room.p2;
        state.p1 = {
            ...room.p1,
            hand: room.p1.hand.map(c => ({ id: c.id, faceDown: true }))  // Dorso carta
        };
    }

    return state;
};

// Helper per inviare stato personalizzato a entrambi i giocatori
const broadcastGameState = (room) => {
    const p1Socket = io.sockets.sockets.get(room.p1.id);
    if (p1Socket) {
        p1Socket.emit('state_update', getStateForPlayer(room, 'p1'));
    }

    const p2Socket = io.sockets.sockets.get(room.p2.id);
    if (p2Socket) {
        p2Socket.emit('state_update', getStateForPlayer(room, 'p2'));
    }
};

// --- GESTIONE STANZE ---
let rooms = {};
let socketRoomMap = {};

const broadcastRooms = () => {
    const availableRooms = Object.values(rooms)
        .filter(r => r.p1.id && !r.p2.id)
        .map(r => ({ id: r.id, host: r.p1.username, bet: r.bet }));
    io.emit('rooms_list_update', availableRooms);
};

const startRoomTimer = (roomId) => {
    const room = rooms[roomId];
    if (!room) return;

    if (room.timerInterval) clearInterval(room.timerInterval);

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
    broadcastGameState(room);
    io.to(roomId).emit('play_sound', 'turn_switch');
    startRoomTimer(roomId);
};

// --- DATABASE HELPERS ---
const getPlayer = (username, callback, avatarOverride = null) => {
    db.get("SELECT * FROM players WHERE username = ?", [username], (err, row) => {

        if (!row) {
            const avatarValue = avatarOverride || "default";

            db.run(
                `INSERT INTO players (username, avatar, is_premium, last_login)
                 VALUES (?, ?, 0, strftime('%s','now'))`,
                [username, avatarValue],
                () => {
                    db.run("INSERT INTO stats (username) VALUES (?)", [username]);

                    callback({
                        username,
                        avatar: avatarValue,
                        chips: 1000,
                        wins: 0,
                        losses: 0,
                        total_games: 0,
                        xp: 0,
                        level: 1,
                        is_premium: 0
                    });
                }
            );
        }

        else {
            db.run(
                "UPDATE players SET last_login = strftime('%s','now') WHERE username = ?",
                [username]
            );
            callback(row);
        }
    });
};

const updateGameResult = (winnerName, loserName, bet, room) => {
    const playTime = Math.floor((Date.now() - room.startTime) / 1000);

    // Aggiorna vincitore
    db.run(`UPDATE players SET 
            chips = chips + ?, 
            wins = wins + 1, 
            total_games = total_games + 1 
            WHERE username = ?`, [bet, winnerName]);

    // Aggiorna perdente
    db.run(`UPDATE players SET 
            chips = chips - ?, 
            losses = losses + 1, 
            total_games = total_games + 1 
            WHERE username = ?`, [bet, loserName]);

    // Stats vincitore
    const winner = room.winner === 'p1' ? room.p1 : room.p2;
    const loser = room.winner === 'p1' ? room.p2 : room.p1;

    db.run(`UPDATE stats SET 
            cards_played = cards_played + ?,
            total_playtime = total_playtime + ?,
            win_streak = win_streak + 1,
            best_win_streak = MAX(best_win_streak, win_streak + 1)
            WHERE username = ?`,
        [winner.cardsPlayed, playTime, winnerName]);

    // Stats perdente (resetta streak)
    db.run(`UPDATE stats SET 
            cards_played = cards_played + ?,
            total_playtime = total_playtime + ?,
            win_streak = 0
            WHERE username = ?`,
        [loser.cardsPlayed, playTime, loserName]);

    // Aggiungi XP (+50 per vittoria, +20 per sconfitta)
    addXp(winnerName, 50, (result) => {
        if (result && result.leveledUp) {
            io.emit('level_up', { username: winnerName, newLevel: result.newLevel });
        }
    });
    addXp(loserName, 20, () => { });

    // Controlla achievements
    checkAchievements(winnerName);
    checkAchievements(loserName);
};

const checkAchievements = (username) => {
    db.get("SELECT * FROM players WHERE username = ?", [username], (err, player) => {
        if (!player) return;

        db.get("SELECT * FROM stats WHERE username = ?", [username], (err, stats) => {
            const newAchievements = [];

            // Controlla ogni achievement
            ACHIEVEMENTS.forEach(ach => {
                // Verifica se già sbloccato
                db.get("SELECT * FROM player_achievements WHERE username = ? AND achievement_id = ?",
                    [username, ach.id], (err, row) => {
                        if (row) return; // Già sbloccato

                        let unlock = false;

                        if (ach.id === 'first_win' && player.wins >= 1) unlock = true;
                        if (ach.id === 'win_5' && player.wins >= 5) unlock = true;
                        if (ach.id === 'win_10' && player.wins >= 10) unlock = true;
                        if (ach.id === 'win_streak_3' && stats.win_streak >= 3) unlock = true;
                        if (ach.id === 'rich' && player.chips >= 5000) unlock = true;
                        if (ach.id === 'dealer' && stats.cards_played >= 100) unlock = true;

                        if (unlock) {
                            db.run("INSERT INTO player_achievements (username, achievement_id) VALUES (?, ?)",
                                [username, ach.id], () => {
                                    db.run("UPDATE players SET chips = chips + ? WHERE username = ?",
                                        [ach.reward, username]);

                                    // Notifica al client
                                    const sockets = io.sockets.sockets;
                                    for (let [socketId, socket] of sockets) {
                                        db.get("SELECT username FROM players WHERE username = ?", [username], (err, row) => {
                                            if (row) {
                                                socket.emit('achievement_unlocked', {
                                                    achievement: ach,
                                                    username: username
                                                });
                                            }
                                        });
                                    }
                                });
                        }
                    });
            });
        });
    });
};

const getLeaderboard = (filter, cb) => {
    let query = "SELECT username, chips, wins, level FROM players ORDER BY chips DESC LIMIT 10";

    db.all(query, [], (err, rows) => cb(rows || []));
};

const getDailyBonus = (username, callback) => {
    db.get("SELECT last_daily_bonus FROM players WHERE username = ?", [username], (err, row) => {
        if (!row) return callback({ canClaim: false });

        const now = Math.floor(Date.now() / 1000);
        const lastBonus = row.last_daily_bonus || 0;
        const dayInSeconds = 24 * 60 * 60;

        if (now - lastBonus >= dayInSeconds) {
            // Può reclamare
            const bonus = 200;
            db.run("UPDATE players SET chips = chips + ?, last_daily_bonus = ? WHERE username = ?",
                [bonus, now, username], () => {
                    callback({ canClaim: true, amount: bonus });
                });
        } else {
            // Deve aspettare
            const timeLeft = dayInSeconds - (now - lastBonus);
            callback({ canClaim: false, timeLeft });
        }
    });
};

// --- SOCKET EVENTS ---
io.on('connection', (socket) => {
    console.log('🔌 Client connesso:', socket.id);
    broadcastRooms();

    // LOGIN compatibile con stringa o oggetto
    socket.on("login", (payload) => {

        // accetta: "piero" oppure { username: "piero", password: "" }
        const username = typeof payload === "string"
            ? payload.trim()
            : (payload?.username || "").trim();

        if (!username) {
            socket.emit("login_failed", "Username non valido");
            return;
        }

        getPlayer(username, (playerData) => {
            if (!playerData) {
                socket.emit("login_failed", "Errore: player non trovato");
                return;
            }

            // 💰 SISTEMA RICARICA AUTOMATICA
            // Se le fiches sono sotto la puntata minima, ricarica automaticamente
            if (playerData.chips < 50) {
                db.run("UPDATE players SET chips = chips + 100 WHERE username = ?",
                    [username],
                    (err) => {
                        if (!err) {
                            playerData.chips += 100;
                            socket.emit("chips_reload", {
                                message: "🎁 Le tue fiches erano esaurite! Ti abbiamo ricaricato +100💰 gratuite!",
                                newBalance: playerData.chips
                            });
                        }
                    }
                );
            }

            socket.emit("login_success", playerData);
            getLeaderboard("all", (rows) => io.emit("leaderboard_update", rows));
            broadcastRooms();
        });
    });


    // REGISTRAZIONE COMPLETA
    socket.on("register", (payload) => {
        const username = (payload?.username || "").trim();
        const password = payload?.password || null;
        const avatar = payload?.avatar || "default";

        if (!username) {
            socket.emit("login_failed", "Username non valido");
            return;
        }

        // controlla se esiste già
        db.get("SELECT username FROM players WHERE username = ?", [username], (err, row) => {
            if (err) {
                socket.emit("login_failed", "Errore interno DB");
                return;
            }

            if (row) {
                // già esiste → fai login
                getPlayer(username, (data) => {
                    socket.emit("login_success", data);
                    getLeaderboard("all", (rows) => io.emit("leaderboard_update", rows));
                    broadcastRooms();
                });
                return;
            }

            // nuovo player
            db.run(
                `INSERT INTO players (username, password, avatar, is_premium, last_login)
             VALUES (?, ?, ?, 0, strftime('%s','now'))`,
                [username, password, avatar],
                (err2) => {
                    if (err2) {
                        socket.emit("login_failed", "Errore creazione player");
                        return;
                    }

                    db.run("INSERT INTO stats (username) VALUES (?)", [username], () => {
                        getPlayer(username, (playerData) => {
                            socket.emit("login_success", playerData);
                            getLeaderboard("all", (rows) => io.emit("leaderboard_update", rows));
                            broadcastRooms();
                        });
                    });
                }
            );
        });
    });

    socket.on('get_shop_items', () => {
        socket.emit('shop_items', SHOP_ITEMS);
    });

    socket.on('get_player_inventory', (username) => {
        db.all("SELECT * FROM inventory WHERE username = ?", [username], (err, rows) => {
            socket.emit('player_inventory', rows || []);
        });
    });

    socket.on('purchase_item', ({ username, itemType, itemId, price }) => {
        db.get("SELECT chips FROM players WHERE username = ?", [username], (err, row) => {
            if (!row || row.chips < price) {
                socket.emit('purchase_failed', 'Fiches insufficienti');
                return;
            }

            // Controlla se già possiede l'item
            db.get("SELECT * FROM inventory WHERE username = ? AND item_id = ?",
                [username, itemId], (err, existing) => {
                    if (existing) {
                        socket.emit('purchase_failed', 'Già acquistato');
                        return;
                    }

                    // Acquista
                    db.run("UPDATE players SET chips = chips - ? WHERE username = ?", [price, username]);
                    db.run("INSERT INTO inventory (username, item_type, item_id) VALUES (?, ?, ?)",
                        [username, itemType, itemId], () => {
                            socket.emit('purchase_success', { itemType, itemId });
                            getPlayer(username, (playerData) => socket.emit('player_data_update', playerData));
                        });
                });
        });
    });

    socket.on('claim_daily_bonus', (username) => {
        getDailyBonus(username, (result) => {
            socket.emit('daily_bonus_result', result);
            if (result.canClaim) {
                getPlayer(username, (playerData) => socket.emit('player_data_update', playerData));
            }
        });
    });

    socket.on('get_achievements', (username) => {
        db.all("SELECT * FROM player_achievements WHERE username = ?", [username], (err, rows) => {
            socket.emit('player_achievements', {
                unlocked: rows || [],
                available: ACHIEVEMENTS
            });
        });
    });

    socket.on('get_leaderboard', (filter = 'all') => {
        getLeaderboard(filter, (rows) => {
            socket.emit('leaderboard_update', rows);
        });
    });

    socket.on('request_rooms', () => {
        broadcastRooms();
    });

    // Eventi di gioco (come prima)
    socket.on('create_room', ({ username, bet, isPremium }) => {
        const roomId = Math.random().toString(36).substring(2, 6).toUpperCase();
        rooms[roomId] = createGameState(roomId, bet);
        const room = rooms[roomId];

        room.p1.id = socket.id;
        room.p1.username = username;
        room.p1.premium = isPremium;
        room.p1.hand = room.deck.splice(0, 5);

        socket.join(roomId);
        socketRoomMap[socket.id] = roomId;

        socket.emit('room_joined', { roomId, role: 'p1' });
        // Usa un piccolo delay per assicurarsi che il frontend (BattleArena) sia montato e in ascolto
        setTimeout(() => {
            socket.emit('game_start', getStateForPlayer(room, 'p1'));
        }, 100);
        broadcastRooms();
    });

    socket.on('join_room', ({ roomId, username, isPremium }) => {
        const cleanId = roomId.trim().toUpperCase();
        const room = rooms[cleanId];

        if (room && !room.p2.id && room.p1.id !== socket.id) {
            getPlayer(username, (data) => {
                // 💰 SISTEMA RICARICA AUTOMATICA
                if (data.chips < room.bet) {
                    // Ricarica automaticamente 100 fiches
                    db.run("UPDATE players SET chips = chips + 100 WHERE username = ?",
                        [username],
                        (err) => {
                            if (err) {
                                socket.emit('error_msg', "Errore durante la ricarica fiches!");
                                return;
                            }

                            // Aggiorna il saldo locale
                            data.chips += 100;

                            // Notifica il giocatore
                            socket.emit("chips_reload", {
                                message: "🎁 Ricarica automatica: +100💰! Ora puoi entrare nella stanza.",
                                newBalance: data.chips
                            });

                            // Controlla di nuovo se ora ha abbastanza
                            if (data.chips < room.bet) {
                                socket.emit('error_msg', "Non hai ancora abbastanza fiches! Puntata: " + room.bet + "💰");
                                return;
                            }

                            // Procedi con l'ingresso nella stanza
                            room.p2.id = socket.id;
                            room.p2.username = username;
                            room.p2.premium = isPremium;
                            room.p2.hand = room.deck.splice(0, 5);
                            room.currentTurn = 'p1';
                            room.lastAction = "Sfidante connesso!";

                            socket.join(cleanId);
                            socketRoomMap[socket.id] = cleanId;

                            socket.emit('room_joined', { roomId: cleanId, role: 'p2' });
                            setTimeout(() => {
                                const p1Socket = io.sockets.sockets.get(room.p1.id);
                                if (p1Socket) p1Socket.emit('game_start', getStateForPlayer(room, 'p1'));

                                const p2Socket = io.sockets.sockets.get(room.p2.id);
                                if (p2Socket) p2Socket.emit('game_start', getStateForPlayer(room, 'p2'));

                                startRoomTimer(cleanId);
                            }, 100);
                            broadcastRooms();
                        }
                    );
                } else {
                    // Ha abbastanza fiches, procedi normalmente
                    room.p2.id = socket.id;
                    room.p2.username = username;
                    room.p2.premium = isPremium;
                    room.p2.hand = room.deck.splice(0, 5);
                    room.currentTurn = 'p1';
                    room.lastAction = "Sfidante connesso!";

                    socket.join(cleanId);
                    socketRoomMap[socket.id] = cleanId;

                    socket.emit('room_joined', { roomId: cleanId, role: 'p2' });
                    setTimeout(() => {
                        const p1Socket = io.sockets.sockets.get(room.p1.id);
                        if (p1Socket) p1Socket.emit('game_start', getStateForPlayer(room, 'p1'));

                        const p2Socket = io.sockets.sockets.get(room.p2.id);
                        if (p2Socket) p2Socket.emit('game_start', getStateForPlayer(room, 'p2'));

                        startRoomTimer(cleanId);
                    }, 100);
                    broadcastRooms();
                }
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
            const card = player.hand.splice(idx, 1)[0];
            player.field.push(card);
            player.cardsPlayed++;
            room.lastAction = `${player.username} ha giocato ${card.value}${card.suit}`;

            broadcastGameState(room);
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
            defender.hp = Math.max(0, defender.hp - damage);
            room.lastAction = `${attacker.username}: ${message} (-${damage} HP)`;

            if (card.suit === '♦' && room.deck.length > 0) {
                attacker.hand.push(room.deck.pop());
            }

            io.to(roomId).emit('play_sound', 'attack_hit');

            if (defender.hp <= 0) {
                room.winner = role;
                clearInterval(room.timerInterval);
                room.timerInterval = null;

                // PRIMA: Emetti lo stato con il vincitore così l'overlay appare immediatamente
                broadcastGameState(room);
                io.to(roomId).emit('play_sound', 'victory');

                // DOPO: Aggiorna database e ricarica dati (con delay per far vedere la vittoria)
                updateGameResult(attacker.username, defender.username, room.bet, room);

                setTimeout(() => {
                    getLeaderboard('all', (rows) => io.emit('leaderboard_update', rows));

                    // Aggiorna i dati dei giocatori MA non cambiargli schermata
                    getPlayer(attacker.username, (attackerData) => {
                        const attackerSocket = io.sockets.sockets.get(room[role].id);
                        if (attackerSocket) {
                            attackerSocket.emit('player_data_update', attackerData);
                        }
                    });

                    const loserRole = role === 'p1' ? 'p2' : 'p1';
                    getPlayer(defender.username, (defenderData) => {
                        const defenderSocket = io.sockets.sockets.get(room[loserRole].id);
                        if (defenderSocket) {
                            defenderSocket.emit('player_data_update', defenderData);
                        }
                    });
                }, 2000);  // 2 secondi per vedere la schermata vittoria
            } else {
                // Solo se NON c'è vincitore, emetti state_update personalizzato
                broadcastGameState(room);
            }
        }
    });

    socket.on('draw_card', ({ role }) => {
        const roomId = socketRoomMap[socket.id];
        const room = rooms[roomId];

        if (!room || room.currentTurn !== role || room.winner) return;

        const player = role === 'p1' ? room.p1 : room.p2;

        if (room.deck.length > 0) {
            const card = room.deck.pop();
            player.hand.push(card);
            room.lastAction = `${player.username} ha pescato una carta`;

            broadcastGameState(room);
            io.to(roomId).emit('play_sound', 'card_draw');
        }
    });

    socket.on('end_turn', () => {
        const roomId = socketRoomMap[socket.id];
        if (roomId) switchTurn(roomId);
    });

    socket.on('become_premium', (username) => {
        db.run("UPDATE players SET is_premium = 1, chips = chips - 500 WHERE username = ? AND chips >= 500", [username], function (err) {
            if (err || this.changes === 0) {
                socket.emit('error_msg', 'Impossibile diventare Premium. Fiches insufficienti?');
                return;
            }
            getPlayer(username, (data) => {
                socket.emit('player_data_update', data);
                socket.emit('achievement_notification', {
                    message: '⭐ Sei ora un giocatore PREMIUM!',
                    type: 'success'
                });
            });
        });
    });

    socket.on('disconnect', () => {
        const roomId = socketRoomMap[socket.id];

        if (roomId && rooms[roomId]) {
            if (rooms[roomId].timerInterval) {
                clearInterval(rooms[roomId].timerInterval);
            }

            io.to(roomId).emit('player_disconnected');
            delete rooms[roomId];
            delete socketRoomMap[socket.id];
            broadcastRooms();
        }

        console.log('🔌 Client disconnesso:', socket.id);
    });
});

// Cleanup periodico
setInterval(() => {
    Object.keys(rooms).forEach(roomId => {
        const room = rooms[roomId];
        if (!room.p1.id && !room.p2.id) {
            if (room.timerInterval) clearInterval(room.timerInterval);
            delete rooms[roomId];
        }
    });
}, 5 * 60 * 1000);

// --- API REST (opzionale per stats) ---
app.get('/api/stats/:username', (req, res) => {
    const { username } = req.params;

    db.get("SELECT * FROM players WHERE username = ?", [username], (err, player) => {
        db.get("SELECT * FROM stats WHERE username = ?", [username], (err, stats) => {
            res.json({ player, stats });
        });
    });
});

httpServer.listen(3000, () => console.log('🎰 SERVER CASINO BATTLE COMPLETO SU PORTA 3000'));