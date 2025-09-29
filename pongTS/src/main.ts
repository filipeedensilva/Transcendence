//In TypeScript, double and single quotes behave the same. The convention is mostly single quotes.

import * as BABYLON from '@babylonjs/core'

const ballSpeed = 0.2;
const paddlesSpeed = 0.3;

/*******************************
Object Classes
********************************/

class Paddle{
  mesh: BABYLON.Mesh;
  constructor(name: string, position: BABYLON.Vector3, width: number, height: number, depth:number){
    this.mesh = BABYLON.MeshBuilder.CreateBox(name, {width: width, height: height, depth: depth});
    this.mesh.position = position;
  }

  moveUp(){
    this.mesh.position.y += paddlesSpeed;
    if(this.mesh.intersectsMesh(ceiling, false)){
      this.mesh.position.y -= paddlesSpeed;
    }
  }

  moveDown(){
    this.mesh.position.y -= paddlesSpeed;
    if(this.mesh.intersectsMesh(ground, false)){
      this.mesh.position.y += paddlesSpeed;
    }  }
}

class Ball{
  movingDirectionY: number;
  movingDirectionX: number;
  mesh: BABYLON.Mesh;

  constructor(position: BABYLON.Vector3, diameter: number, material: BABYLON.Material){
    this.mesh = BABYLON.MeshBuilder.CreateSphere('pongBall', {diameter: diameter});
    this.mesh.position = position;
    this.mesh.material = material;
    this.movingDirectionY = 1;
    this.movingDirectionX = 1;
  }

  moveLeft(){
    this.mesh.position.x -=ballSpeed;
  }

  moveRight(){
    this.mesh.position.x +=ballSpeed;
  }

  moveLeftAndRight(){
    if(this.mesh.intersectsMesh(leftPaddle.mesh, false))
      this.movingDirectionX = 1;
    else if (this.mesh.intersectsMesh(rightPaddle.mesh, false))
      this.movingDirectionX = -1;

    if (this.movingDirectionX == 1)
      this.moveRight();
    else
      this.moveLeft();
  }

  moveUp(){
    this.mesh.position.y +=ballSpeed;
  }

  moveDown(){
    this.mesh.position.y -=ballSpeed;
  }

  moveUpAndDown(){
    if(pongBall.mesh.intersectsMesh(ground, false)){
      this.movingDirectionY = 1;
    } else if(pongBall.mesh.intersectsMesh(ceiling, false)){
      this.movingDirectionY = -1;
    }
    if (this.movingDirectionY === 1){
      this.moveUp();
    } else{
      this.moveDown();
    }
  }
}

/*******************************
 Keyboard events handler
********************************/
const inputMap: { [key: string]: boolean } = {};
window.addEventListener("keydown", (evt) => {
  inputMap[evt.key] = true;
  console.log(evt.key, " was pressed"); 
});

window.addEventListener("keyup", (evt) => {
  inputMap[evt.key] = false;
  console.log(evt.key, " was released");
});


/*******************************
 Initialize BABYLON Engine and Scene
********************************/

/**
 * Draws the canvas.
 * Finds the canvas element in the HTML and gets the 2d drawing context from it, drawing the canvas with the correct
 * resolution according to the CSS measurements.
 * @returns The HTML canvas element and the 2d rendering context
 */
function draw_canvas(): HTMLCanvasElement{
    const canvas = document.getElementById('canvas') as HTMLCanvasElement | null;
    if (!canvas) throw new Error("No canvas found");

    //Get information about the actual size of the canvas in the viewpoint (defined in the CSS)
    const canvasRect = canvas.getBoundingClientRect();
    console.log(canvasRect.width, canvasRect.height);

    // Make internal resolution match the size of the canvas in the screen
    canvas.width = canvasRect.width;
    canvas.height = canvasRect.height;

    return canvas;
}

const canvas = draw_canvas();
const engine = new BABYLON.Engine(canvas, true);
function createScene(): BABYLON.Scene{
  return new BABYLON.Scene(engine);
}
const scene = createScene(); //If there is only one scene, we don't have to specify it in the functions

/*******************************
 Game Informations
********************************/

const gameMiddleHeight = 8;

let info = {
  cameraPosition: new BABYLON.Vector3(0,gameMiddleHeight,-20),
  groundColor: new BABYLON.Color3(0.1,0.1,0.1),
  lightDirection: new BABYLON.Vector3(0, -1, 0.5).normalize(),
  lightPosition: new BABYLON.Vector3(0, 10, -5),
  //cameraControlsActivated: true,
  cameraTarget: new BABYLON.Vector3(0,gameMiddleHeight,0)
}

let leftPaddle = new Paddle("leftPaddle", new BABYLON.Vector3(-15,1.5,0), 4, 3, 1)
let rightPaddle = new Paddle("rightPaddle", new BABYLON.Vector3(15,1.5,0), 4, 3, 1)

/*******************************
 Game base
 ********************************/

const light = new BABYLON.DirectionalLight("mainLight", info.lightDirection);
light.position = info.lightPosition;
const fillLight = new BABYLON.HemisphericLight("fillLight", new BABYLON.Vector3(0, 1, 0), scene);
fillLight.intensity = 0.5;
const camera = new BABYLON.UniversalCamera('FPSCamera', info.cameraPosition, scene);
//camera.attachControl(info.cameraControlsActivated);
camera.setTarget(info.cameraTarget);
const shadowGenerator = new BABYLON.ShadowGenerator(4096, light);
shadowGenerator.useBlurExponentialShadowMap = true;
shadowGenerator.blurKernel = 32;
const ambientLight = new BABYLON.HemisphericLight("ambientLight", info.lightDirection);
ambientLight.intensity = 0.5;
scene.environmentIntensity = 1.5; // boost reflection brightness
const worldHeight = camera.position.y + 6;
scene.collisionsEnabled = true;



/*******************************
 Create and set materials
********************************/

const groundMaterial = new BABYLON.PBRMaterial('groundMaterial');
groundMaterial.metallic = 0.6;  // Non-metallic
groundMaterial.roughness = 0.2; // Somewhat rough surface
groundMaterial.albedoColor = info.groundColor;

/*******************************
 Create components
********************************/
let ballMaterial = new BABYLON.StandardMaterial('ballMaterial');
ballMaterial.diffuseColor = new BABYLON.Color3(0.8,0.4,0.6);
let pongBall = new Ball(new BABYLON.Vector3(0,gameMiddleHeight,0), 1, ballMaterial);


//Ground
const ground = BABYLON.MeshBuilder.CreateGround('Ground', {width: 100, height: 100, subdivisions: 20});
ground.material = groundMaterial;
ground.receiveShadows = true;
shadowGenerator.addShadowCaster(pongBall.mesh);
shadowGenerator.addShadowCaster(leftPaddle.mesh);
shadowGenerator.addShadowCaster(rightPaddle.mesh);

//Ceiling
const ceiling = BABYLON.MeshBuilder.CreateBox("ceiling", {width: 100, depth: 100, height: 2});
ceiling.position = new BABYLON.Vector3(0,gameMiddleHeight * 2);


/*******************************
 Render game
 ********************************/

//ceiling.checkCollisions = true;
//leftPaddle.mesh.checkCollisions = true;
//ground.checkCollisions = true;
//pongBall.mesh.checkCollisions = true;

scene.onBeforeRenderObservable.add(() => {
  if (inputMap["w"]) {
    console.log("Left Paddle Up");
    leftPaddle.moveUp();
  }
  if (inputMap["s"]) {
    console.log("Left Paddle Down");
    leftPaddle.moveDown();
  }
  if (inputMap["ArrowUp"]) {
    console.log("Right Paddle Up");
    rightPaddle.moveUp();
  }
  if (inputMap["ArrowDown"]) {
    console.log("Right Paddle Down");
    rightPaddle.moveDown();
  }
  pongBall.moveUpAndDown();
  pongBall.moveLeftAndRight();
});

function gameLoop(){
  scene.render()
}

engine.runRenderLoop(gameLoop);