import * as THREE from 'three'
// The code on the back of the tiles is this site's own source.
import appSource from '../App.jsx?raw'
import sceneSource from './createScene.js?raw'

export const PHOTO_WIDTH = 2
export const PHOTO_HEIGHT = 2 * (1280 / 960)

const COLS = 72
const ROWS = 56
const RING = 460
const FIRST_CHAR = 33 // "!" ; the printable characters run from here to 126 "~"
const ATLAS = 10 // characters per row and column in the texture

function paintCharacters() {
  const cell = 64
  const c = document.createElement('canvas')
  c.width = c.height = ATLAS * cell
  const g = c.getContext('2d')
  g.fillStyle = '#fff'
  g.font = '700 58px Consolas, Menlo, "DejaVu Sans Mono", monospace'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (let i = 0; i < 94; i++) {
    // Stretched sideways to fill the square cell; the tall tile squeezes it back.
    g.setTransform(1.6, 0, 0, 1, ((i % ATLAS) + 0.5) * cell, (Math.floor(i / ATLAS) + 0.54) * cell)
    g.fillText(String.fromCharCode(FIRST_CHAR + i), 0, 0)
  }
  const texture = new THREE.CanvasTexture(c)
  texture.anisotropy = 4
  return texture
}

const vertexShader = /* glsl */ `
  attribute vec2 aCell;    // column and row in the photo, 0 to 1
  attribute float aGlyph;
  attribute vec4 aRandom;
  attribute float aRing;   // 1 for the loose tiles circling the portrait

  uniform vec2 uGrid;
  uniform vec2 uPhoto;
  uniform float uToCode;
  uniform float uToPhoto;
  uniform float uSpin;
  uniform float uRing;
  uniform float uRingY;
  uniform float uRingRadius;

  varying vec2 vUv;
  varying vec2 vPhotoUv;
  varying vec2 vTileUv;
  varying vec3 vNormalView;
  varying float vFlight;
  varying float vFace;
  varying float vRing;
  varying float vGlyph;
  varying float vTint;

  const float PI = 3.14159265;

  mat3 turnY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
  mat3 turnX(float a) { float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }

  // Pushes the head and chest forward so the photo has depth when it turns.
  float relief(vec2 p) {
    vec2 h = vec2(p.x / .42, (p.y - .42) / .52);
    float below = 1. - smoothstep(-.55, .05, p.y);
    // Multiplied out: pow() of a negative number gives nothing on some phone graphics chips.
    float x2 = p.x * p.x / .7225;
    return .3 * exp(-dot(h, h)) + .24 * below * exp(-x2 * x2);
  }

  // A wave crossing the portrait: each tile starts at its own moment.
  float wave(float phase, float delay) { return smoothstep(0., 1., phase * 2.3 - delay * 1.3); }

  void main() {
    vec2 size = uPhoto / uGrid;
    vec3 local = position * vec3(size * 1.012, .024);
    vec3 n = normal;
    vec3 p;

    vUv = uv;
    vGlyph = aGlyph;
    vRing = aRing;
    vTint = aRandom.w;
    vFace = normal.z;
    vTileUv = aCell + .5 / uGrid;
    vPhotoUv = aCell + (position.xy + .5) / uGrid;

    if (aRing > .5) {
      float angle = aRandom.x * PI * 2. + uSpin * (.75 + aRandom.y * .5);
      float radius = (uRingRadius + aRandom.y * .42) * (.75 + .25 * uRing);
      local *= vec3(1.5, 1.2, 1.5) * uRing * (.65 + aRandom.z * .7);
      // Low in front of the chest, high behind the head.
      p = vec3(sin(angle) * radius, uRingY - cos(angle) * radius * .5 + (aRandom.z - .5) * .16, cos(angle) * radius);
      mat3 m = turnY(angle + (aRandom.w - .5) * 1.2) * turnX((aRandom.z - .5) * 1.4 + sin(uSpin * 2. + aRandom.x * 40.) * .5);
      local = m * local;
      n = m * n;
      vFlight = 1.;
    } else {
      vec2 home = (aCell + .5 / uGrid - .5) * uPhoto;
      float delay = clamp((home.x / uPhoto.x + home.y / uPhoto.y) * .5 + .5 + (aRandom.x - .5) * .35, 0., 1.);
      float a = wave(uToCode, delay);
      float b = wave(uToPhoto, delay);
      float fly = sin(PI * a) + sin(PI * b);

      float flip = PI * (a + b);
      // Slightly larger on the code side, to close the steps between rows.
      local.xy *= 1. + .07 * sin(flip * .5);
      mat3 m = turnY(flip) * turnX(fly * (aRandom.y - .5) * 5.);
      float bend = mix(relief(home + local.xy * (1. - 2. * step(.5, a - b))), relief(home), min(fly * 6., 1.));
      local = m * local;
      n = m * n;

      // Leave the surface, swing round the figure, come back.
      p = vec3(home.x * (1. + fly * .55), home.y + fly * (aRandom.z - .4) * .9, bend + fly * (.45 + aRandom.y * .8));
      p = turnY(fly * (.5 + aRandom.w * 2.3)) * p;
      vFlight = min(fly * 3., 1.);
    }
    vNormalView = normalize(normalMatrix * n);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p + local, 1.);
  }
`

const fragmentShader = /* glsl */ `
  uniform sampler2D uImage;
  uniform sampler2D uCharacters;
  uniform vec3 uTile;
  uniform vec3 uSymbol;
  uniform vec3 uAccent;
  varying vec2 vUv;
  varying vec2 vPhotoUv;
  varying vec2 vTileUv;
  varying vec3 vNormalView;
  varying float vFlight;
  varying float vFace;
  varying float vRing;
  varying float vGlyph;
  varying float vTint;

  float character() {
    vec2 cell = vec2(mod(vGlyph, ${ATLAS}.), ${ATLAS - 1}. - floor(vGlyph / ${ATLAS}.));
    return vGlyph < 0. ? 0. : texture2D(uCharacters, (cell + vUv) / ${ATLAS}.).a;
  }

  void main() {
    vec3 wool = vec3(.011, .0105, .01);
    vec3 color;
    float alpha = 1.;

    if (vRing > .5) {
      bool bright = vTint > .7;
      vec3 ground = bright ? uAccent : uTile;
      color = abs(vFace) > .5 ? mix(ground, bright ? vec3(1.) : uSymbol, character()) : ground * .7;
    } else {
      // On the back, x runs the other way.
      vec4 photo = texture2D(uImage, vPhotoUv);
      alpha = photo.a;
      if (vFace > .5) {
        color = photo.rgb;
      } else if (vFace < -.5) {
        vec3 ink = texture2D(uImage, vTileUv, 3.).rgb;
        color = mix(wool + ink * .34, ink * 2.1 + .06, character());
        alpha = texture2D(uImage, vTileUv).a;
      } else {
        color = photo.rgb * .6;
        alpha *= texture2D(uImage, vTileUv).a;
      }
    }

    // Light only the tiles in flight, so the resting photo keeps its own colours.
    float light = .5 + .75 * max(0., dot(normalize(vNormalView), normalize(vec3(-.4, .6, .8))));
    color *= mix(1., light, vFlight);

    alpha = clamp((alpha - .5) / max(fwidth(alpha), .001) + .5, 0., 1.);
    if (alpha < .02) discard;
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`

export function createTiles(photo) {
  const code = (appSource + sceneSource).replace(/\s+/g, ' ')
  const count = COLS * ROWS + RING
  const cell = new Float32Array(count * 2)
  const glyph = new Float32Array(count)
  const random = new Float32Array(count * 4).map(Math.random)
  const ring = new Float32Array(count)

  for (let i = 0; i < count; i++) {
    const inPhoto = i < COLS * ROWS
    // Row 0 is the top line, so the code reads downwards.
    if (inPhoto) cell.set([(i % COLS) / COLS, 1 - (Math.floor(i / COLS) + 1) / ROWS], i * 2)
    else ring[i] = 1
    const text = inPhoto ? code : '{}<>/=;()[]&$#*+'
    const c = text.charCodeAt(i % text.length) - FIRST_CHAR
    glyph[i] = c >= 0 && c < 94 ? c : -1
  }

  const box = new THREE.BoxGeometry(1, 1, 1)
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.index = box.index
  for (const key of ['position', 'normal', 'uv']) geometry.setAttribute(key, box.attributes[key])
  geometry.setAttribute('aCell', new THREE.InstancedBufferAttribute(cell, 2))
  geometry.setAttribute('aGlyph', new THREE.InstancedBufferAttribute(glyph, 1))
  geometry.setAttribute('aRandom', new THREE.InstancedBufferAttribute(random, 4))
  geometry.setAttribute('aRing', new THREE.InstancedBufferAttribute(ring, 1))
  geometry.instanceCount = count

  const characters = paintCharacters()
  const uniforms = {
    uImage: { value: photo },
    uCharacters: { value: characters },
    uGrid: { value: new THREE.Vector2(COLS, ROWS) },
    uPhoto: { value: new THREE.Vector2(PHOTO_WIDTH, PHOTO_HEIGHT) },
    uToCode: { value: 0 }, // 0 to 1: photo turns into code
    uToPhoto: { value: 0 }, // 0 to 1: code turns back into the photo
    uTile: { value: new THREE.Color() }, // colours of the circling tiles
    uSymbol: { value: new THREE.Color() },
    uAccent: { value: new THREE.Color('#2f62f0') },
    uSpin: { value: 0 },
    uRing: { value: 1 }, // size of the circling tiles
    uRingY: { value: 0 },
    uRingRadius: { value: 1 },
  }
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, alphaToCoverage: true })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.frustumCulled = false

  return {
    mesh,
    setTheme(dark) {
      uniforms.uTile.value.set(dark ? '#e4e8ef' : '#1a1c20')
      uniforms.uSymbol.value.set(dark ? '#1a1c20' : '#ffffff')
    },
    set(values) {
      for (const key in values) uniforms[key].value = values[key]
    },
    dispose() {
      box.dispose()
      geometry.dispose()
      material.dispose()
      characters.dispose()
    },
  }
}
