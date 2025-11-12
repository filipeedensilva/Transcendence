//In TypeScript, double and single quotes behave the same. The convention is mostly single quotes.

import * as game from './init'
import * as keyboard from './keyboard_events'
import * as obj from './objects'

export function startMainLoop(leftScore: HTMLElement, rightScore: HTMLElement){
  /*******************************
  Render game
  ********************************/

  game.scene.onBeforeRenderObservable.add(() => {
    obj.pongBall.move();
    if (obj.pongBall.outOfScreen()[0]){
      if (game.dimLights(true)){
        if (obj.pongBall.outOfScreen()[1] == 'Left'){
          obj.rightPaddle.score++;
        } else{
          obj.leftPaddle.score++;
        }
        obj.reset();
        game.dimLights(false);
        console.log("Scores:");
        console.log("Left player - ", obj.leftPaddle.score);
        console.log("Right player - ", obj.rightPaddle.score);
        console.log();
      }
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

  function gameLoop(){
    game.scene.render()
    leftScore.textContent = obj.leftPaddle.score.toString();
    rightScore.textContent = obj.rightPaddle.score.toString();
  }
  game.engine.runRenderLoop(gameLoop);
  return () => game.engine.stopRenderLoop();
}

