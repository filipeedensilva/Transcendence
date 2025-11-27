import { getMatchesByRound } from '../../db/utilsMatches';
import { addUserToTournament, createTournament, isValidTournamentSize, startTournament } from '../../db/utilsTournament';
import { VALID_TOURNAMENT_SIZES, ValidTournamentSize } from '../../domain/constants';
import { Tournament } from '../../domain/interfaces';
import * as Game from './gameObjects'

let activeLobbies: { [key: string]: Lobby } = {};

export class Lobby {
	lobbyCode: string;
	players: { [key: string]: Player } = {};
	host: Player | undefined;
	tournament: Tournament | undefined;
	games: Game.Game[] = [];
	maxScore: 5 | 7 | 10 = 5;
	difficulty: "easy" | "medium" | "hard" = "easy";

	constructor(lobbyCode: string) {
		this.lobbyCode = lobbyCode;
		this.host = undefined;
		this.tournament = undefined;
	}

	addPlayer(username: string, userId: number, socket: WebSocket, isHost: boolean) {
		this.players[userId] = new Player(username, userId, socket, isHost);
	}

	makeHost(userId: number) {
		this.host = this.players[userId];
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

	removePlayer(userId: number) {
		delete this.players[userId];
		this.broadcastPlayers();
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
	//TODO Finish startTournamentFunction
	getTournamentStarted() {
		const tournamentSize = Object.keys(this.players).length;
		if (isValidTournamentSize(tournamentSize)) {
			this.tournament = createTournament(this.lobbyCode, tournamentSize);
			if (this.tournament != undefined)
				//Now we need to add all the users to the tournament
				for (const player of Object.values(this.players)) {
					addUserToTournament(this.tournament.tournament_id, player.userId);
				}
			startTournament(this.tournament.tournament_id);
			let round1Matches = getMatchesByRound(this.tournament.tournament_id, 1);
			for (let i = 0; i < round1Matches.length; i++) {
				//For each existing match, we need to create a new game. That game must know the 2 sockets
				// that are associated with it.
				let player1Id = round1Matches[i]?.player1_id;
				let player2Id = round1Matches[i]?.player2_id;
				if (player1Id != undefined && player2Id != undefined && this.players[player1Id] != undefined && this.players[player2Id] != undefined) {
					this.games.concat(new Game.Game(this.players[player1Id], this.players[player2Id], this.maxScore, this.difficulty));
				}
			}
		}

		//TODO Deal with the case that the tournament has the wrong size
	}
}

export class Player {
	username: string;
	socket: WebSocket;
	userId: number;
	isHost: boolean;

	constructor(username: string, userId: number, socket: WebSocket, isHost: boolean) {
		this.username = username;
		this.socket = socket;
		this.userId = userId;
		this.isHost = isHost;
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
			activeLobbies[lobbyCode].addPlayer(parsedMessage.username, parsedMessage.user_id, socket, true);
			activeLobbies[lobbyCode].makeHost(parsedMessage.user_id);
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
			activeLobbies[lobbyCode].addPlayer(parsedMessage.username, parsedMessage.user_id, socket, false);
			socket.send(JSON.stringify({ lobbyJoining: true }));
			activeLobbies[lobbyCode].broadcastPlayers();
			console.log("Active lobbies: ", Object.keys(activeLobbies))
			return ['isInWaitingLobby', lobbyCode, parsedMessage.username, parsedMessage.user_id];
		}
	}

}

export function getLobby(lobbyCode: string | undefined): Lobby | undefined {
	if (lobbyCode === undefined)
		return undefined;
	return activeLobbies[lobbyCode];
}