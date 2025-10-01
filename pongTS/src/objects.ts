import * as BABYLON from '@babylonjs/core'
import * as game from './init.js'


const ballSpeed = 0.35;
const paddlesSpeed = 0.3;

/*******************************
Object Classes
********************************/

export class Paddle{
  mesh: BABYLON.Mesh;
  height: number;
  width: number;
  constructor(name: string, position: BABYLON.Vector3, width: number, height: number, depth:number){
    this.mesh = BABYLON.MeshBuilder.CreateBox(name, {width: width, height: height, depth: depth});
    this.mesh.position = position;
    this.height = height;
    this.width = width;
}

  calculateAngleLeftPaddle(hit: BABYLON.PickingInfo): number{
    let tolerance = 0.1;
    if(hit.pickedPoint!.x - this.mesh.position.x + this.width/2 < tolerance || hit.pickedPoint!.x - (this.mesh.position.x - this.width/2) < tolerance){
      let distanceFromGround = this.mesh.position.y - this.height/2;
      let placeHit = hit.pickedPoint!.y - distanceFromGround;
      let angleProportion = Math.PI/2 * placeHit / this.height;
      if (Math.round(hit.pickedPoint!.x) - (this.mesh.position.x + this.width/2) < tolerance){
        return -Math.PI/4 + angleProportion;
      }
      else if(hit.pickedPoint!.x - (this.mesh.position.x - this.width/2) < tolerance){
        return - 3 * Math.PI/4 - angleProportion;      
      }
    }
    else {
       let distanceFromSide = this.mesh.position.x - this.width/2;
       let placeHit = hit.pickedPoint!.x - distanceFromSide;
       let angleProportion = Math.PI/2 * placeHit /this.width;
       if (hit.pickedPoint!.y - (this.mesh.position.y + this.height/2) < tolerance){
        return 3 * Math.PI / 4 - angleProportion;
      }
      else if (hit.pickedPoint!.y - (this.mesh.position.y - this.height/2) < tolerance){
        return - 3 * Math.PI/4 + angleProportion;      
      }

    }
    
    return 0;
  }

  calculateAngleRightPaddle(hit: BABYLON.PickingInfo): number{
        let distanceFromGround = this.mesh.position.y - this.height/2;
        let placeHit = hit.pickedPoint!.y - distanceFromGround;
        let angleProportion = Math.PI/2 * placeHit / this.height;
        return Math.PI - (-Math.PI/4 + angleProportion);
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

export class Ball{
  mesh: BABYLON.Mesh;
  vectorX: number;
  vectorY: number;

  constructor(position: BABYLON.Vector3, diameter: number, material: BABYLON.Material){
    this.mesh = BABYLON.MeshBuilder.CreateSphere('pongBall', {diameter: diameter});
    this.mesh.position = position;
    this.mesh.material = material;
    this.vectorX = 1 * ballSpeed;
    this.vectorY = 1 * ballSpeed;
  }

  moveLeftAndRight(){
    if(this.mesh.intersectsMesh(leftPaddle.mesh, false)){
        const direction = leftPaddle.mesh.position.subtract(this.mesh.position).normalize();
        const ray = new BABYLON.Ray(this.mesh.position, direction, 10);        
        const hit = ray.intersectsMesh(leftPaddle.mesh, false);
        if (hit.hit){
            console.log("Left paddle hit logged in: ", hit.pickedPoint?.x, hit.pickedPoint?.y)
            let angle = leftPaddle.calculateAngleLeftPaddle(hit)
            this.vectorX = Math.cos(angle) * ballSpeed;
            this.vectorY = Math.sin(angle) * ballSpeed;
        }
    }
    else if (this.mesh.intersectsMesh(rightPaddle.mesh, false)){
        const direction = rightPaddle.mesh.position.subtract(this.mesh.position).normalize();
        const ray = new BABYLON.Ray(this.mesh.position, direction, 10);  
        const hit = ray.intersectsMesh(rightPaddle.mesh, false);
        if (hit.hit){
            console.log("Right paddle hit logged in: ", hit.pickedPoint?.x, hit.pickedPoint?.y)
            let angle = rightPaddle.calculateAngleRightPaddle(hit);
            this.vectorX = Math.cos(angle) * ballSpeed;
            this.vectorY = Math.sin(angle) * ballSpeed;
        }
    }
    
    this.mesh.position.x += this.vectorX;

  }

  moveUpAndDown(){
    if(pongBall.mesh.intersectsMesh(ground, false)){
      this.vectorY = Math.abs(this.vectorY);
    } else if(pongBall.mesh.intersectsMesh(ceiling, false)){
      this.vectorY = -Math.abs(this.vectorY);
    }
    this.mesh.position.y += this.vectorY;
  }
}

/*******************************
Create main objects
********************************/

export let leftPaddle = new Paddle("leftPaddle", new BABYLON.Vector3(-15,1.5,0), 4, 3, 1)
export let rightPaddle = new Paddle("rightPaddle", new BABYLON.Vector3(15,1.5,0), 4, 3, 1)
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
ceiling.position = new BABYLON.Vector3(0,game.middleHeight * 2);
