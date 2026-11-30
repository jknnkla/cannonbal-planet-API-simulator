// will use this API to get planet data https://api-ninjas.com/api/planets
/** @type {HTMLCanvasElement} */

const canvas = document.getElementById('canvas')
const ctx = canvas.getContext("2d")

const screenWidth = window.innerWidth
const screenHeight = window.innerHeight

const earthGravity = 9.81

class CannonBall{
  
  
    constructor(x,y,vi,launchTheta){
        this.x = x
        this.y = y
        this.vi = vi
        this.launchTheta = launchTheta
    }

    update(){

    }

    draw(){
        ctx.fillStyle("black")
        ctx.arc(this.x,this.y, 5,0,360)

    }



}

function loop(){

    testCannonBall.update()
    testCannonBall.draw()

    ctx.clearRect(0,0,screenWidth,screenHeight)

    requestAnimationFrame(loop()) // requests next
}

requestAnimationFrame(loop()) // 1st frame

let testCannonBall  = new CannonBall(screenWidth/2,screenHeight/2,6,26)