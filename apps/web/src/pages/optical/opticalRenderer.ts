import { optical, vertices } from './shaders'
import type { OpticalState, Rail, sceneAt } from './opticalMotion'

const TAU = Math.PI * 2
const { sin, cos } = Math
type Vec = number[]
const sub = (a: Vec, b: Vec) => a.map((v, i) => v - b[i])
const cross = (a: Vec, b: Vec) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const normal = (v: Vec) => {
  const m = Math.hypot(...v) || 1
  return v.map((x) => x / m)
}
const powSigned = (value: number, power: number) =>
  Math.sign(value) * Math.pow(Math.abs(value), power)

function profile(layer: number, t: number, v: number) {
  const a = -0.91 + t * (4.8 + layer * 0.16)
  const r = 1.06 + 0.17 * cos(a * 2 + 0.35) + 0.081 * sin(a * 3)
  const end = Math.pow(Math.max(0, sin(Math.PI * t)), 0.41)
  const width = 0.175 + 0.1 * end + 0.037 * cos(a * 2 + layer * 0.67)
  const bevel = powSigned(cos(v), 0.52) * width
  const h = powSigned(sin(v), 0.6) * (0.076 + 0.041 * end)
  const fold = 0.6 * sin(a + 0.24) + 0.27 * cos(2 * a + layer * 0.68)
  const tilt = -0.52 + layer * 0.18
  const x = (r + bevel) * cos(a) * 1.07,
    y = (r + bevel) * sin(a) * 1.07 + layer * 0.054
  return [
    x * cos(tilt) - y * sin(tilt) + layer * 0.11 - 0.14,
    x * sin(tilt) + y * cos(tilt) + layer * 0.075 - 0.12,
    fold + bevel * 0.74 * sin(a + 0.5) + h + layer * 0.28,
  ]
}

function mesh() {
  const steps = 108,
    sides = 20,
    stride = sides + 1
  const vertices: number[] = [],
    faces: number[] = []
  for (let layer = 0; layer < 3; layer++) {
    const first = vertices.length / 9
    for (let i = 0; i <= steps; i++) {
      for (let j = 0; j <= sides; j++) {
        const t = i / steps,
          v = (j / sides) * TAU
        const p = profile(layer, t, v)
        const dt = sub(
          profile(layer, t + 0.0006, v),
          profile(layer, t - 0.0006, v),
        )
        const dv = sub(
          profile(layer, t, v + 0.002),
          profile(layer, t, v - 0.002),
        )
        vertices.push(...p, ...normal(cross(dt, dv)), t, j / sides, layer)
      }
    }
    for (let i = 0; i < steps; i++)
      for (let j = 0; j < sides; j++) {
        const a = first + i * stride + j,
          b = a + stride
        faces.push(a, b, a + 1, a + 1, b, b + 1)
      }
    for (const i of [0, steps]) {
      const t = i / steps
      const center = profile(layer, t, 0).map(
        (x, k) => (x + profile(layer, t, Math.PI)[k]) / 2,
      )
      const n = normal(
        sub(profile(layer, t + 0.005, 0), profile(layer, t - 0.005, 0)),
      ).map((x) => (i === 0 ? -x : x))
      const index = vertices.length / 9
      vertices.push(...center, ...n, t, 0.5, layer)
      for (let j = 0; j < sides; j++) {
        const a = first + i * stride + j
        faces.push(index, a, a + 1)
      }
    }
  }
  return {
    vertices: new Float32Array(vertices),
    faces: new Uint16Array(faces),
  }
}

type Scene = ReturnType<typeof sceneAt>
const uniforms = [
  'uAspect',
  'uPointer',
  'uRail',
  'uShift',
  'uDock',
  'pressure',
  'uIntro',
  'night',
  'phase',
] as const

export function createOpticalContext(canvas: HTMLCanvasElement) {
  return canvas.getContext('webgl', {
    alpha: true,
    antialias: true,
    depth: true,
    powerPreference: 'low-power',
  })
}

export function createOpticalRenderer(
  canvas: HTMLCanvasElement,
  gl: WebGLRenderingContext,
) {
  const shaders: WebGLShader[] = []
  const buffers: WebGLBuffer[] = []
  let program: WebGLProgram | null = null

  function dispose() {
    gl.useProgram(null)
    gl.bindBuffer(gl.ARRAY_BUFFER, null)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null)
    for (const shader of shaders.splice(0)) gl.deleteShader(shader)
    for (const buffer of buffers.splice(0)) gl.deleteBuffer(buffer)
    if (program) gl.deleteProgram(program)
    program = null
    canvas.width = canvas.height = 1
  }

  function compile(type: number, source: string) {
    const shader = gl.createShader(type)
    if (!shader) throw new Error('Unable to allocate shader')
    shaders.push(shader)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(
        gl.getShaderInfoLog(shader) || 'Shader compilation failed',
      )
    return shader
  }

  function buffer(data: Float32Array | Uint16Array, target: number) {
    const id = gl.createBuffer()
    if (!id) throw new Error('Unable to allocate buffer')
    buffers.push(id)
    gl.bindBuffer(target, id)
    gl.bufferData(target, data, gl.STATIC_DRAW)
    return id
  }

  try {
    const vs = compile(gl.VERTEX_SHADER, vertices)
    const fs = compile(gl.FRAGMENT_SHADER, optical)
    const id = gl.createProgram()
    if (!id) throw new Error('Unable to allocate program')
    program = id
    gl.attachShader(id, vs)
    gl.attachShader(id, fs)
    gl.linkProgram(id)
    if (!gl.getProgramParameter(id, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(id) || 'Shader linking failed')
    for (const shader of shaders.splice(0)) {
      gl.detachShader(id, shader)
      gl.deleteShader(shader)
    }

    const model = mesh()
    gl.useProgram(id)
    buffer(model.vertices, gl.ARRAY_BUFFER)
    buffer(model.faces, gl.ELEMENT_ARRAY_BUFFER)
    if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR)
      throw new Error('Unable to allocate scene buffers')
    for (const [name, size, offset] of [
      ['aPosition', 3, 0],
      ['aNormal', 3, 3],
      ['aUV', 2, 6],
      ['aLayer', 1, 8],
    ] as const) {
      const location = gl.getAttribLocation(id, name)
      gl.enableVertexAttribArray(location)
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 36, offset * 4)
    }
    const u = Object.fromEntries(
      uniforms.map((name) => [name, gl.getUniformLocation(id, name)]),
    ) as Record<(typeof uniforms)[number], WebGLUniformLocation | null>
    gl.clearColor(0, 0, 0, 0)
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LEQUAL)

    function draw(
      input: OpticalState,
      scene: Scene,
      rail: Rail,
      intro: number,
      width: number,
      height: number,
    ) {
      if (gl.isContextLost()) return false
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      gl.viewport(0, 0, width, height)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      const aspect = width / height
      gl.uniform2f(
        u.uAspect,
        0.465 / Math.max(1, aspect),
        0.465 * Math.min(1, aspect),
      )
      gl.uniform2f(u.uPointer, input.x, input.y)
      gl.uniform4f(u.uRail, ...rail)
      gl.uniform1f(u.phase, scene.split)
      gl.uniform1f(u.uShift, scene.shift)
      gl.uniform1f(u.uDock, scene.dock)
      gl.uniform1f(u.pressure, input.pressure)
      gl.uniform1f(u.uIntro, intro)
      gl.uniform1f(u.night, input.theme)
      gl.drawElements(gl.TRIANGLES, model.faces.length, gl.UNSIGNED_SHORT, 0)
      return true
    }
    return { draw, dispose }
  } catch (error) {
    dispose()
    throw error
  }
}
