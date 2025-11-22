import React, { useState, useEffect } from 'react';
import { motion, LayoutGroup, AnimatePresence } from 'framer-motion';
import { io } from 'socket.io-client';

// --- IMPORT IMMAGINI ---
import cardBackImg from './assets/card-back.png';
import bgTableImg from './assets/bg-table.jpg';
import cardsSheetImg from './assets/cards.jpg';
import waitingBgImg from './assets/play_stand_cards.jpg';

// Suoni
import sndTurn from './assets/sounds/turn_switch.mp3';
import sndPlace from './assets/sounds/card_place.mp3';
import sndAttack from './assets/sounds/attack_hit.mp3';
import sndVictory from './assets/sounds/victory.mp3';

const socket = io('http://localhost:3000');

const playAudio = (soundName) => {
    const audioMap = { 'turn_switch': sndTurn, 'card_place': sndPlace, 'card_draw': sndPlace, 'attack_hit': sndAttack, 'victory': sndVictory };
    const file = audioMap[soundName];
    if (file) { const a = new Audio(file); a.volume = 0.5; a.play().catch(() => { }); }
};

const styles = {
    fullScreen: { width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', fontFamily: 'sans-serif', color: 'white', position: 'relative' },
    panel: { backgroundColor: '#0f172a', padding: '30px', borderRadius: '16px', border: '1px solid #ca8a04', boxShadow: '0 25px 50px rgba(0,0,0,0.5)', zIndex: 10, textAlign: 'center', width: '450px', position: 'relative', maxHeight: '90vh', overflowY: 'auto' },
    input: { padding: '12px', borderRadius: '8px', border: '1px solid #475569', backgroundColor: '#1e293b', color: 'white', fontSize: '16px', width: '100%', marginBottom: '10px', outline: 'none' },
    btn: { padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: '#ca8a04', color: 'black', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', width: '100%', marginTop: '10px' },
    roomItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', backgroundColor: '#1e293b', borderRadius: '8px', marginBottom: '8px', border: '1px solid #334155' }
};

// --- COMPONENTI UI ---
const TurnTimer = ({ timeLeft }) => {
    const pct = (timeLeft / 30) * 100;
    return <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '6px', background: '#333', zIndex: 60 }}><motion.div animate={{ width: `${pct}%` }} style={{ height: '100%', background: pct > 50 ? '#4ade80' : '#ef4444' }} /></div>
};

const HealthBar = ({ current, max, name, isEnemy }) => {
    const pct = Math.max(0, ((current || 0) / (max || 30)) * 100);
    return (
        <div style={{ position: 'absolute', [isEnemy ? 'top' : 'bottom']: 20, [isEnemy ? 'left' : 'right']: 20, width: '260px', background: 'rgba(0,0,0,0.8)', padding: '8px', borderRadius: '12px', border: `2px solid ${isEnemy ? '#ef4444' : '#22c55e'}`, zIndex: 50 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'white', fontWeight: 'bold', marginBottom: '5px' }}><span>{name}</span><span>{current}/{max}</span></div>
            <div style={{ width: '100%', height: '12px', background: '#333', borderRadius: '6px' }}><motion.div animate={{ width: `${pct}%` }} style={{ height: '100%', background: isEnemy ? '#ef4444' : '#22c55e' }} /></div>
        </div>
    );
};

const PlayingCard = ({ id, suit, value, isFaceUp, zone, index, onInteract, isMyTurn }) => {
    const isHand = zone === 'hand'; const isMyField = zone === 'battlefield_p1';
    const isDraggable = isHand && isMyTurn; const isClickable = isMyField && isMyTurn;
    const [showVFX, setShowVFX] = useState(false);

    const getPos = () => {
        const rows = { '♦': 0, '♣': 1, '♥': 2, '♠': 3 }; const cols = { 'A': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13 };
        return `${((cols[value] || 1) / 13) * 100}% ${(rows[suit] || 0) / 3 * 100}%`;
    };

    const getPowerText = () => {
        if (suit === '♥') return "❤️ CURA: Recupera 5 HP";
        if (suit === '♦') return "♦️ RICCHEZZA: Pesca 1 Carta";
        if (suit === '♣') return "♣️ RABBIA: Critico x1.5 se stai perdendo";
        return "♠️ POTENZA: Danno Puro";
    };

    useEffect(() => { if (zone && zone.includes('battlefield')) { const t = setTimeout(() => setShowVFX(false), 1000); setShowVFX(true); return () => clearTimeout(t); } }, [zone]);

    return (
        <motion.div layoutId={id} layout drag={isDraggable} dragSnapToOrigin onClick={() => isClickable && onInteract()} onDragEnd={(e, i) => isDraggable && i.offset.y < -100 && onInteract()}
            whileHover={isDraggable || isClickable ? { y: -20, scale: 1.1, zIndex: 100 } : {}}
            style={{
                width: zone.includes('hand') ? '100px' : '90px', height: zone.includes('hand') ? '140px' : '126px',
                position: 'relative', zIndex: index, marginLeft: zone === 'hand' ? '-40px' : '10px', marginBottom: zone === 'deck' ? `-${index * 0.5}px` : 0,
                cursor: isDraggable || isClickable ? 'pointer' : 'default'
            }}
            title={isFaceUp ? getPowerText() : ""}
        >
            {isClickable && <div style={{ position: 'absolute', inset: -2, border: '2px solid gold', borderRadius: '8px', animation: 'pulse 1s infinite' }} />}
            {showVFX && <div style={{ position: 'absolute', top: '50%', left: '50%', width: 100, height: 100, background: 'radial-gradient(circle, rgba(255,255,0,0.5) 0%, rgba(0,0,0,0) 70%)', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }} />}
            <motion.div animate={{ rotateY: isFaceUp ? 0 : 180 }} transition={{ duration: 0.4 }} style={{ width: '100%', height: '100%', transformStyle: 'preserve-3d' }}>
                <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', background: 'white', backgroundImage: `url(${cardsSheetImg})`, backgroundSize: '1550% 435%', backgroundPosition: getPos(), borderRadius: '6px', border: '1px solid #999', overflow: 'hidden' }} />
                <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: '#1e293b', backgroundImage: `url(${cardBackImg})`, backgroundSize: 'cover', borderRadius: '6px', border: '2px solid white' }} />
            </motion.div>
        </motion.div>
    );
};

const Leaderboard = ({ data }) => (
    <div style={{
        position: 'absolute', top: '20px', right: '20px', width: '250px',
        backgroundColor: 'rgba(0,0,0,0.9)', padding: '15px', borderRadius: '10px',
        border: '1px solid #eab308', zIndex: 50, boxShadow: '0 0 15px rgba(0,0,0,0.5)'
    }}>
        <h3 style={{ color: '#facc15', fontWeight: 'bold', borderBottom: '1px solid #555', paddingBottom: '5px', marginBottom: '10px' }}>🏆 CLASSIFICA</h3>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {data.map((p, i) => (
                <li key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '14px' }}>
                    <span>{i + 1}. {p.username}</span>
                    <span style={{ color: '#fef08a' }}>{p.chips} 💰</span>
                </li>
            ))}
        </ul>
    </div>
);

// --- MAIN ---
const BattleArena = () => {
    const [user, setUser] = useState(null);
    const [roomInput, setRoomInput] = useState('');
    const [betInput, setBetInput] = useState(50);
    const [currentRoom, setCurrentRoom] = useState(null);
    const [gameState, setGameState] = useState(null);
    const [timeLeft, setTimeLeft] = useState(30);
    const [leaderboard, setLeaderboard] = useState([]);
    const [availableRooms, setAvailableRooms] = useState([]); // NUOVO: Lista stanze

    useEffect(() => {
        socket.on('login_success', (data) => setUser(data));
        socket.on('leaderboard_update', setLeaderboard);
        socket.on('room_joined', ({ roomId }) => setCurrentRoom(roomId));
        socket.on('game_start', (s) => setGameState(s));
        socket.on('state_update', (s) => setGameState(s));
        socket.on('timer_tick', setTimeLeft);
        socket.on('play_sound', playAudio);

        // ASCOLTA AGGIORNAMENTI STANZE
        socket.on('rooms_list_update', (rooms) => setAvailableRooms(rooms));

        socket.on('player_disconnected', () => { alert("Avversario uscito!"); window.location.reload(); });
        socket.on('error_msg', (msg) => alert(msg));
        return () => {
            socket.off('login_success'); socket.off('state_update'); socket.off('timer_tick');
            socket.off('rooms_list_update');
        };
    }, []);

    const login = (e) => { e.preventDefault(); if (e.target.username.value.trim()) socket.emit('login', e.target.username.value); };

    const createRoom = () => {
        if (user.chips < betInput) return alert("Non hai abbastanza fiches!");
        socket.emit('create_room', { username: user.username, bet: parseInt(betInput), isPremium: user.is_premium });
    };

    const joinRoomById = (id) => socket.emit('join_room', { roomId: id, username: user.username, isPremium: user.is_premium });

    const interact = (cardId, zone) => {
        if (!gameState || gameState.currentTurn !== (gameState.p1.username === user.username ? 'p1' : 'p2')) return;
        socket.emit(zone === 'hand' ? 'play_card' : 'attack_opponent', { cardId, role: gameState.p1.username === user.username ? 'p1' : 'p2' });
    };

    // 1. LOGIN
    if (!user) return (
        <div style={{ ...styles.fullScreen, backgroundImage: `url(${waitingBgImg})`, backgroundSize: 'cover' }}>
            <div style={styles.overlay} />
            <form onSubmit={login} style={styles.panel}>
                <h1 style={{ color: '#eab308', fontSize: '32px', marginBottom: '20px' }}>CASINO BATTLE</h1>
                <input name="username" placeholder="Username" style={styles.input} required />
                <button type="submit" style={styles.btn}>ENTRA</button>
            </form>
        </div>
    );

    // 2. LOBBY (Con Lista Stanze)
    if (!currentRoom) return (
        <div style={{ ...styles.fullScreen, backgroundImage: `url(${waitingBgImg})`, backgroundSize: 'cover' }}>
            <div style={styles.overlay} />

            <Leaderboard data={leaderboard} />

            <div style={styles.panel}>
                <h2 style={{ fontSize: '24px', color: 'white' }}>Ciao, <span style={{ color: user.is_premium ? 'gold' : 'white' }}>{user.username}</span></h2>
                <p style={{ color: '#facc15', fontSize: '20px', margin: '10px 0' }}>💰 {user.chips}</p>

                <div style={{ borderTop: '1px solid #333', marginTop: '20px', paddingTop: '20px' }}>
                    <h3 style={{ color: 'white', marginBottom: '10px' }}>Crea Tavolo</h3>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '10px' }}>
                        <input type="number" value={betInput} onChange={e => setBetInput(e.target.value)} style={{ ...styles.input, width: '80px', marginBottom: 0, textAlign: 'center' }} />
                        <button onClick={createRoom} style={{ ...styles.btn, background: '#16a34a', marginTop: 0, width: 'auto' }}>CREA</button>
                    </div>
                </div>

                <div style={{ marginTop: '20px', textAlign: 'left' }}>
                    <h3 style={{ color: 'white', marginBottom: '10px' }}>Stanze Disponibili:</h3>
                    <div style={{ maxHeight: '150px', overflowY: 'auto' }}>
                        {availableRooms.length === 0 && <p style={{ color: '#aaa', fontSize: '14px' }}>Nessuna stanza. Creane una tu!</p>}
                        {availableRooms.map(room => (
                            <div key={room.id} style={styles.roomItem}>
                                <div>
                                    <span style={{ color: 'gold', fontWeight: 'bold' }}>{room.host}</span>
                                    <span style={{ color: '#ccc', fontSize: '12px', marginLeft: '10px' }}>Posta: {room.bet}💰</span>
                                </div>
                                <button onClick={() => joinRoomById(room.id)} style={{ padding: '5px 10px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>ENTRA</button>
                            </div>
                        ))}
                    </div>
                </div>

                <div style={{ marginTop: '20px', borderTop: '1px solid #333', paddingTop: '15px' }}>
                    <input value={roomInput} onChange={e => setRoomInput(e.target.value)} placeholder="ID Stanza Manuale" style={{ ...styles.input, marginBottom: 0 }} />
                    <button onClick={() => joinRoomById(roomInput)} style={{ ...styles.btn, marginTop: '5px', fontSize: '14px' }}>Unisciti con ID</button>
                </div>
            </div>
        </div>
    );

    // 3. ATTESA
    if (!gameState) return <div style={styles.fullScreen}>In attesa avversario... (ID: {currentRoom})</div>;

    const myRole = gameState.p1.username === user.username ? 'p1' : 'p2';
    const me = gameState[myRole];
    const enemy = gameState[myRole === 'p1' ? 'p2' : 'p1'];
    const isMyTurn = gameState.currentTurn === myRole;

    return (
        <div style={{ ...styles.fullScreen, backgroundColor: '#1a472a', backgroundImage: `url(${bgTableImg})`, backgroundRepeat: 'repeat', backgroundSize: '400px' }}>
            <TurnTimer timeLeft={timeLeft} />
            <div style={{ position: 'absolute', top: 60, color: 'white', fontSize: '20px', fontWeight: 'bold', textShadow: '0 2px 4px black', zIndex: 20 }}>
                {gameState.lastAction}
            </div>
            <div style={{ position: 'absolute', top: 30, color: 'rgba(255,255,255,0.6)', fontSize: '14px' }}>
                ROOM: {currentRoom} | PIATTO: <span style={{ color: '#facc15', fontWeight: 'bold' }}>{gameState.pot}💰</span>
            </div>

            {gameState.winner && (
                <div style={{ ...styles.overlay, zIndex: 100, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                    <h1 style={{ fontSize: '80px', color: gameState.winner === myRole ? '#fbbf24' : '#ef4444' }}>{gameState.winner === myRole ? "VITTORIA!" : "SCONFITTA"}</h1>
                    <p style={{ fontSize: '24px', marginBottom: '30px' }}>
                        {gameState.winner === myRole ? `+${gameState.bet} Fiches 💰` : `-${gameState.bet} Fiches 💸`}
                    </p>
                    <button onClick={() => socket.emit('restart_game')} style={{ ...styles.btn, width: 'auto', padding: '10px 40px' }}>GIOCA ANCORA</button>
                </div>
            )}

            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '60px', opacity: 0.1, fontWeight: 'bold', pointerEvents: 'none' }}>
                {isMyTurn ? "TUO TURNO" : "NEMICO"}
            </div>

            <LayoutGroup>
                <HealthBar current={enemy.hp} max={30} name={enemy.username} isEnemy />
                <HealthBar current={me.hp} max={30} name={me.username} />

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '20px', width: '100%' }}>
                    <div style={{ display: 'flex' }}>{enemy.hand.map((c, i) => <PlayingCard key={c.id} {...c} index={i} zone="enemy_hand" />)}</div>
                    <div style={{ width: '80%', height: '140px', border: '2px dashed rgba(255,255,255,0.1)', borderRadius: '15px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '10px' }}>
                        {enemy.field.map(c => <PlayingCard key={c.id} {...c} zone="field" />)}
                    </div>
                </div>

                <div style={{ height: '2px', background: 'rgba(255,255,255,0.1)', width: '90%', margin: '0 auto' }} />

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: '20px', width: '100%' }}>
                    <div style={{ width: '80%', height: '140px', border: '2px dashed rgba(0,255,0,0.2)', borderRadius: '15px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '20px' }}>
                        {me.field.map(c => <PlayingCard key={c.id} {...c} zone="battlefield_p1" isFaceUp isMyTurn={isMyTurn} onInteract={() => interact(c.id, 'battlefield')} />)}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                        <div onClick={() => isMyTurn && socket.emit('draw_card', { role: myRole })} style={{ width: '100px', height: '140px', border: '2px dashed #555', borderRadius: '10px', marginRight: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {gameState.deck.length > 0 && <PlayingCard id="d" suit="back" value="" zone="deck" />}
                        </div>
                        <div style={{ display: 'flex', paddingLeft: '40px' }}>{me.hand.map((c, i) => <PlayingCard key={c.id} {...c} index={i} zone="hand" isFaceUp isMyTurn={isMyTurn} onInteract={() => interact(c.id, 'hand')} />)}</div>
                        <button onClick={() => socket.emit('end_turn')} style={{ ...styles.btn, width: 'auto', marginLeft: '20px', background: isMyTurn ? '#fbbf24' : 'gray' }}>FINE TURNO</button>
                    </div>
                </div>
            </LayoutGroup>
        </div>
    );
};

export default BattleArena;