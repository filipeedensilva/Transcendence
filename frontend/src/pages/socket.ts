import { messageKeyTranslator } from '@/i18n';
import { setSocket } from './game/init';
import { infoModal } from '@/pages/userModals';
import { dbgLog } from '@/domain/utils';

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

let lobbyState: { players: { username: string; userId: number; isHost: boolean }[] } = {
    players: []
};

export function createSocket(lobbyCode: string | undefined, username: string | undefined, user_id: number | undefined, isHost: boolean | undefined): Promise<string> {
    tournamentIsRunning = false;
    return new Promise((resolve) => {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const host = window.location.host;
        const socketURL = `${protocol}//${host}/ws/game?id=${lobbyCode}`;
        let success = 'Error';

        // Reset state on new connection
        lobbyState.players = [];
        sessionStorage.removeItem('tournamentData');

        socket = new WebSocket(socketURL);

        socket.onopen = () => {
            // dbgLog("✅ WebSocket Connected! Verifying Lobby...");
            socket.send(JSON.stringify({ isHost, lobbyCode, username, user_id }));
            setSocket(socket);
        };

        socket.onmessage = (event) => {
            // dbgLog("📩 Received handshake:", event.data);

            try {
                const message = JSON.parse(event.data);
                if (message.playerAlreadyPlaying === true) {
                    // dbgLog("User already in a lobby!");
                    success = 'Player already playing';
                }
                else if (isHost === true) {
                    if (message.lobbyCreation === true) success = 'Successful';
                    else {
                        // console.error(`Lobby ${lobbyCode} already exists.`);
                        success = 'Already exists'
                    }
                } else {
                    if (message.lobbyJoining === 'Successful') success = 'Successful';
                    else if (message.lobbyJoining === 'Already in tournament') {
                        // console.error(`Lobby ${lobbyCode} is already in a tournament.`)
                        success = 'Already in tournament'
                    }
                    else {
                        // console.error(`Lobby ${lobbyCode} does not exist.`)
                        success = 'Non existent'
                    }
                }

                if (success === 'Successful') {
                    // Start listening for game/lobby messages immediately
                    activeLobby();
                } else {
                    socket.close();
                }
                // dbgLog("Success: ", success);
                resolve(success);

            } catch (e) {
                // console.error("Error parsing handshake:", e);
                socket.close();
                resolve(success);
            }
        };

        socket.onerror = (error) => {
            // console.error("❌ WebSocket Error:", error);
        };

        socket.onclose = () => {
            resolve(success);
        };
    });
}

export function activeLobby() {
    if (!socket) return;
    let lobbyDestroyed = false;
    leftOnPurpose = false;

    socket.onmessage = async (event) => {
        try {
            //dbgLog("Received message: ", event.data);
            let parsedMessage = JSON.parse(event.data);

            if (parsedMessage.destroyLobby === true) {
                lobbyDestroyed = true;
                closeSocket();
                window.dispatchEvent(new Event('lobby-closed'));
            } else if (parsedMessage.playerList !== undefined) {
                lobbyState.players = parsedMessage.playerList;
                const updateEvent = new CustomEvent('lobby-players-updated', {
                    detail: parsedMessage.playerList
                });
                window.dispatchEvent(updateEvent);
            } else if (parsedMessage.ball !== undefined || parsedMessage.leftPaddle !== undefined) {
                const gameEvent = new CustomEvent('game-update', {
                    detail: event.data
                });
                window.dispatchEvent(gameEvent);
            } else if (parsedMessage.type === 'ping') {

            } else if (parsedMessage.matchStarted !== undefined && parsedMessage.matchStarted === true) {
                window.dispatchEvent(new Event('starting-matches'));
                tournamentIsRunning = true;
                gameIsRunning = true;
            } else if (parsedMessage.matchFinished !== undefined && parsedMessage.matchFinished === true) {
                gameIsRunning = false;
                window.dispatchEvent(new CustomEvent('go-to-brackets'));
            } else if (parsedMessage.invalidNumberOfPlayers !== undefined) {
                await infoModal({ title: messageKeyTranslator('LOBBY_ALERT_INVALID_PLAYER_NUMBER'), tone: 'danger' });
            } else if (parsedMessage.type === 'tournament-update') {
                sessionStorage.setItem('tournamentData', JSON.stringify(parsedMessage));
                const tourEvent = new CustomEvent('tournament-update', {
                    detail: parsedMessage // { tournament, matches, players }
                });
                window.dispatchEvent(tourEvent);
            } else if (parsedMessage.goToBracketsPage !== undefined) {
                if (parsedMessage.otherDisconnected === false && parsedMessage.showHost === true)
                    window.dispatchEvent(new CustomEvent('go-to-brackets-host'));
                else if (parsedMessage.otherDisconnected === false && parsedMessage.showHost === false)
                    window.dispatchEvent(new CustomEvent('go-to-brackets'))
                else if (parsedMessage.otherDisconnected === true)
                    window.dispatchEvent(new CustomEvent('go-to-brackets-other-disconnected'));
            } else if (parsedMessage.type === 'match-countdown') {
                const event = new CustomEvent('match-countdown', {
                    detail: {
                        seconds: parsedMessage.seconds,
                        round: parsedMessage.round
                    }
                });
                window.dispatchEvent(event);

            } else if (parsedMessage.resetting !== undefined) {
                if (parsedMessage.resetting === true) {
                    window.dispatchEvent(new CustomEvent('game-reset'));
                } else {
                    window.dispatchEvent(new CustomEvent('game-stop-resetting'));
                }
            }
        } catch (e) {
            // console.error(e)
        }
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
