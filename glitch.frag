uniform vec2 uResolution;     // Screen resolution (for coordinate normalization)
uniform float uTime;          // Time, to animate the effect
uniform sampler2D uTexture;   // The input texture (screen or image)

// Texture coordinates passed from the vertex shader
in vec2 vTextureCoord;
out vec4 finalColor;

// Random number generator (1D)
highp float random1d(float seed) {
    return fract(sin(seed) * 43758.5453);
}

// Random number generator (2D)
highp float random2d(vec2 seed) {
    return fract(sin(dot(seed, vec2(12.9898, 78.233))) * 43758.5453);
}

// Glitchy displacement (horizontal)
vec2 glitchEffect(vec2 uv, float strength) {
    float displacement = random2d(uv + uTime) * strength;
    uv.x += displacement * (0.5 - abs(uv.y)); // Horizontal displacement based on vertical position
    return uv;
}

void main(void) {
    // Base glitch strength that is always active (extremely subtle)
    float baseGlitchStrength = 0.001 + 0.002 * random1d(uTime);  // Subtle glitch strength, nearly imperceptible

    // Time interval for a big glitch effect (e.g., every 3 seconds)
    float bigGlitchInterval = 30.0;
    
    // Create a big glitch every few seconds (e.g., every 3 seconds)
    float bigGlitchStrength = 0.0;
    if (mod(uTime, bigGlitchInterval) < 0.5) {
        bigGlitchStrength = 0.05 + 0.2 * random1d(uTime);  // Much stronger glitch during the "big glitch" event
    }

    // Combine subtle and big glitches, with the big glitch affecting the strength
    float glitchStrength = baseGlitchStrength + bigGlitchStrength;

    // Random glitch pattern for vertical displacement
    float verticalGlitch = random2d(vTextureCoord + uTime) * glitchStrength;

    // Apply glitch effect (horizontal distortion)
    vec2 distortedUV = vTextureCoord;
    distortedUV = glitchEffect(distortedUV, verticalGlitch);

    // Get the distorted pixel color from the texture
    vec4 color = texture(uTexture, distortedUV);  // Get color as vec4 (RGBA)

    // Apply minimal RGB channel shifts to simulate tiny color corruption
    float rShift = random1d(vTextureCoord.y * uTime) * 0.02;  // Extremely small shift for the red channel
    float gShift = random1d(vTextureCoord.x * uTime) * 0.02;  // Extremely small shift for the green channel
    float bShift = random1d(vTextureCoord.y * uTime + 0.5) * 0.02;  // Extremely small shift for the blue channel

    // Apply the shifts to each channel and get the modified color
    vec3 modifiedColor;
    modifiedColor.r = texture(uTexture, distortedUV + vec2(rShift, 0.0)).r;  // Small red channel shift
    modifiedColor.g = texture(uTexture, distortedUV + vec2(0.0, gShift)).g;  // Small green channel shift
    modifiedColor.b = texture(uTexture, distortedUV + vec2(bShift, 0.0)).b;  // Small blue channel shift

    // Add very subtle random noise to simulate light corruption
    vec3 noise = vec3(
        (random2d(vTextureCoord + uTime) - 0.5) * 0.005,  // Very subtle noise for the red channel
        (random2d(vTextureCoord + uTime + 1.0) - 0.5) * 0.005,  // Very subtle noise for the green channel
        (random2d(vTextureCoord + uTime + 2.0) - 0.5) * 0.005   // Very subtle noise for the blue channel
    );
    modifiedColor += noise;

    // Final color output
    finalColor = vec4(modifiedColor, 1.0);  // Set RGBA color with full opacity
}
