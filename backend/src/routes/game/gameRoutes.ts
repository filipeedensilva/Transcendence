import { FastifyInstance } from 'fastify';
import * as Lobby from './lobby'
// We import the type, but we won't strictly enforce it at runtime until we verify
import * as Game from './gameObjects'

export const openGames: {[key: string]: Game.Game} = {}

export function gameRoutes(app: FastifyInstance, _options: any, done: () => void) {
	app.get('/ws/game', { websocket: true }, (connection: any, req: any) => {
		console.log('Client connected to game room');
		let socket = connection.socket || connection;
		let lobbyCode: string | undefined;
		let username: string | undefined;

		// Validate that we actually found a socket
		if (!socket || typeof socket.on !== 'function') {
			console.error('❌ CRITICAL: Could not find a valid WebSocket object.');
			console.error('Received object:', connection);
			return;
		}
		//let gameHandler: game.Game = new game.Game(socket);
		//openGames[JSON.stringify(req.query)] = gameHandler;
		let active: 'notConnected' | 'isInWaitingLobby' | 'isPlaying' = 'notConnected';
		// Handle incoming messages
		socket.on('message', (message: any) => {
			console.log(`📩 Client says: ${message}`);
			if (active == 'notConnected'){
				let messageHandled = Lobby.handleConnection(message, socket);
				active = messageHandled[0];
				lobbyCode = messageHandled[1];
				username = messageHandled[2];
			} else if (active == 'isInWaitingLobby'){

			} else {
				//gameHandler.handleMessage(message);
			}
		});

		//setInterval(() => gameHandler.calculateFrame(), 1000 / 60);
		// Handle disconnect
		socket.on('close', () => {
			console.log('👋 Client disconnected: ', username);
			console.log('Client is host of lobby: ', Lobby.getLobby(lobbyCode)?.isHost(username))
			if(active === 'isInWaitingLobby' && Lobby.getLobby(lobbyCode)?.isHost(username)){
				Lobby.getLobby(lobbyCode)?.destroyLobby();
			} else {
				Lobby.getLobby(lobbyCode)?.removePlayer(username);
			}
			clearInterval(undefined);
		});
	});

	done();
}
