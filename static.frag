uniform float uTime;

uniform sampler2D uTexture;

in vec2 vTextureCoord;

out vec4 finalColor;

highp float random1d(float dt) {
    highp float c = 43758.5453;
    highp float sn = mod(dt, 3.14);
    return fract(sin(sn) * c);
}

highp float noise1d(float value) {
	highp float i = floor(value);
	highp float f = fract(value);
	return mix(random1d(i), random1d(i + 1.0), smoothstep(0.0, 1.0, f));
}

highp float random2d(vec2 co) {
    highp float a = 12.9898;
    highp float b = 78.233;
    highp float c = 43758.5453;
    highp float dt = dot(co.xy, vec2(a, b));
    highp float sn = mod(dt, 3.14);
    return fract(sin(sn) * c);
}

void main() {
	// calculate the effect relative strength
	float strength = (0.3 + 0.7 * noise1d(0.3 * uTime)) * 0.3;

	// calculate the effect jump at the current time interval
	float jump = 500.0 * floor(0.3 * (uTime + noise1d(uTime)));

	// shift the texture coordinates
	vec2 uv = vTextureCoord;
	uv.y += 0.02 * strength * (noise1d(5.0 * vTextureCoord.y + 2.0 * uTime + jump) - 0.5);
	uv.x += 0.01 * strength * (noise1d(100.0 * strength * uv.y + 3.0 * uTime + jump) - 0.5);

	vec3 pixel_color = texture2D(uTexture, uv).rgb;

    // white noise
	pixel_color += vec3(5.0 * strength * (random2d(vTextureCoord + 1.133001 * vec2(uTime, 1.13)) - 0.5));

    // grayscale
    float grayscale = dot(pixel_color, vec3(0.299, 0.587, 0.114));
    pixel_color = vec3(grayscale);

	finalColor = vec4(pixel_color, 1.0);
}
