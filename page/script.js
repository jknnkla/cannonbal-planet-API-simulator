// will use this API to get planet data https://api-ninjas.com/api/planets
/** @type {HTMLCanvasElement} */
//ntoe to self assume any js function or math function uses radians \


//TO DO: 
//fix zoom
//add zoom to mouse pos
//maybe faster travel when zooming maybe
//add specific colors

//notes end here
const canvas = document.getElementById('canvas')
const ctx = canvas.getContext("2d")

const screenWidth = window.innerWidth
const screenHeight = window.innerHeight

canvas.width = screenWidth
canvas.height = screenHeight

//html connections
const launchAngleSlider = document.getElementById("launchAngleSlider")
const heightSlider = document.getElementById("heightSlider")
const viSlider = document.getElementById("viSlider")

const ApiInput = document.getElementById("ApiInput")
const planetNameInput = document.getElementById("planetNameInput")
const planetSubmitButton = document.getElementById("applyPlanetSettings")
//important variables
let cannon_balls = []

let vi = 12
let table_height = screenHeight/9
let table_width = 50

let mouse_coords = {x:0,y:0}

let launch_angle = Math.PI/4


//making a camera class for future purposes
class Camera2D{
    constructor(){
        this.x = 0
        this.y = 0
        this.mouseWheelValue = 500
        this.zoom = 1
        this.speed = 10

        this.maxZoom = 5
        this.minZoom = 0.5
    }
    update(){
        const moveSpeed = this.speed / this.zoom;
        if(keys.w || keys.ArrowUp == true){ this.y -= 1}// this is for detecting keys pressed and updating camera coords
        if(keys.a || keys.ArrowLeft == true){this.x -=1}
        if(keys.s || keys.ArrowDown == true){this.y += 1}
        if(keys.d || keys.ArrowRight == true){this.x += 1}

    }
    start(){
        this.zoom = this.mouseWheelValue/500

        ctx.save()
        
        ctx.translate(-this.x *this.speed,-this.y*this.speed)
        
    }
    zoomAt(){ // unlike start, this needs to be called when the scroll changes so that the camera doesnt always move
        
        ctx.scale(this.zoom,this.zoom)

    }

    end(){
        ctx.restore()
    }

}

//input listeners here
launchAngleSlider.addEventListener("input",(event) => {
    launch_angle = event.target.value * (Math.PI/180) // i mulruiplt by this to get it in radians
    //console.log(launchAngle)
})
heightSlider.addEventListener("input",(event) => {
    table_height = event.target.value 

    //console.log(table_height)
})


viSlider.addEventListener("input",(event) => {
    vi = event.target.value 
})

//async function for api seems easier to read

async function getPlanetInfo(planetName){   
    let baseUrl = "https://api.api-ninjas.com/v1/planets?name="
    let ApiKey = ApiInput.value
    if (ApiKey == null || ApiKey == ""){
        console.log("please type in an api key"); return}

    const response = await fetch(URL=`${baseUrl + planetName}`,{
        headers:{
            'x-api-key':ApiKey
        }}
     )

    console.log(response.status)
    console.log(response)

    const data = await response.json()
    console.log(data)

    return data;
}

// finding the grav acceleration for a given planet is g = (M(planet)*G)/r^2
async function applyPlanetSettings(){
    let planet_data = await getPlanetInfo(planetNameInput.value)
    let G = 6.67430e-11
    let M = planet_data[0].mass * 1.898e27 // MASS AND RADIUS ARE RETURNED IN JUPITERS
    let R = planet_data[0].radius * 69911 * 1000

    gravity = (G * M)/(R**2)

}

const groundLevel = screenHeight * 0.9

//likely to change constants here
let gravity = 9.81
const dt = 1/60


class CannonBall{
  
    constructor(x,y,vi,launchTheta){ //vi is in radians, but it will be represented as a decimal in the launch angle slider (will have to be converted when the cannonball is made)
        

        this.x = x
        this.y = y
        this.vi = vi
        this.launchTheta = launchTheta
    
        this.vx = this.vi * Math.cos(this.launchTheta)
        this.vy =  this.vi * Math.sin(this.launchTheta)

        cannon_balls.push(this)
    }

    update(){
        this.x += this.vx
        this.y -= this.vy
        //gravity is a constant acceleration downwards, so it will decrease the y velocity over time

        if (this.y < groundLevel){this.vy -= gravity * dt}
        else{this.vx = 0; this.vy=0;}

    }

    draw(){

        ctx.fillStyle = "black"
        ctx.beginPath()
        ctx.arc(this.x,this.y, 15,0,Math.PI * 2) //arc uses radians
        ctx.fill()
    }



}


// the cannon obj will be based on a circle and a rectangle (with the middle of its top pinned to the circle center)

class Cannon{
    constructor(){ // xy coords are a reference for the circle center
        this.x = table_width/2
        this.radius = 25
        this.y = groundLevel-table_height-this.radius
        this.rot_angle = launch_angle
        
    }

    update(){
        this.y = groundLevel-table_height-this.radius
        this.rot_angle = launch_angle
    }

    draw(){
        ctx.beginPath()
        ctx.fillStyle = "#000000"
        ctx.arc(this.x,this.y,this.radius,0,Math.PI * 2)
        ctx.fill()

        ctx.save()
        ctx.translate(this.x,this.y)
        ctx.rotate(-this.rot_angle -Math.PI/2)
        
        ctx.fillStyle = "#000000"
        ctx.fillRect(0-(0.5 *36),0,36,60) // because the new origin is this.x and this.y, i dont need to repeat this.x and this.y, can just use 0,0
        

        ctx.restore()


    }

}


let testCannonBall  = new CannonBall(screenWidth/3,screenHeight/3,6,26)
let gameCannon = new Cannon()
let gameCamera = new Camera2D()

//camera listeners here
const keys = {} //keys down

window.addEventListener("keydown", (e) => {
  keys[e.key] = true // since keys is an object you can just add to it like this
  console.log(keys)
});

window.addEventListener("keyup", (e) => {
  keys[e.key] = false // or: delete keys[e.key];
});

window.addEventListener("wheel", (event)=> {
    gameCamera.mouseWheelValue += event.deltaY
    console.log(gameCamera.mouseWheelValue)

    gameCamera.zoomAt()
    gameCamera.end()
    

})


window.addEventListener("mousemove",(e)=> {mouse_coords.x = e.clientX; mouse_coords.y = e.clientY})

function fire(){
    new CannonBall(gameCannon.x,gameCannon.y,vi,launch_angle)
}

//dt = seconds per frame. 60 fps is 1/60 seconds per frame. 1/60 = 0.0166666667 seconds per frame.
function loop(){

    ctx.clearRect(0,0,screenWidth,screenHeight) //clear canvas
    // camera methods have to start before the main drawings and end after them
    gameCamera.update()
    gameCamera.start()

    for (let ball of cannon_balls){ // update cannonballs by looping through them.
        ball.update()
        ball.draw()
    }

    gameCannon.update()
    gameCannon.draw()

    //draw ground
    ctx.fillStyle ="#1ec212"
    ctx.fillRect(-50000,groundLevel,100000,groundLevel)
    
    //draw table
    ctx.fillStyle = "#f4bf44"
    ctx.fillRect(0,groundLevel-table_height,table_width,table_height)
    
   gameCamera.end()// end of camera func

    requestAnimationFrame(loop) // requests next
}

requestAnimationFrame(loop) // 1st frame

