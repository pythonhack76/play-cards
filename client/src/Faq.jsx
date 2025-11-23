import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeft,
    ChevronDown,
    HelpCircle,
    Coins,
    Trophy,
    Shield,
    Zap,
    Users,
    Settings,
} from "lucide-react";

const FAQ = ({ onBack }) => {
    const [openIndex, setOpenIndex] = useState(null);

    const faqs = [
        {
            category: "💰 Fiches & Economia",
            icon: <Coins size={24} color="#facc15" />,
            questions: [
                {
                    q: "Come ottengo più fiches?",
                    a: "Puoi ottenere fiches in diversi modi: vincendo partite (+100💰 normali, +150💰 premium), completando achievement, ricevendo il bonus giornaliero (+200💰/giorno) e, se arrivi a 0 fiches, riceverai automaticamente 100💰 gratuite!",
                },
                {
                    q: "Cosa succede se finiscono le fiches?",
                    a: "Non preoccuparti! Quando le tue fiches arrivano a 0, riceverai automaticamente 100💰 gratuite per continuare a giocare. Non puoi mai rimanere completamente senza!",
                },
                {
                    q: "Cos'è il bonus giornaliero?",
                    a: "Ogni giorno puoi ricevere 200💰 gratuite! Basta fare login e il bonus verrà accreditato automaticamente. È disponibile una volta ogni 24 ore.",
                },
                {
                    q: "A cosa servono le fiches?",
                    a: "Le fiches servono per: entrare in partite (costo minimo 50💰), comprare oggetti nello Shop (dorsi carte, sfondi tavolo, effetti speciali) e dimostrare il tuo livello di gioco.",
                },
            ],
        },
        {
            category: "🎮 Gameplay",
            icon: <Zap size={24} color="#a855f7" />,
            questions: [
                {
                    q: "Come funziona il turno?",
                    a: "Nel tuo turno puoi: 1) Pescare 1 carta dal mazzo (opzionale), 2) Giocare una o più carte dalla mano sul campo (obbligatorio giocarne almeno 1), 3) Attaccare con le carte giocate. Il turno finisce quando hai completato le tue azioni.",
                },
                {
                    q: "Posso giocare più carte nello stesso turno?",
                    a: "Sì! Puoi giocare TUTTE le carte che vuoi nel tuo turno. Non c'è limite: gioca strategicamente!",
                },
                {
                    q: "Come funziona il combattimento?",
                    a: "Le carte sul campo possono attaccare direttamente i punti vita dell'avversario. Il valore della carta indica il danno inflitto (es. un 7 toglie 7 PV). Puoi anche usare le carte per bloccare gli attacchi nemici.",
                },
                {
                    q: "Cosa succede quando i punti vita arrivano a 0?",
                    a: "La partita finisce immediatamente! Chi ha ridotto i PV dell'avversario a 0 vince e riceve le ricompense (fiches, XP, achievement).",
                },
                {
                    q: "Come si vede la mano dell'avversario?",
                    a: "NON puoi vedere le carte in mano dell'avversario: vedrai solo il dorso delle carte. Questo mantiene l'elemento strategico e di sorpresa!",
                },
            ],
        },
        {
            category: "🏆 Achievement & Progressione",
            icon: <Trophy size={24} color="#4ade80" />,
            questions: [
                {
                    q: "Cosa sono gli Achievement?",
                    a: "Gli achievement sono obiettivi speciali che puoi completare giocando (es. 'Vinci 5 partite', 'Accumula 5000 fiches'). Completandoli ricevi ricompense in fiches!",
                },
                {
                    q: "Come funziona il sistema di livelli?",
                    a: "Guadagni XP vincendo partite (+50 XP per vittoria). Accumulando XP sali di livello. Livelli più alti sbloccano contenuti speciali e dimostrano la tua esperienza.",
                },
                {
                    q: "Cos'è il Win Streak?",
                    a: "Il Win Streak conta quante vittorie consecutive ottieni. Più alto è il tuo streak, maggiore è il bonus fiches. Attento: una sconfitta azzera il contatore.",
                },
                {
                    q: "Dove vedo le mie statistiche?",
                    a: "Vai nel menu Profilo per vedere: vittorie/sconfitte totali, danno inflitto/ricevuto, carte giocate, tempo di gioco totale, achievement completati e molto altro!",
                },
            ],
        },
        {
            category: "🛒 Shop & Personalizzazione",
            icon: <Settings size={24} color="#38bdf8" />,
            questions: [
                {
                    q: "Cosa posso comprare nello Shop?",
                    a: "Nello Shop trovi 3 categorie: Dorsi Carte (cambia l'aspetto del retro delle tue carte), Sfondi Tavolo (personalizza il tavolo di gioco) ed Effetti Speciali (aggiungi particelle e animazioni).",
                },
                {
                    q: "Gli oggetti acquistati sono permanenti?",
                    a: "Sì! Tutti gli acquisti sono permanenti. Una volta comprato un oggetto, sarà tuo per sempre e potrai attivarlo/disattivarlo quando vuoi.",
                },
                {
                    q: "Posso regalare oggetti ad altri giocatori?",
                    a: "Attualmente non è possibile regalare oggetti, ma è una funzionalità che potremmo aggiungere in futuro.",
                },
                {
                    q: "Cos'è l'account Premium?",
                    a: "Gli account Premium ricevono bonus extra: +50% fiches dalle vittorie, accesso anticipato a nuovi contenuti, badge esclusivo e, in futuro, priorità nelle partite ranked.",
                },
            ],
        },
        {
            category: "👥 Multiplayer & Stanze",
            icon: <Users size={24} color="#fb7185" />,
            questions: [
                {
                    q: "Come creo una stanza?",
                    a: "Vai nella Lobby e clicca su 'Crea Tavolo', imposta la puntata (minimo 50💰). La partita inizia quando anche l'avversario entra nel tavolo.",
                },
                {
                    q: "Come entro in una stanza esistente?",
                    a: "Nella Lobby vedi l'elenco dei tavoli aperti. Clicca su un tavolo disponibile per entrare come sfidante.",
                },
                {
                    q: "Cosa succede se un giocatore si disconnette?",
                    a: "Se un giocatore si disconnette durante la partita, l'altro vince automaticamente e riceve le ricompense. Le fiches puntate vengono assegnate al giocatore rimasto connesso.",
                },
                {
                    q: "C'è un sistema di matchmaking automatico?",
                    a: "Attualmente il matchmaking è basato sui tavoli in Lobby. Un sistema di matchmaking automatico ranked è in sviluppo e potrebbe arrivare in una versione futura.",
                },
            ],
        },
        {
            category: "🔧 Tecnico & Account",
            icon: <Shield size={24} color="#fdba74" />,
            questions: [
                {
                    q: "Come cambio il mio avatar?",
                    a: "Durante la registrazione puoi scegliere il tuo avatar iniziale. In futuro potrai modificarlo dalla sezione Profilo.",
                },
                {
                    q: "Posso recuperare la mia password?",
                    a: "Nella versione attuale il login è legato allo username. Una gestione avanzata con email/password potrà essere aggiunta in futuro.",
                },
                {
                    q: "I miei dati sono salvati?",
                    a: "Sì: fiches, livello, achievement, oggetti acquistati e statistiche sono salvati nel database e non vanno persi chiudendo il browser.",
                },
                {
                    q: "Il gioco funziona su mobile?",
                    a: "Casino Battle è pensato per desktop, ma l'interfaccia è in parte responsive. Una versione mobile ottimizzata è in programma.",
                },
                {
                    q: "Come segnalo un bug?",
                    a: "Se trovi un bug o hai suggerimenti, contatta il team di sviluppo. Puoi usare il canale di supporto indicato nella pagina del progetto.",
                },
            ],
        },
    ];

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
                        <HelpCircle size={32} color="#facc15" />
                        <span>FAQ</span>
                    </h1>

                    <div className="cb-docs-header-spacer" />
                </div>

                {/* Intro */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.15 }}
                    className="cb-docs-intro"
                >
                    <p>Hai domande? Trova rapidamente le risposte qui sotto! 🎯</p>
                </motion.div>

                {/* Categorie FAQ */}
                <div className="cb-faq-categories">
                    {faqs.map((category, catIndex) => (
                        <motion.div
                            key={catIndex}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: catIndex * 0.08 }}
                            className="cb-faq-category"
                        >
                            <div className="cb-faq-category-header">
                                <div className="cb-faq-category-icon">{category.icon}</div>
                                <h2 className="cb-faq-category-title">{category.category}</h2>
                            </div>

                            <div className="cb-faq-items">
                                {category.questions.map((faq, qIndex) => {
                                    const globalIndex = `${catIndex}-${qIndex}`;
                                    const isOpen = openIndex === globalIndex;

                                    return (
                                        <motion.div
                                            key={qIndex}
                                            className={`cb-faq-item ${isOpen ? "cb-faq-item--open" : ""}`}
                                        >
                                            {/* Domanda */}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setOpenIndex(isOpen ? null : globalIndex)
                                                }
                                                className="cb-faq-question"
                                            >
                                                <span className="cb-faq-question-text">
                                                    {faq.q}
                                                </span>
                                                <motion.div
                                                    animate={{ rotate: isOpen ? 180 : 0 }}
                                                    transition={{ duration: 0.25 }}
                                                    className="cb-faq-question-icon"
                                                >
                                                    <ChevronDown size={20} />
                                                </motion.div>
                                            </button>

                                            {/* Risposta */}
                                            <AnimatePresence initial={false}>
                                                {isOpen && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: "auto", opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.25 }}
                                                        className="cb-faq-answer-wrap"
                                                    >
                                                        <div className="cb-faq-answer">
                                                            <p>{faq.a}</p>
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Footer Supporto */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="cb-docs-support"
                >
                    <h3 className="cb-docs-support-title">🆘 Hai ancora dubbi?</h3>
                    <p className="cb-docs-support-text">
                        Se non hai trovato la risposta che cercavi, contatta il supporto!
                    </p>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        className="cb-docs-support-btn"
                    >
                        📧 Contatta il Supporto
                    </motion.button>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default FAQ;
