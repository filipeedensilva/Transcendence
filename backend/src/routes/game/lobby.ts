import { getMatchesByRound, updateMatchResult } from '../../db/utilsMatches';
import { addUserToTournament, advanceTournament, createTournament, isRoundFinished, isValidTournamentSize, startTournament } from '../../db/utilsTournament';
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

	// removePlayer(userId: number) {
	// 	this.players[userId]!.disconnected = true;
	// 	this.broadcastPlayers();
	// 	playersInLobbies.delete(userId);
	// }

	removePlayer(userId: number) {
		this.players[userId]!.disconnected = true;
		playersInLobbies.delete(userId);

		// Tournament forfeit logic: if in tournament, in brackets page, and not in a match
		if (this.tournament && this.roundMatches && this.roundMatches.length > 0) {
			// Find a match in the current round where this user is a participant and the match is not finished
			const match = this.roundMatches.find(m =>
				(m.player1_id === userId || m.player2_id === userId) && !m.winner_id
			);
			if (match) {
				// Find the opponent
				const opponentId = match.player1_id === userId ? match.player2_id : match.player1_id;
				const opponent = this.players[opponentId];
				dbgLog('[FORFEIT] Player', userId, 'disconnected in match', match.match_id, '| Opponent:', opponentId, '| player1_id:', match.player1_id, '| player2_id:', match.player2_id);
				if (match.player1_id === match.player2_id) {
					dbgLog('[FORFEIT][WARNING] Match', match.match_id, 'has same player for both slots:', match.player1_id);
				}
				// If opponent is present and not disconnected, award them a 3-0 win
				if (opponent && !opponent.disconnected) {
					// Import here to avoid circular import issues
					// const { updateMatchResult, getMatchesByRound } = require('../../db/utilsMatches');
					const scoreP1 = match.player1_id === opponent.userId ? 3 : 0;
					const scoreP2 = match.player2_id === opponent.userId ? 3 : 0;
					dbgLog('[FORFEIT] updateMatchResult(', match.match_id, ',', opponent.userId, ',', scoreP1, ',', scoreP2, ')');
					updateMatchResult(match.match_id, opponent.userId, scoreP1, scoreP2);
					// Refresh roundMatches from DB to reflect new state
					this.roundMatches = getMatchesByRound(this.tournament.tournament_id, this.currentRound);
					// Notify opponent that they are the winner and send them to lobby page
					this.goToBrackets(false, opponent, true);
					// Update tournament state for all
					this.broadcastTournamentState();
					// Check if all matches in this round are finished, then advance
					if (isRoundFinished(this.roundMatches)) {
						this.startNextRound();
					}
				}
			}
		}
		this.broadcastPlayers();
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
			// Only start games for unresolved matches
			const unresolved = this.roundMatches.filter(m => !m.winner_id);
			if (unresolved.length === 0) {
				dbgLog('[MATCHES] All matches in current round resolved, advancing to next round.');
				this.startNextRound();
				return;
			}
			for (let i = 0; i < unresolved.length; ++i) {
				const match: Match | undefined = unresolved[i];
				if (!match) {
					continue;
				}
				dbgLog("Player 1: ", match?.player1_id, " | Player 2: ", match.player2_id)
				let player1Id = match.player1_id;
				let player2Id = match.player2_id;
				this.games.push(new Game.Game(this, player1Id, player2Id, match.match_id));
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
