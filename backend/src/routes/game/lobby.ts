import { getMatchesByRound, updateMatchResult } from '../../db/utilsMatches';
import { addUserToTournament, advanceTournament, createTournament, isValidTournamentSize, startTournament } from '../../db/utilsTournament';
import { Match, Tournament } from '../../domain/interfaces';
import * as Game from './gameObjects'
import { getMatchesByTournament } from '../../db/utilsMatches';
import { getTournamentUsers } from '../../db/utilsTournament';
import { getUserByID } from '../../db/utilsUser';
import { WebSocket } from 'ws';
// import { dbgLog } from '../../db/utils';

let playersInLobbies = new Set<number>();
// Global map of all active lobbies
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
	countdownTimeout: any = null;
	disconnectProcessing: boolean = false;

	constructor(lobbyCode: string) {
		this.lobbyCode = lobbyCode;
		this.host = undefined;
		this.tournament = undefined;
	}

	addPlayer(username: string, userId: number, socket: WebSocket, isHost: boolean) {
		const alias = getUserByID(userId)?.alias ?? null;

		if (this.players[userId]) {
			// Player is reconnecting
			this.players[userId].disconnected = false;
			this.players[userId].socket = socket;

			// optional: refresh alias on reconnect
			this.players[userId].alias = alias;
		}
		else {
			// New player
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
		// Kick everyone out
		for (const player of Object.values(this.players)) {
			player.socket.send(JSON.stringify({ destroyLobby: true }));
			this.removePlayer(player.userId);
		}
		// dbgLog("Lobby ", this.lobbyCode, " got destroyed!");
		delete activeLobbies[this.lobbyCode];
	}

	removePlayer(userId: number) {

		const activeGame = this.games.find(g =>
			!g.isFinished && (g.player1.userId === userId || g.player2.userId === userId)
		);

		if (activeGame) {
			if (activeGame) {
				this.disconnectProcessing = true;

				activeGame.handlePlayerDisconnect(userId);

				this.broadcastTournamentState();

				setTimeout(() => {
					this.disconnectProcessing = false;
					this.startNextRound();
				}, 3000);
			}
		}

		else if (this.tournament && this.roundMatches) {
			const matchIndex = this.roundMatches.findIndex(m =>
				!m.winner_id && (m.player1_id === userId || m.player2_id === userId)
			);

			if (matchIndex !== -1) {
				const match = this.roundMatches[matchIndex];
				const isP1 = match?.player1_id === userId;
				const winnerId = isP1 ? match.player2_id : match?.player1_id;

				const scoreP1 = isP1 ? 0 : 3;
				const scoreP2 = isP1 ? 3 : 0;

				try {
					updateMatchResult(match!.match_id, winnerId!, scoreP1, scoreP2, 'disconnect');
					this.roundMatches = getMatchesByRound(this.tournament!.tournament_id, this.currentRound);

					if (!match!.winner_id) {
						match!.winner_id = winnerId!;
					}

					this.matchesFinished++;

					setTimeout(() => {
						this.startNextRound();
					}, 3000);

				} catch (e) {
					console.error("Error auto-forfeiting match:", e);
				}
			}
		}

		// CASO 3: Limpeza Geral
		if (this.players[userId]) {
			this.players[userId]!.disconnected = true;
		}

		this.broadcastPlayers();

		if (this.tournament) {
			this.broadcastTournamentState();
		}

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

		// Get database data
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

	getTournamentStarted(): number | boolean {
		const tournamentSize = Object.keys(this.players).length;
		if (isValidTournamentSize(tournamentSize)) {
			this.tournament = createTournament(this.lobbyCode, tournamentSize);
			this.roundsOfLobby = Math.log2(Object.keys(this.players).length);
			if (this.tournament != undefined)
				// Add everyone to the DB
				for (const player of Object.values(this.players)) {
					addUserToTournament(this.tournament.tournament_id, player.userId);
				}
			startTournament(this.tournament.tournament_id); // Start tournament in the database
			this.roundMatches = getMatchesByRound(this.tournament.tournament_id, 1);
			this.amountOfRoundMatches = Object.keys(this.roundMatches).length;
			this.broadcastGoToBracketsPage(true);
			this.broadcastTournamentState();
			this.startCountdown(10);
			return true;
		}

		return tournamentSize;
	}

	startCountdown(seconds: number) {
		if (this.countdownTimeout) {
			clearTimeout(this.countdownTimeout);
			this.countdownTimeout = null;
		}

		const payload = JSON.stringify({ type: 'match-countdown', seconds: seconds, round: this.currentRound });
		for (const player of Object.values(this.players)) {
			if (player.socket.readyState === 1) {
				player.socket.send(payload);
			}
		}

		this.countdownTimeout = setTimeout(() => {
			this.startMatches();
			this.countdownTimeout = null;
		}, seconds * 1000);
	}

	startMatches() {
		// dbgLog("Starting matches…")
		if (this.roundMatches) {
			for (let i = 0; i < this.roundMatches.length; i++) {
				// Create game instances for pending matches
				if (this.roundMatches[i]?.winner_id) {
					continue;
				}
				const alreadyRunning = this.games.some(g => g.matchId === this.roundMatches[i]!.match_id && !g.isFinished);
				if (alreadyRunning) {
					console.log("Ignoring duplicated game creation: ", this.roundMatches[i]!.match_id);
					continue;
				}
				// dbgLog("Player 1: ", this.roundMatches[i]?.player1_id, " | Player 2: ", this.roundMatches[i]?.player2_id)
				let player1Id = this.roundMatches[i]?.player1_id;
				let player2Id = this.roundMatches[i]?.player2_id;
				this.games.push(new Game.Game(this, player1Id, player2Id, this.roundMatches[i]!.match_id));
			}
		}
		this.broadcastTournamentState();
	}

	startNextRound() {
		if (this.disconnectProcessing) return;
		if (this.matchesFinished !== this.amountOfRoundMatches)
			return;

		this.matchesFinished = 0;
		advanceTournament(this.tournament!.tournament_id);
		this.currentRound++;
		this.roundsPlayed++;
		this.roundMatches = getMatchesByRound(this.tournament!.tournament_id, this.currentRound);
		this.amountOfRoundMatches = Object.keys(this.roundMatches).length;

		for (const match of this.roundMatches) {
			if (match.winner_id) {
				this.matchesFinished++;
				continue;
			}

			const p1Active = this.players[match.player1_id] && !this.players[match.player1_id]!.disconnected;
			const p2Active = this.players[match.player2_id] && !this.players[match.player2_id]!.disconnected;

			if (!p1Active || !p2Active) {
				let winnerId: number;
				let scoreP1 = 0;
				let scoreP2 = 0;

				if (p1Active) {
					winnerId = match.player1_id;
					scoreP1 = 5;
				} else if (p2Active) {
					winnerId = match.player2_id;
					scoreP2 = 5;
				} else {
					winnerId = match.player1_id;
					scoreP1 = 5;
				}

				updateMatchResult(match.match_id, winnerId, scoreP1, scoreP2, 'disconnect');

				match.winner_id = winnerId;
				match.score_p1 = scoreP1;
				match.score_p2 = scoreP2;
				match.win_reason = 'disconnect';

				this.matchesFinished++;
			}
		}

		this.broadcastTournamentState();

		if (this.matchesFinished === this.amountOfRoundMatches) {
			if (this.roundsPlayed !== this.roundsOfLobby) {
				setTimeout(() => this.startNextRound(), 1000);
				return;
			}
		}

		if (this.roundsPlayed !== this.roundsOfLobby) {
			if (this.matchesFinished < this.amountOfRoundMatches) {
				this.startCountdown(5);
			}
		}
	}

	ifNoPlayersDestroyLobby() {
		// Cleanup if empty
		const activePlayerCount = Object.values(this.players).filter(p => !p.disconnected).length;

		if (activePlayerCount === 0) {
			delete activeLobbies[this.lobbyCode];
		}
	}

	playerInGame(player: Player): boolean {
		const p = this.players[player.userId];
		return p !== undefined && !p.disconnected;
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
		// Prevent double joining
		socket.send(JSON.stringify({ playerAlreadyPlaying: true }));
		// dbgLog('User is already in a lobby!');
		return ['notConnected', lobbyCode, parsedMessage.username, parsedMessage.user_id];
	}
	if (parsedMessage.isHost) {
		// Create new lobby
		if (activeLobbies[lobbyCode]) {
			socket.send(JSON.stringify({ lobbyCreation: false }));
			// dbgLog("Active lobbies: ", Object.keys(activeLobbies))
			return ['notConnected', lobbyCode, parsedMessage.username, parsedMessage.user_id];
		} else {
			try {
				activeLobbies[lobbyCode] = new Lobby(lobbyCode);
				socket.send(JSON.stringify({ lobbyCreation: true }));
				activeLobbies[lobbyCode].addPlayer(parsedMessage.username, parsedMessage.user_id, socket, true);
				activeLobbies[lobbyCode].makeHost(parsedMessage.user_id);
				activeLobbies[lobbyCode].broadcastPlayers();
				// dbgLog("Active lobbies: ", Object.keys(activeLobbies))
			} catch (error) {
				// console.error(`Error during host setup for lobby ${lobbyCode}:`, error);
				delete activeLobbies[lobbyCode];
				return ['notConnected', lobbyCode, parsedMessage.username, parsedMessage.user_id];
			}
			return ['isInWaitingLobby', lobbyCode, parsedMessage.username, parsedMessage.user_id];
		}
	} else {
		// Join existing lobby
		if (!activeLobbies[lobbyCode]) {
			socket.send(JSON.stringify({ lobbyJoining: 'Non existent' }));
			// dbgLog("Active lobbies: ", Object.keys(activeLobbies))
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
				// dbgLog("Active lobbies: ", Object.keys(activeLobbies))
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
