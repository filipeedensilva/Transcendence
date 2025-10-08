//In TypeScript, double and single quotes behave the same. The convention is mostly single quotes.

import * as game from './init.js'
import * as keyboard from './keyboard_events.js'
import * as obj from './objects.js'


/*******************************
 Render game
 ********************************/

game.scene.onBeforeRenderObservable.add(() => {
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
  obj.pongBall.move();

});

function gameLoop(){
  game.scene.render()
}

game.engine.runRenderLoop(gameLoop);