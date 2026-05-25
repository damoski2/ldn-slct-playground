import Commons from './Commons'
import * as THREE from 'three'
import fragmentShader from './shaders/text.frag'
import vertexShader from './shaders/text.vert'
import { Text } from 'troika-three-text'
import { inView, animate } from 'motion'

interface Props {
  scene: THREE.Scene
  element: HTMLElement
}

export default class WebGLText {
  private commons: Commons
  private scene: THREE.Scene
  private element: HTMLElement
  private computedStyle: CSSStyleDeclaration
  private font!: string
  private bounds!: DOMRect
  private color!: THREE.Color
  private material!: THREE.ShaderMaterial
  private mesh!: Text
  private y: number = 0
  private isVisible: boolean = false
  private resizeObserver!: ResizeObserver

  private weightToFontMap: Record<string, string> = {
    '900': '/fonts/Syne-Bold.ttf',
    '800': '/fonts/Syne-Extra.ttf',
    '700': '/fonts/Syne-Bold.ttf',
    '600': '/fonts/Syne-SemiBold.ttf',
    '500': '/fonts/Syne-Medium.ttf',
    '400': '/fonts/Syne-Regular.ttf',
    '300': '/fonts/Syne-Light.ttf',
    '200': '/fonts/Syne-ExtraLight.ttf',
    '100': '/fonts/Syne-Thin.ttf'
  }

  constructor ({ scene, element }: Props) {
    this.commons = Commons.getInstance()
    this.scene = scene
    this.element = element
    this.computedStyle = window.getComputedStyle(this.element)

    this.createFont()
    this.createColor()
    this.createBounds()
    this.createMaterial()
    this.createMesh()
    this.setStaticValues()

    this.mesh.visible = false
    this.scene.add(this.mesh)
    this.element.style.color = 'transparent'
    this.addEventListeners()
    this.observeLayout()
  }

  private lengthToPx (value: string): number {
    if (!value || value === 'none' || value === 'auto') return 0

    const fontSize = parseFloat(this.computedStyle.fontSize) || 16
    const rootSize =
      parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
    const parentWidth =
      this.element.parentElement?.getBoundingClientRect().width ??
      window.innerWidth
    const n = parseFloat(value)

    if (value.endsWith('px')) return n
    if (value.endsWith('em')) return n * fontSize
    if (value.endsWith('rem')) return n * rootSize
    if (value.endsWith('vw')) return (n / 100) * window.innerWidth
    if (value.endsWith('vh')) return (n / 100) * window.innerHeight
    if (value.endsWith('%')) return (n / 100) * parentWidth

    return n
  }

  /** Match Troika maxWidth to the element's CSS layout width. */
  private getLayoutWidth (): number {
    const rect = this.element.getBoundingClientRect()
    const { maxWidth, width } = this.computedStyle
    const parentWidth =
      this.element.parentElement?.getBoundingClientRect().width ??
      window.innerWidth

    const maxWidthPx = this.lengthToPx(maxWidth)
    const widthPx = this.lengthToPx(width)

    let layoutWidth = rect.width

    if (width === '100%' || (width.endsWith('%') && width !== 'auto')) {
      layoutWidth = widthPx > 0 ? widthPx : parentWidth
    } else if (widthPx > 0) {
      layoutWidth = widthPx
    }

    if (maxWidthPx > 0) {
      layoutWidth = layoutWidth > 0 ? Math.min(layoutWidth, maxWidthPx) : maxWidthPx
    }

    if (layoutWidth <= 0) {
      layoutWidth = this.element.offsetWidth || parentWidth
    }

    return layoutWidth
  }

  private observeLayout () {
    this.resizeObserver = new ResizeObserver(() => this.onResize())
    this.resizeObserver.observe(this.element)
    if (this.element.parentElement) {
      this.resizeObserver.observe(this.element.parentElement)
    }
  }

  private createFont () {
    this.font =
      this.weightToFontMap[this.computedStyle.fontWeight] ||
      '/fonts/Humane-Regular.ttf'
  }

  private createBounds () {
    this.bounds = this.element.getBoundingClientRect()
    this.y = this.bounds.top + this.commons.lenis.actualScroll
  }

  private createColor () {
    const cssColor = this.computedStyle.getPropertyValue('--webgl-color').trim()
    this.color = new THREE.Color(cssColor || '#ffffff')
  }

  private createMaterial () {
    this.material = new THREE.ShaderMaterial({
      fragmentShader,
      vertexShader,
      uniforms: {
        uProgress: new THREE.Uniform(0),
        uHeight: new THREE.Uniform(this.bounds.height),
        uColor: new THREE.Uniform(this.color)
      }
    })
  }

  private createMesh () {
    this.mesh = new Text()
    this.mesh.text = this.element.innerText
    this.mesh.font = this.font
    this.mesh.anchorX =
      this.computedStyle.textAlign === 'center' ? 'center' : '0%'
    this.mesh.anchorY = '50%'
    this.mesh.material = this.material
  }

  private setStaticValues () {
    const { fontSize, letterSpacing, lineHeight, whiteSpace, textAlign } =
      this.computedStyle

    const fontSizeNum = window.parseFloat(fontSize)

    this.mesh.fontSize = fontSizeNum
    this.mesh.textAlign = textAlign
    this.mesh.letterSpacing = parseFloat(letterSpacing) / fontSizeNum || 0
    this.mesh.lineHeight = parseFloat(lineHeight) / fontSizeNum || 1
    this.mesh.maxWidth = this.getLayoutWidth()
    this.mesh.whiteSpace = whiteSpace
    this.mesh.sync(() => {
      this.bounds = this.element.getBoundingClientRect()
      this.y = this.bounds.top + this.commons.lenis.actualScroll
      this.material.uniforms.uHeight.value = this.bounds.height
    })
  }

  show () {
    this.isVisible = true
    this.mesh.visible = true
    this.createBounds()

    animate(
      this.material.uniforms.uProgress,
      { value: 1 },
      { duration: 1.8, ease: [0.25, 1, 0.5, 1] }
    )
  }

  hide () {
    animate(
      this.material.uniforms.uProgress,
      { value: 0 },
      {
        duration: 1.8,
        onComplete: () => {
          this.isVisible = false
          this.mesh.visible = false
        }
      }
    )
  }

  onResize () {
    this.computedStyle = window.getComputedStyle(this.element)
    this.mesh.anchorX =
      this.computedStyle.textAlign === 'center' ? 'center' : '0%'
    this.createColor()
    this.createBounds()
    this.setStaticValues()
    this.material.uniforms.uHeight.value = this.bounds.height
    this.material.uniforms.uColor.value = this.color
  }

  update () {
    if (!this.isVisible) return

    this.mesh.position.y =
      -this.y +
      this.commons.lenis.animatedScroll +
      this.commons.sizes.screen.height / 2 -
      this.bounds.height / 2

    if (this.computedStyle.textAlign === 'center') {
      this.mesh.position.x =
        this.bounds.left +
        this.bounds.width / 2 -
        this.commons.sizes.screen.width / 2
    } else {
      this.mesh.position.x =
        this.bounds.left - this.commons.sizes.screen.width / 2
    }
  }

  private addEventListeners () {
    inView(
      this.element,
      () => {
        this.show()
        return () => this.hide()
      },
      {
        margin:
          this.element.dataset.webglZone === 'content'
            ? '0px 0px -40% 0px'
            : '0px 0px -10% 0px'
      }
    )
  }

  destroy () {
    this.resizeObserver?.disconnect()
    this.scene.remove(this.mesh)
    this.material.dispose()
  }
}
