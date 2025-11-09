import * as BABYLON from '@babylonjs/core'

export let engine: BABYLON.Engine;
export let scene: BABYLON.Scene;
export const middleHeight = 8;
export let light: BABYLON.PointLight;
export let leftLight: BABYLON.PointLight;
export let rightLight: BABYLON.PointLight;
export let shadowGenerator: BABYLON.ShadowGenerator;
export let tiles: BABYLON.Texture;

/*******************************
Initialize game information
********************************/
export let info = {
  cameraPosition: new BABYLON.Vector3(0,middleHeight,-20),
  lightPosition: new BABYLON.Vector3(0, middleHeight * 2 - 2, 0),
  lightPositionLeft: new BABYLON.Vector3(-10, middleHeight * 2 - 2, 0),
  lightPositionRight: new BABYLON.Vector3(10, middleHeight * 2 - 2, 0),
  cameraTarget: new BABYLON.Vector3(0,middleHeight,0),
  tileURL: '../public/tile4.png',
  amountOfTiles: 20
}

export function initGame(canvas: HTMLCanvasElement){
  /*******************************
   Initialize BABYLON Engine and Scene
  ********************************/

  engine = new BABYLON.Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true });
  scene = new BABYLON.Scene(engine);
  // This loads a neutral black & white studio environment
  const hdrTexture = BABYLON.CubeTexture.CreateFromPrefilteredData(
      "https://assets.babylonjs.com/environments/studio.env", 
      scene
  );
  scene.environmentTexture = hdrTexture;
  scene.environmentIntensity = 0.1;
  scene.clearColor.r = 1;
  scene.clearColor.g = 1;
  scene.clearColor.b = 1;

  tiles =  new BABYLON.Texture(new URL(info.tileURL, import.meta.url).href, scene);
  

  /*******************************
  Setup game space
  ********************************/
  //Light Settings
  light = new BABYLON.PointLight("mainLight", info.lightPosition, scene);
  light.range = 50;
  leftLight = new BABYLON.PointLight("leftLight", info.lightPositionLeft, scene);
  leftLight.range = 20;
  rightLight = new BABYLON.PointLight("rightLight", info.lightPositionRight, scene);
  rightLight.range = 20;

  //Shadow Settings
  shadowGenerator = new BABYLON.ShadowGenerator(1024, light);
  shadowGenerator.usePoissonSampling = true;
  shadowGenerator.blurKernel = 32;

  //Camera Settings
  const camera = new BABYLON.UniversalCamera('FPSCamera', info.cameraPosition, scene);
  camera.setTarget(info.cameraTarget);

  //Collision Settings
  scene.collisionsEnabled = true;


  //Create the Glow Layer
  const glowLayer = new BABYLON.GlowLayer("glow", scene);
  glowLayer.intensity = 0.4;
}
