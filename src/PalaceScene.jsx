import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'

const GOLD = '#d4af37'
const IVORY = '#fff8e7'
const BLUSH = '#e8c4bd'

function createVelvetTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 768
  const context = canvas.getContext('2d')
  if (!context) throw new Error('The invitation velvet texture could not be created.')

  const base = context.createLinearGradient(0, 0, 768, 768)
  base.addColorStop(0, '#791a31')
  base.addColorStop(0.46, '#650f24')
  base.addColorStop(1, '#390a18')
  context.fillStyle = base
  context.fillRect(0, 0, 768, 768)

  let seed = 73
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let index = 0; index < 12000; index += 1) {
    const light = random() > 0.52
    context.fillStyle = light ? 'rgba(255,218,205,0.055)' : 'rgba(23,1,8,0.09)'
    context.fillRect(random() * 768, random() * 768, 1 + random() * 2, 1 + random() * 2)
  }

  context.save()
  context.globalAlpha = 0.23
  context.strokeStyle = '#d7ae62'
  context.lineWidth = 1.1
  for (let y = 48; y < 768; y += 144) {
    for (let x = 48; x < 768; x += 144) {
      context.beginPath()
      context.moveTo(x, y + 36)
      context.bezierCurveTo(x - 32, y + 7, x - 17, y - 12, x, y + 11)
      context.bezierCurveTo(x + 17, y - 12, x + 32, y + 7, x, y + 36)
      context.bezierCurveTo(x + 28, y + 51, x + 14, y + 68, x, y + 51)
      context.bezierCurveTo(x - 14, y + 68, x - 28, y + 51, x, y + 36)
      context.stroke()
      context.beginPath()
      context.arc(x, y + 36, 3, 0, Math.PI * 2)
      context.fillStyle = '#e8c888'
      context.fill()
    }
  }
  context.restore()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(1.5, 1.5)
  texture.anisotropy = 8
  return texture
}

function createJaliTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 320
  const context = canvas.getContext('2d')
  if (!context) throw new Error('The carved jaali pattern could not be created.')
  context.clearRect(0, 0, canvas.width, canvas.height)
  context.lineWidth = 2
  context.strokeStyle = 'rgba(232,196,137,0.78)'
  context.fillStyle = 'rgba(255,248,231,0.18)'

  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 11; column += 1) {
      const x = 61 + column * 108 + (row % 2) * 54
      const y = 42 + row * 112
      context.beginPath()
      for (let point = 0; point <= 8; point += 1) {
        const angle = (Math.PI * 2 * point) / 8 - Math.PI / 2
        const radius = point % 2 ? 37 : 49
        const px = x + Math.cos(angle) * radius
        const py = y + Math.sin(angle) * radius
        if (point === 0) context.moveTo(px, py)
        else context.lineTo(px, py)
      }
      context.closePath()
      context.fill()
      context.stroke()
      context.beginPath()
      context.arc(x, y, 15, 0, Math.PI * 2)
      context.stroke()
      for (let petal = 0; petal < 8; petal += 1) {
        const angle = (Math.PI * 2 * petal) / 8
        context.beginPath()
        context.ellipse(
          x + Math.cos(angle) * 22,
          y + Math.sin(angle) * 22,
          5,
          11,
          angle,
          0,
          Math.PI * 2,
        )
        context.stroke()
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function createMedallionTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const context = canvas.getContext('2d')
  if (!context) throw new Error('The Ganesh medallion artwork could not be created.')
  const background = context.createRadialGradient(256, 226, 12, 256, 256, 256)
  background.addColorStop(0, '#81243a')
  background.addColorStop(1, '#4a0b1c')
  context.fillStyle = background
  context.fillRect(0, 0, 512, 512)
  context.strokeStyle = '#d4af37'
  context.lineWidth = 3
  for (const radius of [223, 208, 193]) {
    context.beginPath()
    context.arc(256, 256, radius, 0, Math.PI * 2)
    context.stroke()
  }
  for (let petal = 0; petal < 24; petal += 1) {
    context.save()
    context.translate(256, 256)
    context.rotate((Math.PI * 2 * petal) / 24)
    context.beginPath()
    context.ellipse(0, -179, 11, 22, 0, 0, Math.PI * 2)
    context.stroke()
    context.restore()
  }
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.lineWidth = 10
  context.beginPath()
  context.moveTo(214, 228)
  context.bezierCurveTo(215, 175, 241, 153, 256, 153)
  context.bezierCurveTo(276, 153, 301, 179, 299, 225)
  context.bezierCurveTo(329, 214, 342, 238, 328, 254)
  context.bezierCurveTo(319, 264, 303, 263, 291, 255)
  context.bezierCurveTo(312, 301, 294, 344, 256, 354)
  context.bezierCurveTo(216, 344, 199, 301, 220, 255)
  context.bezierCurveTo(207, 263, 191, 264, 182, 254)
  context.bezierCurveTo(169, 238, 185, 214, 214, 228)
  context.stroke()
  context.beginPath()
  context.moveTo(256, 185)
  context.lineTo(256, 222)
  context.bezierCurveTo(256, 247, 283, 244, 282, 267)
  context.bezierCurveTo(280, 288, 262, 296, 248, 282)
  context.bezierCurveTo(239, 273, 245, 263, 256, 260)
  context.stroke()
  context.beginPath()
  context.arc(239, 227, 3, 0, Math.PI * 2)
  context.arc(273, 227, 3, 0, Math.PI * 2)
  context.fillStyle = '#f3d990'
  context.fill()
  context.beginPath()
  context.moveTo(225, 357)
  context.quadraticCurveTo(256, 328, 287, 357)
  context.stroke()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function GoldFlower({ position, scale = 1, material }) {
  return (
    <group position={position} scale={scale}>
      {Array.from({ length: 8 }, (_, index) => (
        <mesh
          key={index}
          position={[Math.cos((index / 8) * Math.PI * 2) * 0.09, Math.sin((index / 8) * Math.PI * 2) * 0.09, 0]}
          rotation={[0, 0, (index / 8) * Math.PI * 2]}
          material={material}
        >
          <sphereGeometry args={[0.069, 20, 14]} />
        </mesh>
      ))}
      <mesh material={material}>
        <sphereGeometry args={[0.055, 20, 16]} />
      </mesh>
    </group>
  )
}

function JasmineGarland({ points, count = 50 }) {
  const blooms = useRef()
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))),
    [points],
  )
  const stem = useMemo(() => new THREE.TubeGeometry(curve, 72, 0.018, 8, false), [curve])
  const positions = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const progress = (index + 0.5) / count
        const point = curve.getPointAt(progress)
        point.x += Math.sin(index * 2.4) * 0.055
        point.z += Math.cos(index * 1.7) * 0.045
        return point
      }),
    [count, curve],
  )
  const bloomGeometry = useMemo(() => new THREE.SphereGeometry(0.046, 12, 10), [])
  const bloomMaterial = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#fff8e7', roughness: 0.32, sheen: 0.45 }),
    [],
  )
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useEffect(() => {
    if (!blooms.current) return
    positions.forEach((position, index) => {
      dummy.position.copy(position)
      dummy.scale.setScalar(index % 4 === 0 ? 1.22 : 0.88)
      dummy.rotation.set(index * 0.23, index * 0.41, index * 0.19)
      dummy.updateMatrix()
      blooms.current.setMatrixAt(index, dummy.matrix)
    })
    blooms.current.instanceMatrix.needsUpdate = true
  }, [dummy, positions])

  return (
    <group>
      <mesh geometry={stem} castShadow>
        <meshStandardMaterial color="#d4af37" metalness={0.28} roughness={0.45} />
      </mesh>
      <instancedMesh ref={blooms} args={[bloomGeometry, bloomMaterial, positions.length]} castShadow />
    </group>
  )
}

function PalaceColumn({ position, material, gold }) {
  const profile = useMemo(
    () => [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.24, 0),
      new THREE.Vector2(0.3, 0.08),
      new THREE.Vector2(0.22, 0.15),
      new THREE.Vector2(0.2, 0.32),
      new THREE.Vector2(0.17, 1.9),
      new THREE.Vector2(0.2, 2.08),
      new THREE.Vector2(0.29, 2.16),
      new THREE.Vector2(0.31, 2.24),
      new THREE.Vector2(0, 2.24),
    ],
    [],
  )
  const geometry = useMemo(() => new THREE.LatheGeometry(profile, 48), [profile])

  return (
    <group position={position}>
      <mesh position={[0, 0.12, 0]} geometry={geometry} material={material} castShadow receiveShadow />
      {[0.09, 0.3, 2.08, 2.27].map((y, index) => (
        <mesh key={y} position={[0, y, 0]} material={gold}>
          <cylinderGeometry args={[index === 1 || index === 2 ? 0.26 : 0.32, index === 1 || index === 2 ? 0.26 : 0.32, 0.045, 48]} />
        </mesh>
      ))}
      <mesh position={[0, 2.43, 0]} material={material} castShadow>
        <cylinderGeometry args={[0.38, 0.28, 0.3, 48]} />
      </mesh>
      <mesh position={[0, 2.59, 0]} material={gold}>
        <cylinderGeometry args={[0.4, 0.4, 0.065, 48]} />
      </mesh>
      <GoldFlower position={[0, 1.27, 0.178]} material={gold} scale={0.48} />
    </group>
  )
}

function Chandelier({ gold, crystal }) {
  return (
    <group position={[0, 4.65, -0.3]}>
      <mesh position={[0, 0.48, 0]} material={gold}>
        <cylinderGeometry args={[0.035, 0.035, 0.96, 24]} />
      </mesh>
      <mesh position={[0, -0.04, 0]} material={gold}>
        <torusGeometry args={[0.82, 0.028, 12, 80]} />
      </mesh>
      <mesh position={[0, -0.06, 0]} material={gold}>
        <torusGeometry args={[0.56, 0.022, 12, 72]} />
      </mesh>
      {Array.from({ length: 10 }, (_, index) => {
        const angle = (index / 10) * Math.PI * 2
        const x = Math.cos(angle)
        const z = Math.sin(angle)
        return (
          <group key={index} position={[x * 0.81, -0.13, z * 0.81]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={gold}>
              <cylinderGeometry args={[0.018, 0.018, 0.82, 12]} />
            </mesh>
            <mesh position={[x * 0.18, -0.4, z * 0.18]} material={crystal}>
              <octahedronGeometry args={[0.13, 1]} />
            </mesh>
            <mesh position={[0, -0.49, 0]} material={gold}>
              <sphereGeometry args={[0.065, 20, 16]} />
            </mesh>
          </group>
        )
      })}
      <pointLight position={[0, -0.35, 0]} color="#f9d694" intensity={3.2} distance={7} />
    </group>
  )
}

function PalaceArchitecture({ gold, ivory }) {
  const curtainTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 512
    const context = canvas.getContext('2d')
    if (!context) throw new Error('The palace silk texture could not be created.')
    const gradient = context.createLinearGradient(0, 0, 256, 0)
    gradient.addColorStop(0, '#3c0718')
    gradient.addColorStop(0.21, '#a12b43')
    gradient.addColorStop(0.38, '#540d21')
    gradient.addColorStop(0.7, '#8d2038')
    gradient.addColorStop(1, '#380716')
    context.fillStyle = gradient
    context.fillRect(0, 0, 256, 512)
    context.globalAlpha = 0.4
    for (let row = 0; row < 512; row += 16) {
      context.fillStyle = row % 32 ? 'rgba(255,220,199,.12)' : 'rgba(28,0,8,.12)'
      context.fillRect(0, row, 256, 2)
    }
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }, [])
  const curtainMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: curtainTexture,
        color: '#fff2e5',
        roughness: 0.48,
        sheen: 0.75,
        sheenColor: new THREE.Color('#e8c4bd'),
        side: THREE.DoubleSide,
      }),
    [curtainTexture],
  )
  const crystal = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#f6e8c0',
        metalness: 0.16,
        roughness: 0.06,
        transmission: 0.55,
        thickness: 0.7,
        clearcoat: 1,
      }),
    [],
  )
  const ivoryMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: ivory,
        roughness: 0.48,
        metalness: 0.025,
        clearcoat: 0.15,
      }),
    [ivory],
  )
  const goldMaterial = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: gold, metalness: 0.62, roughness: 0.26, clearcoat: 0.36 }),
    [gold],
  )
  const curtainGeometry = useMemo(() => new THREE.PlaneGeometry(1.38, 5.2, 24, 32), [])

  return (
    <group>
      <mesh position={[0, 1.8, -3.35]} rotation={[0, 0, 0]}>
        <torusGeometry args={[3.5, 0.12, 18, 120, Math.PI]} />
        <meshPhysicalMaterial color="#9b263c" roughness={0.56} />
      </mesh>
      {[3.2, 2.84, 2.46].map((radius, index) => (
        <mesh key={radius} position={[0, 1.8 - index * 0.06, -3.34]}>
          <torusGeometry args={[radius, index === 0 ? 0.042 : 0.026, 14, 100, Math.PI]} />
          <primitive object={goldMaterial} attach="material" />
        </mesh>
      ))}
      {[-3.52, 3.52].map((x) => (
        <group key={x} position={[x, 0.32, -1.22]}>
          <PalaceColumn position={[0, 0, 0]} material={ivoryMaterial} gold={goldMaterial} />
          {[-0.72, -0.28, 0.18, 0.59].map((fold, index) => (
            <mesh
              key={fold}
              position={[Math.sign(x) * (index * 0.54 + 0.2), 2.7, -0.06]}
              rotation={[0, Math.sign(x) * -0.16, 0]}
              geometry={curtainGeometry}
              material={curtainMaterial}
              castShadow
            />
          ))}
          <mesh position={[0, 2.57, -0.12]} material={goldMaterial}>
            <cylinderGeometry args={[0.75, 0.5, 0.12, 40]} />
          </mesh>
        </group>
      ))}
      <JasmineGarland
        points={[
          [-3.6, 4.1, -1.14],
          [-2.75, 4.95, -0.9],
          [-1.85, 4.45, -0.72],
          [-0.95, 4.92, -0.59],
          [0, 4.36, -0.45],
          [0.95, 4.92, -0.59],
          [1.85, 4.45, -0.72],
          [2.75, 4.95, -0.9],
          [3.6, 4.1, -1.14],
        ]}
        count={108}
      />
      <JasmineGarland
        points={[
          [-3.46, 3.9, -0.86],
          [-3.25, 3.2, -0.85],
          [-3.08, 2.45, -0.84],
          [-3.28, 1.62, -0.82],
          [-3.55, 1.1, -0.8],
        ]}
        count={38}
      />
      <JasmineGarland
        points={[
          [3.46, 3.9, -0.86],
          [3.25, 3.2, -0.85],
          [3.08, 2.45, -0.84],
          [3.28, 1.62, -0.82],
          [3.55, 1.1, -0.8],
        ]}
        count={38}
      />
      <Chandelier gold={goldMaterial} crystal={crystal} />
    </group>
  )
}

function InvitationChest({ opening, motion, onOpen }) {
  const box = useRef()
  const lid = useRef()
  const card = useRef()
  const clasp = useRef()
  const elapsed = useRef(0)
  const velvetMap = useMemo(() => createVelvetTexture(), [])
  const jaliMap = useMemo(() => createJaliTexture(), [])
  const medallionMap = useMemo(() => createMedallionTexture(), [])
  const bodyGeometry = useMemo(() => new RoundedBoxGeometry(3.25, 0.93, 2.05, 8, 0.09), [])
  const lidGeometry = useMemo(() => new RoundedBoxGeometry(3.31, 0.32, 2.1, 8, 0.09), [])
  const claspGeometry = useMemo(() => new RoundedBoxGeometry(0.35, 0.44, 0.12, 5, 0.07), [])
  const lidTrimGeometry = useMemo(() => new RoundedBoxGeometry(2.99, 0.04, 1.78, 5, 0.07), [])
  const lidInlayGeometry = useMemo(() => new RoundedBoxGeometry(2.92, 0.025, 1.7, 5, 0.06), [])
  const cardGeometry = useMemo(() => new RoundedBoxGeometry(1.82, 2.25, 0.055, 6, 0.035), [])
  const velvet = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#c45b6c',
        map: velvetMap,
        bumpMap: velvetMap,
        bumpScale: 0.031,
        roughness: 0.53,
        metalness: 0.025,
        clearcoat: 0.16,
        sheen: 0.86,
        sheenColor: new THREE.Color('#db8192'),
        sheenRoughness: 0.78,
      }),
    [velvetMap],
  )
  const gold = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: GOLD,
        metalness: 0.58,
        roughness: 0.27,
        clearcoat: 0.52,
        clearcoatRoughness: 0.2,
      }),
    [],
  )
  const silk = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: BLUSH,
        roughness: 0.38,
        sheen: 0.94,
        sheenColor: new THREE.Color('#fff0e9'),
        sheenRoughness: 0.36,
        clearcoat: 0.26,
      }),
    [],
  )
  const jali = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: jaliMap,
        transparent: true,
        metalness: 0.5,
        roughness: 0.32,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [jaliMap],
  )
  const cardMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#fffaf0',
        roughness: 0.77,
        clearcoat: 0.12,
        clearcoatRoughness: 0.6,
        bumpMap: velvetMap,
        bumpScale: 0.008,
      }),
    [velvetMap],
  )
  const inlayMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: medallionMap,
        roughness: 0.42,
        clearcoat: 0.3,
        side: THREE.DoubleSide,
      }),
    [medallionMap],
  )
  const pedestal = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#9b7b50', roughness: 0.24, metalness: 0.42 }),
    [],
  )

  useFrame((_, delta) => {
    elapsed.current += delta
    if (!box.current) return
    box.current.position.y = 0.12 + (opening ? 0 : Math.sin(elapsed.current * 0.48) * 0.018)
    box.current.rotation.y = Math.sin(elapsed.current * 0.19) * (opening ? 0.016 : 0.025)
    if (lid.current) lid.current.rotation.x = -0.035 - motion.current.lid * 2.13
    if (card.current) {
      card.current.position.y = 1.06 + motion.current.card * 1.63
      card.current.rotation.x = -Math.PI / 2 + motion.current.card * (Math.PI / 2)
      card.current.rotation.z = motion.current.card * -0.025
    }
    if (clasp.current) {
      clasp.current.position.y = 0.68 - motion.current.clasp * 0.38
      clasp.current.rotation.x = motion.current.clasp * -0.42
      clasp.current.scale.setScalar(1 - motion.current.clasp * 0.18)
    }
  })

  return (
    <group
      position={[0, 0.12, 0]}
      onClick={(event) => {
        event.stopPropagation()
        if (!opening) onOpen()
      }}
    >
      <mesh position={[0, 0.08, 0]} material={pedestal} receiveShadow castShadow>
        <cylinderGeometry args={[1.98, 1.9, 0.16, 96]} />
      </mesh>
      <mesh position={[0, 0.18, 0]} material={gold}>
        <cylinderGeometry args={[1.9, 1.98, 0.045, 96]} />
      </mesh>
      <mesh position={[0, 0.25, 0]} material={silk}>
        <cylinderGeometry args={[1.82, 1.84, 0.1, 96]} />
      </mesh>
      <mesh position={[0, 0.34, 0]} material={gold}>
        <cylinderGeometry args={[1.84, 1.79, 0.035, 96]} />
      </mesh>
      <group ref={box} position={[0, 0.12, 0]} onClick={(event) => event.stopPropagation()}>
        <mesh position={[0, 0.54, 0]} geometry={bodyGeometry} material={velvet} castShadow receiveShadow />
        <mesh position={[0, 0.63, 1.033]} material={gold}>
          <planeGeometry args={[2.82, 0.69]} />
        </mesh>
        <mesh position={[0, 0.63, 1.044]} material={velvet}>
          <planeGeometry args={[2.76, 0.64]} />
        </mesh>
        <mesh position={[0, 0.63, 1.055]} material={jali}>
          <planeGeometry args={[2.69, 0.56]} />
        </mesh>
        {[-1.43, 1.43].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.54, 1.045]} material={gold}>
              <boxGeometry args={[0.035, 0.68, 0.025]} />
            </mesh>
            <GoldFlower position={[x * 0.85, 0.55, 1.069]} material={gold} scale={0.75} />
          </group>
        ))}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 1.31, 0.96, 1.048]} scale={0.49}>
            <mesh material={gold}><torusGeometry args={[0.27, 0.018, 10, 56]} /></mesh>
            <GoldFlower position={[0, 0, 0.018]} material={gold} scale={1.2} />
          </group>
        ))}
        <mesh position={[0, 0.59, 1.077]} material={silk}>
          <boxGeometry args={[0.16, 0.8, 0.035]} />
        </mesh>
        <group position={[0, 0.98, 1.11]}>
          <mesh rotation={[0, 0, 0.6]} material={silk}>
            <torusGeometry args={[0.19, 0.045, 16, 48]} />
          </mesh>
          <mesh rotation={[0, 0, -0.6]} material={silk}>
            <torusGeometry args={[0.19, 0.045, 16, 48]} />
          </mesh>
          <mesh position={[0, 0, 0.035]} material={gold}>
            <sphereGeometry args={[0.075, 28, 20]} />
          </mesh>
        </group>
        <group ref={clasp} position={[0, 0.68, 1.105]}>
          <mesh geometry={claspGeometry} material={gold} castShadow />
          <mesh position={[0, 0.025, 0.065]} material={velvet}>
            <torusGeometry args={[0.074, 0.023, 12, 32]} />
          </mesh>
          <GoldFlower position={[0, 0.14, 0.07]} material={gold} scale={0.38} />
          <mesh position={[0, -0.09, 0.072]} material={gold}>
            <octahedronGeometry args={[0.07, 1]} />
          </mesh>
        </group>
        <group ref={lid} position={[0, 0.99, -0.91]}>
          <mesh position={[0, 0.11, 0.91]} geometry={lidGeometry} material={velvet} castShadow receiveShadow />
          <mesh position={[0, 0.279, 0.91]} geometry={lidTrimGeometry} material={gold} />
          <mesh position={[0, 0.302, 0.91]} geometry={lidInlayGeometry} material={velvet} />
          <mesh position={[0, 0.32, 0.91]} rotation={[-Math.PI / 2, 0, 0]} material={inlayMaterial}>
            <planeGeometry args={[0.86, 0.86]} />
          </mesh>
          <mesh position={[0, 0.325, 0.91]} rotation={[-Math.PI / 2, 0, 0]} material={gold}>
            <torusGeometry args={[0.56, 0.025, 12, 80]} />
          </mesh>
          {[-1.31, 1.31].flatMap((x) =>
            [-0.68, 0.68].map((z) => (
              <group key={`${x}-${z}`} position={[x, 0.323, z + 0.91]} rotation={[-Math.PI / 2, 0, 0]}>
                <mesh material={gold}>
                  <torusGeometry args={[0.18, 0.016, 10, 40]} />
                </mesh>
                <GoldFlower position={[0, 0, 0.01]} material={gold} scale={0.46} />
              </group>
            )),
          )}
          <mesh position={[0, 0.335, 0.91]} material={silk}>
            <boxGeometry args={[0.16, 0.025, 1.66]} />
          </mesh>
          <mesh position={[0, 0.345, 1.25]} material={gold}>
            <boxGeometry args={[0.38, 0.035, 0.28]} />
          </mesh>
        </group>
        <group ref={card} position={[0, 1.06, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh geometry={cardGeometry} castShadow material={cardMaterial} />
          <mesh position={[0, 0, 0.031]} rotation={[0, 0, 0]} material={gold}>
            <planeGeometry args={[1.58, 1.98]} />
          </mesh>
          <mesh position={[0, 0, 0.035]} material={cardMaterial}>
            <planeGeometry args={[1.55, 1.95]} />
          </mesh>
          <mesh position={[0, 0, 0.041]} rotation={[0, 0, 0]} material={inlayMaterial}>
            <planeGeometry args={[0.53, 0.53]} />
          </mesh>
          {[-0.74, 0.74].flatMap((x) =>
            [-0.94, 0.94].map((y) => (
              <group key={`${x}-${y}`} position={[x, y, 0.04]}>
                <GoldFlower material={gold} scale={0.38} />
              </group>
            )),
          )}
        </group>
      </group>
    </group>
  )
}

function PetalFall({ motion }) {
  const instanced = useRef()
  const petalGeometry = useMemo(() => new THREE.SphereGeometry(0.105, 14, 10), [])
  const petalMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: BLUSH,
        roughness: 0.34,
        sheen: 0.72,
        sheenColor: new THREE.Color('#fff0e5'),
        side: THREE.DoubleSide,
      }),
    [],
  )
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const count = 34
  const elapsed = useRef(0)

  useFrame((_, delta) => {
    elapsed.current += delta
    if (!instanced.current) return
    for (let index = 0; index < count; index += 1) {
      const phase = (elapsed.current * 0.13 + index * 0.173 + motion.current.petals * 0.23) % 1
      dummy.position.set(
        Math.sin(index * 5.31 + phase * 6) * (2.2 + (index % 4) * 0.28),
        4.5 - phase * 5.8,
        Math.cos(index * 3.17 + phase * 5) * 1.4 - 0.55,
      )
      dummy.rotation.set(phase * 8 + index, phase * 5, phase * 4 + index * 0.3)
      const scale = 0.72 + Math.sin(index * 9.2) * 0.2
      dummy.scale.set(scale * 1.25, scale * 0.58, scale * 0.19)
      dummy.updateMatrix()
      instanced.current.setMatrixAt(index, dummy.matrix)
    }
    instanced.current.instanceMatrix.needsUpdate = true
    instanced.current.visible = motion.current.petals > 0
  })

  return (
    <instancedMesh ref={instanced} args={[petalGeometry, petalMaterial, count]} castShadow />
  )
}

function OpeningDirector({ opened, onOpeningComplete, reducedMotion, invalidate, motion }) {
  useEffect(() => {
    gsap.set(motion.current, { lid: 0, card: 0, clasp: 0, glow: 0, petals: 0, camera: 0 })
    if (!opened) {
      invalidate()
      return undefined
    }

    if (reducedMotion) {
      gsap.set(motion.current, { lid: 1, card: 1, clasp: 1, glow: 1, petals: 1, camera: 1 })
      invalidate()
      const timer = window.setTimeout(onOpeningComplete, 180)
      return () => window.clearTimeout(timer)
    }

    const timeline = gsap.timeline({
      onUpdate: invalidate,
      onComplete: onOpeningComplete,
    })
    timeline
      .to(motion.current, { clasp: 1, duration: 0.5, ease: 'back.in(1.4)' })
      .to(motion.current, { glow: 1, duration: 0.62, ease: 'power2.out' }, '-=0.04')
      .to(motion.current, { lid: 1, duration: 1.24, ease: 'power3.inOut' }, '-=0.08')
      .to(motion.current, { card: 1, duration: 1.18, ease: 'power3.out' }, '-=0.42')
      .to(motion.current, { petals: 1, duration: 1.5, ease: 'power2.out' }, '-=0.82')
      .to(motion.current, { camera: 1, duration: 1.7, ease: 'power2.inOut' }, '-=0.42')
      .to({}, { duration: 0.25 })
    return () => timeline.kill()
  }, [invalidate, motion, onOpeningComplete, opened, reducedMotion])

  return null
}

function SceneCamera({ motion }) {
  const { camera, size } = useThree()
  useFrame(() => {
    const compact = size.width < 760
    const travel = motion.current.camera
    const depth = compact ? 13 + travel * 3 : 13.3 + travel * 4
    camera.position.set(0, 4.8 + travel * 0.4, depth)
    camera.lookAt(0, 1.45 + travel * (compact ? 1.2 : 0.45), -0.15)
  })
  return null
}

function PalaceLights({ motion }) {
  const light = useRef()
  useFrame(() => {
    if (light.current) light.current.intensity = 1 + motion.current.glow * 18
  })
  return (
    <>
      <ambientLight intensity={0.68} color="#fff0dc" />
      <hemisphereLight args={['#fff8e7', '#4b1721', 0.55]} />
      <directionalLight
        position={[-4, 7, 6]}
        intensity={2.7}
        color="#ffe5b4"
        castShadow
        shadow-mapSize-width={1536}
        shadow-mapSize-height={1536}
      />
      <pointLight position={[-3.4, 2.4, 1.2]} color="#ffc788" intensity={3.2} distance={8} />
      <pointLight position={[3.2, 3.5, -1]} color="#f2dba1" intensity={2.3} distance={8} />
      <pointLight ref={light} position={[0, 1.65, 0.4]} color="#ffd986" intensity={1} distance={6} />
    </>
  )
}

function InvitationStage({ opened, onOpen, onOpeningComplete, reducedMotion }) {
  const { invalidate } = useThree()
  const motion = useRef({ lid: 0, card: 0, clasp: 0, glow: 0, petals: 0, camera: 0 })
  const gold = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: GOLD, metalness: 0.62, roughness: 0.27, clearcoat: 0.42 }),
    [],
  )
  const ivory = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: IVORY, roughness: 0.47, clearcoat: 0.16 }),
    [],
  )

  return (
    <>
      <OpeningDirector
        opened={opened}
        onOpeningComplete={onOpeningComplete}
        reducedMotion={reducedMotion}
        invalidate={invalidate}
        motion={motion}
      />
      <SceneCamera motion={motion} />
      <PalaceLights motion={motion} />
      <PalaceArchitecture gold={gold} ivory={ivory} />
      <mesh position={[0, 0.06, 0.44]} receiveShadow castShadow>
        <cylinderGeometry args={[2.12, 2.2, 0.12, 96]} />
        <meshPhysicalMaterial color="#650f24" roughness={0.91} sheen={0.48} sheenColor="#e8c4bd" />
      </mesh>
      <mesh position={[0, 0.122, 0.44]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.04, 0.026, 10, 128]} />
        <primitive object={gold} attach="material" />
      </mesh>
      <InvitationChest opening={opened} motion={motion} onOpen={onOpen} />
      <PetalFall motion={motion} />
    </>
  )
}

export default function PalaceScene({ opened, active, onOpen, onOpeningComplete }) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const handlePointer = (event) => {
    if (event.type === 'click' && !opened) onOpen()
  }

  return (
    <Canvas
      shadows="percentage"
      frameloop={active && !reducedMotion ? 'always' : 'demand'}
      dpr={[1, 1.35]}
      camera={{ position: [0, 4.8, 13.3], fov: 38, near: 0.1, far: 80 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      onPointerMissed={handlePointer}
      onCreated={({ gl }) => {
        gl.setClearColor('#650f24', 0)
        gl.outputColorSpace = THREE.SRGBColorSpace
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.12
      }}
      aria-label="A rose velvet invitation chest in a candlelit Indian palace"
    >
      <fog attach="fog" args={['#6c2131', 15, 29]} />
      <InvitationStage
        opened={opened}
        onOpen={onOpen}
        onOpeningComplete={onOpeningComplete}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  )
}
