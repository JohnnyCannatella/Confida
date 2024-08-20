let socket = null;
const listeners = new Set();

export const initializeWebSocket = () => {
    socket = new WebSocket('ws://your-websocket-server-url');

    socket.onopen = () => {
        console.log('WebSocket connection established');
    };

    socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        listeners.forEach(listener => listener(data));
    };

    socket.onclose = () => {
        console.log('WebSocket connection closed');
        // Implementa la logica di riconnessione se necessario
    };
};

export const addWebSocketListener = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const sendWebSocketMessage = (message) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(message));
    } else {
        console.error('WebSocket is not connected');
    }
};