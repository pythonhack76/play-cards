import React from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Swords, Trophy, Coins, Shield, Zap, Target } from "lucide-react";

const Regolamento = ({ onBack }) => {
    return (
        <div className="cb-docs-root">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="cb-docs-container"
            >
                {/* Header */}
                <div className="cb-docs-header">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onBack}
                        className="cb-docs-back-btn"
                    >
                        <ArrowLeft size={20} />
                        <span className="cb-docs-back-label">Indietro</span>
                    </motion.button>

                    <h1 className="cb-docs-title">
                        <span className="cb-docs-title-emoji">📜</span>
                        <span>Regolamento</span>
                    </h1>

                    <div className="cb-docs-header-spacer" />
                </div>

                <div className="cb-docs-sections">
                    {/* Obiettivo */}
                    <RuleSection
                        icon={<Trophy size={28} color="#facc15" />}
                        title="🎯 Obiettivo del Gioco"
                        content="Riduci i punti vita dell'avversario a 0 prima che lui faccia lo stesso con te! Usa strategia e astuzia per vincere."
                    />

                    {/* Setup Iniziale */}
                    <RuleSection
                        icon={<Target size={28} color="#38bdf8" />}
                        title="🎲 Setup Iniziale"
                        content={
                            <ul className="cb-docs-list">
                                <li>Ogni giocatore inizia con <strong>30 Punti Vita</strong></li>
                                <li>Ogni giocatore riceve <strong>3 carte iniziali</strong> dalla mano</li>
                                <li>Il mazzo contiene 52 carte numerate da 1 a 10 (vari semi)</li>
                                <li>Il primo turno viene assegnato casualmente</li>
                            </ul>
                        }
                    />

                    {/* Turno di Gioco */}
                    <RuleSection
                        icon={<Zap size={28} color="#a855f7" />}
                        title="⚡ Turno di Gioco"
                        content={
                            <div className="cb-docs-block">
                                <p className="cb-docs-block-title">
                                    Nel tuo turno puoi:
                                </p>
                                <ul className="cb-docs-list cb-docs-list--indent">
                                    <li><strong>Pescare 1 carta</strong> dal mazzo (opzionale)</li>
                                    <li><strong>Giocare TUTTE le carte che vuoi</strong> dalla tua mano (obbligatorio giocarne almeno 1)</li>
                                    <li><strong>Attaccare l'avversario</strong> con le carte giocate sul campo</li>
                                </ul>
                                <p className="cb-docs-note">
                                    ⚠️ <strong>Nota:</strong> Puoi giocare più carte nello stesso turno! Il turno finisce
                                    quando hai finito di giocare tutte le carte che volevi.
                                </p>
                            </div>
                        }
                    />

                    {/* Combattimento */}
                    <RuleSection
                        icon={<Swords size={28} color="#f97373" />}
                        title="⚔️ Combattimento"
                        content={
                            <div className="cb-docs-block">
                                <p className="cb-docs-block-title">
                                    Come funziona l&apos;attacco:
                                </p>
                                <ol className="cb-docs-list cb-docs-list--ordered cb-docs-list--indent">
                                    <li>Le carte sul campo possono <strong>attaccare direttamente</strong> i punti vita dell&apos;avversario</li>
                                    <li>Il <strong>valore della carta</strong> indica il danno inflitto (es. un 7 toglie 7 PV)</li>
                                    <li>Le carte possono anche <strong>bloccare gli attacchi</strong> dell&apos;avversario</li>
                                    <li>Una carta può essere usata per attaccare <strong>O</strong> difendere, non entrambi</li>
                                </ol>
                                <div className="cb-docs-tip cb-docs-tip--danger">
                                    <p>
                                        💡 <strong>Strategia:</strong> Giocare carte alte (8, 9, 10) infligge più danno,
                                        ma può essere rischioso se l&apos;avversario ha carte di difesa!
                                    </p>
                                </div>
                            </div>
                        }
                    />

                    {/* Valori Carte */}
                    <RuleSection
                        icon={<Shield size={28} color="#4ade80" />}
                        title="🃏 Valori delle Carte"
                        content={
                            <div className="cb-docs-grid">
                                <div className="cb-docs-card cb-docs-card--blue">
                                    <p className="cb-docs-card-title">Carte Basse (1-4)</p>
                                    <p className="cb-docs-card-text">
                                        Danno ridotto, ma utili per difesa rapida.
                                    </p>
                                </div>
                                <div className="cb-docs-card cb-docs-card--yellow">
                                    <p className="cb-docs-card-title">Carte Medie (5-7)</p>
                                    <p className="cb-docs-card-text">
                                        Bilanciate tra attacco e difesa.
                                    </p>
                                </div>
                                <div className="cb-docs-card cb-docs-card--red">
                                    <p className="cb-docs-card-title">Carte Alte (8-10)</p>
                                    <p className="cb-docs-card-text">
                                        Massimo danno, ma più rischiose.
                                    </p>
                                </div>
                                <div className="cb-docs-card cb-docs-card--violet">
                                    <p className="cb-docs-card-title">Assi (1 o 11)</p>
                                    <p className="cb-docs-card-text">
                                        Valore flessibile in base alla situazione.
                                    </p>
                                </div>
                            </div>
                        }
                    />

                    {/* Vittoria */}
                    <RuleSection
                        icon={<Coins size={28} color="#facc15" />}
                        title="🏆 Condizioni di Vittoria"
                        content={
                            <div className="cb-docs-block">
                                <p className="cb-docs-block-title">Vinci quando:</p>
                                <ul className="cb-docs-list cb-docs-list--indent">
                                    <li>I <strong>Punti Vita dell&apos;avversario arrivano a 0</strong></li>
                                    <li>L&apos;avversario <strong>non può più pescare carte</strong> e ha la mano vuota</li>
                                </ul>
                                <div className="cb-docs-tip cb-docs-tip--gold">
                                    <p className="cb-docs-block-title">
                                        🎁 Ricompense per Vittoria:
                                    </p>
                                    <ul className="cb-docs-list cb-docs-list--indent">
                                        <li>+100 💰 Fiches (giocatori normali)</li>
                                        <li>+150 💰 Fiches (giocatori premium)</li>
                                        <li>+50 XP per salire di livello</li>
                                        <li>Achievement sbloccabili</li>
                                    </ul>
                                </div>
                            </div>
                        }
                    />

                    {/* Scommesse */}
                    <RuleSection
                        icon={<Coins size={28} color="#fb923c" />}
                        title="💰 Sistema di Scommesse"
                        content={
                            <div className="cb-docs-block">
                                <p>Ogni partita ha un costo in fiches (puntata minima: 50 💰).</p>
                                <p className="cb-docs-note">
                                    ⚠️ Se le tue fiches arrivano a 0, riceverai automaticamente{" "}
                                    <strong>100 💰 gratuite</strong> per continuare a giocare!
                                </p>
                                <p className="cb-docs-block-title">🎁 Ricorda: puoi ottenere fiches anche tramite:</p>
                                <ul className="cb-docs-list cb-docs-list--indent">
                                    <li>Bonus giornaliero: +200 💰/giorno</li>
                                    <li>Achievement completati</li>
                                    <li>Vittorie in partita</li>
                                </ul>
                            </div>
                        }
                    />

                    {/* Consigli Strategici */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="cb-docs-strategy"
                    >
                        <h3 className="cb-docs-strategy-title">💡 Consigli Strategici</h3>
                        <ul className="cb-docs-list">
                            <li>✅ <strong>Gestisci la mano:</strong> non sprecare tutte le carte alte subito.</li>
                            <li>✅ <strong>Osserva il campo:</strong> conta le carte giocate per anticipare l&apos;avversario.</li>
                            <li>✅ <strong>Difendi quando necessario:</strong> a volte bloccare è meglio che attaccare.</li>
                            <li>✅ <strong>Tempismo:</strong> aspetta il momento giusto per il colpo finale.</li>
                        </ul>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

const RuleSection = ({ icon, title, content }) => {
    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="cb-docs-section"
        >
            <div className="cb-docs-section-inner">
                <div className="cb-docs-section-icon">{icon}</div>
                <div className="cb-docs-section-content">
                    <h2 className="cb-docs-section-title">{title}</h2>
                    <div className="cb-docs-section-text">
                        {typeof content === "string" ? <p>{content}</p> : content}
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default Regolamento;
