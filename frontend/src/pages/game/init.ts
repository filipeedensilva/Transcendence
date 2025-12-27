import * as BABYLON from '@babylonjs/core'
import * as client from './handleServerMessages'
import { initObjects } from './objects';

export let engine: BABYLON.Engine;
export let scene: BABYLON.Scene;
export const middleHeight = 8;
export let shadowGenerator: BABYLON.ShadowGenerator;
export let tilesFloor: BABYLON.Texture;
export let tilesCeiling: BABYLON.Texture;
export let tilesWall: BABYLON.Texture;
export let socket: WebSocket;

let ambientLight: BABYLON.HemisphericLight
let centerPointLight: BABYLON.PointLight
let leftPointLight: BABYLON.PointLight
let rightPointLight: BABYLON.PointLight

/*******************************
Initialize game information
********************************/
export let info = {
  cameraPosition: new BABYLON.Vector3(0, middleHeight, -20),
  lightPosition: new BABYLON.Vector3(0, middleHeight * 2 - 2, 0),
  lightPositionLeft: new BABYLON.Vector3(-10, middleHeight * 2 - 2, 0),
  lightPositionRight: new BABYLON.Vector3(10, middleHeight * 2 - 2, 0),
  cameraTarget: new BABYLON.Vector3(0, middleHeight, 0),
  floorTileURL: '../../../public/floor.png',
  ceilingTileURL: '../../../public/ceiling.png',
  wallTileURL: '../../../public/wall.png',
  amountOfTiles: 20,
};

export function initGame(canvas: HTMLCanvasElement, lobbyCode: string) {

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

	tilesFloor = new BABYLON.Texture(new URL(info.floorTileURL, import.meta.url).href, scene);
	tilesCeiling = new BABYLON.Texture(new URL(info.ceilingTileURL, import.meta.url).href, scene);
	tilesWall = new BABYLON.Texture(new URL(info.wallTileURL, import.meta.url).href, scene);

	/*******************************
	Setup game space
	********************************/
	//Light Settings

	// This simulates ambient bounce light from the ceiling (skyColor) and floor (groundColor)
	ambientLight = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene);
	ambientLight.intensity = 0.2; // Keep this LOW!
	ambientLight.specular = BABYLON.Color3.Black(); // Warehouses are rarely shiny

	centerPointLight = new BABYLON.PointLight("centerPointLight", info.lightPosition, scene);
	centerPointLight.range = 50;
	leftPointLight = new BABYLON.PointLight("leftPointLight", info.lightPositionLeft, scene);
	leftPointLight.range = 20;
	rightPointLight = new BABYLON.PointLight("rightPointLight", info.lightPositionRight, scene);
	rightPointLight.range = 20;

	//Shadow Settings
	shadowGenerator = new BABYLON.ShadowGenerator(1024, centerPointLight);

	//Camera Settings
	const camera = new BABYLON.UniversalCamera('FPSCamera', info.cameraPosition, scene);
	camera.setTarget(info.cameraTarget);

	//Collision Settings
	scene.collisionsEnabled = true;


	//Create the Glow Layer
	const glowLayer = new BABYLON.GlowLayer("glow", scene);
	glowLayer.intensity = 0.4;

	initObjects();
}

export function dimLights(dim: boolean): boolean {
	if (dim === true) {
		ambientLight.intensity -= 0.03;
		centerPointLight.intensity -= 0.03;
		leftPointLight.intensity -= 0.03;
		rightPointLight.intensity -= 0.03;
		if (centerPointLight.intensity <= 0)
			return true;
		return false;
	}
	else {
		ambientLight.intensity = 0.2;
		centerPointLight.intensity = 1;
		leftPointLight.intensity = 1;
		rightPointLight.intensity = 1;
	}
	return true;
}

export function setSocket(gameSocket: WebSocket){
	socket = gameSocket;
}
