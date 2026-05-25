declare module 'troika-three-text' {
  import type { Object3D, ShaderMaterial, Vector3 } from 'three'

  export class Text extends Object3D {
    text: string
    font: string
    fontSize: number
    letterSpacing: number
    lineHeight: number
    maxWidth: number
    whiteSpace: string
    textAlign: string
    anchorX: string
    anchorY: string
    material: ShaderMaterial
    position: Vector3
    sync: (callback?: () => void) => void
  }
}
