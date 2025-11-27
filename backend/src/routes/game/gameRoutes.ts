import { FastifyInstance } from 'fastify';
import * as Lobby from './lobby'
// We import the type, but we won't strictly enforce it at runtime until we verify
import * as Game from './gameObjects'

export const openGames: { [key: string]: Game.Game } = {}

export function gameRoutes(app: FastifyInstance, _options: any, done: () => void) {
	app.get('/ws/game', { websocket: true }, (connection: any, req: any) => {
		console.log('Client connected to game room');
		let socket = connection.socket || connection;
		let lobbyCode: string | undefined;
		let username: string | undefined;
		let pingInterval: number | undefined;
		let userId: number;

		// Validate that we actually found a socket
		if (!socket || typeof socket.on !== 'function') {
			console.error('❌ CRITICAL: Could not find a valid WebSocket object.');
			console.error('Received object:', connection);
			return;
		}
		let active: 'notConnected' | 'isInWaitingLobby' | 'isPlaying' = 'notConnected';
		pingInterval = setInterval(() => {
			if (socket.readyState === 1)
				socket.send(JSON.stringify({ type: 'ping' }));
		}, 30000);
		// Handle incoming messages
		socket.on('message', (message: any) => {
			console.log(`📩 Client says: ${message}`);
			if (active === 'notConnected') {
				let messageHandled = Lobby.handleConnection(message, socket);
				active = messageHandled[0];
				lobbyCode = messageHandled[1];
				username = messageHandled[2];
				userId = messageHandled[3];
			} else if (active === 'isInWaitingLobby') {
				if (JSON.parse(message).tournament){
					let lobby = Lobby.getLobby(lobbyCode);

						if (lobby){
							lobby.maxScore = JSON.parse(message).maxScore;
							lobby.difficulty = JSON.parse(message).difficulty;
							lobby.getTournamentStarted();
							active = 'isPlaying';
						}
				}
			}
		});

		// Handle disconnect
		socket.on('close', () => {
			console.log('👋 Client disconnected: ', username);
			console.log('Client is host of lobby: ', Lobby.getLobby(lobbyCode)?.isHost(username))
			clearInterval(pingInterval);
			if (active === 'isInWaitingLobby' && Lobby.getLobby(lobbyCode)?.isHost(username)) {
				Lobby.getLobby(lobbyCode)?.destroyLobby();
			} else {
				Lobby.getLobby(lobbyCode)?.removePlayer(userId);
			}
		});
	});

	done();
}
