import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import {
  LinearMipmapLinearFilter,
  Matrix4,
  Object3D,
  Quaternion,
  Raycaster,
  SRGBColorSpace,
  Vector2,
  Vector3,
  type Group,
  type Mesh,
  type Texture,
} from 'three'
import type { GalleryStage } from '../types.ts'
import { FrameMaterial, type TileUniform } from '../materials/createPhotoMaterial.ts'
import { carouselTileSize, textureAspect, tileAspectRatio } from '../utils/photoAspect.ts'
import { samplePhotoUrls, samplePhotos } from '../samplePhotos.ts'
import { frameStageCamera } from '../utils/frameStageCamera.ts'
import {
  COMPACT_STAGE_WIDTH,
  COMPACT_TILE_SEGMENTS,
  WIDE_TILE_SEGMENTS,
  galleryNeedsFrames,
  prepareGalleryTexture,
} from '../utils/galleryPerformance.ts'
import {
  frontIndex,
  nearestAngle,
  rotationForIndex,
  shouldAdvanceCarousel,
  tileProgress,
} from '../utils/galleryMotion.ts'
import { createTileGeometry } from '../utils/roundedRectGeometry.ts'
import {
  BURST_SECONDS,
  GLOBE_RADIUS,
  GLOBE_TILE_COUNT,
  carouselPose,
  createGlobeLayout,
  frameOpacity,
  globeGapWorld,
  globeTileAxes,
  outwardControl,
  photoIndexForTile,
  quadraticBezier,
  rotateY,
  tileBlur,
} from '../utils/tileLayout.ts'
import { GlobeShell } from './GlobeShell.tsx'
import { PhotoTile, type TileBinding } from './PhotoTile.tsx'
import { UniverseBackground } from '../universe/UniverseBackground.tsx'

export type GalleryApi = {
  explore: () => void
  skip: () => void
  step: (direction: -1 | 1) => void
  focusTile: (index: number) => void
}

export type GallerySceneProps = {
  stage: GalleryStage
  reducedMotion: boolean
  paused: boolean
  apiRef: MutableRefObject<GalleryApi | null>
  onStage: (stage: GalleryStage) => void
  onActiveIndex: (index: number) => void
  onOpenTile: (index: number) => void
  onReady: () => void
}

type MotionState = {
  spin: number
  tiltX: number
  tiltZ: number
  targetTiltX: number
  targetTiltZ: number
  burst: number
  bursting: boolean
  carousel: number
  carouselTarget: number
  snapping: boolean
  settling: boolean
  velocity: number
  dragging: boolean
  startX: number
  startY: number
  lastX: number
  moved: boolean
  finePointer: boolean
  autoplayIdle: number
}

useTexture.preload([...samplePhotoUrls])

function configureTextures(loaded: Texture | Texture[]) {
  const maps = Array.isArray(loaded) ? loaded : [loaded]
  for (const texture of maps) {
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
    texture.minFilter = LinearMipmapLinearFilter
    texture.generateMipmaps = true
    texture.needsUpdate = true
  }
}

export function GalleryScene({
  stage,
  reducedMotion,
  paused,
  apiRef,
  onStage,
  onActiveIndex,
  onOpenTile,
  onReady,
}: GallerySceneProps) {
  const root = useRef<Group>(null)
  const groups = useRef<Array<Group | null>>([])
  const blurs = useRef<Array<TileUniform | null>>([])
  const curves = useRef<Array<TileUniform | null>>([])
  const tileAspects = useRef<Array<TileUniform | null>>([])
  const frames = useRef<Array<Mesh | null>>([])
  const stageRef = useRef(stage)
  const reducedRef = useRef(reducedMotion)
  const pausedRef = useRef(paused)
  const onStageRef = useRef(onStage)
  const onActiveIndexRef = useRef(onActiveIndex)
  const onOpenTileRef = useRef(onOpenTile)
  const onReadyRef = useRef(onReady)
  const announcedReady = useRef(false)
  const lastIndex = useRef(-1)
  const burstProgress = useRef(reducedMotion ? 1 : 0)
  const textures = useTexture([...samplePhotoUrls], configureTextures)
  const { gl, camera, size, setFrameloop, invalidate } = useThree()
  const compact = size.width > 0 && size.width < COMPACT_STAGE_WIDTH
  const globeGap = globeGapWorld(
    size.height,
    compact ? 16.4 - GLOBE_RADIUS : 11.15 - GLOBE_RADIUS,
    compact ? 44 : 30,
  )
  const globeLayout = useMemo(() => createGlobeLayout(globeGap), [globeGap])
  const globePoints = globeLayout.points
  const globeHeight = globeLayout.height
  const globeWidth = globeLayout.width
  const tileGeometry = useMemo(
    () => createTileGeometry(compact ? COMPACT_TILE_SEGMENTS : WIDE_TILE_SEGMENTS),
    [compact],
  )
  const loopMode = useRef<'always' | 'demand'>('always')

  const scratch = useMemo(
    () => ({
      normal: new Vector3(),
      yAxis: new Vector3(0, 1, 0),
      globeQuat: new Quaternion(),
      carouselQuat: new Quaternion(),
      basis: new Matrix4(),
      right: new Vector3(),
      up: new Vector3(),
      raycaster: new Raycaster(),
      ndc: new Vector2(),
    }),
    [],
  )

  const motion = useRef<MotionState>({
    spin: 0,
    tiltX: 0,
    tiltZ: 0,
    targetTiltX: 0,
    targetTiltZ: 0,
    burst: reducedMotion ? 1 : 0,
    bursting: false,
    carousel: 0,
    carouselTarget: 0,
    snapping: false,
    settling: false,
    velocity: 0,
    dragging: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    moved: false,
    finePointer: true,
    autoplayIdle: 0,
  })

  const syncLoop = useCallback(
    (needsFrames: boolean) => {
      const next = needsFrames ? 'always' : 'demand'
      if (loopMode.current === next) {
        return
      }
      loopMode.current = next
      setFrameloop(next)
    },
    [setFrameloop],
  )
  const syncLoopRef = useRef(syncLoop)

  useLayoutEffect(() => {
    stageRef.current = stage
    reducedRef.current = reducedMotion
    pausedRef.current = paused
    onStageRef.current = onStage
    onActiveIndexRef.current = onActiveIndex
    onOpenTileRef.current = onOpenTile
    onReadyRef.current = onReady
    syncLoopRef.current = syncLoop
  }, [onActiveIndex, onOpenTile, onReady, onStage, paused, reducedMotion, stage, syncLoop])

  const registerTile = useCallback((index: number, binding: TileBinding | null) => {
    groups.current[index] = binding?.group ?? null
    blurs.current[index] = binding?.blur ?? null
    curves.current[index] = binding?.curve ?? null
    tileAspects.current[index] = binding?.tileAspect ?? null
    frames.current[index] = binding?.frame ?? null
  }, [])

  useEffect(() => {
    return () => {
      tileGeometry.dispose()
    }
  }, [tileGeometry])

  useLayoutEffect(() => {
    const maps = Array.isArray(textures) ? textures : [textures]
    const fullResolution = stage !== 'globe'
    for (const texture of maps) {
      prepareGalleryTexture(texture, compact, fullResolution)
    }
  }, [compact, stage, textures])

  useEffect(() => {
    motion.current.finePointer = window.matchMedia('(pointer: fine)').matches
  }, [])

  useEffect(() => {
    if (paused) {
      syncLoop(false)
      return
    }
    syncLoop(true)
  }, [paused, syncLoop])

  useEffect(() => {
    invalidate()
  }, [invalidate, size.height, size.width])

  useEffect(() => {
    const focusIndex = (index: number) => {
      const current = motion.current
      if (current.burst < 1 && !reducedRef.current) {
        return
      }
      syncLoopRef.current(true)
      current.autoplayIdle = 0
      const wrapped = ((index % GLOBE_TILE_COUNT) + GLOBE_TILE_COUNT) % GLOBE_TILE_COUNT
      const target = nearestAngle(current.carousel, rotationForIndex(wrapped, GLOBE_TILE_COUNT))
      current.velocity = 0
      current.settling = false
      if (reducedRef.current) {
        current.carousel = target
        current.carouselTarget = target
        current.snapping = false
        return
      }
      current.carouselTarget = target
      current.snapping = true
    }

    apiRef.current = {
      explore: () => {
        const current = motion.current
        if (current.burst >= 1 || current.bursting) {
          return
        }
        syncLoopRef.current(true)
        if (reducedRef.current) {
          current.burst = 1
          onStageRef.current('carousel')
          return
        }
        current.bursting = true
        current.velocity = 0
        current.snapping = false
        current.settling = false
        onStageRef.current('bursting')
      },
      skip: () => {
        const current = motion.current
        syncLoopRef.current(true)
        current.burst = 1
        current.bursting = false
        current.targetTiltX = 0
        current.targetTiltZ = 0
        onStageRef.current('carousel')
      },
      step: (direction) => {
        focusIndex(frontIndex(motion.current.carousel, GLOBE_TILE_COUNT) + direction)
      },
      focusTile: (index) => {
        focusIndex(index)
      },
    }

    return () => {
      apiRef.current = null
    }
  }, [apiRef])

  useEffect(() => {
    const element = gl.domElement

    const tileIndexAt = (event: PointerEvent): number | null => {
      const rect = element.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0 || !root.current) {
        return null
      }
      scratch.ndc.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      )
      scratch.raycaster.setFromCamera(scratch.ndc, camera)
      const hits = scratch.raycaster.intersectObjects(root.current.children, true)
      const first = hits[0]
      if (!first) {
        return null
      }
      return readTileIndex(first.object)
    }

    const onPointerDown = (event: PointerEvent) => {
      if (pausedRef.current) {
        return
      }
      syncLoopRef.current(true)
      const current = motion.current
      current.dragging = true
      current.moved = false
      current.startX = event.clientX
      current.startY = event.clientY
      current.lastX = event.clientX
      element.setPointerCapture(event.pointerId)
    }

    const onPointerMove = (event: PointerEvent) => {
      const current = motion.current
      const rect = element.getBoundingClientRect()
      const nx = rect.width === 0 ? 0 : ((event.clientX - rect.left) / rect.width) * 2 - 1
      const ny = rect.height === 0 ? 0 : -((event.clientY - rect.top) / rect.height) * 2 + 1

      if (current.dragging) {
        const dx = event.clientX - current.lastX
        current.lastX = event.clientX
        if (Math.hypot(event.clientX - current.startX, event.clientY - current.startY) > 8) {
          current.moved = true
        }
        if (stageRef.current === 'carousel' && current.moved) {
          const delta = -dx * 0.0052
          current.carousel += delta
          current.carouselTarget = current.carousel
          current.velocity = delta
          current.snapping = false
          current.settling = false
          current.autoplayIdle = 0
          event.preventDefault()
        }
        return
      }

      if (stageRef.current === 'globe' && current.finePointer && !reducedRef.current) {
        current.targetTiltX = clamp(ny * 0.1, -0.1, 0.1)
        current.targetTiltZ = clamp(nx * 0.14, -0.14, 0.14)
      }
    }

    const onPointerUp = (event: PointerEvent) => {
      const current = motion.current
      if (!current.dragging) {
        return
      }
      current.dragging = false
      if (element.hasPointerCapture(event.pointerId)) {
        element.releasePointerCapture(event.pointerId)
      }
      if (pausedRef.current) {
        return
      }
      if (current.moved && stageRef.current === 'carousel') {
        current.settling = true
        return
      }
      if (current.moved) {
        return
      }
      if (stageRef.current === 'bursting') {
        apiRef.current?.skip()
        return
      }
      if (stageRef.current === 'globe') {
        apiRef.current?.explore()
        return
      }

      const hit = tileIndexAt(event)
      const active = frontIndex(current.carousel, GLOBE_TILE_COUNT)
      if (hit === null || hit === active) {
        onOpenTileRef.current(active)
        return
      }
      apiRef.current?.focusTile(hit)
    }

    element.addEventListener('pointerdown', onPointerDown)
    element.addEventListener('pointermove', onPointerMove)
    element.addEventListener('pointerup', onPointerUp)
    element.addEventListener('pointercancel', onPointerUp)

    return () => {
      element.removeEventListener('pointerdown', onPointerDown)
      element.removeEventListener('pointermove', onPointerMove)
      element.removeEventListener('pointerup', onPointerUp)
      element.removeEventListener('pointercancel', onPointerUp)
    }
  }, [apiRef, camera, gl, scratch])

  const placeTiles = useCallback(() => {
    const current = motion.current
    for (let index = 0; index < GLOBE_TILE_COUNT; index += 1) {
      const group = groups.current[index]
      const base = globePoints[index]
      const blur = blurs.current[index]
      const curve = curves.current[index]
      const tileAspect = tileAspects.current[index]
      const frame = frames.current[index]
      if (!group || !base || !blur || !curve || !tileAspect || !frame) {
        continue
      }

      const globe = rotateY(base, current.spin)
      const ring = carouselPose(index, GLOBE_TILE_COUNT, current.carousel)
      const progress = current.burst >= 1 ? 1 : tileProgress(current.burst, index)
      const control = outwardControl(globe, 0.95)
      const position = quadraticBezier(globe, control, ring.position, progress)

      const axes = globeTileAxes(globe)
      scratch.right.set(axes.right.x, axes.right.y, axes.right.z)
      scratch.up.set(axes.up.x, axes.up.y, axes.up.z)
      scratch.normal.set(axes.normal.x, axes.normal.y, axes.normal.z)
      scratch.basis.makeBasis(scratch.right, scratch.up, scratch.normal)
      scratch.globeQuat.setFromRotationMatrix(scratch.basis)
      scratch.carouselQuat.setFromAxisAngle(scratch.yAxis, ring.yaw)
      group.quaternion.copy(scratch.globeQuat).slerp(scratch.carouselQuat, progress)
      group.position.set(position.x, position.y, position.z)

      const maps = Array.isArray(textures) ? textures : [textures]
      const texture = maps[photoIndexForTile(index, samplePhotos.length)]
      const imageAspect = texture ? textureAspect(texture) : 1
      const globeSize = { width: globeWidth, height: globeHeight }
      const carouselHeight = 0.38 + ring.emphasis * 0.96
      const carouselSize = carouselTileSize(carouselHeight, imageAspect)
      const reveal = Math.min(1, Math.max(0, (progress - 0.18) / 0.82))
      const ease = reveal * reveal * (3 - 2 * reveal)
      const scaleX = globeSize.width + (carouselSize.width - globeSize.width) * ease
      const scaleY = globeSize.height + (carouselSize.height - globeSize.height) * ease
      group.scale.set(scaleX, scaleY, scaleY)
      tileAspect.value = tileAspectRatio(scaleX, scaleY)

      blur.value = tileBlur(ring.depth, progress)
      curve.value = (1 - progress) ** 1.35
      const opacity = frameOpacity(progress)
      if (frame.material instanceof FrameMaterial) {
        frame.material.opacity = opacity
        frame.material.depthWrite = opacity > 0.75
      }
      frame.visible = opacity > 0.03
      group.renderOrder = Math.round((position.z + 3) * 12)
    }
    burstProgress.current = current.burst
  }, [globeHeight, globePoints, globeWidth, scratch, textures])

  useLayoutEffect(() => {
    frameStageCamera(camera, size.width, motion.current.burst)
    placeTiles()
  }, [camera, placeTiles, size.width])

  useFrame((_, delta) => {
    if (!announcedReady.current) {
      announcedReady.current = true
      onReadyRef.current()
    }
    const dt = Math.min(delta, 0.033)
    const current = motion.current
    frameStageCamera(camera, size.width, current.burst)
    const globeIdle = stageRef.current === 'globe' && !current.bursting && !reducedRef.current

    if (globeIdle) {
      current.spin += dt * 0.095
    }

    current.tiltX = damp(current.tiltX, globeIdle ? current.targetTiltX : 0, dt, 4.5)
    current.tiltZ = damp(current.tiltZ, globeIdle ? current.targetTiltZ : 0, dt, 4.5)

    if (current.bursting) {
      current.burst = Math.min(1, current.burst + dt / BURST_SECONDS)
      if (current.burst >= 1) {
        current.bursting = false
        onStageRef.current('carousel')
      }
    }

    if (!current.dragging && current.burst >= 1) {
      const carouselReady =
        stageRef.current === 'carousel' &&
        !pausedRef.current &&
        !reducedRef.current &&
        !current.settling
      const carouselIdle = carouselReady && !current.snapping
      if (carouselReady) {
        current.autoplayIdle += dt
        if (carouselIdle && shouldAdvanceCarousel(current.autoplayIdle)) {
          current.autoplayIdle = 0
          const nextIndex = frontIndex(current.carousel, GLOBE_TILE_COUNT) + 1
          const wrapped = ((nextIndex % GLOBE_TILE_COUNT) + GLOBE_TILE_COUNT) % GLOBE_TILE_COUNT
          current.carouselTarget = nearestAngle(
            current.carousel,
            rotationForIndex(wrapped, GLOBE_TILE_COUNT),
          )
          current.snapping = true
          current.velocity = 0
        }
      } else {
        current.autoplayIdle = 0
      }

      if (current.settling) {
        current.carousel += current.velocity
        current.velocity *= Math.exp(-3.6 * dt)
        if (Math.abs(current.velocity) < 0.0014) {
          const index = frontIndex(current.carousel, GLOBE_TILE_COUNT)
          current.carouselTarget = nearestAngle(
            current.carousel,
            rotationForIndex(index, GLOBE_TILE_COUNT),
          )
          current.settling = false
          current.snapping = !reducedRef.current
          if (reducedRef.current) {
            current.carousel = current.carouselTarget
          }
        }
      } else if (current.snapping) {
        const deltaAngle = current.carouselTarget - current.carousel
        current.carousel += deltaAngle * (1 - Math.exp(-9 * dt))
        if (Math.abs(deltaAngle) < 0.0006) {
          current.carousel = current.carouselTarget
          current.snapping = false
        }
      }
    }

    if (root.current) {
      root.current.rotation.x = current.tiltX
      root.current.rotation.z = current.tiltZ
    }

    placeTiles()
    syncLoop(
      galleryNeedsFrames({
        paused: pausedRef.current,
        reducedMotion: reducedRef.current,
        stage: stageRef.current,
        bursting: current.bursting,
        snapping: current.snapping,
        settling: current.settling,
        dragging: current.dragging,
        tiltX: current.tiltX,
        tiltZ: current.tiltZ,
        targetTiltX: current.targetTiltX,
        targetTiltZ: current.targetTiltZ,
      }),
    )

    const active = frontIndex(current.carousel, GLOBE_TILE_COUNT)
    if (active !== lastIndex.current) {
      lastIndex.current = active
      onActiveIndexRef.current(active)
    }
  })

  const maps = Array.isArray(textures) ? textures : [textures]

  return (
    <>
      <UniverseBackground compact={compact} reducedMotion={reducedMotion} />
      <group ref={root}>
        <GlobeShell burstRef={burstProgress} reducedMotion={reducedMotion} />
        {Array.from({ length: GLOBE_TILE_COUNT }, (_, index) => {
          const texture = maps[photoIndexForTile(index, samplePhotos.length)]
          if (!texture) {
            return null
          }
          return (
            <PhotoTile
              key={index}
              index={index}
              texture={texture}
              geometry={tileGeometry}
              onRegister={registerTile}
            />
          )
        })}
      </group>
    </>
  )
}

function readTileIndex(object: Object3D): number | null {
  let current: Object3D | null = object
  while (current) {
    const value: unknown = current.userData.tileIndex
    if (typeof value === 'number') {
      return value
    }
    current = current.parent
  }
  return null
}

function damp(current: number, target: number, delta: number, lambda: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * delta))
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
