import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import TemplateModal from './TemplateModal';
import ChatInterface from './ChatInterface';
import { loadChat, createNewChat } from '../services/api';

const Chat = () => {
    const { userId } = useParams();
    const [chatData, setChatData] = useState(null);
    const [showTemplateModal, setShowTemplateModal] = useState(false);

    useEffect(() => {
        const initializeChat = async () => {
            if (userId) {
                try {
                    const data = await loadChat(userId);
                    if (data) {
                        // Controlla se sono passate più di 24 ore dall'ultimo messaggio
                        const lastMessageTime = new Date(data.lastMessageTimestamp);
                        const now = new Date();
                        const hoursSinceLastMessage = (now - lastMessageTime) / (1000 * 60 * 60);

                        if (hoursSinceLastMessage > 24) {
                            setShowTemplateModal(true);
                        } else {
                            setChatData(data);
                        }
                    } else {
                        setShowTemplateModal(true);
                    }
                } catch (error) {
                    console.error('Error loading chat:', error);
                    setShowTemplateModal(true);
                }
            } else {
                // Se non c'è userId, mostra direttamente il modal per selezionare il template
                setShowTemplateModal(true);
            }
        };

        initializeChat();
    }, [userId]);

    const handleTemplateSelection = async (templateId) => {
        try {
            const newChatData = await createNewChat(userId || 'anonymous', templateId);
            setChatData(newChatData);
            setShowTemplateModal(false);
        } catch (error) {
            console.error('Error creating new chat:', error);
        }
    };

    if (!chatData && !showTemplateModal) {
        return <div className="flex justify-center items-center h-full">Caricamento...</div>;
    }

    return (
        <div className="h-full">
            {showTemplateModal && (
                <TemplateModal onSelect={handleTemplateSelection} />
            )}
            {chatData && (
                <ChatInterface chatData={chatData} />
            )}
        </div>
    );
};

export default Chat;