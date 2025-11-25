import { messageKeyTranslator } from '@/i18n';

let socket: WebSocket;

let lobbyState: { players: { username: string; isHost: boolean }[] } = {
    players: []
};

export function createSocket(lobbyCode: string | undefined, username: string | undefined, isHost: boolean | undefined): Promise<boolean> {
    return new Promise((resolve) => {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const host = window.location.host; 
        const socketURL = `${protocol}//${host}/api/ws/game?id=${lobbyCode}`;
        
        // Reset state on new connection
        lobbyState.players = [];
        
        socket = new WebSocket(socketURL);

        socket.onopen = () => {
            console.log("✅ WebSocket Connected! Verifying Lobby...");
            socket.send(JSON.stringify({ isHost, lobbyCode, username }));
        };

        socket.onmessage = (event) => {
            console.log("📩 Received handshake:", event.data);
            try {
                const message = JSON.parse(event.data);
                let success = false;

                if (isHost === true) {
                    if (message.lobbyCreation === true) success = true;
                    else console.error(`Lobby ${lobbyCode} already exists.`);
                } else {
                    if (message.lobbyJoining === true) success = true;
                    else console.error(`Lobby ${lobbyCode} does not exist.`);
                }

                if (success) {
                    // Start listening for game/lobby messages immediately
                    activeLobby();
                    resolve(true);
                } else {
                    socket.close();
                    resolve(false);
                }
            } catch (e) {
                console.error("Error parsing handshake:", e);
                socket.close();
                resolve(false);
            }
        };

        socket.onerror = (error) => {
            console.error("❌ WebSocket Error:", error);
        };

        socket.onclose = () => {
            resolve(false);
        };
    });
}

export function activeLobby() {
    if (!socket) return;
    
    socket.onmessage = (event) => {
        try {
            console.log("Received message: ", event.data);
            let parsedMessage = JSON.parse(event.data);
            
            if (parsedMessage.destroyLobby === true) {
                closeSocket();
                window.dispatchEvent(new Event('lobby-closed'));
            }
            
            // Update our local state and dispatch the event
            if (parsedMessage.playerList) {
                lobbyState.players = parsedMessage.playerList; // Store it!
                
                const updateEvent = new CustomEvent('lobby-players-updated', {
                    detail: parsedMessage.playerList
                });
                window.dispatchEvent(updateEvent);
            }
        } catch(e) { console.error(e) }
    }
}

export function getLobbyPlayers() {
    return lobbyState.players;
}

export function sendMessageToServer() {
    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send('Bla');
    }
}

export function closeSocket() {
    if (socket) socket.close();
}

export function isSocketOpen(): boolean {
    return socket && socket.readyState === WebSocket.OPEN;
}