# cannonbal-planet-API-simulator
uses various APIs and canvas2d to simulate what it may be like to launch a cannonball on different planets given its name


//////AI NOTES FOR HELP O NZOOM ISSUE
Your code correctly uses the API Ninjas /v1/planets endpoint, unit conversions (1.898e27 kg and 69911 km), and gravitational acceleration formula \(g = \frac{GM}{R^2}\). However, there are a few syntax errors, logic bugs, and missing event listeners preventing it from working properly.

1. Critical Syntax & API Bugs

• Syntax Error in Cannon.draw():
ctx.rotate(-this.rot_angle "-Math.PI/2)" has misplaced quotation marks and parentheses.
	• Fix: ctx.rotate(-this.rot_angle - Math.PI / 2)
• Invalid fetch Argument:
fetch(URL=${baseUrl + planetName}, ...) assigns a global variable URL instead of passing a string, and lacks encodeURIComponent.
	• Fix: fetch(\(baseUrl\){encodeURIComponent(planetName)}, ...)
• Missing Button Listener & Error Handling:
planetSubmitButton is selected, but applyPlanetSettings is never attached to it. Also, if a user misspells a planet name, planet_data will be an empty array [], causing planet_data[0].mass to throw a TypeError.
	• Fix: Attach a click listener and check if (!planet_data || planet_data.length === 0) return; before calculating gravity.
• Slider String Concatenation:
HTML range inputs return strings (event.target.value). In Cannon.update(), groundLevel - table_height implicitly converts to a number, while + operations will concatenate strings.
	• Fix: Wrap slider values in Number(event.target.value) or parseFloat(...).

2. Physics & Camera Logic Issues

• Physics Frame Rate Scaling:
In CannonBall.update(), you multiply gravity by dt (this.vy -= gravity * dt), which scales acceleration to per-frame, but you do not multiply this.vx or this.vy by dt when updating this.x and this.y. At 60 FPS, vi = 12 moves 720 pixels/sec horizontally, while gravity pulls down at 9.81 pixels/sec²—making gravity ~60x too weak relative to velocity.
	• Fix: Either multiply positions by dt (and add a PIXELS_PER_METER scale factor, e.g., 50), or keep everything in per-frame units consistently.
• Camera Zoom Not Persisting:
Calling gameCamera.zoomAt() and gameCamera.end() inside the wheel event listener immediately restores the canvas state before the next requestAnimationFrame draws anything.
	• Fix: Apply ctx.scale(this.zoom, this.zoom) inside Camera2D.start() (alongside ctx.translate) so it applies to every rendered frame, and clamp mouseWheelValue so it doesn't go negative and flip the canvas upside down.

Corrected Key Sections

javascript
// 1. Fix API fetch & add safety checks
async function getPlanetInfo(planetName) {
    const baseUrl = "https://api.api-ninjas.com/v1/planets?name=";
    const apiKey = ApiInput.value.trim();
    if (!apiKey) {
        console.warn("Please type in an API key");
        return null;
    }

    const response = await fetch(`${baseUrl}${encodeURIComponent(planetName.trim())}`, {
        headers: { 'X-Api-Key': apiKey }
    });

    if (!response.ok) {
        console.error("API Error:", response.status);
        return null;
    }
    return await response.json();
}

async function applyPlanetSettings() {
    const planetData = await getPlanetInfo(planetNameInput.value);
    if (!planetData || planetData.length === 0) {
        console.warn("Planet not found");
        return;
    }

    const G = 6.67430e-11;
    const M = planetData[0].mass * 1.898e27;
    const R = planetData[0].radius * 69911 * 1000;
    gravity = (G * M) / (R ** 2);
    console.log(`Gravity set to ${gravity.toFixed(2)} m/s²`);
}

planetSubmitButton.addEventListener("click", applyPlanetSettings);

// 2. Fix Cannon draw syntax
draw() {
    ctx.beginPath();
    ctx.fillStyle = "#000000";
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(-this.rot_angle - Math.PI / 2);
    ctx.fillStyle = "#000000";
    ctx.fillRect(-18, 0, 36, 60);
    ctx.restore();
}
Use code with caution.
