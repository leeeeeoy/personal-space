export type Material = 0 | 1

const vertex = `
attribute vec2 aSurface;
uniform vec2 uPointer;
uniform float uScroll;
uniform float uMaterial;
varying vec3 vPosition;
varying vec3 vNormal;
varying vec2 vSurface;

mat2 turn(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}

vec3 surface(float t, float v) {
  float signBend = sin(t - 0.5);
  float bend = uScroll * 0.22 + uPointer.x * 0.12;
  float r = 0.86 + 0.20 * cos(2.0*t + 0.7) + 0.09 * sin(3.0*t - 0.1);
  float z = 0.34 * sin(2.0*t - 0.62) + 0.20 * cos(t + 0.7);
  float width = 0.25 + 0.11 * sin(t + 0.8) + 0.05 * cos(3.0*t);
  float thickness = 0.085 + 0.028 * cos(t + 0.34);
  float twist = 0.35 + 1.28 * sin(t + 0.66) + 0.43 * sin(2.0*t - 0.84);
  if (uMaterial > 0.5) {
    r = 0.79 + 0.18 * cos(t - 0.13) - 0.19 * cos(2.0*t + 0.9);
    z = 0.26 * sin(2.0*t + 0.9) - 0.46 * cos(t + 0.2);
    width = 0.34 + 0.13 * cos(t + 0.7);
    thickness = 0.23 + 0.08 * sin(t + 1.0);
    twist = 0.03 + 0.70 * sin(t + 0.4);
    bend *= 0.17;
  }
  vec2 profile = turn(twist + bend*signBend) * vec2(width*cos(v), thickness*sin(v));
  r += profile.x;
  vec3 p = vec3(r * cos(t) * 1.06, r * sin(t) * 0.91, z + profile.y);
  p.z += bend * cos(2.0*t + 0.6);
  p.xz = turn(-0.32 + uPointer.x*0.15 - uScroll*0.14) * p.xz;
  p.yz = turn(0.20 - uPointer.y*0.12 + uScroll*0.19) * p.yz;
  p.xy = turn(-0.49 + uScroll*0.13) * p.xy;
  return p;
}

void main() {
  vec2 uv = aSurface * 6.2831853;
  vec3 p = surface(uv.x, uv.y);
  vec3 along = surface(uv.x + 0.0025, uv.y) - surface(uv.x - 0.0025, uv.y);
  vec3 across = surface(uv.x, uv.y + 0.0035) - surface(uv.x, uv.y - 0.0035);
  vNormal = normalize(cross(along, across));
  vPosition = p;
  vSurface = uv;
  float perspective = 1.0 - p.z * 0.18;
  gl_Position = vec4(p.x * 0.69, p.y * 0.69, -p.z * 0.54, perspective);
}
`

const fragment = `
precision highp float;
uniform float uLight;
uniform float uMaterial;
uniform vec2 uPointer;
varying vec3 vPosition;
varying vec3 vNormal;
varying vec2 vSurface;

float panel(vec3 ray, vec3 direction, float focus) {
  return pow(max(0.0, dot(ray, normalize(direction))), focus);
}

void main() {
  vec3 normal = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 eye = normalize(vec3(0.0, 0.0, 5.5) - vPosition);
  vec3 reflected = reflect(-eye, normal);
  float facing = max(dot(normal, eye), 0.0);
  float rim = pow(1.0 - facing, 2.3);
  float key = panel(reflected, vec3(-0.44 + uPointer.x*0.11, 0.68, 0.57), 14.0);
  float box = pow(max(0.0, dot(reflected, normalize(vec3(-0.1, 0.85, 0.55)))), 6.0);
  box *= 1.0 - smoothstep(0.16, 0.56, abs(reflected.x + 0.17));
  float fill = panel(reflected, vec3(0.60, -0.23, 0.59), 5.0);
  float bounce = panel(reflected, vec3(-0.17, -0.91, 0.18), 8.0);
  float line = panel(reflected, vec3(0.86, 0.35, -0.56), 21.0);
  float diffuse = max(dot(normal, normalize(vec3(-0.54, 0.71, 0.5))), 0.0);
  float rise = smoothstep(-1.0, 1.0, reflected.y);
  vec3 dark = vec3(0.037, 0.046, 0.065) + vec3(0.095, 0.076, 0.063)*rise;
  dark += diffuse * vec3(0.105, 0.102, 0.115);
  dark += key * vec3(0.82, 0.73, 0.60);
  dark += box * vec3(0.48, 0.46, 0.43);
  dark += fill * vec3(0.16, 0.24, 0.34) + bounce * vec3(0.23, 0.16, 0.12);
  dark += rim * vec3(0.12, 0.15, 0.18) + line * vec3(0.66, 0.73, 0.81);
  vec3 light = vec3(0.20, 0.24, 0.27) + diffuse * vec3(0.37, 0.39, 0.38);
  light += box * vec3(0.34, 0.32, 0.28) + key * vec3(0.50, 0.44, 0.34);
  light += fill * vec3(0.26, 0.31, 0.34) + bounce * vec3(0.26, 0.22, 0.18);
  light += rim * vec3(0.16, 0.20, 0.22) + line * vec3(0.34, 0.41, 0.47);
  vec3 color = mix(dark, light, uLight);
  if (uMaterial > 0.5) {
    float glow = panel(reflected, vec3(0.35, 0.22, 0.58), 3.0);
    float deep = smoothstep(-0.5, 0.8, vPosition.z);
    color = mix(vec3(0.10,0.15,0.26),vec3(0.33,0.43,0.48),diffuse + 0.12*deep);
    color += glow*vec3(0.15,0.26,0.30) + rim*vec3(0.15,0.15,0.25) + key*0.27;
    color += uLight*(vec3(0.08,0.11,0.12) + diffuse*0.13);
  }
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  float finish = sin(vSurface.x*102.0 + 1.1*sin(vSurface.y*7.0));
  color += (grain - 0.5)*0.017 + finish*0.007;
  gl_FragColor = vec4(color / (1.0 + 0.24*color), 1.0);
}
`

function mesh() {
  const length = 136
  const ring = 34
  const vertices = new Float32Array((length + 1) * (ring + 1) * 2)
  const indices = new Uint16Array(length * ring * 6)
  let cursor = 0
  for (let i = 0; i <= length; i++) {
    for (let j = 0; j <= ring; j++) {
      const a = i * (ring + 1) + j
      vertices[a * 2] = i / length
      vertices[a * 2 + 1] = j / ring
      if (i === length || j === ring) continue
      const b = a + ring + 1
      indices.set([a, b, a + 1, a + 1, b, b + 1], cursor)
      cursor += 6
    }
  }
  return { vertices, indices }
}

export function createSculpture(
  canvas: HTMLCanvasElement,
  material: Material = 0,
  preserveDrawingBuffer = false,
) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: true,
    depth: true,
    powerPreference: 'low-power',
    preserveDrawingBuffer,
  })
  if (!gl || gl.isContextLost()) return null

  const program = gl.createProgram()
  const buffers: WebGLBuffer[] = []
  const shaders: WebGLShader[] = []

  function dispose() {
    if (!gl) return
    for (const buffer of buffers) gl.deleteBuffer(buffer)
    for (const shader of shaders) gl.deleteShader(shader)
    gl.deleteProgram(program)
  }

  try {
    if (!program) throw new Error('WebGL program allocation failed')
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)
      if (!shader) throw new Error('WebGL shader allocation failed')
      shaders.push(shader)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(
          gl.getShaderInfoLog(shader) ?? 'Shader compilation failed',
        )
      gl.attachShader(program, shader)
    }

    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(program) ?? 'Shader linking failed')

    gl.useProgram(program)
    const { vertices, indices } = mesh()
    for (const [target, data] of [
      [gl.ARRAY_BUFFER, vertices],
      [gl.ELEMENT_ARRAY_BUFFER, indices],
    ] as const) {
      const buffer = gl.createBuffer()
      if (!buffer) throw new Error('WebGL buffer allocation failed')
      buffers.push(buffer)
      gl.bindBuffer(target, buffer)
      gl.bufferData(target, data, gl.STATIC_DRAW)
    }
    const surface = gl.getAttribLocation(program, 'aSurface')
    gl.enableVertexAttribArray(surface)
    gl.vertexAttribPointer(surface, 2, gl.FLOAT, false, 0, 0)
    const pointer = gl.getUniformLocation(program, 'uPointer')
    const scroll = gl.getUniformLocation(program, 'uScroll')
    const light = gl.getUniformLocation(program, 'uLight')
    gl.uniform1f(gl.getUniformLocation(program, 'uMaterial'), material)
    gl.enable(gl.DEPTH_TEST)
    gl.clearColor(0, 0, 0, 0)
    const context = gl

    return {
      dispose,
      draw(x: number, y: number, progress: number, theme: number) {
        if (context.isContextLost()) return false
        context.viewport(0, 0, canvas.width, canvas.height)
        context.clear(context.COLOR_BUFFER_BIT | context.DEPTH_BUFFER_BIT)
        context.uniform2f(pointer, x, y)
        context.uniform1f(scroll, progress)
        context.uniform1f(light, theme)
        context.drawElements(
          context.TRIANGLES,
          indices.length,
          context.UNSIGNED_SHORT,
          0,
        )
        return !context.isContextLost()
      },
    }
  } catch {
    dispose()
    return null
  }
}
