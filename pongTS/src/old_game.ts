//In TypeScript, double and single quotes behave the same. The convention is mostly single quotes.

interface Paddle{
    x: number, //Top left point
    y: number, //Top left point
    width: number,
    height: number,
}


//Game Settings
let paddles_speed = 8;
let paddle_colour = 'black';
let ball_speed = 2;
let ball_colour = 'purple';
let background_colour = 'pink';
let paddles_margin = 0.006;

//Key events
let arrowDown_pressed = false;
let arrowUp_pressed = false;
let w_pressed = false;
let s_pressed = false;

/**
 * Draws the canvas.
 * Finds the canvas element in the HTML and gets the 2d drawing context from it, drawing the canvas with the correct
 * resolution according to the CSS measurements.
 * @returns The HTML canvas element and the 2d rendering context
 */
function draw_canvas(): {canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D}{
    const canvas = document.getElementById('canvas') as HTMLCanvasElement | null;
    if (!canvas) throw new Error("No canvas found");

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No 2d context found");

    //Get information about the actual size of the canvas in the viewpoint (defined in the CSS)
    const canvasRect = canvas.getBoundingClientRect();
    console.log(canvasRect.width, canvasRect.height);

    // Make internal resolution match the size of the canvas in the screen
    canvas.width = canvasRect.width;
    canvas.height = canvasRect.height;

    return {canvas, ctx};

}

/**
 * Draws the Pong ball
 *
 * @param x Placement of the ball in the x-axis, relative to the canvas start
 * @param y Placement of the ball in the y-axis, relative to the canvas start
 * @param radius Radius of the ball
 * @param ctx Canvas rendering context
*/
function draw_ball(x: number, y: number, radius: number, ctx: CanvasRenderingContext2D){
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2, true); // Outer circle
    ctx.fillStyle = ball_colour;
    ctx.fill();
}

/**
 * Draws a playing on the screen
 * @param x Starting position of the paddle relatively to the canvas on the x-axis
 * @param y Starting position of the paddle relatively to the canvas on the y-axis
 * @param w Paddle width
 * @param h Paddle heigth
 * @param ctx 2d Canvas Rendering Context
 */
function draw_paddle(p: Paddle, ctx: CanvasRenderingContext2D){
    ctx.beginPath();
    ctx.rect(p.x,p.y,p.width,p.height);
    ctx.fillStyle = paddle_colour;
    ctx.fill();
}

//TO_DO
function paddle_wall(p: Paddle):{upper_bound: number, lower_bound: number}{
    return {upper_bound: 0, lower_bound: 0}
}

// 1. Draw the canvas
const {canvas, ctx} = draw_canvas();

// 2. Define the starting positions of everything
let left_paddle: Paddle = {x: canvas.width * paddles_margin, y: canvas.height * 0.02, width: canvas.width * 0.03, height: canvas.height * 0.2};
let right_paddle: Paddle = {x: canvas.width - canvas.width * paddles_margin - canvas.width * 0.03, y: canvas.height * 0.02, width: canvas.width * 0.03, height: canvas.height * 0.2};

let ball = {
    x: canvas.width * 0.05,
    y: canvas.height * 0.065,
    radius: canvas.width * 0.02,
    h_multiplier: 1, //If it is 1, the ball is moving to the right. If it is -1, the ball is moving to the left
    v_multiplier: 1 //If it is 1, the ball is moving down. If it is -1, the ball is moving up.
};

// 4. Main game loop
function gameLoop(){
    // Keyboard handling
    if (arrowDown_pressed){
            right_paddle.y += paddles_speed;
    }
    if (arrowUp_pressed){
            right_paddle.y -= paddles_speed;
    }
    right_paddle.y = Math.max(0, Math.min(right_paddle.y, canvas.height - right_paddle.height));

    if (s_pressed){
            left_paddle.y += paddles_speed;
    }
    if (w_pressed){
            left_paddle.y -= paddles_speed;
    }
    left_paddle.y = Math.max(0, Math.min(left_paddle.y, canvas.height - left_paddle.height));

    // Clear canvas and redraw everything
    ctx.clearRect(0,0,canvas.width, canvas.height);
    ctx.fillStyle = background_colour;
    ctx.fill();
    draw_ball(ball.x, ball.y, ball.radius, ctx);
    draw_paddle(left_paddle, ctx);
    draw_paddle(right_paddle, ctx);

    //Ball moving at a constant speed without crossing the walls of the game
    if(ball.x + ball.radius >= canvas.width)
        ball.h_multiplier = -1;
    else if (ball.x - ball.radius <= 0)
        ball.h_multiplier = 1

    if(ball.y + ball.radius >= canvas.height)
        ball.v_multiplier = -1;
    else if (ball.y - ball.radius <= 0)
        ball.v_multiplier = 1  
      
    //Check for collision with paddles
    if(ball.x + ball.radius == left_paddle.x && ball.y)
        ball.h_multiplier = -1;
    else if (ball.x - ball.radius <= 0)
        ball.h_multiplier = 1

    ball.x += ball_speed * ball.h_multiplier;
    ball.y += ball_speed * ball.v_multiplier;
    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);

// Listen for up arrow press
document.addEventListener("keydown", function(event: KeyboardEvent) {
  console.log("Key pressed:", event.key);
  if (event.key == "ArrowDown")
    arrowDown_pressed = true;
  else if (event.key == "ArrowUp")
    arrowUp_pressed = true;
  else if (event.key == "w")
    w_pressed = true;
  else if (event.key == "s")
    s_pressed = true;
});

// Listen for up arrow release
document.addEventListener("keyup", function(event: KeyboardEvent) {
  console.log("Key released:", event.key);
  if (event.key == "ArrowDown")
    arrowDown_pressed = false;
  else if (event.key == "ArrowUp")
    arrowUp_pressed = false;
  else if (event.key == "w")
    w_pressed = false;
  else if (event.key == "s")
    s_pressed = false;
});

