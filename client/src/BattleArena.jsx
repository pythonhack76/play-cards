import React, { useState, useEffect, useRef } from 'react';
import { motion, LayoutGroup, AnimatePresence } from 'framer-motion';
import { io } from 'socket.io-client';

// --- IMPORT IMMAGINI ---
import cardBackImg from './assets/card-back.png';
import bgTableImg from './assets/bg-table.jpg';
import cardsSheetImg from './assets/cards.jpg';
import waitingBgImg from './assets/play_stand_cards.jpg';

// --- IMPORT SUONI (Correzione: Importiamoli come moduli) ---
// Assicurati che i nomi dei file coincidano con quelli nella cartella src/assets/sounds/
import sndTurn from './assets/sounds/turn_switch.mp3';
import sndPlace from './assets/sounds/card_place.mp3';
import sndAttack from './assets/sounds/attack_hit.mp3';
import sndVictory from './assets/sounds/victory.mp3';
// Nota: Uso sndPlace anche per "draw" se non hai il file specifico card_draw.mp3

const socket = io('http://localhost:3000');

// --- AUDIO MANAGER ---
const playAudio = (soundName) => {
    // Mappa i nomi dei suoni agli oggetti importati
    const audioMap = {
        'turn_switch': sndTurn,
        'card_place': sndPlace,
        'card_draw': sndPlace, // Fallback: uso lo stesso suono del piazzamento
        'attack_hit': sndAttack,
        'victory': sndVictory
    };

    const file = audioMap[soundName];
    if (file) {
        const audio = new Audio(file);
        audio.volume = 0.5;
        // Il browser potrebbe bloccare l'audio se l'utente non ha ancora interagito con la pagina
        audio.play().catch(e => console.warn("Audio bloccato dal browser o file mancante:", e));
    }
};

// --- STILI ---
const styles = {
    fullScreen: {
        width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
        fontFamily: 'sans-serif', color: 'white', position: 'relative'
    },
    input: {
        padding: '12px', borderRadius: '8px', border: '1px solid #475569',
        backgroundColor: '#1e293b', color: 'white', fontSize: '16px', width: '100%',
        marginBottom: '15px', outline: 'none'
    },
    button: {
        padding: '12px 24px', borderRadius: '8px', border: 'none',
        backgroundColor: '#ca8a04', color: 'black', fontWeight: 'bold', fontSize: '16px',
        cursor: 'pointer', width: '100%', transition: 'transform 0.1s'
    },
    overlay: {
        position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)'
    },
    card: {
        backgroundColor: '#0f172a', padding: '30px', borderRadius: '16px',
        border: '1px solid #ca8a04', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        zIndex: 10, textAlign: 'center', width: '350px'
    }
};

// --- COMPONENTI UI ---

// Timer Bar
const TurnTimer = ({ timeLeft, totalTime = 30 }) => {
    const percentage = (timeLeft / totalTime) * 100;
    const color = percentage > 50 ? '#4ade80' : percentage > 20 ? '#facc15' : '#ef4444';

    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '6px', backgroundColor: '#333', zIndex: 60 }}>
            <motion.div
                initial={{ width: '100%' }}
                animate={{ width: `${percentage}%`, backgroundColor: color }}
                transition={{ duration: 1, ease: "linear" }}
                style={{ height: '100%' }}
            />
            <div style={{ position: 'absolute', top: '10px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.5)', padding: '5px 10px', borderRadius: '10px', fontWeight: 'bold', fontSize: '14px' }}>
                ⏱️ {timeLeft}s
            </div>
        </div>
    );
};

const Leaderboard = ({ data }) => (
    <div style={{
        position: 'absolute', top: '20px', right: '20px', width: '250px',
        backgroundColor: 'rgba(0,0,0,0.9)', padding: '15px', borderRadius: '10px',
        border: '1px solid #eab308', zIndex: 50, boxShadow: '0 0 15px rgba(0,0,0,0.5)'
    }}>
        <h3 style={{ color: '#facc15', fontWeight: 'bold', borderBottom: '1px solid #555', paddingBottom: '5px', marginBottom: '10px' }}>
            🏆 CLASSIFICA
        </h3>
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

const ParticleExplosion = ({ color }) => {
    const [particles] = useState(() => Array.from({ length: 20 }).map((_, i) => ({
        id: i, x: Math.cos(Math.random() * Math.PI * 2) * (60 + Math.random() * 100),
        y: Math.sin(Math.random() * Math.PI * 2) * (60 + Math.random() * 100),
        size: 4 + Math.random() * 8, delay: Math.random() * 0.2
    })));
    return (
        <div style={{ position: 'absolute', top: '50%', left: '50%', width: 0, height: 0, pointerEvents: 'none', zIndex: 50 }}>
            {particles.map(p => (
                <motion.div key={p.id} style={{ position: 'absolute', borderRadius: '50%', backgroundColor: color, width: p.size, height: p.size, top: -p.size / 2, left: -p.size / 2 }}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 1 }} animate={{ x: p.x, y: p.y, opacity: 0, scale: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut", delay: p.delay }}
                />
            ))}
        </div>
    );
};

const HealthBar = ({ current, max, name, isEnemy }) => {
    const percentage = Math.max(0, Math.min(100, ((current || 0) / (max || 30)) * 100));
    return (
        <div style={{
            width: '260px', background: 'rgba(0,0,0,0.85)', borderRadius: '12px', padding: '8px',
            border: `2px solid ${isEnemy ? '#ef4444' : '#22c55e'}`,
            position: 'absolute', [isEnemy ? 'top' : 'bottom']: 20, [isEnemy ? 'left' : 'right']: 20, zIndex: 50,
            boxShadow: '0 0 20px rgba(0,0,0,0.6)'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'white', fontWeight: 'bold', fontSize: '14px', marginBottom: '6px', padding: '0 5px' }}>
                <span style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>{name}</span>
                <span>{current || 0} / {max || 30}</span>
            </div>
            <div style={{ width: '100%', height: '16px', background: '#333', borderRadius: '8px', overflow: 'hidden', border: '1px solid #555' }}>
                <motion.div initial={{ width: '100%' }} animate={{ width: `${percentage}%` }}
                    style={{ height: '100%', background: isEnemy ? 'linear-gradient(90deg, #ef4444, #b91c1c)' : 'linear-gradient(90deg, #4ade80, #16a34a)' }}
                />
            </div>
        </div>
    );
};

const PlayingCard = ({ id, suit, value, isFaceUp, zone, index, onInteract, isMyTurn }) => {
    const isHand = zone === 'hand'; const isMyField = zone === 'battlefield_p1';
    const isDraggable = isHand && isMyTurn; const isClickable = isMyField && isMyTurn;
    const isRed = ['♥', '♦'].includes(suit);
    const [showImpactVFX, setShowImpactVFX] = useState(false);

    const getSpritePosition = () => {
        const suitRowMap = { '♦': 0, '♣': 1, '♥': 2, '♠': 3 };
        const valueColMap = { 'A': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13 };
        const row = suitRowMap[suit] !== undefined ? suitRowMap[suit] : 0;
        const col = valueColMap[value] || 1;
        return `${(col / 13) * 100}% ${(row / 3) * 100}%`;
    };

    useEffect(() => {
        if (zone && zone.includes('battlefield')) {
            const t1 = setTimeout(() => setShowImpactVFX(true), 50);
            const t2 = setTimeout(() => setShowImpactVFX(false), 1000);
            return () => { clearTimeout(t1); clearTimeout(t2); };
        }
    }, [zone]);

    return (
        <motion.div layoutId={id} layout drag={isDraggable} dragSnapToOrigin={true}
            onClick={() => { if (isClickable) onInteract(); }}
            onDragEnd={(event, info) => { if (isDraggable && info.offset.y < -100) onInteract(); }}
            style={{
                width: zone.includes('hand') || zone === 'deck' ? '100px' : '90px',
                height: zone.includes('hand') || zone === 'deck' ? '140px' : '126px',
                position: 'relative', cursor: (isDraggable || isClickable) ? 'pointer' : 'default',
                zIndex: zone === 'hand' ? index : 1,
                marginLeft: zone === 'hand' ? (index === 0 ? 0 : '-40px') : (zone === 'enemy_hand' ? '-60px' : '10px'),
                marginBottom: zone === 'deck' ? `-${index * 0.5}px` : '0',
            }}
            whileHover={(isDraggable || isClickable) ? { y: -20, scale: 1.1, zIndex: 100, transition: { duration: 0.2 } } : {}}
            className="preserve-3d"
        >
            {isClickable && <motion.div animate={{ opacity: [0.4, 1, 0.4], boxShadow: ["0 0 5px gold", "0 0 20px gold", "0 0 5px gold"] }} transition={{ duration: 1.5, repeat: Infinity }} style={{ position: 'absolute', inset: -3, borderRadius: '8px', border: '2px solid gold', pointerEvents: 'none', zIndex: 10 }} />}
            <AnimatePresence>{showImpactVFX && <ParticleExplosion color={isRed ? '#ef4444' : '#fbbf24'} />}</AnimatePresence>
            <motion.div style={{ width: '100%', height: '100%', position: 'relative', transformStyle: 'preserve-3d' }} animate={{ rotateY: isFaceUp ? 0 : 180 }} transition={{ duration: 0.4 }}>
                <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', backgroundColor: 'white', backgroundImage: `url(${cardsSheetImg})`, backgroundSize: "1550% 435%", backgroundPosition: getSpritePosition(), borderRadius: '6px', border: '1px solid #999', overflow: 'hidden' }} />
                <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', backgroundColor: '#1e293b', backgroundImage: `url(${cardBackImg})`, backgroundSize: "cover", backgroundPosition: "center", borderRadius: '6px', border: '2px solid white' }} />
            </motion.div>
        </motion.div>
    );
};

// --- MAIN ARENA ---
const BattleArena = () => {
    const [username, setUsername] = useState('');
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [playerStats, setPlayerStats] = useState(null);
    const [leaderboard, setLeaderboard] = useState([]);
    const [myRole, setMyRole] = useState(null);
    const [gameStarted, setGameStarted] = useState(false);
    const [gameState, setGameState] = useState(null);
    const [timeLeft, setTimeLeft] = useState(30); // Stato Timer Locale

    useEffect(() => {
        socket.on('login_success', (data) => { setPlayerStats(data); setIsLoggedIn(true); });
        socket.on('leaderboard_update', (data) => setLeaderboard(data));
        socket.on('role_assigned', ({ role }) => setMyRole(role));
        socket.on('game_start', (s) => { setGameState(s); setGameStarted(true); });
        socket.on('state_update', (s) => setGameState(s));

        // LISTENER AUDIO
        socket.on('play_sound', (soundName) => playAudio(soundName));

        // LISTENER TIMER
        socket.on('timer_tick', (time) => setTimeLeft(time));

        socket.on('player_disconnected', () => { alert("Disconnesso!"); window.location.reload(); });

        return () => {
            socket.off('login_success'); socket.off('leaderboard_update');
            socket.off('role_assigned'); socket.off('game_start');
            socket.off('state_update'); socket.off('player_disconnected');
            socket.off('play_sound'); socket.off('timer_tick');
        };
    }, []);

    const handleLogin = (e) => {
        e.preventDefault();
        if (username.trim()) socket.emit('login', username);
    };

    const handleInteraction = (cardId, zone) => {
        if (!gameState || !gameState.currentTurn || gameState.winner) return;
        const isMyTurn = gameState.currentTurn === myRole;
        if (!isMyTurn) return;
        if (zone === 'hand') socket.emit('play_card', { cardId, role: myRole });
        else if (zone === 'battlefield') socket.emit('attack_opponent', { cardId, role: myRole });
    };

    const restartGame = () => socket.emit('restart_game');

    // --- 1. LOGIN SCREEN ---
    if (!isLoggedIn) {
        return (
            <div style={{ ...styles.fullScreen, backgroundImage: `url(${waitingBgImg})`, backgroundSize: 'cover' }}>
                <div style={styles.overlay} />
                <div style={styles.card}>
                    <h1 style={{ fontSize: '32px', color: '#eab308', marginBottom: '20px', textTransform: 'uppercase' }}>Casino Battle</h1>
                    <form onSubmit={handleLogin}>
                        <input type="text" placeholder="Inserisci Username" style={styles.input} value={username} onChange={e => setUsername(e.target.value)} />
                        <button type="submit" style={styles.button}>ENTRA E GIOCA</button>
                    </form>
                </div>
                <Leaderboard data={leaderboard} />
            </div>
        );
    }

    // --- 2. WAITING SCREEN ---
    if (!gameStarted) {
        return (
            <div style={{ ...styles.fullScreen, backgroundImage: `url(${waitingBgImg})`, backgroundSize: 'cover' }}>
                <div style={styles.overlay} />
                <div style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
                    <h2 style={{ fontSize: '40px', color: '#eab308', textShadow: '0 2px 10px black' }}>Benvenuto, {playerStats?.username}!</h2>
                    <div style={{ fontSize: '24px', background: 'rgba(255,255,255,0.1)', padding: '10px 20px', borderRadius: '20px', border: '1px solid gold', margin: '20px auto', width: 'fit-content' }}>
                        💰 Fiches: {playerStats?.chips}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '15px', marginTop: '40px' }}>
                        <div style={{ width: '30px', height: '30px', border: '4px solid white', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}>
                            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                        </div>
                        <p style={{ fontSize: '20px', opacity: 0.9 }}>In attesa di un avversario...</p>
                    </div>
                </div>
                <Leaderboard data={leaderboard} />
            </div>
        );
    }

    if (!gameState || !gameState.p1) return <div style={styles.fullScreen}>Caricamento...</div>;

    // --- 3. GAME SCREEN ---
    const myHand = myRole === 'p1' ? gameState.p1.hand : gameState.p2.hand;
    const enemyHand = myRole === 'p1' ? gameState.p2.hand : gameState.p1.hand;
    const myField = myRole === 'p1' ? gameState.p1.field : gameState.p2.field;
    const enemyField = myRole === 'p1' ? gameState.p2.field : gameState.p1.field;
    const myHP = myRole === 'p1' ? gameState.p1.hp : gameState.p2.hp;
    const enemyHP = myRole === 'p1' ? gameState.p2.hp : gameState.p1.hp;
    const myName = myRole === 'p1' ? gameState.p1.username : gameState.p2.username;
    const enemyName = myRole === 'p1' ? gameState.p2.username : gameState.p1.username;
    const isMyTurn = gameState.currentTurn === myRole;

    return (
        <div style={{ ...styles.fullScreen, backgroundColor: '#1a472a', backgroundImage: `url(${bgTableImg})`, backgroundRepeat: 'repeat', backgroundSize: '400px' }}>

            {/* BARRA TIMER */}
            <TurnTimer timeLeft={timeLeft} />

            {gameState.winner && (
                <div style={{ ...styles.overlay, zIndex: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <h1 style={{ fontSize: '80px', fontWeight: 'bold', marginBottom: '20px', color: gameState.winner === myRole ? '#fbbf24' : '#ef4444', textShadow: '0 0 30px black' }}>
                        {gameState.winner === myRole ? "VITTORIA!" : "SCONFITTA"}
                    </h1>
                    <p style={{ fontSize: '24px', marginBottom: '30px' }}>
                        {gameState.winner === myRole ? "+50 Fiches 💰" : "-50 Fiches 💸"}
                    </p>
                    <button onClick={restartGame} style={{ ...styles.button, width: 'auto', fontSize: '20px', padding: '15px 40px' }}>GIOCA ANCORA</button>
                </div>
            )}

            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '50px', fontWeight: 'bold', opacity: 0.2, pointerEvents: 'none', whiteSpace: 'nowrap' }}>
                {isMyTurn ? "TUO TURNO" : "TURNO NEMICO"}
            </div>

            <LayoutGroup>
                <HealthBar current={enemyHP} max={30} name={enemyName || "Avversario"} isEnemy={true} />
                <HealthBar current={myHP} max={30} name={myName || "Tu"} isEnemy={false} />

                {/* NEMICO */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '20px', width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
                        {enemyHand?.map((c, i) => <PlayingCard key={c.id} {...c} index={i} zone="enemy_hand" isFaceUp={false} isMyTurn={false} />)}
                    </div>
                    <div style={{ width: '80%', height: '140px', border: '2px dashed rgba(255,255,255,0.1)', borderRadius: '15px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        {enemyField?.map(c => <PlayingCard key={c.id} {...c} zone="battlefield_p2" isFaceUp={true} isMyTurn={false} />)}
                    </div>
                </div>

                <div style={{ height: '2px', background: 'rgba(255,255,255,0.1)', width: '90%', margin: '0 auto' }} />

                {/* GIOCATORE */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: '20px', width: '100%' }}>
                    <div style={{ width: '80%', height: '140px', border: '2px dashed rgba(0,255,0,0.2)', borderRadius: '15px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '20px' }}>
                        {myField?.map(c => <PlayingCard key={c.id} {...c} zone="battlefield_p1" isFaceUp={true} isMyTurn={isMyTurn} onInteract={() => handleInteraction(c.id, 'battlefield')} />)}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'flex-end', width: '100%', justifyContent: 'center', position: 'relative' }}>
                        <div onClick={() => isMyTurn && socket.emit('draw_card', { role: myRole })} style={{ position: 'absolute', left: '10%', bottom: 0, cursor: isMyTurn ? 'pointer' : 'not-allowed' }}>
                            <div style={{ width: '100px', height: '140px', border: '2px dashed rgba(255,255,255,0.3)', borderRadius: '10px', position: 'absolute' }} />
                            {gameState.deck?.length > 0 && <div style={{ position: 'relative' }}><PlayingCard id="d" suit="back" value="" index={0} zone="deck" isFaceUp={false} /></div>}
                            <div style={{ color: 'white', marginTop: '150px', textAlign: 'center', textShadow: '0 1px 3px black' }}>MAZZO ({gameState.deck?.length})</div>
                        </div>

                        <div style={{ display: 'flex', paddingLeft: '50px' }}>
                            {myHand?.map((c, i) => <PlayingCard key={c.id} {...c} index={i} zone="hand" isFaceUp={true} isMyTurn={isMyTurn} onInteract={() => handleInteraction(c.id, 'hand')} />)}
                        </div>

                        <button style={{ position: 'absolute', right: '10%', bottom: '20%', padding: '15px 30px', background: isMyTurn ? '#fbbf24' : 'gray', border: 'none', borderRadius: '30px', fontWeight: 'bold', cursor: isMyTurn ? 'pointer' : 'not-allowed', boxShadow: isMyTurn ? '0 0 15px #fbbf24' : 'none' }}
                            onClick={() => isMyTurn && socket.emit('end_turn')} disabled={!isMyTurn}>
                            {isMyTurn ? "PASSA TURNO" : "ATTENDI..."}
                        </button>
                    </div>
                </div>
            </LayoutGroup>
        </div>
    );
};

export default BattleArena;