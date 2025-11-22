import React, { useState, useEffect, useMemo } from 'react';
import { motion, LayoutGroup, AnimatePresence } from 'framer-motion';

// --- IMPORT IMMAGINI ---
import cardBackImg from './assets/card-back.png';
import bgTableImg from './assets/bg-table.jpg';
import cardsSheetImg from './assets/cards.jpg';

// --- VFX COMPONENT ---
const ParticleExplosion = ({ color }) => {
    const particles = useMemo(() => {
        return Array.from({ length: 20 }).map((_, i) => {
            const angle = Math.random() * Math.PI * 2;
            const distance = 60 + Math.random() * 100;
            const x = Math.cos(angle) * distance;
            const y = Math.sin(angle) * distance;
            const size = 4 + Math.random() * 8;
            return { id: i, x, y, size, delay: Math.random() * 0.2 };
        });
    }, []);

    return (
        <div className="absolute top-1/2 left-1/2 w-0 h-0 pointer-events-none z-50">
            {particles.map((p) => (
                <motion.div
                    key={p.id}
                    className="absolute rounded-full"
                    style={{
                        backgroundColor: color, width: p.size, height: p.size,
                        top: -p.size / 2, left: -p.size / 2,
                    }}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                    animate={{ x: p.x, y: p.y, opacity: 0, scale: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut", delay: p.delay }}
                />
            ))}
        </div>
    );
};

// --- COMPONENTE CARTA ---
const PlayingCard = ({ id, suit, value, isFaceUp, zone, index, onPlayCard }) => {
    const isDraggable = zone === 'hand';
    const isRed = ['♥', '♦'].includes(suit);
    const [showImpactVFX, setShowImpactVFX] = useState(false);

    const getSpritePosition = () => {
        // Ordine standard: Fiori, Picche, Cuori, Quadri. 
        // Se i semi sono sbagliati, cambia l'ordine di questi numeri (0,1,2,3)
        const suitRowMap = { '♣': 0, '♠': 1, '♥': 2, '♦': 3 };

        const valueColMap = {
            'A': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6,
            '8': 7, '9': 8, '10': 9, 'J': 10, 'Q': 11, 'K': 12
        };
        const row = suitRowMap[suit] || 0;
        const col = valueColMap[value] || 0;
        return `${(col / 12) * 100}% ${(row / 3) * 100}%`;
    };

    useEffect(() => {
        if (zone === 'battlefield') {
            setShowImpactVFX(true);
            const timer = setTimeout(() => setShowImpactVFX(false), 1000);
            return () => clearTimeout(timer);
        }
    }, [zone]);

    // Stile base per la carta
    const cardStyle = {
        width: zone === 'hand' || zone === 'deck' ? '120px' : '100px',
        height: zone === 'hand' || zone === 'deck' ? '168px' : '140px',
        position: 'relative',
        cursor: isDraggable ? 'grab' : 'default',
        zIndex: zone === 'hand' ? index : 1,
        marginLeft: zone === 'hand' ? (index === 0 ? 0 : '-50px') : '0',
        marginBottom: zone === 'deck' ? `-${index * 0.5}px` : '0',
    };

    return (
        <motion.div
            layoutId={id}
            layout
            drag={isDraggable}
            dragSnapToOrigin={true}
            onDragEnd={(event, info) => {
                if (isDraggable && info.offset.y < -150) onPlayCard(id);
            }}
            style={cardStyle}
            whileHover={{ y: -20, transition: { duration: 0.2 } }}
            className="preserve-3d"
        >
            <AnimatePresence>
                {showImpactVFX && <ParticleExplosion color={isRed ? '#ef4444' : '#fbbf24'} />}
            </AnimatePresence>

            <motion.div
                style={{
                    width: '100%', height: '100%',
                    position: 'relative', transformStyle: 'preserve-3d'
                }}
                animate={{ rotateY: isFaceUp ? 0 : 180 }}
                transition={{ duration: 0.4 }}
            >
                {/* --- FRONTE --- */}
                <div
                    style={{
                        position: 'absolute', inset: 0,
                        backfaceVisibility: 'hidden',
                        backgroundColor: 'white',
                        backgroundImage: `url(${cardsSheetImg})`,
                        // TRUCCO ZOOM: Uso 1350% invece di 1300% per tagliare via i bordi bianchi
                        backgroundSize: "1350% 415%",
                        backgroundPosition: getSpritePosition(),
                        borderRadius: '10px',
                        border: '1px solid #ccc',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
                        overflow: 'hidden' // Importante per non far uscire l'immagine zoomata
                    }}
                />

                {/* --- RETRO --- */}
                <div
                    style={{
                        position: 'absolute', inset: 0,
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                        backgroundColor: '#1e293b',
                        backgroundImage: `url(${cardBackImg})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        borderRadius: '10px',
                        border: '2px solid white',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
                    }}
                />
            </motion.div>
        </motion.div>
    );
};

// --- ARENA DI GIOCO ---
const BattleArena = () => {
    const [deck, setDeck] = useState([
        { id: 'c1', suit: '♠', value: 'A' }, { id: 'c2', suit: '♥', value: 'K' },
        { id: 'c3', suit: '♣', value: '10' }, { id: 'c4', suit: '♦', value: '7' },
        { id: 'c5', suit: '♠', value: 'J' }, { id: 'c6', suit: '♥', value: 'Q' },
        { id: 'c7', suit: '♣', value: '2' }, { id: 'c8', suit: '♦', value: '9' },
    ]);

    const [hand, setHand] = useState([]);
    const [battlefield, setBattlefield] = useState([]);

    const drawCard = () => {
        if (deck.length === 0 || hand.length >= 5) return;
        const card = deck[deck.length - 1];
        setDeck(deck.slice(0, -1));
        setHand([...hand, card]);
    };

    const playCard = (id) => {
        const cardToPlay = hand.find(c => c.id === id);
        if (cardToPlay) {
            setHand(hand.filter(c => c.id !== id));
            setBattlefield([...battlefield, cardToPlay]);
        }
    };

    return (
        <div
            style={{
                width: "100vw", height: "100vh",
                display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "space-between",
                padding: "20px",
                backgroundImage: `url(${bgTableImg})`,
                backgroundRepeat: "repeat", backgroundSize: "400px",
                overflow: "hidden", userSelect: "none"
            }}
        >
            <LayoutGroup>
                {/* BATTLEFIELD */}
                <div style={{
                    flex: 1, width: "100%", maxWidth: "900px",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    backgroundColor: "rgba(0,0,0,0.2)", borderRadius: "20px",
                    border: "2px solid rgba(255,255,255,0.1)", position: 'relative'
                }}>
                    <p style={{ position: 'absolute', top: 20, color: 'rgba(255,255,255,0.3)', fontWeight: 'bold' }}>BATTLEFIELD</p>
                    {battlefield.map((card) => (
                        <PlayingCard key={card.id} {...card} zone="battlefield" isFaceUp={true} />
                    ))}
                </div>

                {/* DECK & HAND */}
                <div style={{
                    height: "280px", width: "100%", maxWidth: "1000px",
                    display: "flex", alignItems: "center", justifyContent: "center", position: 'relative'
                }}>
                    {/* Mazzo */}
                    <div style={{ position: 'absolute', left: 40, bottom: 40 }} onClick={drawCard}>
                        <div style={{
                            width: '120px', height: '168px', border: '2px dashed rgba(255,255,255,0.3)',
                            borderRadius: '10px', position: 'absolute'
                        }} />
                        <div style={{ position: 'relative', perspective: '1000px' }}>
                            {deck.map((card, i) => (
                                <div key={card.id} style={{ position: 'absolute', top: -i * 2, left: -i * 2 }}>
                                    <PlayingCard {...card} index={i} zone="deck" isFaceUp={false} />
                                </div>
                            ))}
                        </div>
                        <div style={{ color: 'white', marginTop: '180px', textAlign: 'center' }}>PESCA ({deck.length})</div>
                    </div>

                    {/* Mano */}
                    <div style={{ display: 'flex', alignItems: 'center', height: '100%', paddingLeft: '100px', perspective: '1000px' }}>
                        {hand.map((card, index) => (
                            <PlayingCard key={card.id} {...card} index={index} zone="hand" isFaceUp={true} onPlayCard={playCard} />
                        ))}
                    </div>
                </div>
            </LayoutGroup>
        </div>
    );
};

export default BattleArena;