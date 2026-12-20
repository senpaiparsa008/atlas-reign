#version 300 es
precision highp float;
precision highp usampler2D;

uniform usampler2D uTileTex;
uniform sampler2D uPalette;
uniform sampler2D uBorderTex;     // RGBA8 — border flags from BorderComputePass
uniform sampler2D uDefenseCoverageTex; // R8 — 1.0 = defended by same-owner post
uniform sampler2D uAffiliation;   // 256×2 RGBA8 — affiliation colors (row 0 = border)
uniform vec2 uMapSize;
uniform int uAltView;
uniform uint uHighlightOwner;
uniform float uHighlightBrighten;
uniform float uDefenseCheckerDarken;
uniform float uEmbargoTintRatio;
uniform float uFriendlyTintRatio;
uniform vec3 uEmbargoTint;
uniform vec3 uFriendlyTint;

in vec2 vWorldPos;
out vec4 fragColor;

// Resolve the border color for one world-space sample. Returning zero alpha
// means that this sample falls on an interior tile or outside the map.
vec4 sampleBorderAt(vec2 worldPos) {
  ivec2 tc = ivec2(floor(worldPos));
  if (tc.x < 0 || tc.y < 0 || tc.x >= int(uMapSize.x) || tc.y >= int(uMapSize.y)) {
    return vec4(0.0);
  }

  uint raw = texelFetch(uTileTex, tc, 0).r;
  uint owner = raw & uint(OWNER_MASK);
  if (owner == 0u) return vec4(0.0);

  // Read pre-computed border flags from BorderComputePass.
  vec4 borderData = texelFetch(uBorderTex, tc, 0);
  float borderType = borderData.r; // 0=interior, ~0.5=normal, ~1.0=highlight
  if (borderType <= 0.25) return vec4(0.0);

  bool defense = texelFetch(uDefenseCoverageTex, tc, 0).r > 0.5;
  float relation = borderData.a;
  bool isHighlightBorder =
    borderType > 0.75 || (uHighlightOwner != 0u && owner == uHighlightOwner);

  vec3 bc;
  if (uAltView != 0) {
    // Alt-view: pure affiliation color from palette row 0.
    bc = texelFetch(uAffiliation, ivec2(int(owner), 0), 0).rgb;
  } else {
    float u = (float(owner) + 0.5) / float(PALETTE_SIZE);
    bc = texture(uPalette, vec2(u, 0.75)).rgb;
    if (isHighlightBorder) {
      bc = mix(bc, vec3(1.0), uHighlightBrighten);
    }
    // Relationship tint is applied before the defense checkerboard.
    if (relation > 0.75) {
      bc = mix(bc, uEmbargoTint, uEmbargoTintRatio);
    } else if (relation > 0.25) {
      bc = mix(bc, uFriendlyTint, uFriendlyTintRatio);
    }
    if (defense) {
      bool checker = ((tc.x + tc.y) & 1) == 1;
      if (checker) bc *= uDefenseCheckerDarken;
    }
  }

  return vec4(bc, 1.0);
}

void main() {
  // At close zoom, preserve the original one-sample, crisp border rendering.
  // When one screen pixel covers a substantial part of a tile, four
  // sub-pixel samples reduce gaps and flicker in thin borders while zooming out.
  vec2 worldDx = dFdx(vWorldPos);
  vec2 worldDy = dFdy(vWorldPos);
  float worldFootprint = max(length(worldDx), length(worldDy));

  if (worldFootprint <= 0.75) {
    vec4 border = sampleBorderAt(vWorldPos);
    if (border.a <= 0.0) discard;
    fragColor = border;
    return;
  }

  vec2 offsetX = worldDx * 0.25;
  vec2 offsetY = worldDy * 0.25;
  vec2 sampleOffsets[4] = vec2[4](
    -offsetX - offsetY,
     offsetX - offsetY,
    -offsetX + offsetY,
     offsetX + offsetY
  );

  vec3 colorSum = vec3(0.0);
  float coveredSamples = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 sampleColor = sampleBorderAt(vWorldPos + sampleOffsets[i]);
    if (sampleColor.a > 0.0) {
      colorSum += sampleColor.rgb;
      coveredSamples += 1.0;
    }
  }

  if (coveredSamples == 0.0) discard;

  // Border coverage becomes alpha, allowing the existing SRC_ALPHA blend
  // state to antialias the edge without changing territory ownership.
  fragColor = vec4(colorSum / coveredSamples, coveredSamples * 0.25);
}
