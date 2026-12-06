"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  ClipboardList,
  GraduationCap,
  Pause,
  Play,
} from "lucide-react";

const STILL = "/atreya-bust-still.webp";

// 1 full revolution every 18 seconds (calm, readable pace)
const ORBIT_SPEED_RAD_PER_SEC = (Math.PI * 2) / 18;
// Starts with BAMS Scholar Hub front-center (90 deg)
const INITIAL_ORBIT_ANGLE = Math.PI / 2;

// Canvas extends 28% beyond the bust box so dissolved dust never clips at edges
const CANVAS_BLEED_FACTOR = 1.56;
const CANVAS_FIT_SCALE = 1 / CANVAS_BLEED_FACTOR;
const MAX_TOUCH_TRAIL = 4;

const FEATURES = [
  {
    title: "BAMS Scholar Hub",
    description: "Browse BAMS subjects",
    href: "/bams-scholar",
    icon: GraduationCap,
  },
  {
    title: "Handwritten Notes",
    description: "Review subject-wise notes",
    href: "/short-notes",
    icon: BookOpen,
  },
  {
    title: "MCQ Practice",
    description: "Practise by chapter",
    href: "/mcq-practice",
    icon: ClipboardList,
  },
] as const;

const VERTEX_SHADER_SOURCE = `
  precision mediump float;

  attribute vec3 aOrigin;
  attribute vec3 aScatter;
  attribute vec4 aColor;
  attribute vec2 aSeed;

  uniform float uTime;
  uniform float uDissolve;
  uniform vec2 uTilt;
  uniform float uPointScale;
  uniform float uFitScale;
  uniform vec4 uTrail[4];

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // 1. Desktop Full Dissolve (organic staggered scatter + gentle vortex)
    float stagger = aSeed.x * 0.30;
    float localProgress = clamp((uDissolve - stagger) / (1.0 - stagger), 0.0, 1.0);
    float ease = localProgress * localProgress * (3.0 - 2.0 * localProgress);

    float spinDir = aSeed.y > 1.0 ? 1.0 : -1.0;
    float spinAngle = ease * (0.95 + aSeed.x * 1.35) * spinDir;
    float cs = cos(spinAngle);
    float sn = sin(spinAngle);

    vec2 swirledScatter = vec2(
      aScatter.x * cs - aScatter.y * sn,
      aScatter.x * sn + aScatter.y * cs
    );

    vec3 ambientDrift = vec3(
      sin(uTime * 1.4 + aSeed.x * 26.0) * 0.022,
      cos(uTime * 1.15 + aSeed.y * 18.0) * 0.022,
      sin(uTime * 0.9 + aSeed.x * 15.0) * 0.018
    ) * ease;

    vec3 pos = aOrigin + vec3(swirledScatter, aScatter.z) * ease + ambientDrift;
    float scatterAmount = ease;

    // 2. Mobile Touch-Swirl (4-point finger wake)
    for (int i = 0; i < 4; i++) {
      vec4 tp = uTrail[i];
      if (tp.z > 0.005) {
        vec2 diff = pos.xy - tp.xy;
        float dist = length(diff);
        float influence = smoothstep(0.42, 0.0, dist) * tp.z;

        if (influence > 0.0) {
          vec2 dir = dist > 0.001 ? diff / dist : vec2(0.0, 1.0);
          vec2 tangent = vec2(-dir.y, dir.x) * tp.w;
          float push = influence * influence * (0.28 + aSeed.x * 0.24);
          pos.xy += (dir * 0.65 + tangent * 0.76) * push;
          pos.z += influence * (aSeed.x - 0.35) * 0.36;
          scatterAmount = max(scatterAmount, influence);
        }
      }
    }

    // 3. Subtle 2.5D Parallax Tilt
    float ry = uTilt.x * 0.16;
    float rx = uTilt.y * 0.09;
    float cy = cos(ry);
    float sy = sin(ry);
    float cx = cos(rx);
    float sx = sin(rx);

    vec3 rotPos = vec3(
      pos.x * cy + pos.z * sy,
      pos.y,
      -pos.x * sy + pos.z * cy
    );
    rotPos = vec3(
      rotPos.x,
      rotPos.y * cx - rotPos.z * sx,
      rotPos.y * sx + rotPos.z * cx
    );

    float perspective = 2.8 / (2.8 - rotPos.z);
    gl_Position = vec4(
      rotPos.xy * perspective * uFitScale,
      clamp(rotPos.z * 0.2, -0.9, 0.9),
      1.0
    );

    float sizeFactor = mix(1.0, 0.78, scatterAmount * 0.8);
    gl_PointSize = clamp(uPointScale * aSeed.y * sizeFactor * perspective, 1.5, 9.5);

    // Slight stardust lift while particles are dispersed
    vec3 highlight = aColor.rgb * 1.12 + vec3(0.04, 0.08, 0.05);
    vColor = mix(aColor.rgb, highlight, scatterAmount * 0.35);
    vAlpha = aColor.a * mix(1.0, 0.84, scatterAmount * 0.55);
  }
`;

const FRAGMENT_SHADER_SOURCE = `
  precision mediump float;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float alpha = smoothstep(0.5, 0.14, dist) * vAlpha;
    gl_FragColor = vec4(vColor * alpha, alpha);
  }
`;

interface TouchTrailNode {
  x: number;
  y: number;
  strength: number;
  spinSign: number;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createParticleProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  return program;
}

function sampleBustParticles(image: HTMLImageElement, sampleSize: number) {
  const offscreen = document.createElement("canvas");
  offscreen.width = sampleSize;
  offscreen.height = sampleSize;

  const ctx = offscreen.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  // Match CSS object-contain placement pixel-for-pixel
  const naturalW = image.naturalWidth || sampleSize;
  const naturalH = image.naturalHeight || sampleSize;
  const scale = Math.min(sampleSize / naturalW, sampleSize / naturalH);
  const drawW = naturalW * scale;
  const drawH = naturalH * scale;
  const offsetX = (sampleSize - drawW) / 2;
  const offsetY = (sampleSize - drawH) / 2;

  ctx.clearRect(0, 0, sampleSize, sampleSize);
  ctx.drawImage(image, offsetX, offsetY, drawW, drawH);

  const pixels = ctx.getImageData(0, 0, sampleSize, sampleSize).data;

  // First pass: count opaque sculpture pixels
  let count = 0;
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] > 28) count++;
  }

  if (count === 0) return null;

  // Interleaved: origin(3) + scatter(3) + color(4) + seed(2) = 12 floats/particle
  const data = new Float32Array(count * 12);
  const invSpan = 1 / Math.max(1, sampleSize - 1);
  const jitterAmp = 0.65 * invSpan;

  let cursor = 0;
  for (let py = 0; py < sampleSize; py++) {
    for (let px = 0; px < sampleSize; px++) {
      const idx = (py * sampleSize + px) * 4;
      const a = pixels[idx + 3];
      if (a <= 28) continue;

      const r = pixels[idx] / 255;
      const g = pixels[idx + 1] / 255;
      const b = pixels[idx + 2] / 255;
      const alpha = a / 255;

      const ox = px * invSpan * 2 - 1 + (Math.random() - 0.5) * jitterAmp;
      const oy = 1 - py * invSpan * 2 + (Math.random() - 0.5) * jitterAmp;
      const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
      const oz = (luminance - 0.45) * 0.26;

      // Outward radial + spherical scatter vector kept inside bleed bounds
      const radialLen = Math.hypot(ox, oy) || 0.001;
      const dirX = ox / radialLen + (Math.random() - 0.5) * 1.15;
      const dirY = oy / radialLen + (Math.random() - 0.5) * 1.15;
      const dirNorm = Math.hypot(dirX, dirY) || 1;
      const burstDist = 0.16 + Math.pow(Math.random(), 0.72) * 0.42;

      const sx = (dirX / dirNorm) * burstDist;
      const sy = (dirY / dirNorm) * burstDist + (Math.random() - 0.4) * 0.08;
      const sz = (Math.random() - 0.45) * 0.65;

      const seedX = Math.random();
      const seedY = 0.8 + Math.random() * 0.45;

      data[cursor++] = ox;
      data[cursor++] = oy;
      data[cursor++] = oz;

      data[cursor++] = sx;
      data[cursor++] = sy;
      data[cursor++] = sz;

      data[cursor++] = r;
      data[cursor++] = g;
      data[cursor++] = b;
      data[cursor++] = alpha;

      data[cursor++] = seedX;
      data[cursor++] = seedY;
    }
  }

  return { data, count };
}

export default function AtreyaSculptureHero() {
  const scene = useRef<HTMLDivElement>(null);
  const bustBoxRef = useRef<HTMLDivElement>(null);
  const hitZoneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  // Orbit card refs
  const angleRef = useRef(INITIAL_ORBIT_ANGLE);
  const cardHoveredRef = useRef(false);
  const cardFocusedRef = useRef(false);
  const manualPauseRef = useRef(false);
  const speedFactorRef = useRef(1);

  // Particle interaction refs
  const bustHoveredRef = useRef(false);
  const dissolveRef = useRef(0);
  const targetTiltRef = useRef({ x: 0, y: 0 });
  const currentTiltRef = useRef({ x: 0, y: 0 });
  const trailRef = useRef<TouchTrailNode[]>(
    Array.from({ length: MAX_TOUCH_TRAIL }, () => ({
      x: 0,
      y: 0,
      strength: 0,
      spinSign: 1,
    }))
  );
  const trailIndexRef = useRef(0);
  const lastTouchDropRef = useRef({ x: 0, y: 0, time: 0 });

  const [particlesReady, setParticlesReady] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // 1. Zero-Dependency WebGL Particle Sculpture (Desktop Full Dissolve + Mobile Touch-Swirl)
  useEffect(() => {
    const bustBox = bustBoxRef.current;
    const hitZone = hitZoneRef.current;
    const canvas = canvasRef.current;
    if (!bustBox || !hitZone || !canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean };
      }
    ).connection;

    if (reducedMotion.matches || connection?.saveData) {
      return;
    }

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });

    if (!gl) return;

    const program = createParticleProgram(gl);
    if (!program) return;

    let disposed = false;
    let rafId = 0;
    let buffer: WebGLBuffer | null = null;
    let particleCount = 0;
    let sampleSize = 240;
    let canvasDpr = 1;
    let bustCssWidth = 320;

    const locOrigin = gl.getAttribLocation(program, "aOrigin");
    const locScatter = gl.getAttribLocation(program, "aScatter");
    const locColor = gl.getAttribLocation(program, "aColor");
    const locSeed = gl.getAttribLocation(program, "aSeed");

    const uniTime = gl.getUniformLocation(program, "uTime");
    const uniDissolve = gl.getUniformLocation(program, "uDissolve");
    const uniTilt = gl.getUniformLocation(program, "uTilt");
    const uniPointScale = gl.getUniformLocation(program, "uPointScale");
    const uniFitScale = gl.getUniformLocation(program, "uFitScale");
    const uniTrail = gl.getUniformLocation(program, "uTrail");

    const trailUniformArray = new Float32Array(MAX_TOUCH_TRAIL * 4);

    const resizeCanvas = () => {
      const boxRect = bustBox.getBoundingClientRect();
      if (!boxRect.width || !boxRect.height) return;

      bustCssWidth = boxRect.width;
      canvasDpr = Math.min(window.devicePixelRatio || 1, 2);

      const canvasRect = canvas.getBoundingClientRect();
      const targetW = Math.max(1, Math.round(canvasRect.width * canvasDpr));
      const targetH = Math.max(1, Math.round(canvasRect.height * canvasDpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    // Desktop Mouse -> Full Dissolve + 2.5D Parallax Tilt
    const handlePointerEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      bustHoveredRef.current = true;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      bustHoveredRef.current = true;
      const rect = bustBox.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      targetTiltRef.current.x = Math.max(-1, Math.min(1, nx));
      targetTiltRef.current.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      bustHoveredRef.current = false;
      targetTiltRef.current.x = 0;
      targetTiltRef.current.y = 0;
    };

    // Mobile Touch -> Passive Touch-Swirl (Never Blocks Page Scroll)
    const pushTouchPoint = (clientX: number, clientY: number, forceNew: boolean) => {
      const rect = bustBox.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const bx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const by = 1 - ((clientY - rect.top) / rect.height) * 2;
      const now = performance.now();
      const prev = lastTouchDropRef.current;
      const dist = Math.hypot(bx - prev.x, by - prev.y);

      if (forceNew || dist > 0.08 || now - prev.time > 55) {
        const nextIdx = (trailIndexRef.current + 1) % MAX_TOUCH_TRAIL;
        trailIndexRef.current = nextIdx;
        trailRef.current[nextIdx] = {
          x: bx,
          y: by,
          strength: 1.0,
          spinSign: bx >= prev.x ? 1 : -1,
        };
        lastTouchDropRef.current = { x: bx, y: by, time: now };
      } else {
        const current = trailRef.current[trailIndexRef.current];
        current.x = bx;
        current.y = by;
        current.strength = 1.0;
      }
    };

    const handleTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      pushTouchPoint(touch.clientX, touch.clientY, true);
    };

    const handleTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      pushTouchPoint(touch.clientX, touch.clientY, false);
    };

    hitZone.addEventListener("pointerenter", handlePointerEnter);
    hitZone.addEventListener("pointermove", handlePointerMove);
    hitZone.addEventListener("pointerleave", handlePointerLeave);
    hitZone.addEventListener("touchstart", handleTouchStart, { passive: true });
    hitZone.addEventListener("touchmove", handleTouchMove, { passive: true });

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(bustBox);
    resizeObserver.observe(canvas);

    let lastTime = performance.now();
    const startTime = lastTime;

    const renderFrame = (now: number) => {
      if (disposed) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!document.hidden && particleCount > 0 && buffer) {
        // Smooth Full Dissolve on hover, smooth Reassemble on leave
        const targetDissolve =
          bustHoveredRef.current && !reducedMotion.matches ? 1 : 0;
        const dissolveRate = targetDissolve > dissolveRef.current ? 2.4 : 3.2;
        dissolveRef.current +=
          (targetDissolve - dissolveRef.current) *
          Math.min(1, dt * dissolveRate);
        if (dissolveRef.current < 0.0005 && targetDissolve === 0) {
          dissolveRef.current = 0;
        }

        // Smooth 2.5D tilt follow
        currentTiltRef.current.x +=
          (targetTiltRef.current.x - currentTiltRef.current.x) *
          Math.min(1, dt * 6);
        currentTiltRef.current.y +=
          (targetTiltRef.current.y - currentTiltRef.current.y) *
          Math.min(1, dt * 6);

        // Decay mobile touch-swirl trail
        for (let i = 0; i < MAX_TOUCH_TRAIL; i++) {
          const node = trailRef.current[i];
          if (node.strength > 0) {
            node.strength = Math.max(0, node.strength - dt * 1.15);
          }
          trailUniformArray[i * 4] = node.x;
          trailUniformArray[i * 4 + 1] = node.y;
          trailUniformArray[i * 4 + 2] = node.strength;
          trailUniformArray[i * 4 + 3] = node.spinSign;
        }

        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.useProgram(program);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        const pointScale = (bustCssWidth / sampleSize) * canvasDpr * 1.62;

        gl.uniform1f(uniTime, (now - startTime) / 1000);
        gl.uniform1f(uniDissolve, dissolveRef.current);
        gl.uniform2f(
          uniTilt,
          currentTiltRef.current.x,
          currentTiltRef.current.y
        );
        gl.uniform1f(uniPointScale, pointScale);
        gl.uniform1f(uniFitScale, CANVAS_FIT_SCALE);
        gl.uniform4fv(uniTrail, trailUniformArray);

        gl.drawArrays(gl.POINTS, 0, particleCount);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const img = new window.Image();
    img.decoding = "async";
    img.src = STILL;

    img.onload = () => {
      if (disposed) return;

      const viewportW = window.innerWidth;
      sampleSize = viewportW >= 1024 ? 330 : viewportW >= 640 ? 245 : 205;

      const sampled = sampleBustParticles(img, sampleSize);
      if (!sampled || disposed) return;

      particleCount = sampled.count;
      buffer = gl.createBuffer();
      if (!buffer) return;

      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, sampled.data, gl.STATIC_DRAW);

      const stride = 12 * Float32Array.BYTES_PER_ELEMENT;

      gl.enableVertexAttribArray(locOrigin);
      gl.vertexAttribPointer(locOrigin, 3, gl.FLOAT, false, stride, 0);

      gl.enableVertexAttribArray(locScatter);
      gl.vertexAttribPointer(
        locScatter,
        3,
        gl.FLOAT,
        false,
        stride,
        3 * Float32Array.BYTES_PER_ELEMENT
      );

      gl.enableVertexAttribArray(locColor);
      gl.vertexAttribPointer(
        locColor,
        4,
        gl.FLOAT,
        false,
        stride,
        6 * Float32Array.BYTES_PER_ELEMENT
      );

      gl.enableVertexAttribArray(locSeed);
      gl.vertexAttribPointer(
        locSeed,
        2,
        gl.FLOAT,
        false,
        stride,
        10 * Float32Array.BYTES_PER_ELEMENT
      );

      resizeCanvas();
      lastTime = performance.now();
      renderFrame(lastTime);
      set
