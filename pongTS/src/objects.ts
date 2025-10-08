import * as BABYLON from '@babylonjs/core'
import * as game from './init.js'

const ballSpeed = 0.4;
const paddlesSpeed = 0.3;

/**
 * Tolerance used to avoid that an intersection is not seen because the two meshes didn't cross the same exact point
 */
const tolerance = 0.1;

/*******************************
Object Classes
********************************/

/**
 * Object that represents a paddle in the pong game
 */
export class Paddle{
  mesh: BABYLON.Mesh;
  height: number;
  width: number;

/**
 * Creates an instance of the class.
 * @param name - {string} Name of the mesh
 * @param position - {BABYLON.Vector3} Position of the center of the paddle
 * @param width - {number} Width of the paddle
 * @param height - {number} Height of the paddle
 * @param depth - {number} Depth of the paddle
 */  
  constructor(name: string, position: BABYLON.Vector3, width: number, height: number, depth:number){
    this.mesh = BABYLON.MeshBuilder.CreateBox(name, {width: width, height: height, depth: depth});
    this.mesh.position = position;
    this.height = height;
    this.width = width;
    game.shadowGenerator.addShadowCaster(this.mesh);
  }

/**
 * Calculates the angle of the ball based on where in the paddle the ball hit
 * @param hit - {BABYLON.PickingInfo} Information from the raycasting performed in move()
 * @returns Angle that the ball should bounce in, in radians
 */  
  calculateAngle(hit: BABYLON.PickingInfo): number{

    let left = this.mesh.position.x - this.width / 2;
    let right = this.mesh.position.x + this.width / 2;
    let top = this.mesh.position.y + this.height / 2;
    let bottom = this.mesh.position.y - this.height / 2;

    let distanceFromLeft = Math.abs(hit.pickedPoint!.x - left);
    let distanceFromRight = Math.abs(hit.pickedPoint!.x - right);
    let distanceFromBottom = Math.abs(hit.pickedPoint!.y - bottom);

    let angleTopLeft = (3 * Math.PI) / 4;
    let angleBottomLeft = (5 * Math.PI) / 4;
    let angleBottomRight = (7 * Math.PI) / 4;
    let maxAngle = Math.PI / 2;

    //Left and right faces angle
    let angle = ((maxAngle) * distanceFromBottom) / this.height;

    //Left Face
    if (distanceFromLeft < tolerance){
      return (angleBottomLeft - angle);
    }

    //Right Face
    if (distanceFromRight < tolerance){
      return (angleBottomRight + angle);
    }

    //Bottom and top faces angle
    angle = ((maxAngle) * distanceFromLeft) / this.width;

    //Bottom Face
    if (distanceFromBottom < tolerance){
      return (angleBottomLeft + angle);
    }

    //Top Face
    return angleTopLeft - angle;
  }

/**
 * Moves the paddle up if it is not intersecting the ceiling
 */  
  moveUp(){
    if(!this.mesh.intersectsMesh(ceiling, false) && !this.mesh.intersectsMesh(pongBall.mesh, false)){
      this.mesh.position.y += paddlesSpeed;
    }
  }

/**
 * Moves the paddle down if it is not intersecting the ground
 */ 
  moveDown(){
    if(!this.mesh.intersectsMesh(ground, false) && !this.mesh.intersectsMesh(pongBall.mesh, false)){
        this.mesh.position.y -= paddlesSpeed;
    }  
  }
}

/**
 * Holds the information of the pong game ball
 */
export class Ball{
  mesh: BABYLON.Mesh;
  vectorX: number;
  vectorY: number;
  diameter: number;
  lastCollisionTime: number = 0;

/**
 * Creates an instance of the class.
 * @param position - {BABYLON.Vector3}
 * @param diameter - {number}
 * @param material - {BABYLON.Material}
 */  
  constructor(position: BABYLON.Vector3, diameter: number, material: BABYLON.Material){
    this.mesh = BABYLON.MeshBuilder.CreateSphere('pongBall', {diameter: diameter});
    this.mesh.position = position;
    this.mesh.material = material;
    this.vectorX = 1 * ballSpeed;
    this.vectorY = 1 * ballSpeed;
    this.diameter = diameter;
    game.shadowGenerator.addShadowCaster(this.mesh);
  }

/**
 * Controls the movement of the ball, detecting intersections and calling calculateAngle() to define next movement of the ball
 */  
  move(){

    if(this.mesh.intersectsMesh(leftPaddle.mesh, false)){
        this.lastCollisionTime = Date.now();
        const direction = this.mesh.position.subtract(leftPaddle.mesh.position).normalize(); //Find the vector from the ball to the left paddle
        const ray = new BABYLON.Ray(leftPaddle.mesh.position, direction, 10);        
        const hit = ray.intersectsMesh(pongBall.mesh, false);
        if (hit.hit){
            let angle = leftPaddle.calculateAngle(hit)
            this.vectorX = Math.cos(angle) * ballSpeed;
            this.vectorY = Math.sin(angle) * ballSpeed;
        }
    }
    else if (this.mesh.intersectsMesh(rightPaddle.mesh, false)){
        const direction = this.mesh.position.subtract(rightPaddle.mesh.position).normalize(); //Find the vector from the ball to the left paddle
        const ray = new BABYLON.Ray(rightPaddle.mesh.position, direction, 10);  
        const hit = ray.intersectsMesh(pongBall.mesh, false);
        if (hit.hit){
            let angle = rightPaddle.calculateAngle(hit);
            this.vectorX = Math.cos(angle) * ballSpeed;
            this.vectorY = Math.sin(angle) * ballSpeed;
        }
    }
    
    if(pongBall.mesh.intersectsMesh(ground, false)){
      this.vectorY = Math.abs(this.vectorY);
    } else if(pongBall.mesh.intersectsMesh(ceiling, false)){
      this.vectorY = -Math.abs(this.vectorY);
    }
    this.mesh.position.y += this.vectorY;
    this.mesh.position.x += this.vectorX;

  }
}

/*******************************
Create main objects
********************************/

export let leftPaddle = new Paddle("leftPaddle", new BABYLON.Vector3(-16,1.5,0), 4, 3, 1)
export let rightPaddle = new Paddle("rightPaddle", new BABYLON.Vector3(16,1.5,0), 4, 3, 1)
let ballMaterial = new BABYLON.StandardMaterial('ballMaterial');
ballMaterial.diffuseColor = new BABYLON.Color3(0.8,0.4,0.6);
export let pongBall = new Ball(new BABYLON.Vector3(0,game.middleHeight,0), 1, ballMaterial);
const groundMaterial = new BABYLON.PBRMaterial('groundMaterial');
groundMaterial.metallic = 0.6;  // Non-metallic
groundMaterial.roughness = 0.2; // Somewhat rough surface
groundMaterial.albedoColor = game.info.groundColor;
const ground = BABYLON.MeshBuilder.CreateGround('Ground', {width: 100, height: 100, subdivisions: 20});
ground.material = groundMaterial;
ground.receiveShadows = true;
export const ceiling = BABYLON.MeshBuilder.CreateBox("ceiling", {width: 100, depth: 100, height: 2});
ceiling.position = new BABYLON.Vector3(0, game.middleHeight * 2, 0);
