import * as BABYLON from '@babylonjs/core'
import * as game from './init'

const MIDDLEHEIGHT = 8;
const PADDLEWIDTH = 0.5;
const PADDLEHEIGHT = 3.5;
const CEILING_BOTTOM_Y = 15;
const BALL_RADIUS = 0.5;
const PADDLESSPEED = 0.1;
const SCREENLIMIT = 16;

export let gameResetting = false;

// Helpers
function clamp(val: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, val));
}

export function gameIsResetting(state: boolean) {
    gameResetting = state;
}

export class Paddle {
    mesh: BABYLON.Mesh;

    x: number;
    y: number;
    width = PADDLEWIDTH;
    height = PADDLEHEIGHT;
    score = 0;
    initialX: number;
    initialY: number;

    constructor(name: string, x: number, y: number) {
        this.x = x;
        this.y = y;
        this.initialX = x;
        this.initialY = y;

        this.mesh = BABYLON.MeshBuilder.CreateBox(name, { width: this.width, height: this.height, depth: 1 }, game.scene);
        this.mesh.position = new BABYLON.Vector3(this.x, this.y, 0);

        game.shadowGenerator.addShadowCaster(this.mesh);
        const paddleMaterial = new BABYLON.StandardMaterial("paddleMat", game.scene);
        paddleMaterial.diffuseColor = new BABYLON.Color3(1, 0.412, 0.706);
        this.mesh.material = paddleMaterial;
    }

    reset() {
        this.y = this.initialY;
        this.updateMesh();
    }

    updateMesh() {
        this.mesh.position.y = this.y;
    }

    isTouchingCeiling(): boolean {
        const paddleTop = this.y + PADDLEHEIGHT / 2;
        return paddleTop >= CEILING_BOTTOM_Y;
    }

    isTouchingGround(): boolean {
        const paddleBottom = this.y - PADDLEHEIGHT / 2;
        return paddleBottom <= 0;
    }

    moveUp() {
        if (!this.isTouchingCeiling()) {
            this.y += PADDLESSPEED;
            this.updateMesh();
        }
    }

    moveDown() {
        if (!this.isTouchingGround()) {
            this.y -= PADDLESSPEED;
            this.updateMesh();
        }
    }

    getBallPaddleIntersection(ball: Ball): { x: number, y: number } | null {
        const closestX = clamp(ball.x, this.x - PADDLEWIDTH / 2, this.x + PADDLEWIDTH / 2);
        const closestY = clamp(ball.y, this.y - PADDLEHEIGHT / 2, this.y + PADDLEHEIGHT / 2);

        const distanceX = ball.x - closestX;
        const distanceY = ball.y - closestY;
        const distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);

        if (distanceSquared <= (BALL_RADIUS * BALL_RADIUS)) {
            return { x: closestX, y: closestY };
        }
        return null;
    }

    calculateAngle(intersection: { x: number, y: number }): number {
        const dx = intersection.x - this.x;
        const dy = intersection.y - this.y;
        let angle = Math.atan2(dy, dx);

        if (angle >= Math.PI / 4 && angle <= Math.PI / 2) angle = Math.PI / 4;
        else if (angle >= Math.PI / 2 && angle <= (3 * Math.PI) / 4) angle = (3 * Math.PI) / 4;
        else if (angle >= (-3 * Math.PI) / 4 && angle <= (-Math.PI) / 2) angle = (-3 * Math.PI) / 4;
        else if (angle >= (-Math.PI) / 2 && angle <= (-Math.PI) / 4) angle = -Math.PI / 4;

        return angle;
    }
}

export class Ball {
    mesh: BABYLON.Mesh;

    x: number;
    y: number;
    radius = BALL_RADIUS;
    directionOfMovement = 1; // 1 = right, -1 = left
    vectorX: number;
    vectorY: number;
    speed: number;

    constructor(y: number, ballSpeed: number) {
        this.x = 0;
        this.y = y;
        this.speed = ballSpeed;
        this.vectorX = ballSpeed;
        this.vectorY = ballSpeed;

        // Visual
        let ballMaterial = new BABYLON.StandardMaterial('ballMaterial', game.scene);
        ballMaterial.diffuseColor = new BABYLON.Color3(0.8, 0.4, 0.6);
        this.mesh = BABYLON.MeshBuilder.CreateSphere('pongBall', { diameter: this.radius * 2 }, game.scene);
        this.mesh.position = new BABYLON.Vector3(this.x, this.y, 0);
        this.mesh.material = ballMaterial;
        game.shadowGenerator.addShadowCaster(this.mesh);
    }

    reset() {
        this.x = 0;
        this.y = MIDDLEHEIGHT;
        this.directionOfMovement = -this.directionOfMovement;
        this.vectorX = this.directionOfMovement * this.speed;
        this.vectorY = this.speed;
        this.updateMesh();
    }

    updateMesh() {
        this.mesh.position.x = this.x;
        this.mesh.position.y = this.y;
    }

    isTouchingCeiling(): boolean {
        return (this.y + this.radius) >= CEILING_BOTTOM_Y;
    }

    isTouchingGround(): boolean {
        return (this.y - this.radius / 2) <= 0;
    }

    move(): "right" | "left" | null {
        this.x += this.vectorX;
        this.y += this.vectorY;

        if (this.isTouchingCeiling() || this.isTouchingGround()) {
            this.vectorY = -this.vectorY;
        }

        let intersection = leftPaddle.getBallPaddleIntersection(this);
        if (intersection) {
            this.x -= this.vectorX;
            this.y -= this.vectorY;
            let angle = leftPaddle.calculateAngle(intersection);
            this.vectorX = Math.cos(angle) * this.speed;
            this.vectorY = Math.sin(angle) * this.speed;
        } else {
            intersection = rightPaddle.getBallPaddleIntersection(this);
            if (intersection) {
                this.x -= this.vectorX;
                this.y -= this.vectorY;
                let angle = rightPaddle.calculateAngle(intersection);
                this.vectorX = Math.cos(angle) * this.speed;
                this.vectorY = Math.sin(angle) * this.speed;
            }
        }


        this.x += this.vectorX;
        this.y += this.vectorY;

        this.updateMesh();

        if (this.x > SCREENLIMIT) return "right";
        if (this.x < -SCREENLIMIT) return "left";

        return null;
    }
}

export let leftPaddle: Paddle;
export let rightPaddle: Paddle;
export let pongBall: Ball;
export let ceiling: BABYLON.Mesh;
let ground: BABYLON.Mesh;
export let floorMaterial: BABYLON.StandardMaterial;
export let ceilingMaterial: BABYLON.StandardMaterial;
export let wallMaterial: BABYLON.StandardMaterial;

export function reset() {
    pongBall.reset();
    leftPaddle.reset();
    rightPaddle.reset();
}

export function initObjects(difficulty: string) {
    gameResetting = false;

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

    leftPaddle = new Paddle("leftPaddle", -14, MIDDLEHEIGHT);
    rightPaddle = new Paddle("rightPaddle", 14, MIDDLEHEIGHT);

    let ballSpeed = 0.09;
    if (difficulty === 'easy') ballSpeed = 0.06;
    else if (difficulty === 'hard') ballSpeed = 0.12;

    pongBall = new Ball(MIDDLEHEIGHT, ballSpeed);

    ground = BABYLON.MeshBuilder.CreateGround('Ground', { width: 100, height: 100 }, game.scene);
    ground.material = floorMaterial;
    ground.receiveShadows = true;

    ceiling = BABYLON.MeshBuilder.CreateBox("ceiling", { width: 100, depth: 100, height: 2 }, game.scene);
    ceiling.position = new BABYLON.Vector3(0, MIDDLEHEIGHT * 2, 0);
    ceiling.material = ceilingMaterial;

    const backWall = BABYLON.MeshBuilder.CreateBox("BackWall", { width: 100, depth: 1, height: 100 }, game.scene);
    backWall.position = new BABYLON.Vector3(0, MIDDLEHEIGHT, 20);
    backWall.material = wallMaterial;
}
