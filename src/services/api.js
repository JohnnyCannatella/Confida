import axios from 'axios';
const API_BASE_URL = 'https://localhost:7208/api/whatsapp/';

const api = axios.create({
    baseURL: API_BASE_URL,
});

export const getTemplates = async (socialProfileId) => {
    const response = await api.get(`/templates/${socialProfileId}`);
    console.log(response)
    return response.data;
};

export const getChatHistory = async (id) => {
    try {
        const response = await api.get(`/chat/${id}`);
        console.log(response.data);
        return response.data || [];
    } catch (error) {
        if (error.response && error.response.status === 404) {
            // Se il server restituisce 404, consideriamolo come una chat vuota
            console.log('Nessuna cronologia chat trovata per questo numero');
            return [];
        }
        // Per altri errori, propaghiamo l'errore
        throw error;
    }
};

export const createTemplate = async (templateData) => {
    const response = await api.post('/create-template', templateData);
    return response.data;
};

export const sendMessage = async (messageData) => {
    const response = await api.post('/send-message', messageData);
    return response.data;
};

export default api;