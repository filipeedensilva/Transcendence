import * as game from './init'
import * as keyboard from './keyboardEvents'
import * as obj from './objects'

export function startMainLoop(leftScore: HTMLElement, rightScore: HTMLElement) {
	let wasResetting = false;

	game.scene.onBeforeRenderObservable.add(() => {
		if (obj.gameResetting) {
			if (!wasResetting) {
				wasResetting = true;
				game.dimLights(true);
			}
			return;
		}
		
		if (wasResetting) {
			game.dimLights(false);
			wasResetting = false;
		}

		if (keyboard.map["w"] || keyboard.map["W"]) obj.leftPaddle.moveUp();
		if (keyboard.map["s"] || keyboard.map["S"]) obj.leftPaddle.moveDown();
		if (keyboard.map["ArrowUp"]) obj.rightPaddle.moveUp();
		if (keyboard.map["ArrowDown"]) obj.rightPaddle.moveDown();

		const result = obj.pongBall.move();

		if (result !== null) {
			handleScore(result);
		}
	});

	function handleScore(side: "left" | "right") {
		obj.gameIsResetting(true);

		if (side === "right") {
			obj.leftPaddle.score++;
			leftScore.textContent = obj.leftPaddle.score.toString();
		} else {
			obj.rightPaddle.score++;
			rightScore.textContent = obj.rightPaddle.score.toString();
		}

		setTimeout(() => {
			obj.reset(); 
			obj.gameIsResetting(false);
		}, 2000);
	}

	function gameLoop() {
		game.scene.render();
	}

	game.engine.runRenderLoop(gameLoop);
	return () => game.engine.stopRenderLoop();
}