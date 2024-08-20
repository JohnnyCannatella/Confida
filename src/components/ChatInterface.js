import React, { useState, useRef, useEffect } from 'react';
import { sendMessage, getChatHistory } from '../services/api';
import { SearchIcon } from '@heroicons/react/solid';
import { v4 as uuidv4 } from 'uuid';
import {
    addSignalRListener,
    getConnection,
    joinChat,
    leaveChat,
    removeSignalRListener
} from "../services/signalRService";
import { format } from 'date-fns';
import { it } from 'date-fns/locale';

const ChatInterface = ({ selectedTemplate, onBack, initialMessages, phoneNumber }) => {
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [canSendMessage, setCanSendMessage] = useState(false);
    const messagesEndRef = useRef(null);
    const [chatId, setChatId] = useState(null);

    useEffect(() => {
        const loadMessages = async () => {
            try {
                const history = await getChatHistory(phoneNumber);
                setMessages(history);
                setCanSendMessage(history.some(msg => msg.isFromCustomer));
                if (history.length > 0) {
                    console.log("chat id", history[0].chatId)
                    setChatId(history[0].chatId);
                }
            } catch (error) {
                console.error('Errore nel caricamento della cronologia:', error);
            }
        };

        loadMessages();
        scrollToBottom();

        const setupSignalR = async () => {
            console.log("setupSignalR", chatId)
            if (chatId) {
                await getConnection(); // Ensure connection is established
                await joinChat(chatId);
                console.log("joinChat", chatId)
                await addSignalRListener("ReceiveMessage", handleReceiveMessage);
            }
        };

        setupSignalR();

        return () => {
            if (chatId) {
                leaveChat(chatId);
                removeSignalRListener("ReceiveMessage", handleReceiveMessage);
            }
        };
    }, [phoneNumber, chatId]);

    const handleReceiveMessage = (message) => {
        setMessages(prevMessages => [...prevMessages, message]);
        if (message.isFromCustomer) {
            setCanSendMessage(true);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return format(date, "d MMMM yyyy, HH:mm", { locale: it });
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputMessage.trim() || !canSendMessage) return;

        const newMessage = {
            id: uuidv4(),
            content: inputMessage,
            isFromCustomer: false,
            timestamp: new Date().toISOString(),
            status: 'sending'
        };

        setMessages(prevMessages => [...prevMessages, newMessage]);
        setInputMessage('');

        try {
            const response = await sendMessage({
                destination: phoneNumber,
                accountNumber: '1',
                content: inputMessage,
            });

            console.log(response)

            setMessages(prevMessages => prevMessages.map(msg =>
                msg.id === newMessage.id ? {...msg, status: 'sent'} : msg
            ));
        } catch (error) {
            console.error('Errore nell\'invio del messaggio:', error);
            setMessages(prevMessages => prevMessages.map(msg =>
                msg.id === newMessage.id ? {...msg, status: 'error'} : msg
            ));
        }
    };

    const filteredMessages = messages.filter(message =>
        message.content.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full bg-[#efeae2]">
            {/* Header */}
            <div className="bg-[#f0f2f5] py-2 px-4 flex items-center">
                <div className="w-10 h-10 bg-gray-300 rounded-full mr-3 flex-shrink-0"></div>
                <div className="flex-grow">
                    <h2 className="font-semibold text-gray-800">{phoneNumber}</h2>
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
                            <p>{message.content}</p>
                            <div className="text-xs text-gray-500 float-right mt-1 flex items-center">
                                <span>{formatDate(message.timestamp)}</span>
                                {!message.isFromCustomer && (
                                    <span className="ml-1">
                                        {message.status === 'sending' && '🕒'}
                                        {message.status === 'sent' && '✓'}
                                        {message.status === 'delivered' && '✓✓'}
                                        {message.status === 'read' && '✓✓'}
                                        {message.status === 'error' && '❌'}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <form onSubmit={handleSendMessage} className="bg-[#f0f2f5] p-2">
                <div className="flex items-center bg-white rounded-full">
                    <input
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        className="flex-1 bg-transparent text-black border-none rounded-l-full py-2 px-4 focus:outline-none"
                        placeholder="Scrivi un messaggio..."
                        disabled={!canSendMessage}
                    />
                    <button
                        type="submit"
                        className={`${canSendMessage ? 'bg-[#00a884] hover:bg-[#02735e]' : 'bg-gray-400 cursor-not-allowed'} text-white rounded-full p-2 mx-1`}
                        disabled={!canSendMessage}
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ChatInterface;