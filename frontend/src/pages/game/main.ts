//In TypeScript, double and single quotes behave the same. The convention is mostly single quotes.

import { dbgLog } from '@/domain/utils';
import * as game from './init'
import * as keyboard from './keyboard_events'
import * as obj from './objects'

export function startMainLoop(leftScore: HTMLElement, rightScore: HTMLElement) {
	// Smaller -> smoother
	// Bigger -> snappier
	//TODO Check what the factor should be in 42's computers
	const INTERPOLATION_FACTOR = 0.4;
	let wasResetting = false;

	/*******************************
	Render game
	********************************/
	game.scene.onBeforeRenderObservable.add(() => {
		if (obj.gameResetting) {
			wasResetting = true;
			game.dimLights(true)
		} else if (wasResetting) {
			obj.reset();
			game.dimLights(false);
			// dbgLog("Scores:");
			// dbgLog("Left player - ", obj.leftPaddle.score);
			// dbgLog("Right player - ", obj.rightPaddle.score);
			// dbgLog();
			wasResetting = false;
		}
		if (keyboard.map["w"] || keyboard.map["W"]) {
			obj.leftPaddle.moveUp();
		}
		if (keyboard.map["s"] || keyboard.map["S"]) {
			obj.leftPaddle.moveDown();
		}
		if (keyboard.map["ArrowUp"]) {
			obj.rightPaddle.moveUp();
		}
		if (keyboard.map["ArrowDown"]) {
			obj.rightPaddle.moveDown();
		}
	});

	function gameLoop() {
		obj.pongBall.interpolate(INTERPOLATION_FACTOR);
		game.scene.render()
		leftScore.textContent = obj.leftPaddle.score.toString();
		rightScore.textContent = obj.rightPaddle.score.toString();
	}
	game.engine.runRenderLoop(gameLoop);
	return () => game.engine.stopRenderLoop();
}

