in vec2 vTextureCoord;
out vec4 finalColor;
uniform sampler2D uTexture;

void main() {
	vec2 tc = vec2(vTextureCoord.x, vTextureCoord.y);
    vec4 color = texture(uTexture, vTextureCoord);

	// Distance from the center
	float dx = abs(0.5-tc.x);
	float dy = abs(0.5-tc.y);

	// Square it to smooth the edges
	dx *= dx;
	dy *= dy;

	tc.x -= 0.5;
	tc.x *= 1.0 + (dy * 0.1);
	tc.x += 0.5;

	tc.y -= 0.5;
	tc.y *= 1.0 + (dx * 0.1);
	tc.y += 0.5;

	// Get texel, and add in scanline if need be
	vec4 cta = texture2D(uTexture, vec2(tc.x, tc.y));

	cta.rgb += sin(tc.y * 1250.0) * 0.02;

	if(tc.y > 1.0 || tc.x < 0.0 || tc.x > 1.0 || tc.y < 0.0)
		cta = vec4(0.0);

    finalColor = cta * color;
}
