import {sceneLights,useAppearance} from '../../appearance/Appearance'
import { useLayoutEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import {
  Color, DataTexture, EquirectangularReflectionMapping, FloatType, LinearSRGBColorSpace,
  PMREMGenerator, RGBAFormat, Vector3,
} from 'three'

// Four rectangular reflection cards in a dark room. Only their reflections are visible.
function createReflectionCards() {
  const width = 256, height = 128
  const pixels = new Float32Array(width * height * 4)
  const cards = [
    { direction: [-2.8, 3.5, 4], color: '#ffe2bf', power: 3.25, width: .68, height: .95 },
    { direction: [3, .5, 2], color: '#d6e1ff', power: 1.85, width: .14, height: 1.12 },
    { direction: [.4, 2, -3], color: '#ead0b1', power: 2.8, width: .8, height: .38 },
    { direction: [-2, -2.7, -1], color: '#dde1fb', power: 1.3, width: .32, height: .68 },
  ].map(card => {
    const n = new Vector3(...card.direction).normalize()
    const u = new Vector3(0, 1, 0).cross(n).normalize()
    return { ...card, tint: new Color(card.color), n, u, v: n.clone().cross(u) }
  })
  const ray = new Vector3()
  for (let y = 0; y < height; y++) {
    const latitude = ((y + .5) / height - .5) * Math.PI
    for (let x = 0; x < width; x++) {
      const azimuth = ((x + .5) / width - .5) * 2 * Math.PI
      ray.set(Math.cos(azimuth) * Math.cos(latitude), Math.sin(latitude), Math.sin(azimuth) * Math.cos(latitude))
      const i = (y * width + x) * 4
      pixels.set([.13, .115, .12, 1], i)
      for (const card of cards) {
        const facing = ray.dot(card.n)
        if (facing <= 0) continue
        const edge = Math.max(Math.abs(ray.dot(card.u)) / card.width, Math.abs(ray.dot(card.v)) / card.height) / facing
        const light = Math.min(1, Math.max(0, (1 - edge) * 8)) * card.power
        pixels[i] += light * card.tint.r
        pixels[i + 1] += light * card.tint.g
        pixels[i + 2] += light * card.tint.b
      }
    }
  }
  const texture = new DataTexture(pixels, width, height, RGBAFormat, FloatType)
  texture.mapping = EquirectangularReflectionMapping
  texture.colorSpace = LinearSRGBColorSpace
  texture.needsUpdate = true
  return texture
}

export function JewelryStudio() {
  const {light}=useAppearance()
  const lighting=sceneLights[light]
  const { scene, gl, invalidate } = useThree()
  useLayoutEffect(() => {
    const generator = new PMREMGenerator(gl)
    const cards = createReflectionCards()
    const reflection = generator.fromEquirectangular(cards)
    const previous = scene.environment
    scene.environment = reflection.texture
    cards.dispose()
    generator.dispose()
    invalidate()
    return () => { scene.environment = previous; reflection.dispose() }
  }, [scene, gl, invalidate])
  return <>
    <hemisphereLight args={['#d8d6df', '#50303c', .54]} />
    <directionalLight position={[-3.4, 4.8, 5]} color={lighting.key} intensity={lighting.intensity} />
    <directionalLight position={[3.8, 1.2, -2.8]} color="#eed1a3" intensity={lighting.rim} />
    <directionalLight position={[1, -2, 3]} color={lighting.fill} intensity={light==='night'?.28:.56} />
    <pointLight position={[.05, -.65, 1.35]} color="#f5c995" intensity={.48} distance={3.7} decay={2} />
    <ContactShadows rotation={[Math.PI, 0, 0]} position={[.035, -.05, -.24]} scale={10.6}
      frames={1} resolution={256} opacity={.39} blur={1.25} far={.65} color="#1a0c11" />
  </>
}