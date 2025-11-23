// src/CasinoBattleFull.jsx
import React, {
    useState,
    useEffect,
    createContext,
    useContext,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    User,
    Trophy,
    ShoppingBag,
    BarChart3,
    Users,
    Gamepad2,
    Crown,
    Star,
    Zap,
    Settings,
    LogOut,
    Gift,
    Clock,
    TrendingUp,
    Sword,
    Heart,
    Shield,
    Target,
    Award,
    Lock,
    Check,
    X,
    Plus,
    BookOpen,
    HelpCircle,
} from "lucide-react";

import BattleArena from "./BattleArena";
import Regolamento from "./Regolamento";
import FAQ from "./FAQ";
import { socket } from "./socket";
import "./CasinoBattleFull.css";

// ============================================================================
// COSTANTI
// ============================================================================

const AVATARS = [
    { id: "knight", emoji: "🛡️", name: "Knight" },
    { id: "wizard", emoji: "🧙", name: "Wizard" },
    { id: "dragon", emoji: "🐉", name: "Dragon" },
    { id: "robot", emoji: "🤖", name: "Robot" },
    { id: "joker", emoji: "🃏", name: "Joker" },
    { id: "pharaoh", emoji: "🪬", name: "Pharaoh" },
    { id: "pirate", emoji: "🏴‍☠️", name: "Pirate" },
    { id: "alien", emoji: "👽", name: "Alien" },
];

const SHOP_ITEMS = {
    card_backs: [
        { id: "classic_red", name: "Classic Red", price: 200, emoji: "🟥" },
        { id: "royal_gold", name: "Royal Gold", price: 500, emoji: "👑" },
        { id: "neon_purple", name: "Neon Purple", price: 800, emoji: "💜" },
    ],
    backgrounds: [
        { id: "casino_green", name: "Casino Green", price: 300, emoji: "♣️" },
        { id: "royal_room", name: "Royal Room", price: 700, emoji: "🏰" },
        { id: "night_city", name: "Night City", price: 900, emoji: "🌃" },
    ],
    effects: [
        { id: "sparkles", name: "Sparkles", price: 250, emoji: "✨" },
        { id: "fire_trail", name: "Fire Trail", price: 600, emoji: "🔥" },
        { id: "electric", name: "Electric Shock", price: 750, emoji: "⚡" },
    ],
};

const ACHIEVEMENTS = [
    { id: "first_win", icon: Trophy, label: "Prima Vittoria", desc: "Vinci la tua prima partita" },
    { id: "ten_wins", icon: Star, label: "10 Vittorie", desc: "Vinci 10 partite" },
    { id: "streak_3", icon: Zap, label: "Serie x3", desc: "3 vittorie di fila" },
    { id: "big_pot", icon: Crown, label: "High Roller", desc: "Vinci un piatto da 1000+" },
    { id: "marathon", icon: Clock, label: "Maratoneta", desc: "Gioca 50 partite" },
    { id: "iron_wall", icon: Shield, label: "Muro di Ferro", desc: "Subisci pochi danni" },
    { id: "sniper", icon: Target, label: "Cecchino", desc: "Infliggi molti danni" },
    { id: "collector", icon: ShoppingBag, label: "Collezionista", desc: "Compra 5 skin" },
];

// ============================================================================
// CONTEXT
// ============================================================================

const GameContext = createContext(null);
const useGame = () => useContext(GameContext);

// ============================================================================
// UI BASE
// ============================================================================

const GlassCard = ({ children, className = "", hover = true, onClick }) => (
    <motion.div
        className={`cb-card ${hover ? "cb-card--hover" : ""} ${className}`}
        onClick={onClick}
        whileHover={hover ? { scale: 1.02 } : {}}
        whileTap={hover ? { scale: 0.98 } : {}}
    >
        {children}
    </motion.div>
);

const Button = ({
    children,
    onClick,
    disabled,
    className = "",
    variant = "primary",
}) => {
    return (
        <motion.button
            className={`cb-btn cb-btn--${variant} ${className}`}
            onClick={onClick}
            disabled={disabled}
            whileHover={!disabled ? { scale: 1.05 } : {}}
            whileTap={!disabled ? { scale: 0.95 } : {}}
        >
            {children}
        </motion.button>
    );
};

const StatChip = ({ icon: Icon, label, value }) => (
    <div className="cb-stat-chip">
        <Icon className="cb-stat-chip__icon" size={18} />
        <div className="cb-stat-chip__text">
            <span className="cb-stat-chip__label">{label}</span>
            <span className="cb-stat-chip__value">{value}</span>
        </div>
    </div>
);

// ============================================================================
// LOGIN
// ============================================================================

const LoginScreen = () => {
    const { setPlayer, setScreen } = useGame();
    const [username, setUsername] = useState("");
    const [avatar, setAvatar] = useState(AVATARS[0].id);
    const [mode, setMode] = useState("login");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = () => {
        if (!username.trim()) {
            setError("Inserisci uno username");
            return;
        }

        setError("");
        setLoading(true);

        const uname = username.trim();

        if (mode === "register") {
            // Il backend non ha ancora l’evento "register"
            // quindi facciamo una finta registrazione:
            socket.emit("register", {
                username: uname,
                avatar,
            });
        } else {
            // LOGIN: il backend accetta SOLO UNA STRINGA
            socket.emit("login", uname);
        }
    };

    useEffect(() => {
        const onLoginSuccess = (playerData) => {
            setLoading(false);
            setError("");
            setPlayer(playerData);
            setScreen("menu");
        };
        const onLoginFailed = (msg) => {
            setLoading(false);
            setError(msg || "Errore di autenticazione");
        };

        socket.on("login_success", onLoginSuccess);
        socket.on("login_failed", onLoginFailed);

        return () => {
            socket.off("login_success", onLoginSuccess);
            socket.off("login_failed", onLoginFailed);
        };
    }, [setPlayer, setScreen]);

    return (
        <div className="cb-screen cb-screen--login">
            <GlassCard hover={false} className="cb-login-card">
                <div className="cb-login-header">
                    <div className="cb-pill">
                        <Crown size={18} />
                        <span>Casino Battle</span>
                    </div>
                    <h1>Entra nell&apos;Arena</h1>
                    <p>
                        Scegli il tuo avatar, inserisci uno username e preparati alla
                        battaglia.
                    </p>
                </div>

                <div className="cb-login-avatars">
                    <span className="cb-label">Scegli avatar</span>
                    <div className="cb-avatar-grid">
                        {AVATARS.map((a) => {
                            const selected = avatar === a.id;
                            return (
                                <button
                                    key={a.id}
                                    type="button"
                                    onClick={() => setAvatar(a.id)}
                                    className={`cb-avatar ${selected ? "cb-avatar--selected" : ""}`}
                                >
                                    <span className="cb-avatar__emoji">{a.emoji}</span>
                                    <span className="cb-avatar__name">{a.name}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="cb-login-form">
                    <div className="cb-input-wrapper">
                        <input
                            className="cb-input"
                            placeholder="Scegli uno username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                        <User className="cb-input__icon" size={18} />
                    </div>

                    <div className="cb-login-modes">
                        <button
                            type="button"
                            onClick={() => setMode("login")}
                            className={`cb-mode-btn ${mode === "login" ? "cb-mode-btn--active" : ""
                                }`}
                        >
                            Ho già un account
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode("register")}
                            className={`cb-mode-btn ${mode === "register" ? "cb-mode-btn--active" : ""
                                }`}
                        >
                            Nuovo giocatore
                        </button>
                    </div>

                    {error && (
                        <div className="cb-error">
                            <X size={14} />
                            <span>{error}</span>
                        </div>
                    )}

                    <Button
                        className="cb-login-btn"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? "Connessione..." : "Entra in gioco"}
                    </Button>
                </div>

                <p className="cb-login-footer">
                    Le statistiche e le fiches sono legate al tuo username. Non usare
                    dati sensibili.
                </p>
            </GlassCard>
        </div>
    );
};

// ============================================================================
// LOBBY
// ============================================================================

const LobbyScreen = () => {
    const { player, setScreen, setGameRoom, setGameRole } = useGame();
    const [rooms, setRooms] = useState([]);
    const [bet, setBet] = useState(50);
    const [loadingRoom, setLoadingRoom] = useState(false);

    useEffect(() => {
        const handleRooms = (list) => setRooms(list || []);
        const handleRoomJoined = ({ roomId, role }) => {
            setGameRoom(roomId);
            setGameRole(role);
            setScreen("game");
            setLoadingRoom(false);
        };

        socket.on("rooms_update", handleRooms);
        socket.on("rooms_list_update", handleRooms);
        socket.on("room_joined", handleRoomJoined);
        socket.emit("request_rooms");

        return () => {
            socket.off("rooms_update", handleRooms);
            socket.off("rooms_list_update", handleRooms);
            socket.off("room_joined", handleRoomJoined);
        };
    }, [setGameRoom, setGameRole, setScreen]);

    const createRoom = () => {
        if (!player) return;
        if (player.chips < bet) {
            alert("Fiches insufficienti!");
            return;
        }
        setLoadingRoom(true);
        socket.emit("create_room", {
            username: player.username,
            bet,
            isPremium: player.is_premium,
        });
    };

    const joinRoom = (roomId) => {
        if (!player) return;
        setLoadingRoom(true);
        socket.emit("join_room", {
            roomId,
            username: player.username,
            isPremium: player.is_premium,
        });
    };

    return (
        <div className="cb-screen cb-screen--lobby">
            <div className="cb-container">
                <div className="cb-header">
                    <div>
                        <h1 className="cb-title">
                            <Gamepad2 className="cb-title-icon" /> Lobby Tavoli
                        </h1>
                        <p className="cb-subtitle">
                            Fiches:{" "}
                            <span className="cb-highlight">
                                {player?.chips ?? 0} 💰
                            </span>
                        </p>
                    </div>
                    <Button
                        variant="secondary"
                        onClick={() => setScreen("menu")}
                        className="cb-header-btn"
                    >
                        <X size={14} /> Menu
                    </Button>
                </div>

                <div className="cb-lobby-grid">
                    <GlassCard hover={false} className="cb-create-room">
                        <h2>Crea Tavolo</h2>
                        <p className="cb-text-muted">
                            Scegli la posta in fiches. Tu sarai l&apos;host del tavolo.
                        </p>

                        <div className="cb-bet-buttons">
                            {[50, 100, 250, 500].map((b) => (
                                <button
                                    key={b}
                                    type="button"
                                    onClick={() => setBet(b)}
                                    className={`cb-bet-btn ${bet === b ? "cb-bet-btn--active" : ""
                                        }`}
                                >
                                    {b} 💰
                                </button>
                            ))}
                        </div>

                        <Button
                            onClick={createRoom}
                            disabled={loadingRoom}
                            className="cb-full-width"
                        >
                            {loadingRoom ? "Attendere..." : "Crea Tavolo"}
                        </Button>
                    </GlassCard>

                    <div className="cb-rooms">
                        <div className="cb-rooms-header">
                            <h2>
                                <Users className="cb-rooms-icon" /> Tavoli disponibili
                            </h2>
                            <button
                                type="button"
                                className="cb-link-btn"
                                onClick={() => socket.emit("request_rooms")}
                            >
                                <Clock size={14} /> Aggiorna
                            </button>
                        </div>

                        {rooms.length === 0 && (
                            <GlassCard hover={false} className="cb-no-rooms">
                                Nessuna stanza aperta. Crea tu il primo tavolo ✨
                            </GlassCard>
                        )}

                        {rooms.map((room) => (
                            <GlassCard
                                key={room.id}
                                className="cb-room-card"
                                onClick={() => joinRoom(room.id)}
                            >
                                <div className="cb-room-info">
                                    <div className="cb-room-main">
                                        <span className="cb-room-id">
                                            Tavolo #{room.id}
                                        </span>
                                        {room.host_premium && (
                                            <span className="cb-badge-premium">PREMIUM</span>
                                        )}
                                    </div>
                                    <p className="cb-text-muted">
                                        Host: <span className="cb-highlight">{room.host}</span>
                                    </p>
                                </div>
                                <div className="cb-room-right">
                                    <span className="cb-room-bet">{room.bet} 💰</span>
                                    <span className="cb-room-cta">Clicca per entrare</span>
                                </div>
                            </GlassCard>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

// ============================================================================
// SHOP
// ============================================================================

const ShopScreen = () => {
    const { player, setPlayer, setScreen } = useGame();
    const [activeTab, setActiveTab] = useState("card_backs");
    const [purchasing, setPurchasing] = useState(null);
    const [message, setMessage] = useState("");

    useEffect(() => {
        const onSuccess = (updatedPlayer) => {
            setPurchasing(null);
            setMessage("Acquisto completato!");
            if (updatedPlayer && updatedPlayer.username) {
                setPlayer(updatedPlayer);
            }
        };
        const onFailed = (msg) => {
            setPurchasing(null);
            setMessage(msg || "Acquisto non riuscito");
        };

        socket.on("purchase_success", onSuccess);
        socket.on("purchase_failed", onFailed);

        return () => {
            socket.off("purchase_success", onSuccess);
            socket.off("purchase_failed", onFailed);
        };
    }, [setPlayer]);

    const purchaseItem = (itemType, item) => {
        if (!player) return;
        if (player.chips < item.price) {
            setMessage("Fiches insufficienti!");
            return;
        }
        setPurchasing(item.id);
        setMessage("");

        socket.emit("purchase_item", {
            username: player.username,
            itemType,
            itemId: item.id,
            price: item.price,
        });
    };

    const items = SHOP_ITEMS[activeTab] || [];

    return (
        <div className="cb-screen cb-screen--shop">
            <div className="cb-container">
                <div className="cb-header">
                    <div>
                        <h1 className="cb-title">
                            <ShoppingBag className="cb-title-icon cb-title-icon--pink" />{" "}
                            Negozio
                        </h1>
                        <p className="cb-subtitle">
                            Fiches:{" "}
                            <span className="cb-highlight">
                                {player?.chips ?? 0} 💰
                            </span>
                        </p>
                    </div>
                    <Button
                        variant="secondary"
                        onClick={() => setScreen("menu")}
                        className="cb-header-btn"
                    >
                        <X size={14} /> Menu
                    </Button>
                </div>

                <div className="cb-shop-tabs">
                    <button
                        type="button"
                        onClick={() => setActiveTab("card_backs")}
                        className={`cb-shop-tab ${activeTab === "card_backs" ? "cb-shop-tab--active" : ""
                            }`}
                    >
                        Dorsi Carte
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab("backgrounds")}
                        className={`cb-shop-tab ${activeTab === "backgrounds" ? "cb-shop-tab--active" : ""
                            }`}
                    >
                        Tavoli
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab("effects")}
                        className={`cb-shop-tab ${activeTab === "effects" ? "cb-shop-tab--active" : ""
                            }`}
                    >
                        Effetti
                    </button>
                </div>

                {message && <div className="cb-shop-message">{message}</div>}

                <div className="cb-shop-grid">
                    {items.map((item) => {
                        const alreadyOwned = player?.inventory?.some(
                            (i) => i.item_id === item.id
                        );
                        return (
                            <GlassCard key={item.id} className="cb-shop-item">
                                <div className="cb-shop-item-main">
                                    <span className="cb-shop-item-emoji">{item.emoji}</span>
                                    <div>
                                        <p className="cb-shop-item-name">{item.name}</p>
                                        <p className="cb-shop-item-id">ID: {item.id}</p>
                                    </div>
                                    <div className="cb-shop-item-price">
                                        {item.price} 💰
                                        {alreadyOwned && (
                                            <span className="cb-badge-owned">
                                                <Check size={12} /> Posseduto
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <Button
                                    className="cb-full-width"
                                    disabled={alreadyOwned || purchasing === item.id}
                                    onClick={() => purchaseItem(activeTab, item)}
                                >
                                    {alreadyOwned
                                        ? "Già acquistato"
                                        : purchasing === item.id
                                            ? "Acquisto..."
                                            : "Compra"}
                                </Button>
                            </GlassCard>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

// ============================================================================
// PROFILO & CLASSIFICA (versione compatta)
// ============================================================================

const ProfileScreen = () => {
    const { player, setScreen } = useGame();
    if (!player) return null;

    const winRate =
        player.total_games > 0
            ? Math.round((player.wins / player.total_games) * 100)
            : 0;

    return (
        <div className="cb-screen cb-screen--profile">
            <div className="cb-container">
                <div className="cb-header">
                    <div className="cb-profile-header-left">
                        <div className="cb-avatar-big">
                            {AVATARS.find((a) => a.id === player.avatar)?.emoji ?? "🎲"}
                        </div>
                        <div>
                            <h1 className="cb-title cb-title--compact">
                                {player.username}
                                {player.is_premium && (
                                    <span className="cb-badge-premium cb-badge-premium--inline">
                                        <Crown size={12} /> Premium
                                    </span>
                                )}
                            </h1>
                            <p className="cb-subtitle">
                                Livello {player.level} · XP {player.xp}
                            </p>
                        </div>
                    </div>
                    <Button
                        variant="secondary"
                        onClick={() => setScreen("menu")}
                        className="cb-header-btn"
                    >
                        <X size={14} /> Menu
                    </Button>
                </div>

                <div className="cb-profile-stats">
                    <StatChip
                        icon={Trophy}
                        label="Vittorie"
                        value={`${player.wins} / ${player.total_games}`}
                    />
                    <StatChip icon={Heart} label="Win Rate" value={`${winRate}%`} />
                    <StatChip
                        icon={TrendingUp}
                        label="Miglior Streak"
                        value={player.stats?.best_win_streak ?? 0}
                    />
                </div>

                <div className="cb-profile-achievements">
                    <h2 className="cb-section-title">
                        <Award size={18} /> Obiettivi
                    </h2>
                    <div className="cb-ach-grid">
                        {ACHIEVEMENTS.map((ach) => {
                            const Icon = ach.icon;
                            const unlocked =
                                (player.wins >= 1 && ach.id === "first_win") ||
                                (player.wins >= 10 && ach.id === "ten_wins") ||
                                (player.stats?.best_win_streak ?? 0) >= 3;
                            return (
                                <GlassCard
                                    key={ach.id}
                                    hover={false}
                                    className={`cb-ach-card ${unlocked ? "" : "cb-ach-card--locked"
                                        }`}
                                >
                                    <div className="cb-ach-main">
                                        <div className="cb-ach-icon-wrap">
                                            <Icon
                                                size={18}
                                                className={
                                                    unlocked ? "cb-ach-icon" : "cb-ach-icon--muted"
                                                }
                                            />
                                        </div>
                                        <div>
                                            <p className="cb-ach-label">{ach.label}</p>
                                            <p className="cb-ach-desc">{ach.desc}</p>
                                        </div>
                                    </div>
                                    <div className="cb-ach-status">
                                        {unlocked ? (
                                            <span className="cb-badge-unlocked">
                                                <Check size={12} /> Sbloccato
                                            </span>
                                        ) : (
                                            <span className="cb-badge-locked">
                                                <Lock size={12} /> Bloccato
                                            </span>
                                        )}
                                    </div>
                                </GlassCard>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

const LeaderboardScreen = () => {
    const { setScreen } = useGame();
    const [entries, setEntries] = useState([]);
    const [filter, setFilter] = useState("all");

    useEffect(() => {
        const handleUpdate = (rows) => setEntries(rows || []);
        socket.on("leaderboard_update", handleUpdate);
        socket.emit("get_leaderboard", filter);

        return () => {
            socket.off("leaderboard_update", handleUpdate);
        };
    }, [filter]);

    return (
        <div className="cb-screen cb-screen--leaderboard">
            <div className="cb-container">
                <div className="cb-header">
                    <div>
                        <h1 className="cb-title">
                            <Trophy className="cb-title-icon" /> Classifica
                        </h1>
                        <p className="cb-subtitle">
                            Giocatori con più fiches (filtri client-side)
                        </p>
                    </div>
                    <Button
                        variant="secondary"
                        onClick={() => setScreen("menu")}
                        className="cb-header-btn"
                    >
                        <X size={14} /> Menu
                    </Button>
                </div>

                <div className="cb-lb-filters">
                    {[
                        { id: "daily", label: "Giornaliera", icon: Clock },
                        { id: "weekly", label: "Settimanale", icon: BarChart3 },
                        { id: "all", label: "Sempre", icon: TrendingUp },
                    ].map((f) => {
                        const Icon = f.icon;
                        return (
                            <button
                                key={f.id}
                                type="button"
                                onClick={() => setFilter(f.id)}
                                className={`cb-lb-filter ${filter === f.id ? "cb-lb-filter--active" : ""
                                    }`}
                            >
                                <Icon size={14} /> {f.label}
                            </button>
                        );
                    })}
                </div>

                <GlassCard hover={false} className="cb-lb-card">
                    <table className="cb-lb-table">
                        <thead>
                            <tr>
                                <th>Pos</th>
                                <th>Giocatore</th>
                                <th>Fiches</th>
                                <th>Vittorie</th>
                            </tr>
                        </thead>
                        <tbody>
                            {entries.map((p, idx) => (
                                <tr key={p.username + idx}>
                                    <td>#{idx + 1}</td>
                                    <td className="cb-lb-player">
                                        {idx === 0 && <Crown className="cb-lb-icon gold" size={16} />}
                                        {idx === 1 && <Star className="cb-lb-icon" size={14} />}
                                        {idx === 2 && (
                                            <Star className="cb-lb-icon bronze" size={14} />
                                        )}
                                        <span
                                            className={
                                                p.is_premium ? "cb-lb-name-premium" : "cb-lb-name"
                                            }
                                        >
                                            {p.username}
                                        </span>
                                    </td>
                                    <td className="cb-lb-chips">{p.chips} 💰</td>
                                    <td className="cb-lb-wins">{p.wins}W</td>
                                </tr>
                            ))}
                            {entries.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="cb-lb-empty">
                                        Nessun dato di classifica disponibile.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </GlassCard>
            </div>
        </div>
    );
};

// ============================================================================
// GAME SCREEN WRAPPER
// ============================================================================

const GameScreen = () => {
    const { gameRoom, gameRole, setScreen, setGameRoom, setGameRole } =
        useGame();

    if (!gameRoom || !gameRole) {
        return (
            <div className="cb-screen cb-screen--game">
                <GlassCard hover={false} className="cb-game-empty">
                    <h2>Nessuna partita attiva</h2>
                    <Button onClick={() => setScreen("lobby")}>Torna alla Lobby</Button>
                </GlassCard>
            </div>
        );
    }

    const handleExit = () => {
        setGameRoom(null);
        setGameRole(null);
        setScreen("lobby");
    };

    return (
        <BattleArena roomId={gameRoom} role={gameRole} onExit={handleExit} />
    );
};

// ============================================================================
// MAIN MENU
// ============================================================================

const MainMenu = () => {
    const { player, setScreen } = useGame();
    if (!player) return null;

    return (
        <div className="cb-screen cb-screen--menu">
            <div className="cb-container cb-menu">
                <div className="cb-menu-header">
                    <div>
                        <h1 className="cb-title-main">CASINO BATTLE</h1>
                        <p className="cb-subtitle">
                            Benvenuto,{" "}
                            <span className="cb-highlight">{player.username}</span> · Fiches:{" "}
                            <span className="cb-highlight">{player.chips} 💰</span>
                        </p>
                    </div>
                    <div className="cb-menu-avatar">
                        <div className="cb-avatar-big">
                            {AVATARS.find((a) => a.id === player.avatar)?.emoji ?? "🎲"}
                        </div>
                        <div className="cb-menu-level">
                            <span>Livello {player.level}</span>
                            <span className="cb-menu-xp">XP {player.xp}</span>
                        </div>
                    </div>
                </div>

                {/* Banner Premium */}
                {!player.is_premium && (
                    <GlassCard hover={false} className="cb-premium-banner">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <Crown size={40} className="cb-menu-card__icon gold" />
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '20px', color: '#fbbf24' }}>Diventa Premium!</h3>
                                    <p style={{ margin: '5px 0 0 0', opacity: 0.8, fontSize: '14px' }}>
                                        Bordi dorati, badge esclusivo e 500💰 di sconto permanente
                                    </p>
                                </div>
                            </div>
                            <Button
                                variant="primary"
                                onClick={() => {
                                    if (player.chips >= 500) {
                                        if (window.confirm('Vuoi diventare Premium per 500💰?')) {
                                            socket.emit('become_premium', player.username);
                                        }
                                    } else {
                                        alert('Ti servono almeno 500💰 per diventare Premium!');
                                    }
                                }}
                                disabled={player.chips < 500}
                            >
                                <Crown size={16} /> {player.chips >= 500 ? 'Acquista 500💰' : 'Serve 500💰'}
                            </Button>
                        </div>
                    </GlassCard>
                )}

                <div className="cb-menu-grid">
                    <GlassCard
                        className="cb-menu-card"
                        onClick={() => setScreen("lobby")}
                    >
                        <Gamepad2 className="cb-menu-card__icon" size={32} />
                        <h2>Gioca Ora</h2>
                        <p>Entra in lobby e crea o unisciti a un tavolo.</p>
                    </GlassCard>

                    <GlassCard
                        className="cb-menu-card"
                        onClick={() => setScreen("shop")}
                    >
                        <ShoppingBag className="cb-menu-card__icon pink" size={32} />
                        <h2>Negozio</h2>
                        <p>Compra dorsi carte, tavoli ed effetti speciali.</p>
                    </GlassCard>

                    <GlassCard
                        className="cb-menu-card"
                        onClick={() => setScreen("profile")}
                    >
                        <User className="cb-menu-card__icon blue" size={32} />
                        <h2>Profilo</h2>
                        <p>Statistiche, obiettivi e progressi.</p>
                    </GlassCard>

                    <GlassCard
                        className="cb-menu-card"
                        onClick={() => setScreen("leaderboard")}
                    >
                        <Trophy className="cb-menu-card__icon gold" size={32} />
                        <h2>Classifica</h2>
                        <p>Scopri i migliori giocatori del casino.</p>
                    </GlassCard>

                    <GlassCard
                        className="cb-menu-card"
                        onClick={() => setScreen("regolamento")}
                    >
                        <BookOpen className="cb-menu-card__icon green" size={32} />
                        <h2>📜 Regolamento</h2>
                        <p>Scopri le regole complete del gioco.</p>
                    </GlassCard>

                    <GlassCard
                        className="cb-menu-card"
                        onClick={() => setScreen("faq")}
                    >
                        <HelpCircle className="cb-menu-card__icon orange" size={32} />
                        <h2>❓ FAQ</h2>
                        <p>Domande frequenti e risposte utili.</p>
                    </GlassCard>
                </div>
            </div>
        </div>
    );
};

// ============================================================================
// ROOT
// ============================================================================

const CasinoBattleFull = () => {
    const [player, setPlayer] = useState(null);
    const [screen, setScreen] = useState("login");
    const [gameRoom, setGameRoom] = useState(null);
    const [gameRole, setGameRole] = useState(null);

    // Ascolta aggiornamenti dati giocatore (dopo partita, acquisti, ecc)
    useEffect(() => {
        const handlePlayerDataUpdate = (playerData) => {
            setPlayer(playerData);
        };

        const handleChipsReload = ({ message, newBalance }) => {
            alert(message);
            // Aggiorna anche il player con il nuovo balance
            setPlayer(prev => prev ? { ...prev, chips: newBalance } : null);
        };

        socket.on('player_data_update', handlePlayerDataUpdate);
        socket.on('chips_reload', handleChipsReload);

        return () => {
            socket.off('player_data_update', handlePlayerDataUpdate);
            socket.off('chips_reload', handleChipsReload);
        };
    }, []);

    const ctxValue = {
        player,
        setPlayer,
        screen,
        setScreen,
        gameRoom,
        setGameRoom,
        gameRole,
        setGameRole,
    };

    return (
        <GameContext.Provider value={ctxValue}>
            <div className="cb-root">
                <AnimatePresence mode="wait">
                    {screen === "login" && (
                        <motion.div
                            key="login"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <LoginScreen />
                        </motion.div>
                    )}
                    {screen === "menu" && (
                        <motion.div
                            key="menu"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                        >
                            <MainMenu />
                        </motion.div>
                    )}
                    {screen === "lobby" && (
                        <motion.div
                            key="lobby"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <LobbyScreen />
                        </motion.div>
                    )}
                    {screen === "shop" && (
                        <motion.div
                            key="shop"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <ShopScreen />
                        </motion.div>
                    )}
                    {screen === "profile" && (
                        <motion.div
                            key="profile"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <ProfileScreen />
                        </motion.div>
                    )}
                    {screen === "leaderboard" && (
                        <motion.div
                            key="leaderboard"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <LeaderboardScreen />
                        </motion.div>
                    )}
                    {screen === "game" && (
                        <motion.div
                            key="game"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <GameScreen />
                        </motion.div>
                    )}
                    {screen === "regolamento" && (
                        <motion.div
                            key="regolamento"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <Regolamento onBack={() => setScreen("menu")} />
                        </motion.div>
                    )}
                    {screen === "faq" && (
                        <motion.div
                            key="faq"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                        >
                            <FAQ onBack={() => setScreen("menu")} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </GameContext.Provider>
    );
};

export default CasinoBattleFull;