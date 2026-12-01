// will use this API to get planet data https://api-ninjas.com/api/planets
/** @type {HTMLCanvasElement} */
//ntoe to self assume any js function or math function uses radians 
const canvas = document.getElementById('canvas')
const ctx = canvas.getContext("2d")

const screenWidth = window.innerWidth
const screenHeight = window.innerHeight

canvas.width = screenWidth
canvas.height = screenHeight

const groundLevel = screenHeight * 0.9

//likely to change constants here
const earthGravity = 9.81
const dt = 1/60


class CannonBall{
  
    constructor(x,y,vi,launchTheta){ //vi is in radians, but it will be represented as a decimal in the launch angle slider (will have to be converted when the cannonball is made)
        this.x = x
        this.y = y
        this.vi = vi
        this.launchTheta = launchTheta
        
        this.vx = this.vi * Math.cos(this.launchTheta)
        this.vy =  this.vi * Math.sin(this.launchTheta)
    }

    update(){
        this.x += this.vx
        this.y -= this.vy

        this.vy -= earthGravity * dt //gravity is a constant acceleration downwards, so it will decrease the y velocity over time


    }

    draw(){

        ctx.fillStyle = "black"
        ctx.beginPath()
        ctx.arc(this.x,this.y, 5,0,Math.PI * 2) //arc uses radians
        ctx.fill()
        

    }



}


let testCannonBall  = new CannonBall(screenWidth/2,screenHeight/2,6,26)

//dt = seconds per frame. 60 fps is 1/60 seconds per frame. 1/60 = 0.0166666667 seconds per frame.
function loop(){
    ctx.clearRect(0,0,screenWidth,screenHeight) //clear canvas

    testCannonBall.update() //update testCannonball position and drawing
    testCannonBall.draw()


    //draw ground
    ctx.fillStyle ="#f48744"
    ctx.fillRect(0,groundLevel,screenWidth,groundLevel)
    

    requestAnimationFrame(loop) // requests next
}

requestAnimationFrame(loop) // 1st frame

