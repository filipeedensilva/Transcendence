import * as game from './init'
import * as keyboard from './keyboardEvents'
import * as obj from './objects'
import { infoModal } from '@/pages/userModals'

export function startMainLoop(leftScore: HTMLElement, rightScore: HTMLElement, maxScore: number) {
	let wasResetting = false;
	let gameOver = false;

	game.scene.onBeforeRenderObservable.add(() => {
        if (gameOver) return;

		if (obj.gameResetting) {
			game.dimLights(true);
			if (!wasResetting) {
				wasResetting = true;
			}
			return;
		} else if (wasResetting) {
			game.dimLights(false);
			wasResetting = false;
		}

        // --- INPUTS ---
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

        if (obj.leftPaddle.score >= maxScore || obj.rightPaddle.score >= maxScore) {
            gameOver = true;

            const winner = obj.leftPaddle.score >= maxScore ? 'Player 1' : 'Player 2';

            game.engine.stopRenderLoop();

            setTimeout(async () => {
              await infoModal({title: `Game Over! Winner: ${winner}`});
              window.dispatchEvent(new CustomEvent('local-game-end'));
              }, 100);
            return;
        }

		setTimeout(() => {
            if (!gameOver) {
			    obj.reset();
			    obj.gameIsResetting(false);
            }
		}, 2000);
	}

	function gameLoop() {
        if (!gameOver)
		    game.scene.render();
	}

	game.engine.runRenderLoop(gameLoop);
	return () => game.engine.stopRenderLoop();
}
