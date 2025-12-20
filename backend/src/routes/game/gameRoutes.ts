import { FastifyInstance } from 'fastify';
import { handleConnection, getLobby } from './lobby';
// We import the type, but we won't strictly enforce it at runtime until we verify
import * as Game from './gameObjects'
import { dbgLog } from '../../db/utils';

export const openGames: { [key: string]: Game.Game } = {}

export function gameRoutes(app: FastifyInstance, _options: any, done: () => void) {
	app.get('/ws/game', { websocket: true }, (connection: any, _req: any) => {
		//Socket opening and validation
		dbgLog('Client connected to game room');
		let socket = connection.socket || connection;
		let lobbyCode: string | undefined;
		let username: string | undefined;
		let pingInterval: NodeJS.Timeout | undefined;
		let userId: number;
		if (!socket || typeof socket.on !== 'function') {
			// console.error('❌ CRITICAL: Could not find a valid WebSocket object.');
			// console.error('Received object:', connection);
			return;
		}

		//Socket is active and running. Now, depending on the current state of the game, we'll do different things
		let active: 'notConnected' | 'isInWaitingLobby' | 'insideTournamentNotPlaying' | 'isPlaying' = 'notConnected';

		//Ping the client every 30 seconds, so that the connection is not lost even when nothing is happening
		pingInterval = setInterval(() => {
			if (socket.readyState === 1)
				socket.send(JSON.stringify({ type: 'ping' }));
		}, 30000);

		// Handle incoming messages
		socket.on('message', (message: any) => {
			dbgLog(`📩 Client says: ${message}`);

			try {
				if (active === 'notConnected') {
					//New player is trying to create or join a lobby
					let messageHandled = handleConnection(message, socket);
					active = messageHandled[0];
					lobbyCode = messageHandled[1];
					username = messageHandled[2];
					userId = messageHandled[3];
				} else if (active === 'isInWaitingLobby') {
					//Player is already in lobby, messages arrive that signal inner lobby events
					if (JSON.parse(message).tournament) {
						//Tournament started
						let lobby = getLobby(lobbyCode);
						if (lobby) {
							lobby.maxScore = JSON.parse(message).maxScore;
							lobby.difficulty = JSON.parse(message).difficulty;
							let tournamentSize: number | boolean;
							if ((tournamentSize = lobby.getTournamentStarted()) === true)
								active = 'insideTournamentNotPlaying';
							else {
								socket.send(JSON.stringify({ invalidNumberOfPlayers: tournamentSize }))
							}
						}
					}
				} else if (active === 'insideTournamentNotPlaying') {
					if (JSON.parse(message).matchesStarted) {
						let lobby = getLobby(lobbyCode);
						if (lobby) {
							lobby.tournamentFlow();
							active = 'isPlaying';
						}
					}
				}
			} catch (error) {
				// console.error(`Unhandled error processing message in game room for ${username}:`, error);
				socket.send(JSON.stringify({ error: true, message: "Server error processing command." }));
				socket.close(1011, "Internal server error"); // 1011 is server error
			}

		});

		// Handle disconnect
		socket.on('close', () => {
			dbgLog('👋 Client disconnected: ', username);
			dbgLog('Client is host of lobby: ', getLobby(lobbyCode)?.isHost(username))
			clearInterval(pingInterval);
			let lobby = getLobby(lobbyCode);
			if ((active === 'isInWaitingLobby' || active === 'insideTournamentNotPlaying') && getLobby(lobbyCode)?.isHost(username)) {
				if (lobby)
					getLobby(lobbyCode)?.destroyLobby();
			} else if (active !== 'notConnected' && lobbyCode) {
				if (lobby){
					lobby.removePlayer(userId);
					lobby.ifNoPlayersDestroyLobby();
				}
			}
		});
	});

	done();
}
