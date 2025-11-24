import { FastifyInstance } from 'fastify';
// We import the type, but we won't strictly enforce it at runtime until we verify
import * as game from './gameObjects'

export const openGames: {[key: string]: game.Game} = {}

export function gameRoutes(app: FastifyInstance, _options: any, done: () => void) {
	app.get('/ws/game', { websocket: true }, (connection: any, req: any) => {
		console.log('Client connected to game room');
		let socket = connection.socket || connection;

		// Validate that we actually found a socket (it must have an 'on' function)
		if (!socket || typeof socket.on !== 'function') {
			console.error('❌ CRITICAL: Could not find a valid WebSocket object.');
			console.error('Received object:', connection);
			return;
		}
		console.log(`Game started on room: ${JSON.stringify(req.query)}`);
		let gameHandler: game.Game = new game.Game(socket);
		openGames[JSON.stringify(req.query)] = gameHandler;

		// Handle incoming messages
		socket.on('message', (message: any) => {
			console.log(`📩 Client says: ${message}`);
			gameHandler.handleMessage(message);
		});

		setInterval(() => gameHandler.calculateFrame(), 1000 / 60);
		// Handle disconnect
		socket.on('close', () => {
			console.log('👋 Client disconnected');
			clearInterval(undefined);
		});
	});

	done();
}
