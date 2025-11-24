import websocket from '@fastify/websocket';

let socket: WebSocket;

export function createSocket(lobbyCode: string | undefined, username: string | undefined, isHost: boolean | undefined): Promise<boolean> {

    return new Promise((resolve) => {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const host = window.location.host; // includes hostname & port (e.g., "192.168.1.X:443")
        const socketURL = `${protocol}//${host}/api/ws/game?id=${lobbyCode}`;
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

                if (isHost) {
                    if (message.lobbyCreation === true) {
                        console.log(`Lobby ${lobbyCode} created successfully.`);
                        success = true;
                    } else {
                        console.error(`Lobby ${lobbyCode} already exists.`);
                    }
                } else {
                    if (message.lobbyJoining === true) {
                        console.log(`Joined Lobby ${lobbyCode} successfully.`);
                        success = true;
                    } else {
                        console.error(`Lobby ${lobbyCode} does not exist.`);
                    }
                }

                if (success) {
                    socket.onmessage = null;
                    socket.onerror = null;
                    socket.onclose = null;
                    socket.onopen = null;

                    resolve(true);
                } else {
                    socket.close();
                }

            } catch (e) {
                console.error("Error parsing handshake:", e);
                socket.close(); // Will trigger onclose -> resolve(false)
            }
        };

        socket.onerror = (error) => {
            console.error("❌ WebSocket Error:", error);
            // Usually onerror is followed by onclose, so we can let onclose handle the resolve,
            // or handle it here if you want to be explicit.
        };

        socket.onclose = () => {
            console.warn("Socket closed during handshake (Connection Failed or Rejected).");
            socket.onmessage = null;
            socket.onopen = null;
            socket.onerror = null;
            socket.onclose = null;

            resolve(false);
        };
    });
}

export function sendMessageToServer() {
    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send('Bla');
    } else {
        console.warn("Cannot send message: Socket not open");
    }
}

export function closeSocket() {
    socket.close();
}