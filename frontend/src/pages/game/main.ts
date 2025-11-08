//In TypeScript, double and single quotes behave the same. The convention is mostly single quotes.

import * as game from './init'
import * as keyboard from './keyboard_events'
import * as obj from './objects'

export function startMainLoop(){
  /*******************************
  Render game
  ********************************/

  game.scene.onBeforeRenderObservable.add(() => {
    obj.pongBall.move();
    if (obj.pongBall.outOfScreen()[0]){
      game.light.intensity -=0.02;
      if (game.light.intensity <= 0){
        if (obj.pongBall.outOfScreen()[1] == 'Left'){
          obj.rightPaddle.score++;
        } else{
          obj.leftPaddle.score++;
        }
        obj.reset();
        game.light.intensity = 1;
        console.log("Scores:");
        console.log("Left player - ", obj.leftPaddle.score);
        console.log("Right player - ", obj.rightPaddle.score);
        console.log();
      }
    }  
    if (keyboard.map["w"]) {
      obj.leftPaddle.moveUp();
    }
    if (keyboard.map["s"]) {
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
  }

  game.engine.runRenderLoop(gameLoop);
  return () => game.engine.stopRenderLoop();
}

