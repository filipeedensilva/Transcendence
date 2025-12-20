import { getMatchesByRound } from '../../db/utilsMatches';
import { addUserToTournament, advanceTournament, createTournament, isValidTournamentSize, startTournament } from '../../db/utilsTournament';
import { Match, Tournament } from '../../domain/interfaces';
import * as Game from './gameObjects'
import { getMatchesByTournament } from '../../db/utilsMatches';
import { getTournamentUsers } from '../../db/utilsTournament';
import { getUserByID } from '../../db/utilsUser';
import { WebSocket } from 'ws';
import { dbgLog } from '../../db/utils';

let playersInLobbies = new Set<number>();
let activeLobbies: { [key: string]: Lobby } = {};

export class Lobby {
	lobbyCode: string;
	players: { [key: string]: Player } = {};
	host: Player | undefined;
	tournament: Tournament | undefined;
	games: Game.Game[] = [];
	maxScore: 5 | 7 | 10 = 5;
	difficulty: "easy" | "medium" | "hard" = "easy";
	roundMatches: Match[] = [];
	amountOfRoundMatches = 0;
	matchesFinished = 0;
	currentRound = 1;
	roundsFinished = 0;
	roundsOfLobby = 0;
	roundsPlayed = 0;

	constructor(lobbyCode: string) {
		this.lobbyCode = lobbyCode;
		this.host = undefined;
		this.tournament = undefined;
	}

	addPlayer(username: string, userId: number, socket: WebSocket, isHost: boolean) {
		const alias = getUserByID(userId)?.alias ?? null;

		if (this.players[userId]) {
			this.players[userId].disconnected = false;
			this.players[userId].socket = socket;

			// optional: refresh alias on reconnect
			this.players[userId].alias = alias;
		}
		else {
			this.players[userId] = new Player(username, userId, alias, socket, isHost);
		}
		playersInLobbies.add(userId);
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
			this.removePlayer(player.userId);
		}
		dbgLog("Lobby ", this.lobbyCode, " got destroyed!");
		delete activeLobbies[this.lobbyCode];
	}

	removePlayer(userId: number) {
		this.players[userId]!.disconnected = true;
		this.broadcastPlayers();
		playersInLobbies.delete(userId);
	}

	broadcastPlayers() {
		const playersUsernamesList = Object.values(this.players)
			.filter(player => !player.disconnected)
			.map(player => ({
				username: player.username,
				alias: player.alias,
				userId: player.userId,
				isHost: this.isHost(player.username)
			}));
		for (const player of Object.values(this.players)) {
			if (player.disconnected === false)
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

	broadcastGoToBracketsPage(showHost: boolean) {
		if (!this.tournament) return;

		if (showHost) {
			for (const player of Object.values(this.players)) {
				if (player.isHost)
					this.goToBrackets(true, player, false);
				else
					this.goToBrackets(false, player, false);
			}
		} else {
			for (const player of Object.values(this.players)) {
				this.goToBrackets(false, player, false);
			}
		}
	}

	goToBrackets(showHost: boolean, player: Player | undefined, otherDisconnected: boolean) {
		if (!this.tournament) return;

		if (player && player.socket.readyState === 1) {
			player.socket.send(JSON.stringify({ goToBracketsPage: true, otherDisconnected, showHost }));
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
			this.roundsOfLobby = Math.log2(Object.keys(this.players).length);
			if (this.tournament != undefined)
				//Now we need to add all the users to the tournament
				for (const player of Object.values(this.players)) {
					addUserToTournament(this.tournament.tournament_id, player.userId);
				}
			startTournament(this.tournament.tournament_id); // Start tournament in the database
			this.roundMatches = getMatchesByRound(this.tournament.tournament_id, 1);
			this.amountOfRoundMatches = Object.keys(this.roundMatches).length;
			this.broadcastGoToBracketsPage(true);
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
		dbgLog("Starting matches…")
		if (this.roundMatches) {
			for (let i = 0; i < this.roundMatches.length; i++) {
				//For each existing match, we need to create a new game. That game must know the 2 sockets
				// that are associated with it.
				dbgLog("Player 1: ", this.roundMatches[i]?.player1_id, " | Player 2: ", this.roundMatches[i]?.player2_id)
				let player1Id = this.roundMatches[i]?.player1_id;
				let player2Id = this.roundMatches[i]?.player2_id;
				this.games.push(new Game.Game(this, player1Id, player2Id, this.roundMatches[i]!.match_id));
			}
		}
	}

	startNextRound() {
		this.matchesFinished++;
		if (this.matchesFinished !== this.amountOfRoundMatches)
			return;
		//Logics of starting next match
		this.matchesFinished = 0;
		advanceTournament(this.tournament!.tournament_id);
		this.currentRound++;
		this.roundsPlayed++;
		this.roundMatches = getMatchesByRound(this.tournament!.tournament_id, this.currentRound);
		this.amountOfRoundMatches = Object.keys(this.roundMatches).length;
		this.broadcastTournamentState();
		if (this.roundsPlayed !== this.roundsOfLobby)
			this.tournamentFlow();
	}

	ifNoPlayersDestroyLobby() {
		const activePlayerCount = Object.values(this.players).filter(p => !p.disconnected).length;

		if (activePlayerCount === 0) {
			delete activeLobbies[this.lobbyCode];
		}
	}

	playerInGame(player: Player): boolean {
		const p = this.players[player.userId];
		return p !== undefined && !p.disconnected;
	}

	tournamentFlow() {
		this.startCountdown();
	}
}

export class Player {
	username: string;
	alias: string | null;
	socket: WebSocket;
	userId: number;
	isHost: boolean;
	disconnected: boolean = false;

	constructor(username: string, userId: number, alias: string | null, socket: WebSocket, isHost: boolean) {
		this.username = username;
		this.alias = alias;
		this.socket = socket;
		this.userId = userId;
		this.isHost = isHost;
		this.disconnected = false;
	}
}

export function handleConnection(message: string, socket: WebSocket): ['notConnected' | 'isInWaitingLobby' | 'insideTournamentNotPlaying' | 'isPlaying', string, string, number] {
	let parsedMessage = JSON.parse(message);
	const lobbyCode = parsedMessage.lobbyCode;
	if (playersInLobbies.has(parsedMessage.user_id)) {
		socket.send(JSON.stringify({ playerAlreadyPlaying: true }));
		dbgLog('User is already in a lobby!');
		return ['notConnected', lobbyCode, parsedMessage.username, parsedMessage.user_id];
	}
	if (parsedMessage.isHost) {
		//Player wants to create lobby
		if (activeLobbies[lobbyCode]) {
			socket.send(JSON.stringify({ lobbyCreation: false }));
			dbgLog("Active lobbies: ", Object.keys(activeLobbies))
			return ['notConnected', lobbyCode, parsedMessage.username, parsedMessage.user_id];
		} else {
			try {
				activeLobbies[lobbyCode] = new Lobby(lobbyCode);
				socket.send(JSON.stringify({ lobbyCreation: true }));
				activeLobbies[lobbyCode].addPlayer(parsedMessage.username, parsedMessage.user_id, socket, true);
				activeLobbies[lobbyCode].makeHost(parsedMessage.user_id);
				activeLobbies[lobbyCode].broadcastPlayers();
				dbgLog("Active lobbies: ", Object.keys(activeLobbies))
			} catch (error) {
				// console.error(`Error during host setup for lobby ${lobbyCode}:`, error);
				delete activeLobbies[lobbyCode];
				return ['notConnected', lobbyCode, parsedMessage.username, parsedMessage.user_id];
			}
			return ['isInWaitingLobby', lobbyCode, parsedMessage.username, parsedMessage.user_id];
		}
	} else {
		//Player wants to join lobby
		if (!activeLobbies[lobbyCode]) {
			socket.send(JSON.stringify({ lobbyJoining: 'Non existent' }));
			dbgLog("Active lobbies: ", Object.keys(activeLobbies))
			return ['notConnected', lobbyCode, parsedMessage.username, parsedMessage.user_id];
		} else {
			try {
				if (getLobby(lobbyCode)!.tournament != undefined) {
					socket.send(JSON.stringify({ lobbyJoining: 'Already in tournament' }));
					return ['notConnected', lobbyCode, parsedMessage.username, parsedMessage.user_id];
				}
				activeLobbies[lobbyCode].addPlayer(parsedMessage.username, parsedMessage.user_id, socket, false);
				socket.send(JSON.stringify({ lobbyJoining: 'Successful' }));
				activeLobbies[lobbyCode].broadcastPlayers();
				dbgLog("Active lobbies: ", Object.keys(activeLobbies))
			}
			catch (error) {
				// console.error(`Error during host setup for lobby ${lobbyCode}:`, error);
				return ['notConnected', lobbyCode, parsedMessage.username, parsedMessage.user_id];
			}
			return ['isInWaitingLobby', lobbyCode, parsedMessage.username, parsedMessage.user_id];
		}
	}

}

export function getLobby(lobbyCode: string | undefined): Lobby | undefined {
	if (lobbyCode === undefined)
		return undefined;
	return activeLobbies[lobbyCode];
}
