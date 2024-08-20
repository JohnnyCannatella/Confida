import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Header from "./components/Header";
import TemplateSelector from "./components/TemplateSelector";
import ChatInterface from "./components/ChatInterface";
import CreateTemplateModal from "./components/CreateTemplateModal";
import { getChatHistory } from './services/api';
import {initializeSignalRConnection} from "./services/signalRService";

function App() {
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [isCreateTemplateModalOpen, setIsCreateTemplateModalOpen] = useState(false);
    const [chatHistory, setChatHistory] = useState(null);
    const [showChat, setShowChat] = useState(false);
    const [canSendMessages, setCanSendMessages] = useState(true);
    const { phoneNumber } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        initializeSignalRConnection().catch(console.error);
    }, []);

    useEffect(() => {
        const loadChatHistory = async () => {
            if (location.pathname.startsWith('/templates')) {
                setShowChat(false);
                return;
            }

            if (!phoneNumber) {
                navigate('/templates');
                return;
            }

            try {
                const history = await getChatHistory(phoneNumber);
                setChatHistory(history);

                if (history.length > 0) {
                    const lastUserMessage = history.filter(msg => msg.isFromCustomer).pop();

                    if (lastUserMessage) {
                        const currentTime = new Date();
                        const lastMessageTime = new Date(lastUserMessage.timestamp);
                        const hoursSinceLastMessage = (currentTime - lastMessageTime) / (1000 * 60 * 60);

                        if (hoursSinceLastMessage <= 24) {
                            setShowChat(true);
                            setSelectedTemplate({ id: 'history', name: 'Chat History' });
                            setCanSendMessages(true);
                        } else {
                            navigate(`/templates/${phoneNumber}`);
                        }
                    } else {
                        setShowChat(true);
                        setCanSendMessages(false);
                    }
                } else {
                    navigate(`/templates/${phoneNumber}`);
                }
            } catch (error) {
                console.error('Errore nel caricamento della cronologia:', error);
                navigate(`/templates/${phoneNumber}`);
            }
        };

        loadChatHistory();
    }, [phoneNumber, navigate, location]);

    const handleCreateTemplate = () => {
        setIsCreateTemplateModalOpen(true);
    };

    const handleBack = () => {
        setSelectedTemplate(null);
        setShowChat(false);
        navigate('/templates');
    };

    const handleSelectTemplate = (template) => {
        setSelectedTemplate(template);
        setShowChat(true);
        setCanSendMessages(true);
        if (phoneNumber) {
            navigate(`/chat/${phoneNumber}`);
        }
    };

    return (
        <div className="h-screen flex flex-col bg-gray-100">
            {(!showChat && !selectedTemplate) && <Header onCreateTemplate={handleCreateTemplate} />}
            <div className="flex-1 overflow-hidden">
                {showChat ? (
                    <ChatInterface
                        selectedTemplate={selectedTemplate}
                        onBack={handleBack}
                        initialMessages={chatHistory || []}
                        phoneNumber={phoneNumber}
                        canSendMessages={canSendMessages}
                    />
                ) : (
                    <TemplateSelector onSelectTemplate={handleSelectTemplate} phoneNumber={phoneNumber} />
                )}
            </div>
            <CreateTemplateModal
                isOpen={isCreateTemplateModalOpen}
                onClose={() => setIsCreateTemplateModalOpen(false)}
            />
        </div>
    );
}

export default App;