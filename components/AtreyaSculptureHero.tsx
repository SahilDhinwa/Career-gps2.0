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
const TAP_DISASSEMBLY_MS = 1900;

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
    position: "sm:col-span-2 lg:left-0 lg:top-[59%] max-lg:motion-safe:left-[28%] max-lg:motion-safe:top-[78%]",
  },
  {
    title: "Handwritten Notes",
    description: "Review subject-wise notes",
    href: "/short-notes",
    icon: BookOpen,
    position: "lg:right-0 lg:top-[37%] max-lg:motion-safe:left-1 max-lg:motion-safe:top-[57%]",
  },
  {
    title: "MCQ Practice",
    description: "Practise by chapter",
    href: "/mcq-practice",
    icon: ClipboardList,
    position: "lg:right-0 lg:top-[74%] max-lg:motion-safe:right-1 max-lg:motion-safe:top-[57%]",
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
        float influence = (1.0 - smoothstep(0.0, 0.42, dist)) * tp.z;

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
    float dissolveOpacity = smoothstep(0.02, 0.50, uDissolve) * 0.86;
    vAlpha = aColor.a * max(dissolveOpacity, min(scatterAmount * 1.1, 0.42));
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

    float alpha = (1.0 - smoothstep(0.14, 0.5, dist)) * vAlpha;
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
      const burstDist = 0.24 + Math.pow(Math.random(), 0.72) * 0.49;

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
  const stillRef = useRef<HTMLImageElement>(null);
  const hitZoneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  // Orbit card refs
  const angleRef = useRef(INITIAL_ORBIT_ANGLE);
  const cardHoveredRef = useRef(false);
  const cardFocusedRef = useRef(false);
  const touchingCardRef = useRef(false);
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
    const still = stillRef.current;
    const hitZone = hitZoneRef.current;
    const canvas = canvasRef.current;
    if (!bustBox || !still || !hitZone || !canvas) return;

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
    let tapDisassemblyUntil = 0;
    let tapStart: { x: number; y: number; time: number } | null = null;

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
      if (event.pointerType !== "mouse" || reducedMotion.matches) return;
      bustHoveredRef.current = true;
      scheduleFrame();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reducedMotion.matches) return;
      bustHoveredRef.current = true;
      const rect = bustBox.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      targetTiltRef.current.x = Math.max(-1, Math.min(1, nx));
      targetTiltRef.current.y = Math.max(-1, Math.min(1, ny));
      scheduleFrame();
    };

    const handlePointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      bustHoveredRef.current = false;
      targetTiltRef.current.x = 0;
      targetTiltRef.current.y = 0;
    };

    // Mobile Touch -> Passive Touch-Swirl (Never Blocks Page Scroll)
    const pushTouchPoint = (clientX: number, clientY: number, forceNew: boolean) => {
      if (reducedMotion.matches) return;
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
      scheduleFrame();
    };

    const handleTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch || reducedMotion.matches) return;
      tapStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY, time: performance.now() } : null;
      pushTouchPoint(touch.clientX, touch.clientY, true);
    };

    const handleTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      if (tapStart && Math.hypot(touch.clientX - tapStart.x, touch.clientY - tapStart.y) > 12) tapStart = null;
      pushTouchPoint(touch.clientX, touch.clientY, false);
    };

    const cancelTap = () => { tapStart = null; };
    const handleTouchEnd = () => {
      const now = performance.now();
      if (tapStart && now - tapStart.time < 420 && !reducedMotion.matches) {
        tapDisassemblyUntil = now + TAP_DISASSEMBLY_MS;
        scheduleFrame();
      }
      cancelTap();
    };

    hitZone.addEventListener("pointerenter", handlePointerEnter);
    hitZone.addEventListener("pointermove", handlePointerMove);
    hitZone.addEventListener("pointerleave", handlePointerLeave);
    hitZone.addEventListener("touchstart", handleTouchStart, { passive: true });
    hitZone.addEventListener("touchmove", handleTouchMove, { passive: true });
    hitZone.addEventListener("touchend", handleTouchEnd, { passive: true });
    hitZone.addEventListener("touchcancel", cancelTap, { passive: true });

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(bustBox);
    resizeObserver.observe(canvas);

    let lastTime = performance.now();
    const startTime = lastTime;

    const renderFrame = (now: number) => {
      rafId = 0;
      if (disposed) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const wantsDisassembly = bustHoveredRef.current || now < tapDisassemblyUntil;

      if (!document.hidden && particleCount > 0 && buffer) {
        // Crossfade the still as the same pixels separate into particles.
        const target = wantsDisassembly && !reducedMotion.matches ? 1 : 0;
        const distance = target - dissolveRef.current;
        dissolveRef.current += Math.sign(distance) * Math.min(Math.abs(distance), dt * (target ? 1.05 : 1.45));
        const fade = Math.min(1, Math.max(0, (dissolveRef.current - 0.08) / 0.72));
        still.style.opacity = String(1 - fade * fade * (3 - 2 * fade));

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

      if (!document.hidden && !reducedMotion.matches && (
        wantsDisassembly || dissolveRef.current > 0 || trailRef.current.some((node) => node.strength > 0)
      )) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const scheduleFrame = () => {
      if (rafId || !buffer || gl.isContextLost() || reducedMotion.matches) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const resetDisassembly = () => {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
      bustHoveredRef.current = false;
      tapDisassemblyUntil = 0;
      dissolveRef.current = 0;
      still.style.removeProperty("opacity");
      if (!gl.isContextLost()) gl.clear(gl.COLOR_BUFFER_BIT);
    };
    const onContextLost = () => {
      resetDisassembly();
      setParticlesReady(false);
    };
    const onVisibilityChange = () => {
      if (document.hidden) resetDisassembly();
    };
    reducedMotion.addEventListener("change", resetDisassembly);
    document.addEventListener("visibilitychange", onVisibilityChange);
    canvas.addEventListener("webglcontextlost", onContextLost);

    const img = new window.Image();
    img.decoding = "async";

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
      setParticlesReady(true);
    };
    img.src = STILL;

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      hitZone.removeEventListener("pointerenter", handlePointerEnter);
      hitZone.removeEventListener("pointermove", handlePointerMove);
      hitZone.removeEventListener("pointerleave", handlePointerLeave);
      hitZone.removeEventListener("touchstart", handleTouchStart);
      hitZone.removeEventListener("touchmove", handleTouchMove);
      hitZone.removeEventListener("touchend", handleTouchEnd);
      hitZone.removeEventListener("touchcancel", cancelTap);
      reducedMotion.removeEventListener("change", resetDisassembly);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      if (buffer) gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  // The compact orbit gives touch targets more vertical separation at the base of the bust.
  useEffect(() => {
    const container = scene.current;
    const bust = bustBoxRef.current;
    if (!container || !bust) return;

    const orbitQuery = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const desktopQuery = window.matchMedia("(min-width: 1024px)");

    let rafId = 0;
    let lastTimestamp = performance.now();
    let compact = !desktopQuery.matches;
    let radiusX = 0;
    let radiusY = 0;
    let orbitCenter = "";

    const applyCardPositions = (baseAngle: number) => {
      for (let index = 0; index < FEATURES.length; index++) {
        const card = cardRefs.current[index];
        if (!card) continue;

        const theta = baseAngle + (index * Math.PI * 2) / FEATURES.length;
        const x = Math.cos(theta) * radiusX;
        const y = Math.sin(theta) * radiusY;

        const depth = Math.sin(theta);
        const normalizedDepth = (depth + 1) / 2;

        const scale = compact ? 0.92 + normalizedDepth * 0.13 : 0.84 + normalizedDepth * 0.21;
        const opacity = compact ? 0.93 + normalizedDepth * 0.07 : 0.72 + normalizedDepth * 0.28;

        card.style.left = "50%";
        card.style.right = "auto";
        card.style.top = orbitCenter;
        card.style.transform = `translate3d(calc(-50% + ${x.toFixed(
          2
        )}px), calc(-50% + ${y.toFixed(2)}px), 0) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = compact ? String(30 + Math.round(normalizedDepth * 7)) : depth >= -0.05 ? "30" : "10";
      }
    };

    const updateLayout = () => {
      if (!orbitQuery.matches) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;

      compact = !desktopQuery.matches;
      const cardWidth = cardRefs.current[0]?.offsetWidth || 156;
      const maxSafeRadiusX = width / 2 - (cardWidth * 1.05) / 2 - 4;
      radiusX = compact ? Math.max(0, Math.min(maxSafeRadiusX, 155)) : Math.max(56, Math.min(maxSafeRadiusX, 235));
      radiusY = compact ? 60 : Math.max(24, Math.min(height * 0.115, radiusX * 0.3, 54));
      orbitCenter = compact ? `${bust.clientHeight + 8}px` : "71%";
      applyCardPositions(angleRef.current);
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
      lastTimestamp = now;

      const shouldHold =
        manualPauseRef.current ||
        cardHoveredRef.current ||
        cardFocusedRef.current ||
        document.hidden;

      const targetFactor = shouldHold || touchingCardRef.current ? 0 : 1;
      if (touchingCardRef.current) speedFactorRef.current = 0;
      speedFactorRef.current +=
        (targetFactor - speedFactorRef.current) * Math.min(1, dt * 7);

      if (speedFactorRef.current > 0.002) {
        angleRef.current =
          (angleRef.current +
            ORBIT_SPEED_RAD_PER_SEC * dt * speedFactorRef.current) %
          (Math.PI * 2);
        applyCardPositions(angleRef.current);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const updateOrbit = () => {
      window.cancelAnimationFrame(rafId);
      if (orbitQuery.matches) {
        lastTimestamp = performance.now();
        updateLayout();
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      for (const card of cardRefs.current) {
        if (card) card.removeAttribute("style");
      }
    };
    updateOrbit();
    orbitQuery.addEventListener("change", updateOrbit);
    desktopQuery.addEventListener("change", updateLayout);

    const resizeObserver = new ResizeObserver(updateLayout);
    resizeObserver.observe(container);

    return () => {
      window.cancelAnimationFrame(rafId);
      orbitQuery.removeEventListener("change", updateOrbit);
      desktopQuery.removeEventListener("change", updateLayout);
      resizeObserver.disconnect();
    };
  }, []);

  const toggleManualPause = () => {
    const next = !manualPauseRef.current;
    manualPauseRef.current = next;
    setIsPaused(next);
  };

  return (
    <div
      ref={scene}
      className="relative isolate min-w-0 lg:min-h-[clamp(26rem,41vw,35rem)]"
    >
      {/* Subtle Elliptical Orbit Track Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[71%] z-[5] hidden h-[20%] w-[82%] max-w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-[100%] border border-dashed border-primaryText/20 lg:block motion-reduce:!hidden"
      />

      {/* Central Sculpture Layer (z-20: back-arc cards pass behind, front-arc pass in front) */}
      <div className="pointer-events-none relative z-20 mx-auto h-[clamp(15rem,47vw,23rem)] max-w-full lg:absolute lg:inset-x-0 lg:bottom-4 lg:top-0 lg:aspect-square lg:h-[calc(100%-1rem)]">
        <div
          aria-hidden="true"
          className="absolute bottom-[4%] left-1/2 h-[8%] w-[44%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(ellipse_at_center,#23382355,transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,#050b0788,transparent_70%)]"
        />

        <div
          ref={bustBoxRef}
          className="absolute inset-y-0 left-1/2 aspect-square h-full -translate-x-1/2"
        >
          {/* Instant LCP Image + Reduced-Motion / Non-WebGL Fallback */}
          <Image
            ref={stillRef}
            src={STILL}
            alt="Sculpture bust of Maharishi Punarvasu Atreya"
            fill
            loading="eager"
            sizes="(min-width: 1200px) 540px, (min-width: 1024px) 470px, (min-width: 640px) 370px, 300px"
            className="object-contain motion-reduce:!opacity-100"
          />

          {/* Expanded Bleed WebGL Particle Canvas (pointer-events-none so it never blocks links) */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-[28%] h-[156%] w-[156%] transition-opacity duration-300 motion-reduce:!hidden ${
              particlesReady ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Interactive Bust Hit-Zone (Desktop Full Dissolve + Mobile Scroll-Safe Touch-Swirl) */}
          <div
            ref={hitZoneRef}
            aria-hidden="true"
            style={{ touchAction: "pan-y" }}
            className="pointer-events-auto absolute bottom-[25%] left-[18%] right-[18%] top-[7%] rounded-full"
          />
        </div>
      </div>

      <div className="pointer-events-none relative z-40 mb-4 flex items-center justify-center gap-2 max-lg:motion-safe:mb-0 max-lg:motion-safe:mt-28 lg:absolute lg:inset-x-0 lg:bottom-0 lg:mb-0">
        <p className="text-center text-xs font-medium text-foreground/75">Maharishi Punarvasu Atreya</p>
        <button
          type="button"
          onClick={toggleManualPause}
          aria-pressed={isPaused}
          aria-label={isPaused ? "Resume card orbit" : "Pause card orbit"}
          className="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-surfaceBorder bg-surface/85 text-foreground/70 shadow-sm hover:text-primaryText lg:h-8 lg:w-8 motion-reduce:!hidden"
        >
          {isPaused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
        </button>
      </div>

      <nav
        aria-label="Study features"
        className="relative z-30 grid gap-2.5 sm:grid-cols-2 max-lg:motion-safe:pointer-events-none max-lg:motion-safe:absolute max-lg:motion-safe:inset-0 max-lg:motion-safe:z-auto max-lg:motion-safe:block lg:pointer-events-none lg:absolute lg:inset-0 lg:z-auto lg:block"
        onPointerDown={(event) => {
          if (event.pointerType === "touch") touchingCardRef.current = true;
        }}
        onPointerUp={() => { touchingCardRef.current = false; }}
        onPointerCancel={() => { touchingCardRef.current = false; }}
      >
        {FEATURES.map(({ title, description, href, icon: Icon, position }, index) => (
          <Link
            key={href}
            href={href}
            ref={(el) => {
              cardRefs.current[index] = el;
            }}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") cardHoveredRef.current = true;
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") cardHoveredRef.current = false;
            }}
            onFocus={() => {
              cardFocusedRef.current = true;
            }}
            onBlur={() => {
              cardFocusedRef.current = false;
            }}
            className={`group pointer-events-auto flex min-h-[3.5rem] min-w-0 items-center gap-2 rounded-2xl border border-surfaceBorder bg-surface/95 px-2.5 py-2 text-foreground shadow-[0_12px_32px_-14px_rgba(20,43,30,0.55)] backdrop-blur-sm transition-colors hover:border-primaryText focus-visible:!z-[39] sm:min-h-[4.05rem] sm:gap-2.5 sm:px-3 sm:py-2.5 max-lg:motion-safe:absolute max-lg:motion-safe:w-[clamp(8.25rem,40%,11.5rem)] max-lg:motion-safe:gap-1.5 lg:absolute lg:w-[clamp(10.5rem,15.5vw,13rem)] ${position}`}
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#edf2ea] text-primaryText dark:bg-[#223027] sm:h-8 sm:w-8">
              <Icon size={16} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-bold leading-tight sm:text-sm max-lg:motion-safe:whitespace-normal">
                {title}
              </span>
              <span className="mt-0.5 block truncate text-[11px] leading-tight text-foreground/75 sm:mt-1 sm:text-xs">
                {description}
              </span>
            </span>
            <ArrowUpRight
              size={14}
              className="shrink-0 text-primaryText max-lg:motion-safe:hidden"
              aria-hidden="true"
            />
          </Link>
        ))}
      </nav>

    </div>
  );
}
