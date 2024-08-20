import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import TemplateModal from './TemplateModal';
import Chat from './Chat';
import { loadChat, createNewChat } from '../services/api';

const EmbeddedChat = () => {
    const { userId } = useParams();
    const [chatData, setChatData] = useState(null);
    const [showTemplateModal, setShowTemplateModal] = useState(false);

    useEffect(() => {
        const initializeChat = async () => {
            if (!userId) return;
            try {
                const data = await loadChat(userId);
                if (data) {
                    setChatData(data);
                } else {
                    setShowTemplateModal(true);
                }
            } catch (error) {
                console.error('Error initializing chat:', error);
            }
        };

        initializeChat();
    }, [userId]);

    const handleTemplateSelection = async (templateId) => {
        if (!userId) return;
        try {
            const newChatData = await createNewChat(userId, templateId);
            setChatData(newChatData);
            setShowTemplateModal(false);
        } catch (error) {
            console.error('Error creating new chat:', error);
        }
    };

    if (!chatData && !showTemplateModal) {
        return <div className="flex justify-center items-center h-screen">Caricamento...</div>;
    }

    return (
        <div className="w-full h-screen bg-gray-100">
            {showTemplateModal && (
                <TemplateModal onSelect={handleTemplateSelection} />
            )}
            {chatData && (
                <Chat chatData={chatData} />
            )}
        </div>
    );
};

export default EmbeddedChat;