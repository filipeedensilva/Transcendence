import { getMatchesByRound } from '../../db/utilsMatches';
import { addUserToTournament, advanceTournament, createTournament, isValidTournamentSize, startTournament } from '../../db/utilsTournament';
import { Match, Tournament } from '../../domain/interfaces';
import * as Game from './gameObjects'
import { getMatchesByTournament } from '../../db/utilsMatches';
import { getTournamentUsers } from '../../db/utilsTournament';
import { WebSocket } from 'ws';


let activeLobbies: { [key: string]: Lobby } = {};

export class Lobby {
	lobbyCode: string;
	players: { [key: string]: Player } = {};
	host: Player | undefined;
	tournament: Tournament | undefined;
	games: Game.Game[] = [];
	maxScore: 5 | 7 | 10 = 5;
	difficulty: "easy" | "medium" | "hard" = "easy";
	roundMatches: Match[][] = [];
	rounds = 0;
	roundsFinished = 0;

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

	broadcastTournamentState() {
		if (!this.tournament) return;

		// Fetch latest data from DB
		const matches = getMatchesByTournament(this.tournament.tournament_id);
		const players = getTournamentUsers(this.tournament.tournament_id);

		const payload = JSON.stringify({
			type: 'tournament-update',
			tournament: this.tournament,
			matches: matches,
			players: players
		});

		for (const player of Object.values(this.players)) {
			if (player.socket.readyState === 1) {
				player.socket.send(payload);
			}
		}
	}

	broadcastGoToBracketsPage() {
		if (!this.tournament) return;

		for (const player of Object.values(this.players)) {
			if (player.socket.readyState === 1) {
				player.socket.send(JSON.stringify({ goToBracketsPage: true }));
			}
		}
	}

	goToBracketsPageFor2PlayerSockets(playerSocket1: WebSocket, playerSocket2: WebSocket) {
		if (!this.tournament) return;

		if (playerSocket1.readyState === 1) {
			playerSocket1.send(JSON.stringify({ goToBracketsPage: true }));
		}
		if (playerSocket2.readyState === 1) {
			playerSocket2.send(JSON.stringify({ goToBracketsPage: true }));
		}
	}

	sendTournamentStateTo2PlayerSockets(playerSocket1: WebSocket, playerSocket2: WebSocket) {
		if (!this.tournament) return;

		// Fetch latest data from DB
		const matches = getMatchesByTournament(this.tournament.tournament_id);
		const players = getTournamentUsers(this.tournament.tournament_id);

		const payload = JSON.stringify({
			type: 'tournament-update',
			tournament: this.tournament,
			matches: matches,
			players: players
		});
		if (playerSocket1.readyState === 1) {
			playerSocket1.send(payload);
		}
		if (playerSocket2.readyState === 1) {
			playerSocket2.send(payload);
		}

	}

	/* 	The lobby knows all the players, and each Player object has its socket stored within him
		Therefore, once we start the tournament, we just need to know what player is in which game,
		and then send the information.
		*/
	getTournamentStarted(): number | boolean {
		const tournamentSize = Object.keys(this.players).length;
		if (isValidTournamentSize(tournamentSize)) {
			this.tournament = createTournament(this.lobbyCode, tournamentSize);
			if (this.tournament != undefined)
				//Now we need to add all the users to the tournament
				for (const player of Object.values(this.players)) {
					addUserToTournament(this.tournament.tournament_id, player.userId);
				}
			startTournament(this.tournament.tournament_id);
			this.roundMatches?.push(getMatchesByRound(this.tournament.tournament_id, 1));
			this.rounds = Object.keys(this.roundMatches).length;
			this.broadcastGoToBracketsPage();
			this.broadcastTournamentState();
			return true;
		}

		return tournamentSize;
	}
	startCountdown() {
		const payload = JSON.stringify({ type: 'match-countdown', seconds: 3 });
		for (const player of Object.values(this.players)) {
			if (player.socket.readyState === 1) {
				player.socket.send(payload);
			}
		}

		setTimeout(() => {
			this.startMatches();
		}, 3000);
	}

	startMatches() {
		console.log("Starting matches…")
		if (this.roundMatches && this.roundMatches[0]) {
			for (let i = 0; i < this.roundMatches[0].length; i++) {
				//For each existing match, we need to create a new game. That game must know the 2 sockets
				// that are associated with it.
				console.log("Player 1: ", this.roundMatches[0][i]?.player1_id, " | Player 2: ", this.roundMatches[0][i]?.player2_id)
				let player1Id = this.roundMatches[0][i]?.player1_id;
				let player2Id = this.roundMatches[0][i]?.player2_id;
				if (player1Id != undefined && player2Id != undefined && this.players[player1Id] != undefined && this.players[player2Id] != undefined) {
					this.games.push(new Game.Game(this, this.players[player1Id], this.players[player2Id], this.roundMatches[0][i]!.match_id));
				}
			}
		}
	}

	startNextRound() {
		this.roundsFinished++;
		if (this.roundsFinished !== this.rounds)
			return;
		//Logics of starting next match
		this.roundsFinished = 0;
		advanceTournament(this.tournament!.tournament_id);
		this.broadcastTournamentState();
	}

	ifNoPlayersDestroyLobby() {
		if (Object.keys(this.players).length == 0) {
			delete activeLobbies[this.lobbyCode];
		}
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

export function handleConnection(message: string, socket: WebSocket): ['notConnected' | 'isInWaitingLobby' | 'insideTournamentNotPlaying' | 'isPlaying', string, string, number] {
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
			socket.send(JSON.stringify({ lobbyJoining: 'Non existent' }));
			console.log("Active lobbies: ", Object.keys(activeLobbies))
			return ['notConnected', lobbyCode, parsedMessage.username, parsedMessage.user_id];
		} else {
			if (getLobby(lobbyCode)!.tournament != undefined) {
				socket.send(JSON.stringify({ lobbyJoining: 'Already in tournament' }));
				return ['notConnected', lobbyCode, parsedMessage.username, parsedMessage.user_id];
			}
			activeLobbies[lobbyCode].addPlayer(parsedMessage.username, parsedMessage.user_id, socket, false);
			socket.send(JSON.stringify({ lobbyJoining: 'Successful' }));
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