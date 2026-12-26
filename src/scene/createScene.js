import * as THREE from 'three'
import { createTiles, PHOTO_HEIGHT } from './tiles.js'

const { lerp, smoothstep, degToRad } = THREE.MathUtils
const FOV = 28

export async function createScene(canvas, introText, onVisible) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  let ratio = Math.min(devicePixelRatio, 2)
  renderer.setPixelRatio(ratio)

  const photo = await new THREE.TextureLoader().loadAsync('/portrait.webp')
  photo.colorSpace = THREE.SRGBColorSpace
  photo.anisotropy = 8

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50)
  const figure = new THREE.Group()
  const tiles = createTiles(photo)
  // A plain disc behind the portrait, so the dark cap and jacket stand out in both themes.
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.42, 96), new THREE.MeshBasicMaterial())
  figure.add(disc, tiles.mesh)

  function applyTheme() {
    const dark = document.documentElement.dataset.theme === 'dark'
    disc.material.color.set(dark ? '#3d5c9c' : '#9dbcf0')
    tiles.setTheme(dark)
    if (calm) draw(0)
  }
  scene.add(figure)

  let target = 0
  let progress = 0
  let lift = 0
  let view = { height: 2.2, width: 3.5, narrow: false, short: false, textEnd: 0 }
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement
    const aspect = w / h
    const narrow = aspect < 0.95
    const height = narrow ? Math.max(2.6, 1.8 / aspect) : 2.25
    // How far down the first screen the intro text ends, 0 to 1.
    const textEnd = (introText.getBoundingClientRect().bottom + scrollY + 14) / h
    // A phone held sideways has little room beside the text.
    const short = !narrow && h < 440
    view = { height, width: height * aspect, narrow, short, textEnd }
    renderer.setSize(w, h, false)
    camera.aspect = aspect
    disc.position.set(0, narrow ? -0.05 : 0.16, -1.9)
    disc.scale.setScalar(narrow ? 0.88 : 1)
    camera.position.z = height / 2 / Math.tan(degToRad(FOV / 2))
    camera.updateProjectionMatrix()
    if (calm) draw(0)
  }

  function draw(seconds) {
    const p = progress
    const arrive = smoothstep(p, 0.46, 0.84)

    // Where the bottom of the screen crops the photo.
    const crop = view.narrow ? 1 : 0.74
    let base = -view.height / 2 + (crop - 0.5) * PHOTO_HEIGHT
    if (view.narrow) {
      // The cap starts 5.5% down the photo. Keep it below the intro text.
      const belowText = view.height * (0.5 - view.textEnd) - 0.445 * PHOTO_HEIGHT
      // Slightly low, so the tilted bottom edge stays off screen.
      base = lerp(Math.min(base, belowText), base, arrive) - 0.08
    }
    // The second value keeps the circling tiles off the intro text on smaller laptops.
    const side = view.narrow ? 0 : Math.max(view.width * 0.21, 1.45 - view.width * 0.14) + (view.short ? 0.12 : 0)
    // Far enough left at About that the jacket never reaches the text.
    const left = view.narrow ? 0 : Math.max(side * 1.14, 1.14)

    figure.position.set(lerp(side, -left, arrive), base + (view.narrow ? lift * view.height : 0), 0)
    figure.rotation.set(
      pointer.y * 0.05,
      lerp(-0.24, 0.22, smoothstep(p, 0.1, 0.8)) + pointer.x * 0.1,
      0,
    )
    tiles.set({
      uToCode: THREE.MathUtils.clamp((p - 0.05) / 0.35, 0, 1),
      uToPhoto: THREE.MathUtils.clamp((p - 0.49) / 0.3, 0, 1),
      uSpin: seconds * 0.12 + p * 5,
      uRing: 1 - smoothstep(p, 0.6, 0.82),
      uRingY: view.narrow ? -0.05 : 0.08,
      uRingRadius: view.narrow ? 1.12 : view.short ? 0.72 : 0.92,
    })
    renderer.render(scene, camera)
  }

  // Some phones accept the scene but draw nothing, or only part of it. Look for the jacket on both sides.
  function drawsPortrait() {
    const gl = renderer.getContext()
    disc.visible = false
    draw(0)
    // Centred for the test, so the jacket is on screen at every size.
    figure.position.set(0, 0, 0)
    renderer.render(scene, camera)
    const works = [-0.3, 0.3].every((x) => {
      const point = figure.localToWorld(new THREE.Vector3(x, -0.55, 0.2)).project(camera)
      const pixel = new Uint8Array(4)
      gl.readPixels(
        Math.floor((point.x + 1) / 2 * canvas.width), Math.floor((point.y + 1) / 2 * canvas.height),
        1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel,
      )
      return pixel[3] > 100
    })
    disc.visible = true
    return works
  }

  const clock = new THREE.Timer()
  let pace = 1 / 60 // average seconds per frame
  function frame() {
    clock.update()
    const delta = clock.getDelta()
    const ease = 1 - Math.exp(-9 * Math.min(delta, 0.1))
    // On a slow phone, draw fewer pixels to keep scrolling smooth.
    if (delta < 0.25) pace += (delta - pace) * 0.05
    if (pace > 1 / 35 && ratio > 1) {
      ratio = Math.max(1, ratio * 0.75)
      renderer.setPixelRatio(ratio)
      pace = 1 / 60
    }
    progress += (target - progress) * ease
    pointer.x += (pointer.tx - pointer.x) * ease * 0.5
    pointer.y += (pointer.ty - pointer.y) * ease * 0.5
    draw(clock.getElapsed())
  }

  const onPointer = (e) => {
    if (e.pointerType !== 'mouse') return
    pointer.tx = (e.clientX / innerWidth) * 2 - 1
    pointer.ty = (e.clientY / innerHeight) * 2 - 1
  }
  const sizes = new ResizeObserver(resize)
  // Stop drawing once the portrait has scrolled away.
  const visible = new IntersectionObserver(([entry]) => {
    if (!calm) renderer.setAnimationLoop(entry.isIntersecting ? frame : null)
  })

  const theme = new MutationObserver(applyTheme)
  theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })

  // A phone short of memory can take the 3D drawing away; show the photo until it comes back.
  const onLost = () => onVisible(false)
  const onRestored = () => onVisible(true)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)

  resize()
  applyTheme()
  sizes.observe(canvas.parentElement)
  // The text also changes height when the font arrives or the phone uses larger text.
  sizes.observe(introText)
  sizes.observe(introText.previousElementSibling)
  visible.observe(canvas.parentElement)
  if (!calm) addEventListener('pointermove', onPointer)

  const scene3d = {
    setProgress(value, covered) {
      target = value
      lift = Math.min(0.24, Math.max(0, covered))
      if (calm) {
        // Reduced motion: two still poses, no movement between them.
        progress = value < 0.5 ? 0 : 1
        draw(0)
      }
    },
    dispose() {
      renderer.setAnimationLoop(null)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      theme.disconnect()
      sizes.disconnect()
      visible.disconnect()
      removeEventListener('pointermove', onPointer)
      tiles.dispose()
      disc.geometry.dispose()
      disc.material.dispose()
      photo.dispose()
      renderer.dispose()
    },
  }
  if (!drawsPortrait()) {
    scene3d.dispose()
    throw new Error('this device cannot draw the scene')
  }
  draw(0)
  return scene3d
}
