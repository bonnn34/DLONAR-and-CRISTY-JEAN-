"use client"

/* eslint-disable react/no-unknown-property */
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { forwardRef, useRef, useMemo, useLayoutEffect, useEffect } from "react"
import { Color } from "three"

const hexToNormalizedRGB = (hex) => {
  hex = String(hex || "").replace("#", "")
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("")
  if (!/^[0-9a-f]{6}/i.test(hex)) hex = "E0B4B1"
  return [
    Number.parseInt(hex.slice(0, 2), 16) / 255,
    Number.parseInt(hex.slice(2, 4), 16) / 255,
    Number.parseInt(hex.slice(4, 6), 16) / 255,
  ]
}

const vertexShader = `
varying vec2 vUv;
varying vec3 vPosition;

void main() {
  vPosition = position;
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const fragmentShader = `
varying vec2 vUv;
varying vec3 vPosition;

uniform float uTime;
uniform vec3  uColor;
uniform float uSpeed;
uniform float uScale;
uniform float uRotation;
uniform float uNoiseIntensity;

const float e = 2.71828182845904523536;

float noise(vec2 texCoord) {
  float G = e;
  vec2  r = (G * sin(G * texCoord));
  return fract(r.x * r.y * (1.0 + texCoord.x));
}

vec2 rotateUvs(vec2 uv, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  mat2  rot = mat2(c, -s, s, c);
  return rot * uv;
}

void main() {
  float rnd        = noise(gl_FragCoord.xy);
  vec2  uv         = rotateUvs(vUv * uScale, uRotation);
  vec2  tex        = uv * uScale;
  float tOffset    = uSpeed * uTime;

  tex.y += 0.03 * sin(8.0 * tex.x - tOffset);

  float pattern = 0.6 +
                  0.4 * sin(5.0 * (tex.x + tex.y +
                                   cos(3.0 * tex.x + 5.0 * tex.y) +
                                   0.02 * tOffset) +
                           sin(20.0 * (tex.x + tex.y - 0.1 * tOffset)));

  vec4 col = vec4(uColor, 1.0) * vec4(pattern) - rnd / 15.0 * uNoiseIntensity;
  col.a = 1.0;
  gl_FragColor = col;
}
`

const SilkPlane = forwardRef(function SilkPlane({ uniforms }, ref) {
  const { viewport } = useThree()

  useLayoutEffect(() => {
    if (ref.current) {
      ref.current.scale.set(viewport.width, viewport.height, 1)
    }
  }, [ref, viewport])

  useFrame((_, delta) => {
    // clamp so the pattern doesn't jump after the tab was hidden
    ref.current.material.uniforms.uTime.value += 0.1 * Math.min(delta, 0.1)
  })

  return (
    <mesh ref={ref}>
      <planeGeometry args={[1, 1, 1, 1]} />
      <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} />
    </mesh>
  )
})
SilkPlane.displayName = "SilkPlane"

// The silk motion is slow and smooth, so ~30fps is visually identical to 60fps
// while halving GPU work. Rendering also pauses while the tab is hidden.
function FrameDriver({ fps = 30 }) {
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden) invalidate()
    }, 1000 / fps)
    return () => clearInterval(id)
  }, [invalidate, fps])
  return null
}

/** Pushes new prop values into the live uniforms and redraws at once (no remount, no time reset). */
function UniformSync({ uniforms, speed, scale, noiseIntensity, color, rotation }) {
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    uniforms.uSpeed.value = speed
    uniforms.uScale.value = scale
    uniforms.uNoiseIntensity.value = noiseIntensity
    uniforms.uColor.value.setRGB(...hexToNormalizedRGB(color))
    uniforms.uRotation.value = rotation
    invalidate()
  }, [uniforms, speed, scale, noiseIntensity, color, rotation, invalidate])
  return null
}

const Silk = ({ speed = 5, scale = 1, color = "#E0B4B1", noiseIntensity = 0.5, rotation = 0, fps = 30 }) => {
  const meshRef = useRef()

  // One uniforms object for the material's whole life: three.js keeps the object it was created with,
  // so replacing it would ignore new settings (and reset the animation clock).
  const uniforms = useMemo(
    () => ({
      uSpeed: { value: speed },
      uScale: { value: scale },
      uNoiseIntensity: { value: noiseIntensity },
      uColor: { value: new Color(...hexToNormalizedRGB(color)) },
      uRotation: { value: rotation },
      uTime: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  return (
    <Canvas
      dpr={1}
      frameloop="demand"
      gl={{ antialias: false, powerPreference: "low-power", alpha: false, stencil: false, depth: false }}
    >
      <SilkPlane ref={meshRef} uniforms={uniforms} />
      <UniformSync uniforms={uniforms} speed={speed} scale={scale} noiseIntensity={noiseIntensity} color={color} rotation={rotation} />
      <FrameDriver fps={fps} />
    </Canvas>
  )
}

export default Silk
