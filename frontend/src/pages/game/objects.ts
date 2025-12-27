import * as BABYLON from '@babylonjs/core'
import * as game from './init'
import { dbgLog } from '@/domain/utils';

const ballSpeed = 0.3;
const paddlesSpeed = 0.5;
const paddlesHeight = 3.5;
const leftFaceNormal = new BABYLON.Vector3(-1, 0, 0);
const rightFaceNormal = new BABYLON.Vector3(1, 0, 0);
const bottomFaceNormal = new BABYLON.Vector3(0, -1, 0);
let framesTouching = 0;

export let gameResetting = false;

export let ballLeft: "left" | "right" | null = null;

export function setBallLeft(value: "left" | "right" | null) {
	ballLeft = value;
}

export function gameIsResetting(state: boolean) {
	gameResetting = state;
}

/**
 * Tolerance used to avoid that an intersection is not seen because the two meshes didn't cross the same exact point
 */
const tolerance = 0;

/*******************************
Object Classes
********************************/


/**
 * Object that represents a paddle in the pong game
 */
export class Paddle {
	mesh: BABYLON.Mesh;
	height: number;
	width: number;
	initialPosition: BABYLON.Vector3;
	score: number;

	/**
	 * Creates an instance of the class.
	 * @param name - {string} Name of the mesh
	 * @param position - {BABYLON.Vector3} Position of the center of the paddle
	 * @param width - {number} Width of the paddle
	 * @param height - {number} Height of the paddle
	 * @param depth - {number} Depth of the paddle
	 */
	constructor(name: string, position: BABYLON.Vector3, width: number, height: number, depth: number) {
		this.mesh = BABYLON.MeshBuilder.CreateBox(name, { width: width, height: height, depth: depth }, game.scene);
		this.mesh.position = position;
		this.initialPosition = position.clone();
		this.height = height;
		this.width = width;
		game.shadowGenerator.addShadowCaster(this.mesh);
		const paddleMaterial = new BABYLON.StandardMaterial("paddleMat", game.scene);
		paddleMaterial.diffuseColor = new BABYLON.Color3(1, 0.412, 0.706);
		this.mesh.material = paddleMaterial;
		this.score = 0;
	}

	reset() {
		this.mesh.position = this.initialPosition.clone();
	}

	// Inside your Paddle class

	calculateAngle(hit: BABYLON.PickingInfo): number | null {
		const maxAngle = Math.PI / 3; // 60 degrees

		const relativeY = hit.pickedPoint!.y - this.mesh.position.y;
		const normalizedY = relativeY / (this.height / 2); // Normalize value to between -1 and 1

		// 4. Map the normalizedY to the bounce angle
		const angle = normalizedY * maxAngle;

		// Get the face normal that was hit
		const normal = hit.getNormal(true);

		// Ball hit the RIGHT FACE (of the left paddle)
		if (normal?.equalsWithEpsilon(rightFaceNormal, 0.01)) {
			return angle;
		}

		// Ball hit the LEFT FACE (of the right paddle)
		if (normal?.equalsWithEpsilon(leftFaceNormal, 0.01)) {
			return Math.PI - angle;
		}

		// Ball hit the BOTTOM FACE
		if (normal?.equalsWithEpsilon(bottomFaceNormal, 0.01)) {
			// Bounce straight down
			return null;
		}

		// Ball hit the TOP FACE
		const topFaceNormal = new BABYLON.Vector3(0, 1, 0);
		if (normal?.equalsWithEpsilon(topFaceNormal, 0.01)) {
			// Bounce straight up
			return null;
		}

		// Fallback: just bounce horizontally
		return normal!.x > 0 ? 0 : Math.PI;
	}
	/**
	 * Moves the paddle up if it is not intersecting the ceiling
	 */
	moveUp() {
		if (this.mesh.intersectsMesh(pongBall.mesh, false)) {
			//dbgLog("Paddle didn't move cause it was touching ball!")
		}
		if (!this.mesh.intersectsMesh(ceiling, false) && (!this.mesh.intersectsMesh(pongBall.mesh, false))) {
			this.mesh.position.y += paddlesSpeed;
		} else if (framesTouching > 5 && pongBall.touchingGround()) {
			this.mesh.position.y += paddlesSpeed;
		}
	}

	/**
	 * Moves the paddle down if it is not intersecting the ground
	 */
	moveDown() {
		if (this.mesh.intersectsMesh(pongBall.mesh, false)) {
			//dbgLog("Paddle didn't move cause it was touching ball!")
		}
		if (!this.mesh.intersectsMesh(ground, false) && (!this.mesh.intersectsMesh(pongBall.mesh, false))) {
			this.mesh.position.y -= paddlesSpeed;
		} else if (framesTouching > 5 && pongBall.touchingCeiling()) {
			this.mesh.position.y -= paddlesSpeed;
		}
	}

	moveToPosition(x: number, y: number) {
		this.mesh.position.x = x;
		this.mesh.position.y = y;
	}
}

/**
 * Holds the information of the pong game ball
 */
export class Ball {
	mesh: BABYLON.Mesh;
	vectorX: number;
	vectorY: number;
	diameter: number;
	initialPosition: BABYLON.Vector3;
	lastValidX: number;
	lastValidY: number;
	ray: BABYLON.Ray;
	playerStarting: number;
	targetPosition: BABYLON.Vector3;

	/**
	 * Creates an instance of the class.
	 * @param position - {BABYLON.Vector3}
	 * @param diameter - {number}
	 * @param material - {BABYLON.Material}
	 */
	constructor(position: BABYLON.Vector3, diameter: number, material: BABYLON.Material) {
		this.mesh = BABYLON.MeshBuilder.CreateSphere('pongBall', { diameter: diameter }, game.scene);
		this.mesh.position = position;
		this.initialPosition = position.clone();
		this.targetPosition = position.clone();
		this.mesh.material = material;
		this.vectorX = 1 * ballSpeed;
		this.vectorY = 1 * ballSpeed;
		this.diameter = diameter;
		this.lastValidX = this.initialPosition.x;
		this.lastValidY = this.initialPosition.y;
		this.ray = new BABYLON.Ray(this.mesh.position, rightFaceNormal, 10);
		this.playerStarting = 1;

		game.shadowGenerator.addShadowCaster(this.mesh);
	}

	reset() {
		this.mesh.position = this.initialPosition.clone();
		this.playerStarting = -this.playerStarting;
		this.vectorX = 1 * ballSpeed * this.playerStarting;
		this.vectorY = 1 * ballSpeed;
	}

	touchingCeiling() { return pongBall.mesh.intersectsMesh(ceiling, false) }
	touchingGround() { return pongBall.mesh.intersectsMesh(ground, false) }

	/**
	 * Controls the movement of the ball, detecting intersections and calling calculateAngle() to define next movement of the ball
	 */
	move() {
		this.ray.origin = new BABYLON.Vector3(this.lastValidX, this.lastValidY, this.mesh.position.z);
		this.ray.direction = new BABYLON.Vector3(this.vectorX, this.vectorY, 0).normalize();
		let hit: BABYLON.PickingInfo | null = null;
		let paddle: Paddle | null = null;

		if (this.mesh.intersectsMesh(leftPaddle.mesh, false)) {
			paddle = leftPaddle;
			hit = this.ray.intersectsMesh(leftPaddle.mesh);
		}
		else if (this.mesh.intersectsMesh(rightPaddle.mesh, false)) {
			paddle = rightPaddle;
			hit = this.ray.intersectsMesh(rightPaddle.mesh);
		}

		if (paddle && hit && hit.hit) {
			//dbgLog("We got a good hit on coordinates: ", hit.pickedPoint!.x, ",", hit.pickedPoint!.y)
			// 2. Calculate the NEW angle based on the hit
			let angle = paddle.calculateAngle(hit);
			framesTouching++;
			if (!angle) {
				this.vectorY = -this.vectorY;
			} else {
				this.vectorX = Math.cos(angle) * ballSpeed;
				this.vectorY = Math.sin(angle) * ballSpeed;
			}
			//dbgLog("Ball now going on direction: ", this.vectorX, ",", this.vectorY);
		} else {
			// Not touching any paddle
			this.lastValidX = this.mesh.position.x;
			this.lastValidY = this.mesh.position.y;
			framesTouching = 0;
		}

		if (pongBall.touchingGround()) {
			this.vectorY = Math.abs(this.vectorY);
		} else if (pongBall.touchingCeiling()) {
			this.vectorY = -Math.abs(this.vectorY);
		}
		this.mesh.position.x = this.lastValidX;
		this.mesh.position.y = this.lastValidY;
		this.mesh.position.y += this.vectorY;
		this.mesh.position.x += this.vectorX;
		// dbgLog("Ball is now in position: ", this.mesh.position.x, ",", this.mesh.position.y)
	}

	outOfScreen(): [boolean, string] {
		if (this.mesh.position.x < -16)
			return [true, 'Left']
		if (Math.abs(this.mesh.position.x) > 16)
			return [true, 'Right'];
		return [false, ''];
	}
	moveToPosition(x: number, y: number) {
		this.targetPosition.x = x;
		this.targetPosition.y = y;
	}

	interpolate(lerpFactor: number) {
		// Interpolate if the ball hasn't reached the target
		if (!this.mesh.position.equals(this.targetPosition)) {
			// BABYLON.Vector3.Lerp smoothly moves the position towards the target
			this.mesh.position = BABYLON.Vector3.Lerp(this.mesh.position, this.targetPosition, lerpFactor);
		}
	}
}

/*******************************
Create materials
********************************/

export let floorMaterial: BABYLON.StandardMaterial;
export let ceilingMaterial: BABYLON.StandardMaterial;
export let wallMaterial: BABYLON.StandardMaterial;
export let leftPaddle: Paddle;
export let rightPaddle: Paddle;
export let pongBall: Ball;
export let ceiling: BABYLON.Mesh;
let ground: BABYLON.Mesh;
//tilesMaterial.emissiveTexture = tilesTexture;


export function reset() {
	//pongBall.reset();
	//rightPaddle.reset();
	//leftPaddle.reset();

}

export function initObjects() {
	gameResetting = false;

	const ballMaterial = new BABYLON.StandardMaterial('ballMaterial', game.scene);
	ballMaterial.diffuseColor = new BABYLON.Color3(0.8, 0.4, 0.6);

	floorMaterial = new BABYLON.StandardMaterial('floorMaterial', game.scene);
	const floorTex = game.tilesFloor;
	floorTex.uScale = game.info.amountOfTiles;
	floorTex.vScale = game.info.amountOfTiles;
	floorMaterial.diffuseTexture = floorTex;

	ceilingMaterial = new BABYLON.StandardMaterial('ceilingMaterial', game.scene);
	const ceilingTex = game.tilesCeiling;
	ceilingTex.uScale = game.info.amountOfTiles;
	ceilingTex.vScale = game.info.amountOfTiles;
	ceilingMaterial.diffuseTexture = ceilingTex;

	wallMaterial = new BABYLON.StandardMaterial('wallMaterial', game.scene);
	const wallTex = game.tilesWall;
	wallTex.uScale = game.info.amountOfTiles;
	wallTex.vScale = game.info.amountOfTiles;
	wallMaterial.diffuseTexture = wallTex;

	leftPaddle = new Paddle("leftPaddle", new BABYLON.Vector3(-14, game.middleHeight, 0), 0.5, paddlesHeight, 1);
	rightPaddle = new Paddle("rightPaddle", new BABYLON.Vector3(14, game.middleHeight, 0), 0.5, paddlesHeight, 1);

	pongBall = new Ball(new BABYLON.Vector3(0, game.middleHeight, 0), 1, ballMaterial);

	ground = BABYLON.MeshBuilder.CreateGround('Ground', { width: 100, height: 100 }, game.scene);
	ground.material = floorMaterial;
	ground.receiveShadows = true;

	ceiling = BABYLON.MeshBuilder.CreateBox("ceiling", { width: 100, depth: 100, height: 2 }, game.scene);
	ceiling.position = new BABYLON.Vector3(0, game.middleHeight * 2, 0);
	ceiling.material = ceilingMaterial;

	const backWall = BABYLON.MeshBuilder.CreateBox("BackWall", { width: 100, depth: 1, height: 100 }, game.scene);
	backWall.position = new BABYLON.Vector3(0, game.middleHeight, 20);
	backWall.material = wallMaterial;
}

