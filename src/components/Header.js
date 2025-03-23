import React, {useEffect, useState} from 'react';
import {ArchiveIcon, MenuIcon, ChatAlt2Icon} from '@heroicons/react/solid';
import ChatSelectorModal from "./ChatSelectorModal";
import {archiveOldChat} from "../services/api";
import {useLocation, useNavigate} from "react-router-dom";

const Header = ({ onCreateTemplate, onViewAllChats, phoneNumber: propPhoneNumber }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isChatSelectorOpen, setIsChatSelectorOpen] = useState(false);
    const [phoneNumber, setPhoneNumber] = useState(propPhoneNumber);
    const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);
    const [newPhoneNumber, setNewPhoneNumber] = useState('');
    const [inputError, setInputError] = useState('');
    const location = useLocation();
    const navigate = useNavigate();

    // Estrai il numero di telefono dall'URL quando il componente viene montato o l'URL cambia
    useEffect(() => {
        const path = location.pathname;
        // Verifica se l'URL corrisponde a /templates/NUMERO o /chats/NUMERO
        const match = path.match(/\/(templates|chats)\/(\d+)/);

        if (match && match[2]) {
            setPhoneNumber(match[2]);
        } else {
            setPhoneNumber(''); // Reset quando non c'è un numero nell'URL
        }

        // Log per debug
        console.log("URL path cambiato:", path);
        console.log("Numero telefono estratto:", match ? match[2] : "nessuno");
    }, [location.pathname]);

    // Sincronizza con la prop phoneNumber quando cambia
    useEffect(() => {
        if (propPhoneNumber) {
            setPhoneNumber(propPhoneNumber);
            console.log("Aggiornato numero telefono da prop:", propPhoneNumber);
        }
    }, [propPhoneNumber]);

    const handleViewAllChats = () => {
        if (!phoneNumber) {
            // Se non c'è un numero di telefono, mostra la finestra modale
            setIsPhoneModalOpen(true);
        } else {
            setIsMenuOpen(false);
            setIsChatSelectorOpen(true);
        }
    };

    const handleSelectChat = (chat) => {
        onViewAllChats(chat);
        setIsChatSelectorOpen(false);
    };

    const handleArchiveChat = async () => {
        if (!phoneNumber) {
            console.error("Nessun numero di telefono trovato nell'URL");
            return;
        }

        try {
            const result = await archiveOldChat(phoneNumber);
            console.log("Chat archiviata con successo:", result);
        } catch (error) {
            console.error("Errore durante l'archiviazione della chat:", error);
        }
    };

    const handlePhoneSubmit = (e) => {
        e.preventDefault();
        // Validazione del numero di telefono (solo numeri)
        if (!/^\d+$/.test(newPhoneNumber)) {
            setInputError('Inserisci solo numeri.');
            return;
        }

        // Reindirizza alla stessa pagina ma con il numero di telefono
        const currentPath = location.pathname;
        let basePath = currentPath.split('/')[1] || 'chats'; // Default to 'chats' if no path

        // Se il path attuale contiene già un numero, manteniamo solo il basePath
        if (basePath === 'templates' || basePath === 'chats') {
            // Il basePath è già corretto
        } else {
            basePath = 'chats'; // Default fallback
        }

        // Aggiorna lo stato prima del reindirizzamento
        setPhoneNumber(newPhoneNumber);

        // Esegui il reindirizzamento
        navigate(`/${basePath}/${newPhoneNumber}`);

        // Chiudi il modal e resetta i campi
        setIsPhoneModalOpen(false);
        setNewPhoneNumber('');
        setInputError('');

        // Forza una breve attesa prima di aprire il selettore delle chat
        setTimeout(() => {
            setIsChatSelectorOpen(true);
        }, 100);
    };

    return (
        <header className="bg-white shadow-md">
            <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                <div className="flex items-center">
                    <svg className="w-8 h-8 text-magenta-500 mr-2" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                    </svg>
                    <span className="text-xl font-bold text-magenta-500">WhatsApp Magenta</span>
                </div>
                <div className="flex items-center">
                    {phoneNumber && (
                        <button
                            onClick={handleArchiveChat}
                            className="text-gray-500 hover:text-gray-600 mr-3"
                            title="Archivia chat"
                        >
                            <ArchiveIcon className="h-6 w-6" />
                        </button>
                    )}
                    <button
                        onClick={handleViewAllChats}
                        className="text-gray-500 hover:text-gray-600 mr-3"
                        title="Visualizza tutte le chat"
                    >
                        <ChatAlt2Icon className="h-6 w-6" />
                    </button>
                    {/*<div className="relative">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="text-gray-500 hover:text-gray-600"
                        >
                            <MenuIcon className="h-6 w-6" />
                        </button>
                        {isMenuOpen && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10">
                                <button
                                    onClick={() => {
                                        onCreateTemplate();
                                        setIsMenuOpen(false);
                                    }}
                                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                                >
                                    Crea Template
                                </button>
                            </div>
                        )}
                    </div>*/}
                </div>
            </div>
            <ChatSelectorModal
                isOpen={isChatSelectorOpen}
                onClose={() => setIsChatSelectorOpen(false)}
                onSelectChat={handleSelectChat}
                phoneNumber={phoneNumber}
                key={`chat-selector-${phoneNumber}`} // Forza il re-render quando cambia il numero
            />

            {/* Modal per l'inserimento del numero di telefono */}
            {isPhoneModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Inserisci il numero di telefono</h2>
                        <form onSubmit={handlePhoneSubmit}>
                            <div className="mb-4">
                                <label htmlFor="phoneNumber" className="block text-gray-700 mb-2">
                                    Numero di telefono:
                                </label>
                                <input
                                    type="text"
                                    id="phoneNumber"
                                    className={`w-full px-3 py-2 border rounded-md ${inputError ? 'border-red-500' : 'border-gray-300'}`}
                                    placeholder="Inserisci il numero di telefono"
                                    value={newPhoneNumber}
                                    onChange={(e) => {
                                        setNewPhoneNumber(e.target.value);
                                        setInputError('');
                                    }}
                                    required
                                />
                                {inputError && <p className="text-red-500 text-sm mt-1">{inputError}</p>}
                            </div>
                            <div className="flex justify-end space-x-3">
                                <button
                                    type="button"
                                    className="px-4 py-2 text-gray-600 bg-gray-200 rounded-md hover:bg-gray-300"
                                    onClick={() => {
                                        setIsPhoneModalOpen(false);
                                        setNewPhoneNumber('');
                                        setInputError('');
                                    }}
                                >
                                    Annulla
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-white bg-magenta-500 rounded-md hover:bg-magenta-600"
                                >
                                    Conferma
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </header>
    );
};

export default Header;
