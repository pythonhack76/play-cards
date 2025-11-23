import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Swords, Trophy, Coins, Shield, Zap, Target } from 'lucide-react';

const Regolamento = ({ onBack }) => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 text-white p-6">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto"
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onBack}
                        className="flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-xl rounded-xl border border-white/20 hover:bg-white/20 transition-all"
                    >
                        <ArrowLeft size={20} />
                        <span className="font-semibold">Indietro</span>
                    </motion.button>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                        📜 Regolamento
                    </h1>
                    <div className="w-32"></div>
                </div>

                {/* Sezioni Regole */}
                <div className="space-y-6">
                    {/* Obiettivo */}
                    <RuleSection
                        icon={<Trophy className="text-yellow-400" size={28} />}
                        title="🎯 Obiettivo del Gioco"
                        content="Riduci i punti vita dell'avversario a 0 prima che lui faccia lo stesso con te! Usa strategia e astuzia per vincere."
                    />

                    {/* Setup Iniziale */}
                    <RuleSection
                        icon={<Target className="text-blue-400" size={28} />}
                        title="🎲 Setup Iniziale"
                        content={
                            <ul className="list-disc list-inside space-y-2">
                                <li>Ogni giocatore inizia con <strong>30 Punti Vita</strong></li>
                                <li>Ogni giocatore riceve <strong>3 carte iniziali</strong> dalla mano</li>
                                <li>Il mazzo contiene 52 carte numerate da 1 a 10 (vari semi)</li>
                                <li>Il primo turno viene assegnato casualmente</li>
                            </ul>
                        }
                    />

                    {/* Turno di Gioco */}
                    <RuleSection
                        icon={<Zap className="text-purple-400" size={28} />}
                        title="⚡ Turno di Gioco"
                        content={
                            <div className="space-y-3">
                                <p className="font-semibold text-yellow-300">Nel tuo turno puoi:</p>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li><strong>Pescare 1 carta</strong> dal mazzo (opzionale)</li>
                                    <li><strong>Giocare TUTTE le carte che vuoi</strong> dalla tua mano (obbligatorio giocarne almeno 1)</li>
                                    <li><strong>Attaccare l'avversario</strong> con le carte giocate sul campo</li>
                                </ul>
                                <p className="text-sm text-gray-300 mt-3">
                                    ⚠️ <strong>Nota:</strong> Puoi giocare più carte nello stesso turno! Il turno finisce quando hai finito di giocare tutte le carte che volevi.
                                </p>
                            </div>
                        }
                    />

                    {/* Combattimento */}
                    <RuleSection
                        icon={<Swords className="text-red-400" size={28} />}
                        title="⚔️ Combattimento"
                        content={
                            <div className="space-y-3">
                                <p className="font-semibold">Come funziona l'attacco:</p>
                                <ol className="list-decimal list-inside space-y-2 ml-4">
                                    <li>Le carte sul campo possono <strong>attaccare direttamente</strong> i punti vita dell'avversario</li>
                                    <li>Il <strong>valore della carta</strong> indica il danno inflitto (es. un 7 toglie 7 PV)</li>
                                    <li>Le carte possono anche <strong>bloccare gli attacchi</strong> dell'avversario</li>
                                    <li>Una carta può essere usata per attaccare <strong>O</strong> difendere, non entrambi</li>
                                </ol>
                                <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-4 mt-3">
                                    <p className="text-sm">
                                        💡 <strong>Strategia:</strong> Giocare carte alte (8, 9, 10) infligge più danno,
                                        ma può essere rischioso se l'avversario ha carte di difesa!
                                    </p>
                                </div>
                            </div>
                        }
                    />

                    {/* Carte Speciali */}
                    <RuleSection
                        icon={<Shield className="text-green-400" size={28} />}
                        title="🃏 Valori delle Carte"
                        content={
                            <div className="space-y-3">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4">
                                        <p className="font-bold text-blue-300 mb-2">Carte Basse (1-4)</p>
                                        <p className="text-sm">Danno ridotto, ma utili per difesa rapida</p>
                                    </div>
                                    <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-lg p-4">
                                        <p className="font-bold text-yellow-300 mb-2">Carte Medie (5-7)</p>
                                        <p className="text-sm">Bilanciate tra attacco e difesa</p>
                                    </div>
                                    <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-4">
                                        <p className="font-bold text-red-300 mb-2">Carte Alte (8-10)</p>
                                        <p className="text-sm">Massimo danno, ma più rischiose</p>
                                    </div>
                                    <div className="bg-purple-500/20 border border-purple-500/30 rounded-lg p-4">
                                        <p className="font-bold text-purple-300 mb-2">Assi (1 o 11)</p>
                                        <p className="text-sm">Valore flessibile in base alla situazione</p>
                                    </div>
                                </div>
                            </div>
                        }
                    />

                    {/* Vittoria */}
                    <RuleSection
                        icon={<Coins className="text-yellow-400" size={28} />}
                        title="🏆 Condizioni di Vittoria"
                        content={
                            <div className="space-y-3">
                                <p className="font-semibold">Vinci quando:</p>
                                <ul className="list-disc list-inside space-y-2 ml-4">
                                    <li>I <strong>Punti Vita dell'avversario arrivano a 0</strong></li>
                                    <li>L'avversario <strong>non può più pescare carte</strong> e ha la mano vuota</li>
                                </ul>
                                <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-lg p-4 mt-3">
                                    <p className="font-bold text-yellow-300 mb-2">🎁 Ricompense per Vittoria:</p>
                                    <ul className="list-disc list-inside text-sm space-y-1 ml-4">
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
                        icon={<Coins className="text-orange-400" size={28} />}
                        title="💰 Sistema di Scommesse"
                        content={
                            <div className="space-y-3">
                                <p>Ogni partita ha un costo in fiches (puntata minima: 50 💰)</p>
                                <p className="text-sm text-gray-300">
                                    ⚠️ Se le tue fiches arrivano a 0, riceverai automaticamente <strong>100 💰 gratuite</strong> per continuare a giocare!
                                </p>
                                <p className="text-sm text-yellow-300">
                                    🎁 Ricorda: puoi ottenere fiches anche tramite:
                                </p>
                                <ul className="list-disc list-inside text-sm space-y-1 ml-4">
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
                        transition={{ delay: 0.3 }}
                        className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-400/30 rounded-xl p-6 mt-8"
                    >
                        <h3 className="text-2xl font-bold text-purple-300 mb-4">💡 Consigli Strategici</h3>
                        <ul className="space-y-2 text-sm">
                            <li>✅ <strong>Gestisci la mano:</strong> Non sprecare tutte le carte alte subito</li>
                            <li>✅ <strong>Osserva il campo:</strong> Conta le carte giocate per anticipare l'avversario</li>
                            <li>✅ <strong>Difendi quando necessario:</strong> A volte bloccare è meglio che attaccare</li>
                            <li>✅ <strong>Tempismo:</strong> Aspetta il momento giusto per il colpo finale</li>
                        </ul>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

// Componente per sezione regola
const RuleSection = ({ icon, title, content }) => {
    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white/10 backdrop-blur-xl rounded-xl border border-white/20 p-6 hover:bg-white/15 transition-all"
        >
            <div className="flex items-start gap-4">
                <div className="flex-shrink-0">{icon}</div>
                <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-3 text-yellow-300">{title}</h2>
                    <div className="text-gray-200 leading-relaxed">
                        {typeof content === 'string' ? <p>{content}</p> : content}
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default Regolamento;