//In TypeScript, double and single quotes behave the same. The convention is mostly single quotes.

import * as BABYLON from '@babylonjs/core'
import * as game from './init.js'
import * as keyboard from './keyboard_events.js'
import * as obj from './objects.js'

/*******************************
 Game base
 ********************************/

const light = new BABYLON.DirectionalLight("mainLight", game.info.lightDirection);
light.position = game.info.lightPosition;
const fillLight = new BABYLON.HemisphericLight("fillLight", new BABYLON.Vector3(0, 1, 0), game.scene);
fillLight.intensity = 0.5;
const camera = new BABYLON.UniversalCamera('FPSCamera', game.info.cameraPosition, game.scene);
//camera.attachControl(game.info.cameraControlsActivated);
camera.setTarget(game.info.cameraTarget);
const shadowGenerator = new BABYLON.ShadowGenerator(4096, light);
shadowGenerator.useBlurExponentialShadowMap = true;
shadowGenerator.blurKernel = 32;
const ambientLight = new BABYLON.HemisphericLight("ambientLight", game.info.lightDirection);
ambientLight.intensity = 0.5;
game.scene.environmentIntensity = 1.5; // boost reflection brightness
const worldHeight = camera.position.y + 6;
game.scene.collisionsEnabled = true;
shadowGenerator.addShadowCaster(obj.pongBall.mesh);
shadowGenerator.addShadowCaster(obj.leftPaddle.mesh);
shadowGenerator.addShadowCaster(obj.rightPaddle.mesh);

/*******************************
 Render game
 ********************************/

game.scene.onBeforeRenderObservable.add(() => {
  if (keyboard.map["w"]) {
    console.log("Left Paddle Up");
    obj.leftPaddle.moveUp();
  }
  if (keyboard.map["s"]) {
    console.log("Left Paddle Down");
    obj.leftPaddle.moveDown();
  }
  if (keyboard.map["ArrowUp"]) {
    console.log("Right Paddle Up");
    obj.rightPaddle.moveUp();
  }
  if (keyboard.map["ArrowDown"]) {
    console.log("Right Paddle Down");
    obj.rightPaddle.moveDown();
  }
  obj.pongBall.moveUpAndDown();
  obj.pongBall.moveLeftAndRight();
});

function gameLoop(){
  game.scene.render()
}

game.engine.runRenderLoop(gameLoop);