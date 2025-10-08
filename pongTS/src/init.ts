import * as BABYLON from '@babylonjs/core'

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

export const canvas = draw_canvas();
export const engine = new BABYLON.Engine(canvas, true);
function createScene(): BABYLON.Scene{
  return new BABYLON.Scene(engine);
}
export const scene = createScene(); //If there is only one scene, we don't have to specify it in the functions

/*******************************
 Initialize game information
********************************/
export const middleHeight = 8;
export let info = {
  cameraPosition: new BABYLON.Vector3(0,middleHeight,-20),
  groundColor: new BABYLON.Color3(0.1,0.1,0.1),
  lightDirection: new BABYLON.Vector3(0, -1, 0.5).normalize(),
  lightPosition: new BABYLON.Vector3(0, 10, -5),
  cameraTarget: new BABYLON.Vector3(0,middleHeight,0)
}

/*******************************
 Setup game space
********************************/
//Light Settings
const light = new BABYLON.PointLight("mainLight", info.lightPosition);

//Shadow Settings
export const shadowGenerator = new BABYLON.ShadowGenerator(4096, light);
shadowGenerator.useBlurExponentialShadowMap = true;
shadowGenerator.blurKernel = 32;

//Camera Settings
const camera = new BABYLON.UniversalCamera('FPSCamera', info.cameraPosition, scene);
camera.setTarget(info.cameraTarget);

//Collision Settings
scene.collisionsEnabled = true;