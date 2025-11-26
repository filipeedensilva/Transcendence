import * as Game from './gameObjects'

let activeLobbies: { [key: string]: Lobby } = {};

export class Lobby {
	lobbyCode: string;
	players: { [key: string]: Player } = {};
	host: Player | undefined;

	constructor(lobbyCode: string) {
		this.lobbyCode = lobbyCode;
		this.host = undefined;
	}

	addPlayer(username: string, userId: number, socket: WebSocket) {
		this.players[username] = new Player(username, userId, socket);
	}

	makeHost(username: string) {
		this.host = this.players[username];
	}

	isHost(username: string | undefined): boolean {
		if (username === undefined)
			return false
		return (this.host?.username === username);
	}

	destroyLobby() {
		for (const player of Object.values(this.players)) {
			player.socket.send(JSON.stringify({ destroyLobby: true }));
		}
		console.log("Lobby ", this.lobbyCode, " got destroyed!");
		delete activeLobbies[this.lobbyCode];
	}

	removePlayer(username: string | undefined) {
		if (username) {
			delete this.players[username];
			this.broadcastPlayers();
		}
	}

	broadcastPlayers() {
		const playersUsernamesList = Object.values(this.players).map(player => ({
			username: player.username,
			isHost: this.isHost(player.username)
		}));
		for (const player of Object.values(this.players)) {
			player.socket.send(JSON.stringify({ playerList: playersUsernamesList }));
		}
	}

	/* 	The lobby knows all the players, and each Player object has its socket stored within him
		Therefore, once we start the tournament, we just need to know what player is in which game,
		and then send t
		*/
	startTournament() {
		//let gameHandler: game.Game = new game.Game(socket);
		//openGames[JSON.stringify(req.query)] = gameHandler;
	}
}

export class Player {
	username: string;
	socket: WebSocket;
	userId: number;

	constructor(username: string, userId: number, socket: WebSocket) {
		this.username = username;
		this.socket = socket;
		this.userId = userId;
	}
}

export function handleConnection(message: string, socket: WebSocket): ['notConnected' | 'isInWaitingLobby' | 'isPlaying', string, string, number] {
	let parsedMessage = JSON.parse(message);
	const lobbyCode = parsedMessage.lobbyCode;

	if (parsedMessage.isHost) {
		//Player wants to create lobby
		if (activeLobbies[lobbyCode]) {
			socket.send(JSON.stringify({ lobbyCreation: false }));
			console.log("Active lobbies: ", Object.keys(activeLobbies))
			return ['notConnected', lobbyCode, parsedMessage.username, parsedMessage.user_id];
		} else {
			activeLobbies[lobbyCode] = new Lobby(lobbyCode);
			socket.send(JSON.stringify({ lobbyCreation: true }));
			activeLobbies[lobbyCode].addPlayer(parsedMessage.username, parsedMessage.user_id, socket);
			activeLobbies[lobbyCode].makeHost(parsedMessage.username);
			activeLobbies[lobbyCode].broadcastPlayers();
			console.log("Active lobbies: ", Object.keys(activeLobbies))
			return ['isInWaitingLobby', lobbyCode, parsedMessage.username, parsedMessage.user_id];
		}
	} else {
		//Player wants to join lobby
		if (!activeLobbies[lobbyCode]) {
			socket.send(JSON.stringify({ lobbyJoining: false }));
			console.log("Active lobbies: ", Object.keys(activeLobbies))
			return ['notConnected', lobbyCode, parsedMessage.username, parsedMessage.user_id];
		} else {
			activeLobbies[lobbyCode].addPlayer(parsedMessage.username, parsedMessage.user_id, socket);
			socket.send(JSON.stringify({ lobbyJoining: true }));
			activeLobbies[lobbyCode].broadcastPlayers();
			console.log("Active lobbies: ", Object.keys(activeLobbies))
			return ['isInWaitingLobby', lobbyCode, parsedMessage.username, parsedMessage.user_id];
		}
	}

}

export function getLobby(lobbyCode: string | undefined): Lobby | undefined {
	if (lobbyCode == undefined)
		return undefined;
	return activeLobbies[lobbyCode];
}