import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronDown, HelpCircle, Coins, Trophy, Shield, Zap, Users, Settings } from 'lucide-react';

const FAQ = ({ onBack }) => {
    const [openIndex, setOpenIndex] = useState(null);

    const faqs = [
        {
            category: "💰 Fiches & Economia",
            icon: <Coins className="text-yellow-400" size={24} />,
            questions: [
                {
                    q: "Come ottengo più fiches?",
                    a: "Puoi ottenere fiches in diversi modi: vincendo partite (+100💰 normali, +150💰 premium), completando achievement, ricevendo il bonus giornaliero (+200💰/giorno), e se arrivi a 0 fiches riceverai automaticamente 100💰 gratuite!"
                },
                {
                    q: "Cosa succede se finiscono le fiches?",
                    a: "Non preoccuparti! Quando le tue fiches arrivano a 0, riceverai automaticamente 100💰 gratuite per continuare a giocare. Non puoi mai rimanere completamente senza!"
                },
                {
                    q: "Cos'è il bonus giornaliero?",
                    a: "Ogni giorno puoi ricevere 200💰 gratuite! Basta fare login e il bonus verrà accreditato automaticamente. È disponibile una volta ogni 24 ore."
                },
                {
                    q: "A cosa servono le fiches?",
                    a: "Le fiches servono per: entrare in partite (costo minimo 50💰), comprare oggetti nello Shop (dorsi carte, sfondi tavolo, effetti speciali), e dimostrare il tuo livello di gioco."
                }
            ]
        },
        {
            category: "🎮 Gameplay",
            icon: <Zap className="text-purple-400" size={24} />,
            questions: [
                {
                    q: "Come funziona il turno?",
                    a: "Nel tuo turno puoi: 1) Pescare 1 carta dal mazzo (opzionale), 2) Giocare una o più carte dalla mano sul campo (obbligatorio giocarne almeno 1), 3) Attaccare con le carte giocate. Il turno finisce quando hai completato le tue azioni."
                },
                {
                    q: "Posso giocare più carte nello stesso turno?",
                    a: "Sì! Puoi giocare TUTTE le carte che vuoi nel tuo turno. Non c'è limite - gioca strategicamente!"
                },
                {
                    q: "Come funziona il combattimento?",
                    a: "Le carte sul campo possono attaccare direttamente i punti vita dell'avversario. Il valore della carta indica il danno inflitto (es. un 7 toglie 7 PV). Puoi anche usare le carte per bloccare gli attacchi nemici."
                },
                {
                    q: "Cosa succede quando i punti vita arrivano a 0?",
                    a: "La partita finisce immediatamente! Chi ha ridotto i PV dell'avversario a 0 vince e riceve le ricompense (fiches, XP, achievement)."
                },
                {
                    q: "Come si vede la mano dell'avversario?",
                    a: "NON puoi vedere le carte in mano dell'avversario - vedrai solo il dorso delle carte. Questo mantiene l'elemento strategico e di sorpresa!"
                }
            ]
        },
        {
            category: "🏆 Achievement & Progressione",
            icon: <Trophy className="text-green-400" size={24} />,
            questions: [
                {
                    q: "Cosa sono gli Achievement?",
                    a: "Gli achievement sono obiettivi speciali che puoi completare giocando (es. 'Vinci 5 partite', 'Accumula 5000 fiches'). Completandoli ricevi ricompense in fiches!"
                },
                {
                    q: "Come funziona il sistema di livelli?",
                    a: "Guadagni XP vincendo partite (+50 XP per vittoria). Accumulando XP sali di livello! Livelli più alti sbloccano contenuti speciali e dimostrano la tua esperienza."
                },
                {
                    q: "Cos'è il Win Streak?",
                    a: "Il Win Streak conta quante vittorie consecutive ottieni. Più alto è il tuo streak, maggiore è il bonus fiches! Attento: una sconfitta azzera il contatore."
                },
                {
                    q: "Dove vedo le mie statistiche?",
                    a: "Vai nel menu Profilo per vedere: vittorie/sconfitte totali, danno inflitto/ricevuto, carte giocate, tempo di gioco totale, achievement completati e molto altro!"
                }
            ]
        },
        {
            category: "🛒 Shop & Personalizzazione",
            icon: <Settings className="text-blue-400" size={24} />,
            questions: [
                {
                    q: "Cosa posso comprare nello Shop?",
                    a: "Nello Shop trovi 3 categorie: Dorsi Carte (cambia l'aspetto del retro delle tue carte), Sfondi Tavolo (personalizza il feltro di gioco), ed Effetti Speciali (aggiungi particelle e animazioni)."
                },
                {
                    q: "Gli oggetti acquistati sono permanenti?",
                    a: "Sì! Tutti gli acquisti sono permanenti. Una volta comprato un oggetto, sarà tuo per sempre e potrai attivarla/disattivarlo quando vuoi."
                },
                {
                    q: "Posso regalare oggetti ad altri giocatori?",
                    a: "Attualmente non è possibile regalare oggetti, ma è una funzionalità che potremmo aggiungere in futuro!"
                },
                {
                    q: "Cos'è l'account Premium?",
                    a: "Gli account Premium ricevono bonus extra: +50% fiches dalle vittorie, accesso anticipato a nuovi contenuti, badge esclusivo, e priorità nelle partite ranked (prossimamente)."
                }
            ]
        },
        {
            category: "👥 Multiplayer & Stanze",
            icon: <Users className="text-red-400" size={24} />,
            questions: [
                {
                    q: "Come creo una stanza?",
                    a: "Clicca su 'Crea Stanza' nel menu principale, imposta la puntata (minimo 50💰) e condividi il codice stanza con un amico. La partita inizia quando entrambi i giocatori sono connessi."
                },
                {
                    q: "Come entro in una stanza esistente?",
                    a: "Clicca su 'Unisciti a Stanza', inserisci il codice a 6 caratteri ricevuto dall'host, e sarai connesso immediatamente!"
                },
                {
                    q: "Cosa succede se un giocatore si disconnette?",
                    a: "Se un giocatore si disconnette durante la partita, l'altro vince automaticamente e riceve le ricompense. Le fiches puntate vengono restituite al giocatore rimasto connesso."
                },
                {
                    q: "C'è un sistema di matchmaking automatico?",
                    a: "Attualmente il matchmaking è basato su codici stanza. Un sistema di matchmaking automatico ranked è in sviluppo e arriverà presto!"
                }
            ]
        },
        {
            category: "🔧 Tecnico & Account",
            icon: <Shield className="text-orange-400" size={24} />,
            questions: [
                {
                    q: "Come cambio il mio avatar?",
                    a: "Durante la registrazione puoi scegliere il tuo avatar iniziale. Per cambiarlo successivamente, vai su Profilo > Impostazioni > Cambia Avatar."
                },
                {
                    q: "Posso recuperare la mia password?",
                    a: "Se hai fornito un'email durante la registrazione, puoi richiedere il reset password dal menu login. Riceverai un link per creare una nuova password."
                },
                {
                    q: "I miei dati sono salvati?",
                    a: "Sì! Tutti i tuoi progressi (fiches, livello, achievement, oggetti acquistati, statistiche) sono salvati in modo permanente nel database. Non perderai nulla anche chiudendo il browser."
                },
                {
                    q: "Il gioco funziona su mobile?",
                    a: "Attualmente Casino Battle è ottimizzato per desktop. Una versione mobile responsive è in sviluppo e arriverà presto!"
                },
                {
                    q: "Come segnalo un bug?",
                    a: "Se trovi un bug o hai suggerimenti, contatta il team di sviluppo tramite il form 'Contattaci' nel menu principale. Apprezziamo il tuo feedback!"
                }
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 text-white p-6">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-5xl mx-auto"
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
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent flex items-center gap-3">
                        <HelpCircle size={36} className="text-yellow-400" />
                        FAQ
                    </h1>
                    <div className="w-32"></div>
                </div>

                {/* Intro */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white/10 backdrop-blur-xl rounded-xl border border-white/20 p-6 mb-8"
                >
                    <p className="text-lg text-gray-200 text-center">
                        Hai domande? Trova rapidamente le risposte qui sotto! 🎯
                    </p>
                </motion.div>

                {/* Categorie FAQ */}
                <div className="space-y-6">
                    {faqs.map((category, catIndex) => (
                        <motion.div
                            key={catIndex}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: catIndex * 0.1 }}
                        >
                            {/* Titolo Categoria */}
                            <div className="flex items-center gap-3 mb-4">
                                {category.icon}
                                <h2 className="text-2xl font-bold text-yellow-300">
                                    {category.category}
                                </h2>
                            </div>

                            {/* Domande */}
                            <div className="space-y-3">
                                {category.questions.map((faq, qIndex) => {
                                    const globalIndex = `${catIndex}-${qIndex}`;
                                    const isOpen = openIndex === globalIndex;

                                    return (
                                        <motion.div
                                            key={qIndex}
                                            className="bg-white/10 backdrop-blur-xl rounded-xl border border-white/20 overflow-hidden hover:bg-white/15 transition-all"
                                        >
                                            {/* Domanda */}
                                            <button
                                                onClick={() => setOpenIndex(isOpen ? null : globalIndex)}
                                                className="w-full flex items-center justify-between p-5 text-left"
                                            >
                                                <span className="font-semibold text-lg pr-4">{faq.q}</span>
                                                <motion.div
                                                    animate={{ rotate: isOpen ? 180 : 0 }}
                                                    transition={{ duration: 0.3 }}
                                                >
                                                    <ChevronDown size={24} className="text-yellow-400 flex-shrink-0" />
                                                </motion.div>
                                            </button>

                                            {/* Risposta */}
                                            <AnimatePresence>
                                                {isOpen && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: "auto", opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.3 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <div className="px-5 pb-5 pt-0 text-gray-300 leading-relaxed border-t border-white/10">
                                                            <p className="mt-3">{faq.a}</p>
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

                {/* Footer Aiuto */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-12 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-400/30 rounded-xl p-8 text-center"
                >
                    <h3 className="text-2xl font-bold text-purple-300 mb-4">
                        🆘 Hai ancora domande?
                    </h3>
                    <p className="text-gray-300 mb-6">
                        Se non hai trovato la risposta che cercavi, contatta il supporto!
                    </p>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold text-white shadow-lg hover:shadow-xl transition-all"
                    >
                        📧 Contatta il Supporto
                    </motion.button>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default FAQ;