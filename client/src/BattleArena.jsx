import React, { useState, useEffect } from 'react';
import { motion, LayoutGroup } from 'framer-motion';
import { socket } from './socket';

// --- IMPORT IMMAGINI ---
import cardBackImg from './assets/card-back.png';
import bgTableImg from './assets/bg-table.jpg';
import cardsSheetImg from './assets/cards.jpg';

// --- AUDIO MANAGER ---
const playAudio = (soundName) => {
    const audioMap = {
        turn_switch: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3',
        card_draw: 'https://assets.mixkit.co/active_storage/sfx/2570/2570-preview.mp3',
        attack_hit: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
        victory: 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3'
    };

    const file = audioMap[soundName];
    if (file) {
        const audio = new Audio(file);
        audio.volume = 0.3;
        audio.play().catch(() => { });
    }
};

// --- CALCOLO POSIZIONE SPRITE ---
const getSpritePosition = (suit, value) => {
    // Ordine semi (dall'alto): ♦, ♣, ♥, ♠
    const suits = ['♦', '♣', '♥', '♠'];
    // Ordine valori (da sinistra, dopo il dorso)
    const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

    const suitIndex = suits.indexOf(suit);
    const valueIndex = values.indexOf(value);

    if (suitIndex === -1 || valueIndex === -1) return { x: 0, y: 0 };

    const cardWidth = 98;
    const cardHeight = 151;

    // Prima colonna = dorso → +1
    const x = -(valueIndex + 1) * cardWidth;
    const y = -suitIndex * cardHeight;

    return { x, y };
};

// --- STILI ---
const styles = {
    fullScreen: {
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        fontFamily: 'sans-serif',
        color: 'white',
        position: 'relative'
    },
    overlay: {
        position: 'absolute',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(5px)',
        zIndex: 90
    },
    button: {
        padding: '12px 24px',
        borderRadius: '8px',
        border: 'none',
        backgroundColor: '#ca8a04',
        color: 'black',
        fontWeight: 'bold',
        fontSize: '16px',
        cursor: 'pointer',
        transition: 'all 0.2s'
    }
};

// --- COMPONENTI UI ---
const TurnTimer = ({ timeLeft, totalTime = 30 }) => {
    const clamped = Math.max(0, Math.min(totalTime, timeLeft));
    const percentage = (clamped / totalTime) * 100;
    const color = percentage > 50 ? '#4ade80' : percentage > 20 ? '#facc15' : '#ef4444';

    return (
        <div
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '6px',
                backgroundColor: '#333',
                zIndex: 60
            }}
        >
            <motion.div
                animate={{ width: `${percentage}%`, backgroundColor: color }}
                transition={{ duration: 0.5, ease: 'linear' }}
                style={{ height: '100%' }}
            />
            <div
                style={{
                    position: 'absolute',
                    top: '10px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'rgba(0,0,0,0.8)',
                    padding: '8px 15px',
                    borderRadius: '10px',
                    fontWeight: 'bold',
                    fontSize: '16px',
                    border: '1px solid rgba(255,255,255,0.2)'
                }}
            >
                ⏱️ {clamped}s
            </div>
        </div>
    );
};

const Leaderboard = ({ data }) => (
    <div
        style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            width: '250px',
            backgroundColor: 'rgba(0,0,0,0.9)',
            padding: '15px',
            borderRadius: '10px',
            border: '1px solid #eab308',
            zIndex: 50,
            boxShadow: '0 0 15px rgba(0,0,0,0.5)'
        }}
    >
        <h3
            style={{
                margin: 0,
                marginBottom: '10px',
                fontSize: '16px',
                color: '#facc15',
                textAlign: 'center'
            }}
        >
            🏆 Classifica Live
        </h3>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, maxHeight: '260px', overflowY: 'auto' }}>
            {data.map((p, i) => (
                <li
                    key={p.username}
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '6px 0',
                        fontSize: '14px',
                        borderBottom: '1px solid rgba(255,255,255,0.05)'
                    }}
                >
                    <span style={{ color: p.is_premium ? '#fbbf24' : 'white' }}>
                        {i + 1}. {p.username}
                    </span>
                    <span style={{ color: '#fef08a' }}>
                        {p.chips}💰 ({p.wins}W)
                    </span>
                </li>
            ))}
        </ul>
    </div>
);

const HealthBar = ({ current, max, name, isEnemy, isPremium }) => {
    const safeCurrent = current || 0;
    const safeMax = max || 30;
    const percentage = Math.max(0, Math.min(100, (safeCurrent / safeMax) * 100));
    const nameColor = isPremium ? '#fbbf24' : 'white';

    return (
        <div
            style={{
                width: '260px',
                background: 'rgba(0,0,0,0.85)',
                borderRadius: '12px',
                padding: '8px',
                border: `2px solid ${isEnemy ? '#ef4444' : '#22c55e'}`,
                position: 'absolute',
                [isEnemy ? 'top' : 'bottom']: 20,
                [isEnemy ? 'left' : 'right']: 20,
                zIndex: 50,
                boxShadow: '0 0 20px rgba(0,0,0,0.6)'
            }}
        >
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    color: nameColor,
                    fontWeight: 'bold',
                    fontSize: '14px',
                    marginBottom: '6px',
                    padding: '0 5px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    textShadow: isPremium ? '0 0 10px #fbbf24' : 'none'
                }}
            >
                <span>{isPremium ? `⭐ ${name}` : name}</span>
                <span>
                    {safeCurrent} / {safeMax}
                </span>
            </div>
            <div
                style={{
                    width: '100%',
                    height: '16px',
                    background: '#333',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: '1px solid #555'
                }}
            >
                <motion.div
                    animate={{ width: `${percentage}%` }}
                    transition={{ type: 'spring', stiffness: 100, damping: 15 }}
                    style={{
                        height: '100%',
                        background: `linear-gradient(to right, ${isEnemy ? '#dc2626, #ef4444' : '#16a34a, #22c55e'
                            })`
                    }}
                />
            </div>
        </div>
    );
};

const PlayingCard = ({
    id,
    suit,
    value,
    index = 0,
    zone,
    isFaceUp,
    isMyTurn,
    onInteract,
    isPremium
}) => {
    const spritePos = isFaceUp && suit !== 'back' ? getSpritePosition(suit, value) : null;

    const cardStyle = {
        width: '70px',
        height: '98px',
        borderRadius: '6px',
        cursor: isMyTurn ? 'pointer' : 'default',
        position: 'relative',
        border: isPremium ? '2px solid #fbbf24' : '2px solid rgba(255,255,255,0.1)',
        boxShadow: isPremium ? '0 0 15px rgba(251, 191, 36, 0.5)' : '0 2px 8px rgba(0,0,0,0.3)',
        overflow: 'hidden',
        backgroundColor: '#fff',
        transform: zone === 'hand' ? `translateY(${index % 2 === 0 ? -10 : 0}px)` : 'none',
        marginLeft: zone === 'hand' ? '-25px' : '5px',
        zIndex: zone === 'hand' ? index : 1,
        transition: 'transform 0.2s'
    };

    return (
        <motion.div
            layoutId={id}
            style={cardStyle}
            whileHover={isMyTurn ? { scale: 1.1, y: -10, zIndex: 100 } : {}}
            onClick={() => isMyTurn && onInteract && onInteract()}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
            {isFaceUp && suit !== 'back' && spritePos ? (
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        backgroundImage: `url(${cardsSheetImg})`,
                        backgroundPosition: `${spritePos.x}px ${spritePos.y}px`,
                        backgroundSize: '1400px auto'
                    }}
                />
            ) : (
                <img
                    src={cardBackImg}
                    alt="Card back"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
            )}
        </motion.div>
    );
};

// ============================================================================
// BATTLE ARENA "PURA"
// ============================================================================
const BattleArena = ({ roomId, role, onExit }) => {
    const [gameState, setGameState] = useState(null);
    const [timeLeft, setTimeLeft] = useState(30);
    const [leaderboard, setLeaderboard] = useState([]);
    const [errorMsg, setErrorMsg] = useState('');

    // Socket listeners solo per la parte di game
    useEffect(() => {
        if (!roomId || !role) return;

        const handleGameStart = (state) => {
            setGameState(state);
            playAudio('turn_switch');
        };

        const handleStateUpdate = (state) => {
            setGameState(state);
        };

        const handleTimerTick = (time) => {
            setTimeLeft(time);
        };

        const handleLeaderboardUpdate = (rows) => {
            setLeaderboard(rows || []);
        };

        const handlePlaySound = (soundName) => {
            playAudio(soundName);
        };

        const handleError = (msg) => {
            setErrorMsg(msg);
            setTimeout(() => setErrorMsg(''), 3000);
        };

        const handlePlayerDisconnected = () => {
            setErrorMsg("L'avversario si è disconnesso");
            setTimeout(() => setErrorMsg(''), 3000);
        };

        socket.on('game_start', handleGameStart);
        socket.on('state_update', handleStateUpdate);
        socket.on('timer_tick', handleTimerTick);
        socket.on('leaderboard_update', handleLeaderboardUpdate);
        socket.on('play_sound', handlePlaySound);
        socket.on('error_msg', handleError);
        socket.on('player_disconnected', handlePlayerDisconnected);

        // Chiediamo la leaderboard iniziale
        socket.emit('get_leaderboard', 'all');

        return () => {
            socket.off('game_start', handleGameStart);
            socket.off('state_update', handleStateUpdate);
            socket.off('timer_tick', handleTimerTick);
            socket.off('leaderboard_update', handleLeaderboardUpdate);
            socket.off('play_sound', handlePlaySound);
            socket.off('error_msg', handleError);
            socket.off('player_disconnected', handlePlayerDisconnected);
        };
    }, [roomId, role]);

    const handleInteraction = (cardId, zone) => {
        if (!gameState || !gameState.currentTurn || gameState.winner) return;
        if (gameState.currentTurn !== role) return;

        if (zone === 'hand') {
            socket.emit('play_card', { cardId, role });
        } else if (zone === 'battlefield') {
            socket.emit('attack_opponent', { cardId, role });
        }
    };

    // Se non abbiamo ancora lo stato, mostriamo una schermata di attesa
    if (!gameState) {
        return (
            <div
                style={{
                    ...styles.fullScreen,
                    backgroundImage: `url(${bgTableImg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                }}
            >
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        background:
                            'radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.9) 80%)'
                    }}
                />
                <div style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
                    <h2 style={{ fontSize: '36px', marginBottom: '10px' }}>🎲 Preparazione partita…</h2>
                    <p style={{ fontSize: '18px', opacity: 0.8, marginBottom: '20px' }}>
                        Stanza <strong>{roomId}</strong> · Ruolo{' '}
                        <strong>{role === 'p1' ? 'Host (P1)' : 'Sfidante (P2)'}</strong>
                    </p>
                    <p style={{ fontSize: '16px', opacity: 0.7 }}>
                        In attesa che il server invii lo stato di gioco…
                    </p>
                    <div
                        style={{
                            margin: '30px auto 0',
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            border: '4px solid #fff',
                            borderTopColor: 'transparent',
                            animation: 'spin 1s linear infinite'
                        }}
                    />
                    <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>

                    {onExit && (
                        <button
                            onClick={onExit}
                            style={{
                                ...styles.button,
                                marginTop: '30px',
                                backgroundColor: '#ef4444',
                                color: 'white'
                            }}
                        >
                            ⬅️ Torna alla Lobby
                        </button>
                    )}
                </div>
            </div>
        );
    }

    const myPlayer = role === 'p1' ? gameState.p1 : gameState.p2;
    const enemyPlayer = role === 'p1' ? gameState.p2 : gameState.p1;
    const isMyTurn = gameState.currentTurn === role;

    return (
        <div
            style={{
                ...styles.fullScreen,
                backgroundImage: `url(${bgTableImg})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
            }}
        >
            <div
                style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                        'radial-gradient(circle at center, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.9) 80%)'
                }}
            />

            <TurnTimer timeLeft={timeLeft} />

            {/* Pulsante Esci */}
            {onExit && (
                <button
                    onClick={onExit}
                    style={{
                        position: 'absolute',
                        top: 20,
                        left: 20,
                        zIndex: 70,
                        ...styles.button,
                        padding: '8px 16px',
                        backgroundColor: '#ef4444',
                        color: 'white'
                    }}
                >
                    ⬅️ Esci
                </button>
            )}

            {/* Info stanza */}
            <div
                style={{
                    position: 'absolute',
                    top: 20,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 40,
                    background: 'rgba(0,0,0,0.85)',
                    padding: '8px 18px',
                    borderRadius: '999px',
                    border: '1px solid rgba(255,255,255,0.2)',
                    fontSize: '14px'
                }}
            >
                Stanza <strong>{gameState.id}</strong> · Posta {gameState.bet}💰 · Piatto {gameState.pot}💰
            </div>

            {/* Overlay vittoria/sconfitta */}
            {gameState.winner && (
                <div
                    style={{
                        ...styles.overlay,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <motion.h1
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200 }}
                        style={{
                            fontSize: '80px',
                            fontWeight: 'bold',
                            marginBottom: '20px',
                            color: gameState.winner === role ? '#fbbf24' : '#ef4444',
                            textShadow: '0 0 30px black'
                        }}
                    >
                        {gameState.winner === role ? '🏆 VITTORIA!' : '💀 SCONFITTA'}
                    </motion.h1>
                    <p style={{ fontSize: '24px', marginBottom: '10px' }}>
                        {gameState.winner === role
                            ? `+${gameState.bet} Fiches 💰`
                            : `-${gameState.bet} Fiches 💸`}
                    </p>
                    <p style={{ fontSize: '18px', marginBottom: '20px', opacity: 0.8 }}>
                        Piatto totale: {gameState.pot}💰
                    </p>
                    {onExit && (
                        <button
                            onClick={onExit}
                            style={{
                                ...styles.button,
                                fontSize: '20px',
                                padding: '15px 40px'
                            }}
                        >
                            TORNA ALLA LOBBY
                        </button>
                    )}
                </div>
            )}

            {/* Watermark turno */}
            <div
                style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    fontSize: '50px',
                    fontWeight: 'bold',
                    opacity: 0.15,
                    pointerEvents: 'none',
                    whiteSpace: 'nowrap',
                    textShadow: '0 0 20px black',
                    zIndex: 5
                }}
            >
                {isMyTurn ? '⚔️ TUO TURNO' : '⏳ TURNO NEMICO'}
            </div>

            {/* Last action */}
            {gameState.lastAction && (
                <div
                    style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        background: 'rgba(0,0,0,0.9)',
                        padding: '15px 30px',
                        borderRadius: '10px',
                        border: '2px solid #fbbf24',
                        fontSize: '18px',
                        fontWeight: 'bold',
                        zIndex: 40,
                        boxShadow: '0 0 30px rgba(0,0,0,0.8)'
                    }}
                >
                    {gameState.lastAction}
                </div>
            )}

            {errorMsg && !gameState.winner && (
                <div
                    style={{
                        position: 'absolute',
                        top: 80,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        background: '#ef4444',
                        padding: '8px 16px',
                        borderRadius: '999px',
                        fontWeight: 'bold',
                        fontSize: '14px',
                        zIndex: 60
                    }}
                >
                    {errorMsg}
                </div>
            )}

            <LayoutGroup>
                <HealthBar
                    current={enemyPlayer?.hp}
                    max={30}
                    name={enemyPlayer?.username || 'Avversario'}
                    isEnemy={true}
                    isPremium={enemyPlayer?.premium}
                />
                <HealthBar
                    current={myPlayer?.hp}
                    max={30}
                    name={myPlayer?.username || 'Tu'}
                    isEnemy={false}
                    isPremium={myPlayer?.premium}
                />

                {/* Campo nemico */}
                <div
                    style={{
                        position: 'absolute',
                        top: '18%',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: '80%',
                        minHeight: '140px',
                        border: '2px dashed rgba(255,255,255,0.1)',
                        borderRadius: '15px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: '10px'
                    }}
                >
                    {enemyPlayer?.field?.length ? (
                        enemyPlayer.field.map((c) => (
                            <PlayingCard
                                key={c.id}
                                {...c}
                                zone="battlefield_enemy"
                                isFaceUp={true}
                                isMyTurn={false}
                                isPremium={enemyPlayer?.premium}
                            />
                        ))
                    ) : (
                        <span style={{ opacity: 0.3, fontSize: '14px' }}>Campo vuoto</span>
                    )}
                </div>

                {/* Centro tavolo: info mazzo/pot */}
                <div
                    style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '10px',
                        zIndex: 10
                    }}
                >
                    <div
                        style={{
                            background: 'rgba(0,0,0,0.85)',
                            padding: '10px 18px',
                            borderRadius: '999px',
                            border: '1px solid rgba(255,255,255,0.2)',
                            fontSize: '14px'
                        }}
                    >
                        Piatto: <strong>{gameState.pot}💰</strong>
                    </div>
                    <div
                        style={{
                            background: 'rgba(0,0,0,0.85)',
                            padding: '8px 14px',
                            borderRadius: '999px',
                            border: '1px solid rgba(255,255,255,0.2)',
                            fontSize: '12px',
                            opacity: 0.9
                        }}
                    >
                        Mazzo: {gameState.deck?.length ?? 0} carte
                    </div>
                </div>

                {/* Campo mio + mano */}
                <div
                    style={{
                        position: 'absolute',
                        bottom: '12%',
                        left: 0,
                        right: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '15px'
                    }}
                >
                    {/* Campo mio */}
                    <div
                        style={{
                            width: '80%',
                            minHeight: '140px',
                            border: '2px dashed rgba(0,255,0,0.2)',
                            borderRadius: '15px',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            marginBottom: '10px',
                            padding: '10px'
                        }}
                    >
                        {myPlayer?.field?.length ? (
                            myPlayer.field.map((c) => (
                                <PlayingCard
                                    key={c.id}
                                    {...c}
                                    zone="battlefield_mine"
                                    isFaceUp={true}
                                    isMyTurn={isMyTurn}
                                    onInteract={() => handleInteraction(c.id, 'battlefield')}
                                    isPremium={myPlayer?.premium}
                                />
                            ))
                        ) : (
                            <span style={{ opacity: 0.3, fontSize: '14px' }}>
                                {isMyTurn ? 'Gioca una carta dalla mano' : 'Campo vuoto'}
                            </span>
                        )}
                    </div>

                    {/* Mano */}
                    <div style={{ display: 'flex', paddingLeft: '50px' }}>
                        {myPlayer?.hand?.map((c, i) => (
                            <PlayingCard
                                key={c.id}
                                {...c}
                                index={i}
                                zone="hand"
                                isFaceUp={true}
                                isMyTurn={isMyTurn}
                                onInteract={() => handleInteraction(c.id, 'hand')}
                                isPremium={myPlayer?.premium}
                            />
                        ))}
                    </div>
                </div>

                {/* Bottone pesca carta */}
                <button
                    style={{
                        position: 'absolute',
                        right: '10%',
                        bottom: '30%',
                        padding: '15px 30px',
                        background: isMyTurn && gameState.deck?.length > 0 ? '#22c55e' : '#666',
                        border: 'none',
                        borderRadius: '30px',
                        fontWeight: 'bold',
                        fontSize: '16px',
                        cursor: isMyTurn && gameState.deck?.length > 0 ? 'pointer' : 'not-allowed',
                        boxShadow: isMyTurn && gameState.deck?.length > 0 ? '0 0 15px #22c55e' : 'none',
                        transition: 'all 0.2s',
                        zIndex: 30
                    }}
                    onClick={() => {
                        if (isMyTurn && gameState.deck?.length > 0) {
                            socket.emit('draw_card', { role });
                        }
                    }}
                    disabled={!isMyTurn || !gameState.deck?.length || gameState.winner}
                    onMouseEnter={(e) => {
                        if (isMyTurn && gameState.deck?.length > 0) e.target.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.transform = 'scale(1)';
                    }}
                >
                    {isMyTurn && gameState.deck?.length > 0
                        ? `🃏 PESCA CARTA (${gameState.deck.length})`
                        : gameState.deck?.length === 0
                            ? '❌ MAZZO VUOTO'
                            : '⏳ ATTENDI...'}
                </button>

                {/* Bottone fine turno */}
                <button
                    style={{
                        position: 'absolute',
                        right: '10%',
                        bottom: '20%',
                        padding: '15px 30px',
                        background: isMyTurn ? '#fbbf24' : '#666',
                        border: 'none',
                        borderRadius: '30px',
                        fontWeight: 'bold',
                        fontSize: '16px',
                        cursor: isMyTurn ? 'pointer' : 'not-allowed',
                        boxShadow: isMyTurn ? '0 0 15px #fbbf24' : 'none',
                        transition: 'all 0.2s',
                        zIndex: 30
                    }}
                    onClick={() => isMyTurn && socket.emit('end_turn')}
                    disabled={!isMyTurn || gameState.winner}
                    onMouseEnter={(e) => {
                        if (isMyTurn) e.target.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.transform = 'scale(1)';
                    }}
                >
                    {isMyTurn ? '✅ FINE TURNO' : '⏳ ATTENDI...'}
                </button>
            </LayoutGroup>

            <Leaderboard data={leaderboard} />
        </div>
    );
};

export default BattleArena;