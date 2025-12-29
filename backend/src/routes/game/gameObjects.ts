// import { dbgLog } from "../../db/utils";
import { getMatchesByRound, updateMatchResult, updateMatchScore } from "../../db/utilsMatches";
import { Lobby, Player } from "./lobby";
import { WebSocket } from 'ws';

const MIDDLEHEIGHT = 8;
const PADDLEWIDTH = 0.5;
const PADDLEHEIGHT = 3.5;
const CEILING_BOTTOM_Y = 15;
const BALL_RADIUS = 0.5;
const PADDLESSPEED = 0.3;
const SCREENLIMIT = 16;

export class Game {
	player1!: Player;
	player2!: Player;
	socketPlayer1!: WebSocket;
	socketPlayer2!: WebSocket;
	leftPaddle!: Paddle;
	rightPaddle!: Paddle;
	ball!: Ball;
	ballLeft: "right" | "left" | null = null;
	keysMap!: { [key: string]: boolean };
	frameCalculationInterval;
	maxScore = 5;
	ballSpeed = 0.05;
	lobby: Lobby;
	matchId: number;
	isResetting = false;
	isFinished = false;


	constructor(lobby: Lobby, player1Id: number | undefined, player2Id: number | undefined, matchId: number) {
		switch (lobby.difficulty) {
			case "easy":
				this.ballSpeed = 0.12;
				break;
			case "medium":
				this.ballSpeed = 0.20;
				break;
			case "hard":
				this.ballSpeed = 0.30;
				break;

		}
		this.lobby = lobby;
		this.matchId = matchId;
		if (player1Id === undefined) {
			this.closeGame(1)
			return;
		} else if (player2Id === undefined) {
			this.closeGame(2);
			return;
		}
		this.player1 = lobby.players[player1Id]!;
		this.player2 = lobby.players[player2Id]!;
		if (this.player1.disconnected) {
			this.isFinished = true;
			const winner = this.player2;
			updateMatchResult(this.matchId, winner!.userId, 0, 3, 'disconnect');
			lobby.roundMatches = getMatchesByRound(this.lobby.tournament!.tournament_id, this.lobby.currentRound);
			this.lobby.matchesFinished++;
			this.closeGame(1);
			return;
		} else if (this.player2.disconnected) {
			this.isFinished = true;
			const winner = this.player1;
			updateMatchResult(this.matchId, winner!.userId, 3, 0, 'disconnect');
			lobby.roundMatches = getMatchesByRound(this.lobby.tournament!.tournament_id, this.lobby.currentRound);
			this.lobby.matchesFinished++;
			this.closeGame(1);
			return;
		}
		this.maxScore = lobby.maxScore;
		let leftPaddle = new Paddle(PADDLEWIDTH, PADDLEHEIGHT, -14, MIDDLEHEIGHT, 0);
		let rightPaddle = new Paddle(PADDLEWIDTH, PADDLEHEIGHT, 14, MIDDLEHEIGHT, 0);
		this.leftPaddle = leftPaddle;
		this.rightPaddle = rightPaddle;
		let ball = new Ball(0, MIDDLEHEIGHT, this.ballSpeed);
		this.ball = ball;
		this.socketPlayer1 = this.player1.socket;
		this.socketPlayer2 = this.player2.socket;
		console.log("Match ID: ", matchId, " | Left score: ", leftPaddle.score, " | Right score: ", rightPaddle.score);
		this.socketPlayer1.send(JSON.stringify({ leftPaddle, rightPaddle, ball }));
		this.socketPlayer2.send(JSON.stringify({ leftPaddle, rightPaddle, ball }));
		this.keysMap = {}
		this.frameCalculationInterval = setInterval(() => this.calculateFrame(), 1000 / 30);
		this.socketPlayer1.on('message', (data: any) => {
			this.handleMessage(data.toString(), 1);
		});
		this.socketPlayer2.on('message', (data: any) => {
			this.handleMessage(data.toString(), 2);
		});
		this.socketPlayer1.send(JSON.stringify({ matchStarted: true }))
		this.socketPlayer2.send(JSON.stringify({ matchStarted: true }))
	}

	calculateFrame() {
		if (this.isFinished) return;
		if (this.isResetting === false) {
			if ((this.keysMap["s"] && this.keysMap["s"] === true) || (this.keysMap["S"] && this.keysMap["S"] === true)) {
				this.leftPaddle.moveDown();
			}
			if ((this.keysMap["w"] && this.keysMap["w"] === true) || (this.keysMap["W"] && this.keysMap["W"] === true)) {
				this.leftPaddle.moveUp();
			}
			if ((this.keysMap["ArrowDown"] && this.keysMap["ArrowDown"] === true)) {
				this.rightPaddle.moveDown();
			}
			if ((this.keysMap["ArrowUp"] && this.keysMap["ArrowUp"] === true)) {
				this.rightPaddle.moveUp();
			}
			this.ballLeft = this.ball.move(this.leftPaddle, this.rightPaddle);
			this.socketPlayer1.send(JSON.stringify({ leftPaddle: this.leftPaddle, rightPaddle: this.rightPaddle, ball: this.ball, ballLeft: this.ballLeft }));
			this.socketPlayer2.send(JSON.stringify({ leftPaddle: this.leftPaddle, rightPaddle: this.rightPaddle, ball: this.ball, ballLeft: this.ballLeft }));
		}

		if (this.ballLeft !== null && this.isResetting === false) {
			this.isResetting = true;
			this.socketPlayer1.send(JSON.stringify({ resetting: true }))
			this.socketPlayer2.send(JSON.stringify({ resetting: true }))
			setTimeout(() => {
				if (this.isFinished) {
					return;
				}
				if (this.ballLeft === "right") {
					this.leftPaddle.score++;
					this.ball.directionOfMovement = -1;
				} else if (this.ballLeft === "left") {
					this.rightPaddle.score++;
					this.ball.directionOfMovement = 1;
				}
				updateMatchScore(this.matchId, this.leftPaddle.score, this.rightPaddle.score);
				this.lobby.broadcastTournamentState();
				this.ballLeft = null;
				this.ball.reset();
				this.leftPaddle.reset();
				this.rightPaddle.reset();
				this.socketPlayer1.send(JSON.stringify({ resetting: false }))
				this.socketPlayer2.send(JSON.stringify({ resetting: false }))
				this.isResetting = false;
				this.ballLeft = null;
			}, 2000);

		}
		if (this.leftPaddle.score === this.maxScore || this.rightPaddle.score === this.maxScore) {
			this.isFinished = true;
			const winner = this.leftPaddle.score > this.rightPaddle.score ? this.player1 : this.player2;
			updateMatchResult(this.matchId, winner!.userId, this.leftPaddle.score, this.rightPaddle.score, 'normal');
			this.lobby.roundMatches = getMatchesByRound(this.lobby.tournament!.tournament_id, this.lobby.currentRound);
			this.lobby.matchesFinished++;
			this.socketPlayer1.send(JSON.stringify({ matchFinished: true }));
			this.socketPlayer2.send(JSON.stringify({ matchFinished: true }));
			this.closeGame(undefined);
		}
	}

	public handlePlayerDisconnect(disconnectedUserId: number) {
		if (this.isFinished) return;

		this.isFinished = true;
		clearInterval(this.frameCalculationInterval);

		if (this.player1.userId === disconnectedUserId) {
			const winner = this.player2;
			updateMatchResult(this.matchId, winner!.userId, 0, 3, 'disconnect');
			this.lobby.roundMatches = getMatchesByRound(this.lobby.tournament!.tournament_id, this.lobby.currentRound);
			this.lobby.matchesFinished++;
			this.closeGame(1);
		} else if (this.player2.userId === disconnectedUserId) {
			const winner = this.player1;
			updateMatchResult(this.matchId, winner!.userId, 3, 0, 'disconnect');
			this.lobby.roundMatches = getMatchesByRound(this.lobby.tournament!.tournament_id, this.lobby.currentRound);
			this.lobby.matchesFinished++;
			this.closeGame(2);
		}
	}

	handleMessage(message: string, player: number) {
		const parsedMessage = JSON.parse(message);
		if (player === 1) {
			if (parsedMessage.down && parsedMessage.down === "ArrowDown") {
				this.keysMap["s"] = true;
			} else if (parsedMessage.down && parsedMessage.down === "ArrowUp") {
				this.keysMap["w"] = true;
			}
			if (parsedMessage.up && parsedMessage.up === "ArrowDown") {
				this.keysMap["s"] = false;
			} else if (parsedMessage.up && parsedMessage.up === "ArrowUp") {
				this.keysMap["w"] = false;
			}
		}

		if (player === 2) {
			if (parsedMessage.down && parsedMessage.down === "ArrowDown") {
				this.keysMap["ArrowDown"] = true;
			} else if (parsedMessage.down && parsedMessage.down === "ArrowUp") {
				this.keysMap["ArrowUp"] = true;
			}
			if (parsedMessage.up && parsedMessage.up === "ArrowDown") {
				this.keysMap["ArrowDown"] = false;
			} else if (parsedMessage.up && parsedMessage.up === "ArrowUp") {
				this.keysMap["ArrowUp"] = false;
			}
		}

		if (parsedMessage.up) {
			this.keysMap[parsedMessage.up] = false;
		}
	}

	closeGame(playerDisconnected: number | undefined) {
		clearInterval(this.frameCalculationInterval);
		if (playerDisconnected === undefined) {
			this.lobby.goToBrackets(false, this.player1, false);
			this.lobby.goToBrackets(false, this.player2, false);
		} else if (playerDisconnected === 1) {
			this.lobby.goToBrackets(false, this.player1, false);
			this.lobby.goToBrackets(false, this.player2, true);
		} else if (playerDisconnected === 2) {
			this.lobby.goToBrackets(false, this.player1, true);
			this.lobby.goToBrackets(false, this.player2, false);
		}
		this.lobby.broadcastTournamentState();
		this.lobby.startNextRound();
	}
}

class Ball {
	x: number;
	y: number;
	radius = BALL_RADIUS;
	directionOfMovement = 1;
	vectorX;
	vectorY;
	speed = 0;

	constructor(x: number, y: number, ballSpeed: number) {
		this.vectorX = ballSpeed;
		this.vectorY = ballSpeed;
		this.speed = ballSpeed;
		this.x = x;
		this.y = y;
	}

	isTouchingCeiling(): boolean {
		const ballTop = this.y + BALL_RADIUS;
		return ballTop >= CEILING_BOTTOM_Y;
	}

	isTouchingGround(): boolean {
		// Bottom edge of the paddle
		const ballBottom = this.y - BALL_RADIUS / 2;
		return ballBottom <= 0;
	}

	move(leftPaddle: Paddle, rightPaddle: Paddle): "right" | "left" | null {
		this.x += this.vectorX;
		this.y += this.vectorY;
		if (this.isTouchingCeiling() || this.isTouchingGround()) {
			this.vectorY = -this.vectorY;
		}
		let intersection = leftPaddle.getBallPaddleIntersection(this);
		if (intersection) {
			this.x -= this.vectorX;
			this.y -= this.vectorY;
			let angle = leftPaddle.calculateAngle(intersection);
			this.vectorX = Math.cos(angle) * this.speed;
			this.vectorY = Math.sin(angle) * this.speed;
		} else {
			intersection = rightPaddle.getBallPaddleIntersection(this);
			if (intersection) {
				this.x -= this.vectorX;
				this.y -= this.vectorY;
				let angle = rightPaddle.calculateAngle(intersection);
				this.vectorX = Math.cos(angle) * this.speed;
				this.vectorY = Math.sin(angle) * this.speed;
			}

		}
		this.x += this.vectorX;
		this.y += this.vectorY;
		return this.isOutOfScreen();
	}

	isOutOfScreen() {
		if (this.x > SCREENLIMIT) {
			return ("right");
		} else if (this.x < - SCREENLIMIT) {
			return ("left");
		}
		return null;
	}

	reset() {
		this.x = 0;
		this.y = MIDDLEHEIGHT;
		this.vectorX = this.directionOfMovement * this.speed;
		this.vectorY = this.speed;
	}
}

class Paddle {
	width: number;
	height: number;
	x: number;
	y: number;
	score: number;
	initialX: number;

	constructor(width: number, height: number, x: number, y: number, score: number) {
		this.width = width;
		this.height = height;
		this.x = x;
		this.y = y;
		this.score = score;
		this.initialX = x;
	}

	isTouchingCeiling(): boolean {
		const paddleTop = this.y + PADDLEHEIGHT / 2;
		return paddleTop >= CEILING_BOTTOM_Y;
	}

	isTouchingGround(): boolean {
		const paddleBottom = this.y - PADDLEHEIGHT / 2;
		return paddleBottom <= 0;
	}

	moveUp() {
		if (!this.isTouchingCeiling()) {
			this.y += PADDLESSPEED;
		}
	}

	moveDown() {
		if (!this.isTouchingGround()) {
			this.y -= PADDLESSPEED;
		}
	}

	getBallPaddleIntersection(ball: Ball): { x: number, y: number } | null {

		// Find the point on the paddle closest to the ball center
		const closestX = clamp(ball.x, this.x - PADDLEWIDTH / 2, this.x + PADDLEWIDTH / 2);
		const closestY = clamp(ball.y, this.y - PADDLEHEIGHT / 2, this.y + PADDLEHEIGHT / 2);

		// Calculate distance between that point and the ball center
		const distanceX = ball.x - closestX;
		const distanceY = ball.y - closestY;
		const distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);

		// Check if the distance is less than the ball's radius
		if (distanceSquared <= (BALL_RADIUS * BALL_RADIUS)) {
			return { x: closestX, y: closestY };
		}

		return null;
	}

	calculateAngle(intersection: { x: number, y: number }): number {
		const dx = intersection.x - this.x;
		const dy = intersection.y - this.y;
		let angle = Math.atan2(dy, dx);

		//prevent too vertical game
		if (angle >= Math.PI / 4 && angle <= Math.PI / 2)
			angle = Math.PI / 4;
		else if (angle >= Math.PI / 2 && angle <= (3 * Math.PI) / 4)
			angle = (3 * Math.PI) / 4;
		else if (angle >= (-3 * Math.PI) / 4 && angle <= (-Math.PI) / 2)
			angle = (-3 * Math.PI) / 4;
		else if (angle >= (-Math.PI) / 2 && angle <= (-Math.PI) / 4)
			angle = -Math.PI / 4;

		// dbgLog("angle = ", Math.atan2(dy, dx))
		return angle;
	}

	reset() {
		this.x = this.initialX;
		this.y = MIDDLEHEIGHT;
	}
}

// Helper to clamp a value between min and max
function clamp(val: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, val));
}
