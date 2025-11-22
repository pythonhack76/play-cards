import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors());

const httpServer = createServer(app);
// Configura Socket.io per accettare connessioni dal Client (porta 5173)
const io = new Server(httpServer, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

// --- STATO DEL GIOCO (In memoria) ---
let players = []; // Array di socket ID [id1, id2]

let gameState = {
    deck: [],
    p1Hand: [], p2Hand: [],
    p1Field: [], p2Field: [],
    p1HP: 30, p2HP: 30,
    currentTurn: null,
    winner: null
};

// Calcola il danno in base al valore della carta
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
    suits.forEach(suit => {
        values.forEach(value => {
            deck.push({ id: `card-${idCounter++}`, suit, value });
        });
    });
    return deck.sort(() => Math.random() - 0.5);
};

const resetGame = () => {
    gameState = {
        deck: generateDeck(),
        p1Hand: [], p2Hand: [], p1Field: [], p2Field: [],
        p1HP: 30, p2HP: 30, currentTurn: 'p1', winner: null
    };
    // Pesca iniziale (5 carte)
    gameState.p1Hand = gameState.deck.splice(0, 5);
    gameState.p2Hand = gameState.deck.splice(0, 5);
    return gameState;
};

io.on('connection', (socket) => {
    console.log('Nuovo giocatore connesso:', socket.id);

    // GESTIONE LOBBY
    if (players.length < 2) {
        players.push(socket.id);

        const playerIndex = players.indexOf(socket.id);
        const role = playerIndex === 0 ? 'p1' : 'p2';
        socket.emit('role_assigned', { role });

        // Se siamo in 2, iniziamo!
        if (players.length === 2) {
            console.log("Partita Iniziata!");
            io.emit('game_start', resetGame());
        }
    } else {
        socket.emit('lobby_full');
    }

    // --- AZIONI DI GIOCO ---

    // 1. GIOCA CARTA (Dalla mano al campo)
    socket.on('play_card', ({ cardId, role }) => {
        if (gameState.currentTurn !== role || gameState.winner) return;

        const hand = role === 'p1' ? gameState.p1Hand : gameState.p2Hand;
        const field = role === 'p1' ? gameState.p1Field : gameState.p2Field;

        const cardIndex = hand.findIndex(c => c.id === cardId);
        if (cardIndex > -1) {
            const card = hand.splice(cardIndex, 1)[0];
            field.push(card);
        }
        io.emit('state_update', gameState);
    });

    // 2. ATTACCA AVVERSARIO
    socket.on('attack_opponent', ({ cardId, role }) => {
        if (gameState.currentTurn !== role || gameState.winner) return;

        const myField = role === 'p1' ? gameState.p1Field : gameState.p2Field;
        const card = myField.find(c => c.id === cardId);

        if (card) {
            const damage = getCardDamage(card.value);

            // Applica danno
            if (role === 'p1') gameState.p2HP -= damage;
            else gameState.p1HP -= damage;

            // Controlla vittoria
            if (gameState.p1HP <= 0) gameState.winner = 'p2';
            else if (gameState.p2HP <= 0) gameState.winner = 'p1';

            io.emit('state_update', gameState);
        }
    });

    // 3. PESCA CARTA
    socket.on('draw_card', ({ role }) => {
        if (gameState.currentTurn !== role || gameState.winner) return;
        if (gameState.deck.length > 0) {
            const card = gameState.deck.pop();
            if (role === 'p1') gameState.p1Hand.push(card);
            else gameState.p2Hand.push(card);
            io.emit('state_update', gameState);
        }
    });

    // 4. PASSA TURNO
    socket.on('end_turn', () => {
        if (gameState.winner) return;
        gameState.currentTurn = gameState.currentTurn === 'p1' ? 'p2' : 'p1';
        io.emit('state_update', gameState);
    });

    // 5. RESET (Ricomincia partita)
    socket.on('restart_game', () => {
        io.emit('game_start', resetGame());
    });

    // DISCONNESSIONE
    socket.on('disconnect', () => {
        console.log('Giocatore disconnesso:', socket.id);
        players = players.filter(id => id !== socket.id);

        if (players.length < 2) {
            // Reset totale se un giocatore esce
            gameState = { deck: [], p1Hand: [], p2Hand: [], p1Field: [], p2Field: [], p1HP: 30, p2HP: 30, currentTurn: null, winner: null };
            io.emit('player_disconnected');
        }
    });
});

httpServer.listen(3000, () => {
    console.log('SERVER ATTIVO SU PORTA 3000');
});