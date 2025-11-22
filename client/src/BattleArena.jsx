import React, { useState, useEffect } from 'react';
import { motion, LayoutGroup, AnimatePresence } from 'framer-motion';
import { io } from 'socket.io-client';

// --- IMPORT IMMAGINI ---
// Controlla che questi file esistano. Se uno manca, il gioco potrebbe rompersi.
import cardBackImg from './assets/card-back.png';
import bgTableImg from './assets/bg-table.jpg';
import cardsSheetImg from './assets/cards.jpg';
import waitingBgImg from './assets/play_stand_cards.jpg';

// Configurazione Socket
const socket = io('http://localhost:3000');

// --- VFX: ESPLOSIONE PARTICELLE ---
const ParticleExplosion = ({ color }) => {
    const [particles] = useState(() => Array.from({ length: 20 }).map((_, i) => ({
        id: i,
        x: Math.cos(Math.random() * Math.PI * 2) * (60 + Math.random() * 100),
        y: Math.sin(Math.random() * Math.PI * 2) * (60 + Math.random() * 100),
        size: 4 + Math.random() * 8,
        delay: Math.random() * 0.2
    })));

    return (
        <div className="absolute top-1/2 left-1/2 w-0 h-0 pointer-events-none z-50">
            {particles.map(p => (
                <motion.div key={p.id} className="absolute rounded-full"
                    style={{ backgroundColor: color, width: p.size, height: p.size, top: -p.size / 2, left: -p.size / 2 }}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                    animate={{ x: p.x, y: p.y, opacity: 0, scale: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut", delay: p.delay }}
                />
            ))}
        </div>
    );
};

// --- BARRA DELLA VITA ---
const HealthBar = ({ current, max, name, isEnemy }) => {
    // Safe check per evitare errori matematici
    const safeCurrent = current || 0;
    const safeMax = max || 30;
    const percentage = Math.max(0, Math.min(100, (safeCurrent / safeMax) * 100));

    return (
        <div style={{
            width: '260px', background: 'rgba(0,0,0,0.85)', borderRadius: '12px', padding: '8px',
            border: `2px solid ${isEnemy ? '#ef4444' : '#22c55e'}`,
            position: 'absolute', [isEnemy ? 'top' : 'bottom']: 20, [isEnemy ? 'left' : 'right']: 20, zIndex: 50,
            boxShadow: '0 0 20px rgba(0,0,0,0.6)'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'white', fontWeight: 'bold', fontSize: '14px', marginBottom: '6px', padding: '0 5px' }}>
                <span style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>{name}</span>
                <span>{safeCurrent} / {safeMax}</span>
            </div>
            <div style={{ width: '100%', height: '16px', background: '#333', borderRadius: '8px', overflow: 'hidden', border: '1px solid #555' }}>
                <motion.div
                    initial={{ width: '100%' }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ type: 'spring', stiffness: 100 }}
                    style={{ height: '100%', background: isEnemy ? 'linear-gradient(90deg, #ef4444, #b91c1c)' : 'linear-gradient(90deg, #4ade80, #16a34a)' }}
                />
            </div>
        </div>
    );
};

// --- COMPONENTE CARTA ---
const PlayingCard = ({ id, suit, value, isFaceUp, zone, index, onInteract, isMyTurn }) => {
    const isHand = zone === 'hand';
    const isMyField = zone === 'battlefield_p1';
    const isDraggable = isHand && isMyTurn;
    const isClickable = isMyField && isMyTurn;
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
        <motion.div
            layoutId={id}
            layout
            drag={isDraggable}
            dragSnapToOrigin={true}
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
            {isClickable && (
                <motion.div
                    animate={{ opacity: [0.4, 1, 0.4], boxShadow: ["0 0 5px gold", "0 0 20px gold", "0 0 5px gold"] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    style={{ position: 'absolute', inset: -3, borderRadius: '8px', border: '2px solid gold', pointerEvents: 'none', zIndex: 10 }}
                />
            )}

            <AnimatePresence>{showImpactVFX && <ParticleExplosion color={isRed ? '#ef4444' : '#fbbf24'} />}</AnimatePresence>

            <motion.div style={{ width: '100%', height: '100%', position: 'relative', transformStyle: 'preserve-3d' }}
                animate={{ rotateY: isFaceUp ? 0 : 180 }} transition={{ duration: 0.4 }}>
                <div style={{
                    position: 'absolute', inset: 0, backfaceVisibility: 'hidden', backgroundColor: 'white',
                    backgroundImage: `url(${cardsSheetImg})`, backgroundSize: "1550% 435%", backgroundPosition: getSpritePosition(),
                    borderRadius: '6px', border: '1px solid #999', overflow: 'hidden'
                }} />
                <div style={{
                    position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)',
                    backgroundColor: '#1e293b', backgroundImage: `url(${cardBackImg})`, backgroundSize: "cover", backgroundPosition: "center",
                    borderRadius: '6px', border: '2px solid white'
                }} />
            </motion.div>
        </motion.div>
    );
};

// --- MAIN ARENA ---
const BattleArena = () => {
    const [myRole, setMyRole] = useState(null);
    const [gameStarted, setGameStarted] = useState(false);
    const [gameState, setGameState] = useState(null); // Inizializziamo a null per check di sicurezza

    useEffect(() => {
        socket.on('role_assigned', ({ role }) => setMyRole(role));

        socket.on('game_start', (s) => {
            console.log("GAME START RECEIVED", s);
            setGameState(s);
            setGameStarted(true);
        });

        socket.on('state_update', (s) => {
            console.log("STATE UPDATE", s);
            setGameState(s);
        });

        socket.on('player_disconnected', () => {
            alert("Disconnesso!");
            window.location.reload();
        });

        return () => {
            socket.off('role_assigned'); socket.off('game_start');
            socket.off('state_update'); socket.off('player_disconnected');
        };
    }, []);

    const handleInteraction = (cardId, zone) => {
        if (!gameState || !gameState.currentTurn || gameState.winner) return;
        const isMyTurn = gameState.currentTurn === myRole;
        if (!isMyTurn) return;

        if (zone === 'hand') socket.emit('play_card', { cardId, role: myRole });
        else if (zone === 'battlefield') socket.emit('attack_opponent', { cardId, role: myRole });
    };

    const restartGame = () => socket.emit('restart_game');

    // --- SCHERMATA DI ATTESA ---
    if (!gameStarted) {
        return (
            <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                width: '100vw', height: '100vh',
                backgroundImage: `url(${waitingBgImg})`, backgroundSize: 'cover', backgroundPosition: 'center',
                position: 'relative', color: 'white', fontFamily: 'sans-serif'
            }}>
                <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }} />
                <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <p style={{ fontSize: '40px', fontWeight: 'bold', color: '#fbbf24', textShadow: '0 2px 10px rgba(0,0,0,0.8)', marginBottom: '20px' }}>
                        {myRole ? (myRole === 'p1' ? "PLAYER 1" : "PLAYER 2") : "Connessione..."}
                    </p>
                    <p style={{ fontSize: '20px', opacity: 0.9 }}>In attesa del secondo giocatore...</p>
                </div>
            </div>
        );
    }

    // SAFE CHECK: Se siamo in gioco ma gameState è rotto, evitiamo il crash
    if (!gameState || !gameState.p1Hand) return <div style={{ color: 'white' }}>Caricamento dati partita...</div>;

    // --- DATI SICURI ---
    const myHand = myRole === 'p1' ? gameState.p1Hand : gameState.p2Hand;
    const enemyHand = myRole === 'p1' ? gameState.p2Hand : gameState.p1Hand;
    const myField = myRole === 'p1' ? gameState.p1Field : gameState.p2Field;
    const enemyField = myRole === 'p1' ? gameState.p2Field : gameState.p1Field;
    const myHP = myRole === 'p1' ? gameState.p1HP : gameState.p2HP;
    const enemyHP = myRole === 'p1' ? gameState.p2HP : gameState.p1HP;
    const isMyTurn = gameState.currentTurn === myRole;

    return (
        <div style={{
            width: "100vw", height: "100vh", display: "flex", flexDirection: "column",
            // FALLBACK COLOR: Se l'immagine fallisce, vedrai VERDE, non BLU.
            backgroundColor: '#1a472a',
            backgroundImage: `url(${bgTableImg})`, backgroundRepeat: "repeat", backgroundSize: "400px",
            overflow: "hidden", userSelect: "none", position: 'relative'
        }}>

            {/* WINNER OVERLAY */}
            {gameState.winner && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)' }}>
                    <h1 style={{ fontSize: '80px', fontWeight: 'bold', marginBottom: '20px', color: gameState.winner === myRole ? '#fbbf24' : '#ef4444', textShadow: '0 0 30px currentColor' }}>
                        {gameState.winner === myRole ? "VICTORY!" : "DEFEAT"}
                    </h1>
                    <button onClick={restartGame} style={{ padding: '15px 40px', fontSize: '20px', borderRadius: '30px', border: 'none', background: 'white', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 0 20px white' }}>PLAY AGAIN</button>
                </div>
            )}

            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'white', fontSize: '50px', fontWeight: 'bold', opacity: 0.2, pointerEvents: 'none', whiteSpace: 'nowrap' }}>
                {isMyTurn ? "YOUR TURN" : "ENEMY TURN"}
            </div>

            <LayoutGroup>
                <HealthBar current={enemyHP} max={30} name="OPPONENT" isEnemy={true} />
                <HealthBar current={myHP} max={30} name="YOU" isEnemy={false} />

                {/* NEMICO */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
                        {enemyHand?.map((c, i) => <PlayingCard key={c.id} {...c} index={i} zone="enemy_hand" isFaceUp={false} isMyTurn={false} />)}
                    </div>
                    <div style={{ width: '80%', height: '140px', border: '2px dashed rgba(255,255,255,0.1)', borderRadius: '15px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        {enemyField?.map(c => <PlayingCard key={c.id} {...c} zone="battlefield_p2" isFaceUp={true} isMyTurn={false} />)}
                    </div>
                </div>

                <div style={{ height: '2px', background: 'rgba(255,255,255,0.1)', width: '90%', margin: '0 auto' }} />

                {/* GIOCATORE */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: '20px' }}>
                    <div style={{ width: '80%', height: '140px', border: '2px dashed rgba(0,255,0,0.2)', borderRadius: '15px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '20px' }}>
                        {myField?.length === 0 && <span style={{ color: 'rgba(255,255,255,0.2)' }}>Gioca carte qui per attaccare</span>}
                        {myField?.map(c => <PlayingCard key={c.id} {...c} zone="battlefield_p1" isFaceUp={true} isMyTurn={isMyTurn} onInteract={() => handleInteraction(c.id, 'battlefield')} />)}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'flex-end', width: '100%', justifyContent: 'center', position: 'relative' }}>
                        <div onClick={() => isMyTurn && socket.emit('draw_card', { role: myRole })} style={{ position: 'absolute', left: '10%', bottom: 0, cursor: isMyTurn ? 'pointer' : 'not-allowed' }}>
                            <div style={{ width: '100px', height: '140px', border: '2px dashed rgba(255,255,255,0.3)', borderRadius: '10px', position: 'absolute' }} />
                            {gameState.deck?.length > 0 && <div style={{ position: 'relative' }}><PlayingCard id="d" suit="back" value="" index={0} zone="deck" isFaceUp={false} /></div>}
                            <div style={{ color: 'white', marginTop: '150px', textAlign: 'center' }}>DECK ({gameState.deck?.length})</div>
                        </div>

                        <div style={{ display: 'flex', paddingLeft: '50px' }}>
                            {myHand?.map((c, i) => <PlayingCard key={c.id} {...c} index={i} zone="hand" isFaceUp={true} isMyTurn={isMyTurn} onInteract={() => handleInteraction(c.id, 'hand')} />)}
                        </div>

                        <button style={{ position: 'absolute', right: '10%', bottom: '20%', padding: '15px 30px', background: isMyTurn ? '#fbbf24' : 'gray', border: 'none', borderRadius: '30px', fontWeight: 'bold', cursor: isMyTurn ? 'pointer' : 'not-allowed', boxShadow: isMyTurn ? '0 0 15px #fbbf24' : 'none' }}
                            onClick={() => isMyTurn && socket.emit('end_turn')} disabled={!isMyTurn}>
                            {isMyTurn ? "END TURN" : "WAITING"}
                        </button>
                    </div>
                </div>
            </LayoutGroup>
        </div>
    );
};

export default BattleArena;