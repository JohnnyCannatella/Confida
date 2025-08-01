import React, { useState, useRef, useEffect } from 'react';
import {useParams, useNavigate, useLocation} from 'react-router-dom';
import { SearchIcon } from '@heroicons/react/solid';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';
import { getChatById } from '../services/api';
import {Check, Clock, FileIcon, X} from "lucide-react";
import Header from "./Header";

const ChatHistoryInterface = () => {
    const [messages, setMessages] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [data, setData] = useState('');
    const [stato, setStato] = useState('');
    const messagesEndRef = useRef(null);
    const { chatId } = useParams();

    useEffect(() => {
        const loadChat = async () => {
            try {
                const chatData = await getChatById(chatId);
                setMessages(chatData.messages);
                setPhoneNumber(chatData.phoneNumber);
                setData(formatDate(chatData.lastCustomerMessageTime))
                setStato(chatData.status); // Imposta lo stato se disponibile
            } catch (error) {
                console.error('Errore nel caricamento della chat:', error);
            }
        };

        loadChat();
    }, [chatId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);

        // Aggiungi 2 ore per compensare il fuso orario
        date.setHours(date.getHours() + 2);

        return format(date, "d MMMM yyyy, HH:mm", { locale: it });
    };


    const filteredMessages = messages.filter(message =>
        message.content.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col h-screen bg-[#efeae2]">
            <Header
                onCreateTemplate={true}
                onViewAllChats={true}
                phoneNumber={phoneNumber}
            />
            {/* Header */}
            <div className="bg-[#f0f2f5] py-1 px-10 flex items-center">
                <div className="flex-grow ">
                    <h3 className="font-semibold text-gray-800 flex items-center">Chat del {data}
                    <span className={`ml-3 px-2 py-1 text-xs font-bold text-white rounded-full shadow-sm ${
                            stato === 0 ? "bg-green-500" : "bg-gray-500"
                        }`}
                    >
                    {stato === 0 ? "In Corso" : "Archiviata"}
                  </span>
                    </h3>
                </div>
                {isSearching ? (
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="border rounded px-2 py-1"
                        placeholder="Cerca messaggi..."
                    />
                ) : (
                    <button onClick={() => setIsSearching(true)}>
                        <SearchIcon className="h-6 w-6 text-gray-600" />
                    </button>
                )}
            </div>

            {/* Chat messages */}
            <div
                className="flex-1 overflow-y-auto p-4 space-y-2"
                style={{
                    backgroundImage: `url("/whatsapp-background.png")`,
                    backgroundSize: "contain",
                    backgroundRepeat: 'repeat',
                }}
            >
                {filteredMessages.map((message) => (
                    <div
                        key={message.id}
                        className={`flex ${
                            message.isFromCustomer ? 'justify-start' : 'justify-end'
                        }`}
                    >
                        <div
                            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                message.isFromCustomer
                                    ? 'bg-white text-black'
                                    : 'bg-[#d9fdd3] text-black'
                            }`}
                        >
                            {(() => {
                                const messageContent = message.content || "";

                                // Funzione per estrarre e formattare il nome del file
                                const extractFileName = (url) => {
                                    try {
                                        // Decodifica l'URL per gestire i caratteri speciali
                                        const decodedUrl = decodeURIComponent(url);

                                        // Cerca il pattern fileName= seguito dal nome del file
                                        if (decodedUrl.includes('fileName=')) {
                                            // Estrai tutto ciò che segue fileName= fino alla fine o al prossimo parametro
                                            const fileNameRegex = /fileName=([^&]+)/;
                                            const match = decodedUrl.match(fileNameRegex);

                                            if (match && match[1]) {
                                                // Decodifica ulteriormente il nome file
                                                let fileName = match[1];

                                                // Sostituisci caratteri codificati comuni
                                                fileName = fileName.replace(/%23/g, '#')
                                                    .replace(/%20/g, ' ')
                                                    .replace(/%2F/g, '/')
                                                    .replace(/%25/g, '%');

                                                // Migliora la leggibilità del nome file
                                                // Rimuovi prefissi numerici e caratteri speciali eccessivi
                                                const cleanedFileName = fileName
                                                    .replace(/^[^a-zA-Z]+_/, '') // Rimuovi prefissi come "DA0045_"
                                                    .replace(/_#_/g, ' - ')      // Sostituisci "_#_" con " - "
                                                    .replace(/#/g, '')           // Rimuovi i # rimanenti
                                                    .replace(/_+/g, ' ')         // Sostituisci underscore multipli con spazi
                                                    .replace(/\.\d{2}\.\d{4}_\d{2}\.\d{2}\.\d{4}/g, '') // Rimuovi date nel formato .12.2024_10.03.2025
                                                    .replace(/\s{2,}/g, ' ')     // Riduci spazi multipli a uno spazio
                                                    .trim();

                                                return cleanedFileName;
                                            }
                                        }

                                        // Fallback: prova a estrarre l'ultima parte del percorso
                                        const urlParts = decodedUrl.split('/');
                                        const lastPart = urlParts[urlParts.length - 1];

                                        // Se l'ultima parte contiene un punto (probabile estensione file)
                                        if (lastPart && lastPart.includes('.')) {
                                            // Rimuovi eventuali parametri GET
                                            return lastPart.split('?')[0];
                                        }

                                        return "File allegato";
                                    } catch (error) {
                                        console.error("Errore nell'estrazione del nome file:", error);
                                        return "File allegato";
                                    }
                                };

                                // Funzione per ottenere l'estensione del file
                                const getFileExtension = (fileName) => {
                                    const parts = fileName.split('.');
                                    if (parts.length > 1) {
                                        return parts[parts.length - 1].toLowerCase();
                                    }
                                    return '';
                                };

                                // Funzione per ottenere l'icona appropriata in base all'estensione
                                const getFileIcon = (extension) => {
                                    switch(extension) {
                                        case 'pdf':
                                            return (
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="#FF3A2F">
                                                    <path d="M12 16H4V17C4 18.1 4.9 19 6 19H12V16Z" />
                                                    <path d="M20 8H18V4H12L8 8V11H12V8L16 8V13.11C15.71 13.04 15.36 13 15 13C13.9 13 13 13.9 13 15V19H14.13C14.41 19.84 15.14 20.42 16 20.83V23H19V19.83L20 19.74V8Z" />
                                                    <path d="M15 15V17.25L15.75 16.97V15H15Z" />
                                                </svg>
                                            );
                                        case 'doc':
                                        case 'docx':
                                            return (
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="#2B5797">
                                                    <path d="M21 8V7L18 4H6C4.9 4 4 4.9 4 6V18C4 19.1 4.9 20 6 20H18C19.1 20 20 19.1 20 18V8H21ZM14 16H6V14H14V16ZM18 14H16V12H18V14ZM18 10H16V8H18V10Z" />
                                                </svg>
                                            );
                                        case 'xls':
                                        case 'xlsx':
                                            return (
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="#0F7B0F">
                                                    <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM10.1 15H8.4L6.9 12.5L8.4 10H10.1L8.6 12.5L10.1 15ZM13.5 15H11.8L13.3 12.5L11.8 10H13.5L15 12.5L13.5 15ZM17.7 15H16L14.5 12.5L16 10H17.7L19.2 12.5L17.7 15Z" />
                                                </svg>
                                            );
                                        case 'jpg':
                                        case 'jpeg':
                                        case 'png':
                                        case 'gif':
                                            return (
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="#0072C6">
                                                    <path d="M5 3C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3H5ZM8.5 7.5C9.33 7.5 10 8.17 10 9C10 9.83 9.33 10.5 8.5 10.5C7.67 10.5 7 9.83 7 9C7 8.17 7.67 7.5 8.5 7.5ZM17 17H7L9 13L11 15L14 11L17 17Z" />
                                                </svg>
                                            );
                                        default:
                                            return <FileIcon className="h-8 w-8 text-gray-600" />;
                                    }
                                };

                                // Verifica se è un documento (PDF o altro)
                                const isPDF = (url) => {
                                    return url.toLowerCase().includes('.pdf');
                                };

                                // Verifica se è un'immagine
                                const isImage = (url) => {
                                    const imgExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'];
                                    return imgExtensions.some(ext => url.toLowerCase().includes(ext));
                                };

                                // Gestione allegati o URL nel content
                                const fileUrl = message.attachmentPath ||
                                    (messageContent.includes('http') ? messageContent : null);

                                if (fileUrl) {
                                    // È un'immagine
                                    if (isImage(fileUrl)) {
                                        return (
                                            <img
                                                src={fileUrl}
                                                alt="Immagine allegata"
                                                style={{ maxWidth: '200px', maxHeight: '200px', cursor: 'pointer' }}
                                                onClick={() => window.open(fileUrl, '_blank')}
                                                onError={(e) => {
                                                    console.error('Errore caricamento immagine:', e);
                                                    e.target.src = '/placeholder-image.png'; // Immagine fallback
                                                }}
                                            />
                                        );
                                    }
                                    // È un documento
                                    else if (isPDF(fileUrl) || messageContent.includes('fileName=')) {
                                        const fileName = extractFileName(fileUrl);
                                        const extension = getFileExtension(fileName);
                                        const fileIcon = getFileIcon(extension);

                                        // Funzione per assicurarsi che l'URL sia assoluto
                                        const getAbsoluteUrl = (url) => {
                                            try {
                                                // Se è già un URL assoluto valido, usa quello
                                                new URL(url);
                                                return url;
                                            } catch (e) {
                                                // Se contiene http ma non è un URL valido, prova a decodificarlo
                                                if (url.includes('http')) {
                                                    try {
                                                        // A volte gli URL sono codificati due volte
                                                        const decodedOnce = decodeURIComponent(url);
                                                        try {
                                                            new URL(decodedOnce);
                                                            return decodedOnce;
                                                        } catch (e2) {
                                                            // Prova a decodificare due volte
                                                            const decodedTwice = decodeURIComponent(decodedOnce);
                                                            return decodedTwice;
                                                        }
                                                    } catch (decodeError) {
                                                        console.error("Errore nella decodifica dell'URL:", decodeError);
                                                        return url;
                                                    }
                                                }
                                                return url;
                                            }
                                        };
                                        return (
                                            <div
                                                className="file-attachment bg-white rounded-lg p-3 border border-gray-200"
                                                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', maxWidth: '100%' }}
                                                onClick={(e) => {
                                                    e.preventDefault();

                                                    // Ottieni l'URL assoluto
                                                    const absoluteUrl = getAbsoluteUrl(fileUrl);

                                                    // Usa window.open con target="_blank" e il flag noopener
                                                    window.open(absoluteUrl, '_blank', 'noopener,noreferrer');
                                                }}
                                            >
                                                {fileIcon}
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-gray-800 truncate">
                                                        {fileName}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {extension.toUpperCase()}
                                                        {isPDF(fileUrl) ? ' · Documento' : ' · File'}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    }
                                }

                                // Messaggio normale (senza allegati riconosciuti)
                                return <p>{messageContent}</p>;
                            })()}
                            <div className="text-xs text-gray-500 float-right mt-1 flex items-center">
                                <span>{formatDate(message.timestamp)}</span>
                                {!message.isFromCustomer && (
                                    <span className="ml-1">
                        {message.status === 'Sending' && <Clock className="w-3 h-3" />}
                                        {(message.status === 'Sent' || message.status === 'Submitted') && <Check className="w-3 h-3" />}
                                        {message.status === 'Delivered' && (
                                            <div className="flex -space-x-1">
                                                <Check className="w-3 h-3" />
                                                <Check className="w-3 h-3" />
                                            </div>
                                        )}
                                        {message.status === 'Read' && (
                                            <div className="flex -space-x-1">
                                                <Check className="w-3 h-3 text-blue-500" />
                                                <Check className="w-3 h-3 text-blue-500" />
                                            </div>
                                        )}
                                        {message.status === 'Failed' && <X className="w-3 h-3 text-red-500" />}
                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}



                <div ref={messagesEndRef} />
            </div>
        </div>
    );
};

export default ChatHistoryInterface;