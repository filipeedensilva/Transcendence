import { messageKeyTranslator } from '@/i18n';
import { setSocket } from './game/init';

let socket: WebSocket;
let amIHost: boolean = false;
let leftOnPurpose = false;
let tournamentIsRunning = false;
let gameIsRunning = false;

export function isHost() {
    return amIHost;
}

export function becomeHost() {
    amIHost = true;
}

export function notHost() {
    amIHost = false;
}

export function playerLeftWithButton() {
    leftOnPurpose = true;
}

export function tournamentRunning(): boolean {
    return tournamentIsRunning
}

let lobbyState: { players: { username: string; isHost: boolean }[] } = {
    players: []
};

export function createSocket(lobbyCode: string | undefined, username: string | undefined, user_id: number | undefined, isHost: boolean | undefined): Promise<boolean> {
    tournamentIsRunning = false;
    return new Promise((resolve) => {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const host = window.location.host;
        const socketURL = `${protocol}//${host}/api/ws/game?id=${lobbyCode}`;

        // Reset state on new connection
        lobbyState.players = [];

        socket = new WebSocket(socketURL);

        socket.onopen = () => {
            console.log("✅ WebSocket Connected! Verifying Lobby...");
            socket.send(JSON.stringify({ isHost, lobbyCode, username, user_id }));
            setSocket(socket);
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
    let lobbyDestroyed = false;
    leftOnPurpose = false;

    socket.onmessage = (event) => {
        try {
            //console.log("Received message: ", event.data);
            let parsedMessage = JSON.parse(event.data);

            if (parsedMessage.destroyLobby === true) {
                lobbyDestroyed = true;
                closeSocket();
                window.dispatchEvent(new Event('lobby-closed'));
            } else if (parsedMessage.playerList) {
                lobbyState.players = parsedMessage.playerList;
                const updateEvent = new CustomEvent('lobby-players-updated', {
                    detail: parsedMessage.playerList
                });
                window.dispatchEvent(updateEvent);
            } else if (parsedMessage.ball || parsedMessage.leftPaddle) {
                const gameEvent = new CustomEvent('game-update', {
                    detail: event.data
                });
                window.dispatchEvent(gameEvent);
            } else if (parsedMessage.type === 'ping') {

            } else if (parsedMessage.matchStarted && parsedMessage.matchStarted === true) {
                window.dispatchEvent(new Event('game-started'));
                tournamentIsRunning = true;
                gameIsRunning = true;
            } else if (parsedMessage.matchFinished && parsedMessage.matchFinished === true) {
                gameIsRunning = false;
            }
        } catch (e) { console.error(e) }
    }

    socket.onclose = () => {
        if (lobbyDestroyed === false && leftOnPurpose === false) {
            window.dispatchEvent(new Event('connection-lost'))
        }
    };
}

export function getLobbyPlayers() {
    return lobbyState.players;
}

export function sendMessageToServer(message: string) {
    if (socket && socket.readyState === 1) {
        socket.send(message);
    }
}

export function closeSocket() {
    if (socket) socket.close();
}

export function isSocketOpen(): boolean {
    return socket && socket.readyState === 1;
}