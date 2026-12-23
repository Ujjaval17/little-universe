import { DoubleSide, MeshBasicMaterial, type Texture, type WebGLProgramParametersWithUniforms } from 'three'
import type { TileUniform } from './tileUniforms.ts'

export type { TileUniform }

const PROJECT_VERTEX = /* glsl */ `
vec4 mvPosition = vec4(transformed, 1.0);
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
vec4 worldPosition = modelMatrix * mvPosition;
vec3 tileCenter = modelMatrix[3].xyz;
float tileRadius = max(length(tileCenter), 0.001);
float worldLength = max(length(worldPosition.xyz), 0.001);
vec3 onSphere = worldPosition.xyz * (tileRadius / worldLength);
worldPosition.xyz = mix(worldPosition.xyz, onSphere, clamp(uCurve, 0.0, 1.0));
mvPosition = viewMatrix * worldPosition;
gl_Position = projectionMatrix * mvPosition;
`

const TILE_CORNER = /* glsl */ `
float tileCorner(vec2 tileUv, float tileAspect) {
	vec2 size = vec2(max(tileAspect, 0.001), 1.0);
	vec2 p = (tileUv * 2.0 - 1.0) * size;
	float radius = 0.07 * min(size.x, size.y);
	vec2 q = abs(p) - (size - vec2(radius));
	return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}

vec2 coverUv(vec2 uv, float imageAspect, float tileAspect) {
	vec2 scale = vec2(1.0);
	float safeImage = max(imageAspect, 0.001);
	float safeTile = max(tileAspect, 0.001);
	if (safeImage > safeTile) {
		scale.x = safeTile / safeImage;
	} else if (safeImage < safeTile) {
		scale.y = safeImage / safeTile;
	}
	return (uv - 0.5) * scale + 0.5;
}
`

const MAP_FRAGMENT = /* glsl */ `
#ifdef USE_MAP
	vec2 photoUv = coverUv(vMapUv, uImageAspect, uTileAspect);
	vec4 sampledDiffuseColor = texture2D(map, photoUv, uBlur);
	diffuseColor *= sampledDiffuseColor;
#endif
`

type SurfaceUniforms = {
  curve: TileUniform
  tileAspect: TileUniform
  imageAspect?: TileUniform
  blur?: TileUniform
}

function applyTileSurface(shader: WebGLProgramParametersWithUniforms, uniforms: SurfaceUniforms) {
  shader.uniforms.uCurve = uniforms.curve
  shader.uniforms.uTileAspect = uniforms.tileAspect
  if (uniforms.imageAspect) {
    shader.uniforms.uImageAspect = uniforms.imageAspect
  }
  if (uniforms.blur) {
    shader.uniforms.uBlur = uniforms.blur
  }

  shader.vertexShader = `uniform float uCurve;\nvarying vec2 vTileUv;\n${shader.vertexShader}`
  shader.vertexShader = shader.vertexShader.replace('void main() {', 'void main() {\n\tvTileUv = uv;')
  shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', PROJECT_VERTEX)

  const photoUniforms = uniforms.blur
    ? 'uniform float uBlur;\nuniform float uImageAspect;\n'
    : ''
  shader.fragmentShader = `${photoUniforms}uniform float uTileAspect;\n${TILE_CORNER}\nvarying vec2 vTileUv;\n${shader.fragmentShader}`
  shader.fragmentShader = shader.fragmentShader.replace(
    'vec4 diffuseColor = vec4( diffuse, opacity );',
    uniforms.blur
      ? 'vec4 diffuseColor = vec4( diffuse, opacity );\n\tfloat tileEdge = tileCorner(vTileUv, uTileAspect);\n\tif (tileEdge > 0.0) discard;\n\tdiffuseColor.rgb *= mix(1.0, 0.78, smoothstep(-0.2, 0.0, tileEdge));'
      : 'vec4 diffuseColor = vec4( diffuse, opacity );\n\tif (tileCorner(vTileUv, uTileAspect) > 0.0) discard;',
  )
  if (uniforms.blur) {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', MAP_FRAGMENT)
  }
}

export class PhotoMaterial extends MeshBasicMaterial {
  readonly blur: TileUniform
  readonly curve: TileUniform
  readonly tileAspect: TileUniform
  readonly imageAspect: TileUniform

  constructor(
    texture: Texture,
    blur: TileUniform,
    curve: TileUniform,
    tileAspect: TileUniform,
    imageAspect: TileUniform,
  ) {
    super({
      map: texture,
      toneMapped: false,
      side: DoubleSide,
    })
    this.blur = blur
    this.curve = curve
    this.tileAspect = tileAspect
    this.imageAspect = imageAspect
    this.onBeforeCompile = (shader) => {
      applyTileSurface(shader, {
        curve: this.curve,
        tileAspect: this.tileAspect,
        imageAspect: this.imageAspect,
        blur: this.blur,
      })
    }
  }

  override customProgramCacheKey(): string {
    return 'gallery-photo-shell-rim-aspect'
  }
}

export class FrameMaterial extends MeshBasicMaterial {
  readonly curve: TileUniform
  readonly tileAspect: TileUniform

  constructor(curve: TileUniform, tileAspect: TileUniform) {
    super({
      color: '#f7f1ea',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
      side: DoubleSide,
    })
    this.curve = curve
    this.tileAspect = tileAspect
    this.onBeforeCompile = (shader) => {
      applyTileSurface(shader, {
        curve: this.curve,
        tileAspect: this.tileAspect,
      })
    }
  }

  override customProgramCacheKey(): string {
    return 'gallery-frame-shell-aspect'
  }
}
