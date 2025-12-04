
import * as obj from './objects'

export function parseMessage(message: string) {
	if (!obj.leftPaddle || !obj.rightPaddle || !obj.pongBall) return;
	const parsedMessage = JSON.parse(message);
	if (parsedMessage.leftPaddle) {
		obj.leftPaddle.moveToPosition(parsedMessage.leftPaddle.x, parsedMessage.leftPaddle.y);
	}
	if (parsedMessage.rightPaddle) {
		obj.rightPaddle.moveToPosition(parsedMessage.rightPaddle.x, parsedMessage.rightPaddle.y);
	}
	if (parsedMessage.ball) {
		obj.pongBall.moveToPosition(parsedMessage.ball.x, parsedMessage.ball.y);
	}
	obj.setBallLeft(parsedMessage.ballLeft);
	obj.leftPaddle.score = parsedMessage.leftPaddle.score;
	obj.rightPaddle.score = parsedMessage.rightPaddle.score;
}

export function gameReset(state: boolean){
	obj.gameIsResetting(state);
}
