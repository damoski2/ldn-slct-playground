import * as THREE from 'three'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import vertexShader from './shaders/backgroundTransition.vert'
import fragmentShader from './shaders/backgroundTransition.frag'

const DISPLACEMENT_MAP = '/displacement.jpg'

/** Seconds of smoothing applied to scroll-linked shader progress. */
const SCRUB_SMOOTHING = 1

export interface BackgroundSection {
  text: string
  image: string
}

interface Props {
  scrollWrapper: HTMLElement
  container: HTMLElement
  sections: BackgroundSection[]
  /** Hero, posthero, posthero2 panels (indices 0, 1, 2). */
  sectionPanels?: HTMLElement[]
}

type TransitionMaterial = THREE.ShaderMaterial & {
  uniforms: {
    u_texture0: THREE.IUniform<THREE.Texture | null>
    u_texture1: THREE.IUniform<THREE.Texture | null>
    u_displacement: THREE.IUniform<THREE.Texture | null>
    u_progress: THREE.IUniform<number>
    u_resolution: THREE.IUniform<THREE.Vector2>
    u_textureResolution0: THREE.IUniform<THREE.Vector2>
    u_textureResolution1: THREE.IUniform<THREE.Vector2>
    u_strength: THREE.IUniform<number>
    u_rgbShift: THREE.IUniform<number>
    u_scale: THREE.IUniform<number>
    u_darken: THREE.IUniform<number>
  }
}

export default class WebGLBagroundtransition {
  private readonly scrollWrapper: HTMLElement
  private readonly container: HTMLElement
  private readonly sections: BackgroundSection[]
  private readonly sectionPanels: HTMLElement[]

  private renderer!: THREE.WebGLRenderer
  private camera!: THREE.OrthographicCamera
  private scene!: THREE.Scene
  private mesh!: THREE.Mesh<THREE.PlaneGeometry, TransitionMaterial>

  private textures: THREE.Texture[] = []
  private postheroTrigger: ScrollTrigger | null = null
  private posthero2Trigger: ScrollTrigger | null = null

  private initialized = false

  constructor ({ scrollWrapper, container, sections, sectionPanels = [] }: Props) {
    this.scrollWrapper = scrollWrapper
    this.container = container
    this.sections = sections
    this.sectionPanels = sectionPanels
  }

  async init (): Promise<void> {
    if (this.initialized) return

    const width = this.container.clientWidth || window.innerWidth
    const height = this.container.clientHeight || window.innerHeight

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    this.renderer.setClearColor(0x000000, 1)
    this.renderer.setSize(width, height)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.container.prepend(this.renderer.domElement)

    this.camera = new THREE.OrthographicCamera(
      -width / 2,
      width / 2,
      height / 2,
      -height / 2,
      -1,
      1
    )

    this.scene = new THREE.Scene()

    const material = new THREE.ShaderMaterial({
      uniforms: {
        u_texture0: { value: null },
        u_texture1: { value: null },
        u_displacement: { value: null },
        u_progress: { value: 0 },
        u_resolution: { value: new THREE.Vector2(width, height) },
        u_textureResolution0: { value: new THREE.Vector2(1, 1) },
        u_textureResolution1: { value: new THREE.Vector2(1, 1) },
        u_strength: { value: 0.8 },
        u_rgbShift: { value: 0.05 },
        u_scale: { value: 0.15 },
        u_darken: { value: 0.42 }
      },
      vertexShader,
      fragmentShader,
      transparent: false
    }) as TransitionMaterial

    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      material
    )
    this.scene.add(this.mesh)

    try {
      const [loadedTextures, displacement] = await Promise.all([
        Promise.all(
          this.sections.map((section) => this.loadTexture(section.image))
        ),
        this.loadTexture(DISPLACEMENT_MAP)
      ])

      this.textures = loadedTextures
      const mat = this.mesh.material

      mat.uniforms.u_texture0.value = this.textures[0]
      mat.uniforms.u_texture1.value = this.textures[0]
      mat.uniforms.u_displacement.value = displacement
      this.setTextureResolution(mat, 0, this.textures[0])
      this.setTextureResolution(mat, 1, this.textures[0])

      this.createTransitionTrigger()

      this.initialized = true
      this.syncFromScroll()
      this.render()
    } catch (err) {
      console.error('Error initializing background transition:', err)
      throw err
    }
  }

  render (): void {
    if (!this.initialized) return
    this.renderer.render(this.scene, this.camera)
  }

  onResize (): void {
    if (!this.initialized) return

    const { clientWidth: width, clientHeight: height } = this.container

    this.renderer.setSize(width, height)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    this.camera.left = -width / 2
    this.camera.right = width / 2
    this.camera.top = height / 2
    this.camera.bottom = -height / 2
    this.camera.updateProjectionMatrix()

    this.mesh.geometry.dispose()
    this.mesh.geometry = new THREE.PlaneGeometry(width, height)
    this.mesh.material.uniforms.u_resolution.value.set(width, height)

    ScrollTrigger.refresh()
    this.syncFromScroll()
  }

  destroy (): void {
    this.postheroTrigger?.kill()
    this.postheroTrigger = null
    this.posthero2Trigger?.kill()
    this.posthero2Trigger = null

    this.textures.forEach((texture) => texture.dispose())
    this.textures = []

    if (this.mesh) {
      const displacement = this.mesh.material.uniforms.u_displacement.value
      displacement?.dispose()
      this.mesh.geometry.dispose()
      this.mesh.material.dispose()
    }

    this.renderer?.dispose()
    this.renderer?.domElement.remove()
    this.initialized = false
  }

  /**
   * Two scrub triggers — one per section change.
   *
   * Each transition runs while the next panel is *entering* the viewport
   * (its top travels from the bottom of the viewport to the top of the
   * viewport — exactly one viewport height of scroll). That means the new
   * background image is fully visible by the time the new section snaps to
   * the top of the screen, instead of lagging behind it.
   *
   *   1 → 2: posthero  | start: top bottom | end: top top
   *   2 → 3: posthero2 | start: top bottom | end: top top
   */
  private createTransitionTrigger (): void {
    const posthero = this.sectionPanels[1]
    const posthero2 = this.sectionPanels[2]
    if (!posthero || !posthero2 || this.textures.length < 2) return

    this.postheroTrigger = ScrollTrigger.create({
      trigger: posthero,
      start: 'top bottom',
      end: 'top top',
      scrub: SCRUB_SMOOTHING,
      invalidateOnRefresh: true,
      onUpdate: () => this.syncFromScroll()
    })

    this.posthero2Trigger = ScrollTrigger.create({
      trigger: posthero2,
      start: 'top bottom',
      end: 'top top',
      scrub: SCRUB_SMOOTHING,
      invalidateOnRefresh: true,
      onUpdate: () => this.syncFromScroll()
    })
  }

  /** Sync shader uniforms to current scrub values; safe to call every frame. */
  syncFromScroll (): void {
    if (!this.initialized) return

    const t1 = this.postheroTrigger?.progress ?? 0
    const t2 = this.posthero2Trigger?.progress ?? 0

    // Once segment 2 starts, it owns the display. Both segments converge at
    // image 2 (segment 0 progress=1 == segment 1 progress=0), so the handoff
    // is visually seamless even with scrub lag.
    if (t2 > 0) {
      this.applySegment(1, t2)
    } else {
      this.applySegment(0, t1)
    }
  }

  private applySegment (segmentIndex: number, localProgress: number): void {
    const segmentCount = this.textures.length - 1
    if (segmentCount <= 0) return

    const fromIndex = Math.min(segmentIndex, segmentCount - 1)
    const toIndex = Math.min(fromIndex + 1, segmentCount)
    const t = Math.min(Math.max(localProgress, 0), 1)

    const material = this.mesh.material
    if (material.uniforms.u_texture0.value !== this.textures[fromIndex]) {
      material.uniforms.u_texture0.value = this.textures[fromIndex]
      this.setTextureResolution(material, 0, this.textures[fromIndex])
    }
    if (material.uniforms.u_texture1.value !== this.textures[toIndex]) {
      material.uniforms.u_texture1.value = this.textures[toIndex]
      this.setTextureResolution(material, 1, this.textures[toIndex])
    }
    material.uniforms.u_progress.value = t
  }

  private loadTexture (url: string): Promise<THREE.Texture> {
    return new Promise((resolve, reject) => {
      new THREE.TextureLoader().load(
        url,
        (texture) => {
          texture.wrapS = THREE.ClampToEdgeWrapping
          texture.wrapT = THREE.ClampToEdgeWrapping
          texture.colorSpace = THREE.SRGBColorSpace
          texture.needsUpdate = true
          resolve(texture)
        },
        undefined,
        reject
      )
    })
  }

  private setTextureResolution (
    material: TransitionMaterial,
    index: 0 | 1,
    texture: THREE.Texture
  ): void {
    const image = texture.image as HTMLImageElement | undefined
    if (image?.width) {
      material.uniforms[`u_textureResolution${index}`].value.set(
        image.width,
        image.height
      )
    }
  }
}
