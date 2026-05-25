import { PerspectiveCamera, WebGLRenderer, Clock } from 'three'
import type Lenis from 'lenis'

export interface Screen {
  width: number
  height: number
  aspect: number
}

export interface Sizes {
  screen: Screen
  pixelRatio: number
}

export default class Commons {
  private constructor () {}

  private static instance: Commons | null = null

  lenis!: Lenis
  camera!: PerspectiveCamera
  renderer!: WebGLRenderer

  private time: Clock = new Clock()
  elapsedTime!: number

  sizes: Sizes = {
    screen: {
      width: typeof window !== 'undefined' ? window.innerWidth : 0,
      height: typeof window !== 'undefined' ? window.innerHeight : 0,
      aspect:
        typeof window !== 'undefined'
          ? window.innerWidth / window.innerHeight
          : 1
    },
    pixelRatio: this.getPixelRatio()
  }

  private distanceFromCamera: number = 1000

  static getInstance () {
    if (!this.instance) {
      this.instance = new Commons()
    }
    return this.instance
  }

  static resetInstance () {
    this.instance = null
  }

  init (lenis: Lenis) {
    this.lenis = lenis
    this.createCamera()
    this.createRenderer()
  }

  private getPixelRatio () {
    return Math.min(
      typeof window !== 'undefined' ? window.devicePixelRatio : 1,
      2
    )
  }

  private createCamera () {
    this.camera = new PerspectiveCamera(
      70,
      this.sizes.screen.aspect,
      200,
      2000
    )
    this.camera.position.z = this.distanceFromCamera
    this.syncDimensions()
    this.camera.updateProjectionMatrix()
  }

  private createRenderer () {
    this.renderer = new WebGLRenderer({
      alpha: true,
      antialias: true
    })

    this.renderer.setSize(this.sizes.screen.width, this.sizes.screen.height)
    this.renderer.setPixelRatio(this.sizes.pixelRatio)
    this.renderer.domElement.className = 'webgl-canvas'

    document.body.appendChild(this.renderer.domElement)
  }

  onResize () {
    this.sizes.screen = {
      width: window.innerWidth,
      height: window.innerHeight,
      aspect: window.innerWidth / window.innerHeight
    }
    this.sizes.pixelRatio = this.getPixelRatio()

    this.renderer.setSize(this.sizes.screen.width, this.sizes.screen.height)
    this.renderer.setPixelRatio(this.sizes.pixelRatio)

    this.onResizeCamera()
  }

  private onResizeCamera () {
    this.syncDimensions()
    this.camera.aspect = this.sizes.screen.aspect
    this.camera.updateProjectionMatrix()
  }

  private syncDimensions () {
    this.camera.fov =
      2 *
      Math.atan(this.sizes.screen.height / 2 / this.distanceFromCamera) *
      (180 / Math.PI)
  }

  update () {
    this.elapsedTime = this.time.getElapsedTime()
  }

  destroy () {
    if (this.renderer) {
      this.renderer.domElement.remove()
      this.renderer.dispose()
    }
    Commons.resetInstance()
  }
}
