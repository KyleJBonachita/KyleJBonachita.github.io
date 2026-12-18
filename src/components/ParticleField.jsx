import { useEffect, useRef } from "react";

const POINT_VERT = `
attribute vec2 a_pos;
attribute vec2 a_vel;
attribute vec4 a_info;
attribute float a_shape;
uniform vec2 u_res;
uniform float u_time;
uniform float u_dpr;
uniform vec2 u_offset;
uniform float u_wrap;
varying float v_alpha;
varying float v_shape;
varying float v_tint;
void main() {
  float depth = a_info.w;
  vec2 p = a_pos + a_vel * u_time + u_offset * depth;
  if (u_wrap > 0.5) {
    vec2 span = u_res + 48.0;
    p = mod(p + 24.0, span) - 24.0;
  }
  vec2 clip = (p / u_res) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  float twinkle = depth > 0.0 ? 0.58 + 0.42 * sin(u_time * (0.45 + a_info.z * 1.5) + a_info.z * 40.0) : 1.0;
  v_alpha = a_info.y * twinkle;
  v_shape = a_shape;
  v_tint = fract(a_info.z * 7.31);
  gl_PointSize = a_info.x * u_dpr;
}`;

const POINT_FRAG = `
precision mediump float;
uniform vec3 u_colorA;
uniform vec3 u_colorB;
uniform vec3 u_core;
varying float v_alpha;
varying float v_shape;
varying float v_tint;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  bool square = v_shape > 0.5;
  float d = square ? max(abs(c.x), abs(c.y)) : length(c);
  float core = 1.0 - smoothstep(square ? 0.12 : 0.06, square ? 0.18 : 0.19, d);
  float glow = pow(max(0.0, 1.0 - d * 2.0), 1.5);
  float a = (core * 0.85 + glow * 0.8) * v_alpha;
  if (a < 0.004) discard;
  vec3 color = mix(mix(u_colorA, u_colorB, v_tint), u_core, core * 0.28);
  gl_FragColor = vec4(color * a, a);
}`;

const RIBBON_VERT = `
attribute vec2 a_pos;
attribute vec2 a_meta;
uniform vec2 u_res;
varying float v_edge;
varying float v_alpha;
void main() {
  vec2 clip = (a_pos / u_res) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_edge = a_meta.x;
  v_alpha = a_meta.y;
}`;

const RIBBON_FRAG = `
precision mediump float;
uniform vec3 u_color;
uniform vec3 u_core;
varying float v_edge;
varying float v_alpha;
void main() {
  float e = abs(v_edge);
  float core = 1.0 - smoothstep(0.06, 0.26, e);
  float glow = pow(1.0 - e, 2.3);
  float a = (core * 0.9 + glow * 0.55) * v_alpha;
  gl_FragColor = vec4(mix(u_color, u_core, core * 0.6) * a, a);
}`;

const BG = [0.039, 0.047, 0.043];
const GREEN_A = [0.133, 0.773, 0.369];
const GREEN_B = [0.525, 0.937, 0.675];
const CORE = [0.9, 1, 0.93];
const RIBBON = [0.29, 0.871, 0.502];
const STRIDE = 9;
const MAX_TRAIL = 480;
const MAX_SAMPLES = 72;
const SAMPLE_LIFE = 600;

export default function ParticleField({ reducedMotion, paused }) {
  const canvasRef = useRef(null);
  const controlRef = useRef(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
    controlRef.current?.(paused);
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!gl) {
      if (canvas) canvas.style.display = "none";
      return undefined;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let ambientCount = 0;
    let pointProgram = null;
    let ribbonProgram = null;
    let ambientBuffer = null;
    let trailBuffer = null;
    let ribbonBuffer = null;
    let frame = 0;
    let running = false;
    let lost = false;
    let last = performance.now();
    let elapsed = 0;
    let carry = 0;
    let trailCursor = 0;
    let trailDirty = false;
    const trailData = new Float32Array(MAX_TRAIL * STRIDE);
    const trailLife = new Float32Array(MAX_TRAIL);
    const trailMaxLife = new Float32Array(MAX_TRAIL);
    const trailVel = new Float32Array(MAX_TRAIL * 2);
    const trailAlpha = new Float32Array(MAX_TRAIL);
    const ribbonData = new Float32Array(MAX_SAMPLES * 8);
    const samples = [];
    const parallax = { x: 0, y: 0, tx: 0, ty: 0 };

    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
    };

    const link = (vertex, fragment, attributes, uniforms) => {
      const vs = compile(gl.VERTEX_SHADER, vertex);
      const fs = compile(gl.FRAGMENT_SHADER, fragment);
      if (!vs || !fs) return null;
      const program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
      return {
        program,
        a: Object.fromEntries(attributes.map((name) => [name, gl.getAttribLocation(program, name)])),
        u: Object.fromEntries(uniforms.map((name) => [name, gl.getUniformLocation(program, name)])),
      };
    };

    const setup = () => {
      pointProgram = link(POINT_VERT, POINT_FRAG, ["a_pos", "a_vel", "a_info", "a_shape"], ["u_res", "u_time", "u_dpr", "u_offset", "u_wrap", "u_colorA", "u_colorB", "u_core"]);
      ribbonProgram = link(RIBBON_VERT, RIBBON_FRAG, ["a_pos", "a_meta"], ["u_res", "u_color", "u_core"]);
      if (!pointProgram || !ribbonProgram) return false;
      ambientBuffer = gl.createBuffer();
      trailBuffer = gl.createBuffer();
      ribbonBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, trailBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, trailData.byteLength, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, ribbonBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, ribbonData.byteLength, gl.DYNAMIC_DRAW);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.clearColor(BG[0], BG[1], BG[2], 1);
      trailDirty = true;
      return true;
    };

    const buildAmbient = () => {
      ambientCount = Math.round(Math.min(260, Math.max(100, (width * height) / 7600)));
      const data = new Float32Array(ambientCount * STRIDE);
      for (let i = 0; i < ambientCount; i += 1) {
        const depth = 0.25 + Math.random() ** 1.6 * 0.75;
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 10 * depth;
        const node = Math.random() < 0.06;
        const o = i * STRIDE;
        data[o] = Math.random() * width;
        data[o + 1] = Math.random() * height;
        data[o + 2] = Math.cos(angle) * speed;
        data[o + 3] = Math.sin(angle) * speed - 4 * depth;
        data[o + 4] = node ? 20 + Math.random() * 10 : 4.5 + depth * 7;
        data[o + 5] = node ? 0.14 : 0.22 + depth * 0.5;
        data[o + 6] = Math.random();
        data[o + 7] = depth;
        data[o + 8] = Math.random() < 0.45 ? 1 : 0;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, ambientBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    };

    const bindPoints = (buffer) => {
      const { a } = pointProgram;
      const bytes = STRIDE * 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(a.a_pos);
      gl.vertexAttribPointer(a.a_pos, 2, gl.FLOAT, false, bytes, 0);
      gl.enableVertexAttribArray(a.a_vel);
      gl.vertexAttribPointer(a.a_vel, 2, gl.FLOAT, false, bytes, 8);
      gl.enableVertexAttribArray(a.a_info);
      gl.vertexAttribPointer(a.a_info, 4, gl.FLOAT, false, bytes, 16);
      gl.enableVertexAttribArray(a.a_shape);
      gl.vertexAttribPointer(a.a_shape, 1, gl.FLOAT, false, bytes, 32);
    };

    const spawn = (x, y, vx, vy) => {
      const i = trailCursor;
      trailCursor = (trailCursor + 1) % MAX_TRAIL;
      const life = 0.6 + Math.random() * 0.75;
      const o = i * STRIDE;
      trailLife[i] = life;
      trailMaxLife[i] = life;
      trailVel[i * 2] = vx;
      trailVel[i * 2 + 1] = vy;
      trailAlpha[i] = 0.6 + Math.random() * 0.4;
      trailData[o] = x;
      trailData[o + 1] = y;
      trailData[o + 2] = 0;
      trailData[o + 3] = 0;
      trailData[o + 4] = 3.5 + Math.random() * 5;
      trailData[o + 5] = trailAlpha[i];
      trailData[o + 6] = Math.random();
      trailData[o + 7] = 0;
      trailData[o + 8] = Math.random() < 0.38 ? 1 : 0;
      trailDirty = true;
    };

    const emitAlong = (x0, y0, x1, y1, distance) => {
      carry += distance;
      const nx = -(y1 - y0) / distance;
      const ny = (x1 - x0) / distance;
      let count = 0;
      while (carry >= 7 && count < 8) {
        carry -= 7;
        count += 1;
        const k = Math.random();
        const side = Math.random() < 0.5 ? -1 : 1;
        const spread = 8 + Math.random() * 34;
        spawn(x0 + (x1 - x0) * k + nx * side * Math.random() * 4, y0 + (y1 - y0) * k + ny * side * Math.random() * 4, nx * side * spread + (Math.random() - 0.5) * 14, ny * side * spread + (Math.random() - 0.5) * 14 - 6);
      }
      if (carry > 28) carry = 0;
    };

    const addPoint = (x, y, now) => {
      const previous = samples[samples.length - 1];
      if (previous && now - previous.t > 160) {
        samples.length = 0;
        carry = 0;
      }
      const tail = samples[samples.length - 1];
      if (tail) {
        const dx = x - tail.x;
        const dy = y - tail.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 2) return;
        const steps = Math.min(8, Math.floor(distance / 14));
        for (let s = 1; s <= steps; s += 1) {
          const k = s / (steps + 1);
          samples.push({ x: tail.x + dx * k, y: tail.y + dy * k, t: now });
        }
        emitAlong(tail.x, tail.y, x, y, distance);
      }
      samples.push({ x, y, t: now });
      if (samples.length > MAX_SAMPLES) samples.splice(0, samples.length - MAX_SAMPLES);
      parallax.tx = (x / width - 0.5) * -30;
      parallax.ty = (y / height - 0.5) * -30;
    };

    const render = (now) => {
      if (lost || !pointProgram) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!reducedMotion) elapsed += dt;
      parallax.x += (parallax.tx - parallax.x) * 0.05;
      parallax.y += (parallax.ty - parallax.y) * 0.05;
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(pointProgram.program);
      gl.uniform2f(pointProgram.u.u_res, width, height);
      gl.uniform1f(pointProgram.u.u_dpr, dpr);
      gl.uniform3fv(pointProgram.u.u_colorA, GREEN_A);
      gl.uniform3fv(pointProgram.u.u_colorB, GREEN_B);
      gl.uniform3fv(pointProgram.u.u_core, CORE);
      gl.uniform1f(pointProgram.u.u_time, elapsed);
      gl.uniform2f(pointProgram.u.u_offset, parallax.x, parallax.y);
      gl.uniform1f(pointProgram.u.u_wrap, 1);
      bindPoints(ambientBuffer);
      gl.drawArrays(gl.POINTS, 0, ambientCount);

      while (samples.length && now - samples[0].t > SAMPLE_LIFE) samples.shift();
      const n = samples.length;
      if (n >= 2) {
        let v = 0;
        for (let i = 0; i < n; i += 1) {
          const s = samples[i];
          const prev = samples[Math.max(0, i - 1)];
          const next = samples[Math.min(n - 1, i + 1)];
          let tx = next.x - prev.x;
          let ty = next.y - prev.y;
          const length = Math.hypot(tx, ty) || 1;
          tx /= length;
          ty /= length;
          const life = Math.max(0, 1 - (now - s.t) / SAMPLE_LIFE);
          const head = i / (n - 1);
          const half = (3.5 + 14 * head ** 0.7) * life;
          const alpha = life ** 1.2 * (0.3 + 0.7 * head);
          ribbonData[v++] = s.x - ty * half;
          ribbonData[v++] = s.y + tx * half;
          ribbonData[v++] = -1;
          ribbonData[v++] = alpha;
          ribbonData[v++] = s.x + ty * half;
          ribbonData[v++] = s.y - tx * half;
          ribbonData[v++] = 1;
          ribbonData[v++] = alpha;
        }
        gl.useProgram(ribbonProgram.program);
        gl.uniform2f(ribbonProgram.u.u_res, width, height);
        gl.uniform3fv(ribbonProgram.u.u_color, RIBBON);
        gl.uniform3fv(ribbonProgram.u.u_core, CORE);
        gl.bindBuffer(gl.ARRAY_BUFFER, ribbonBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, ribbonData.subarray(0, v));
        gl.enableVertexAttribArray(ribbonProgram.a.a_pos);
        gl.vertexAttribPointer(ribbonProgram.a.a_pos, 2, gl.FLOAT, false, 16, 0);
        gl.enableVertexAttribArray(ribbonProgram.a.a_meta);
        gl.vertexAttribPointer(ribbonProgram.a.a_meta, 2, gl.FLOAT, false, 16, 8);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, n * 2);
      }

      let live = 0;
      for (let i = 0; i < MAX_TRAIL; i += 1) {
        if (trailLife[i] <= 0) continue;
        const o = i * STRIDE;
        trailLife[i] -= dt;
        if (trailLife[i] <= 0) {
          trailData[o + 5] = 0;
          trailDirty = true;
          continue;
        }
        live += 1;
        trailData[o] += trailVel[i * 2] * dt;
        trailData[o + 1] += trailVel[i * 2 + 1] * dt;
        trailVel[i * 2] *= 0.96;
        trailVel[i * 2 + 1] = trailVel[i * 2 + 1] * 0.96 - 5 * dt;
        const f = trailLife[i] / trailMaxLife[i];
        trailData[o + 5] = trailAlpha[i] * f * f;
        trailDirty = true;
      }
      if (live || trailDirty) {
        gl.useProgram(pointProgram.program);
        gl.uniform1f(pointProgram.u.u_time, 0);
        gl.uniform2f(pointProgram.u.u_offset, 0, 0);
        gl.uniform1f(pointProgram.u.u_wrap, 0);
        bindPoints(trailBuffer);
        if (trailDirty) gl.bufferSubData(gl.ARRAY_BUFFER, 0, trailData);
        trailDirty = live > 0;
        gl.drawArrays(gl.POINTS, 0, MAX_TRAIL);
      }
    };

    const loop = (now) => {
      render(now);
      frame = running ? window.requestAnimationFrame(loop) : 0;
    };

    const startLoop = () => {
      if (running || reducedMotion || lost || pausedRef.current || document.hidden) return;
      running = true;
      last = performance.now();
      frame = window.requestAnimationFrame(loop);
    };

    const stopLoop = () => {
      running = false;
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
    };

    const resize = () => {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
      if (w === width && h === height && ratio === dpr) return;
      const rebuild = w !== width || !ambientCount;
      width = w;
      height = h;
      dpr = ratio;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (rebuild) buildAmbient();
      if (!running) render(performance.now());
    };

    const onPointerMove = (event) => {
      if (event.pointerType === "touch") return;
      const now = performance.now();
      const coalesced = event.getCoalescedEvents?.();
      if (coalesced && coalesced.length > 1) coalesced.forEach((item) => addPoint(item.clientX, item.clientY, now));
      else addPoint(event.clientX, event.clientY, now);
    };
    const onTouchStart = (event) => {
      samples.length = 0;
      carry = 0;
      const touch = event.touches[0];
      if (touch) addPoint(touch.clientX, touch.clientY, performance.now());
    };
    const onTouchMove = (event) => {
      const touch = event.touches[0];
      if (touch) addPoint(touch.clientX, touch.clientY, performance.now());
    };
    const onVisibility = () => (document.hidden ? stopLoop() : startLoop());
    const onLost = (event) => {
      event.preventDefault();
      lost = true;
      stopLoop();
    };
    const onRestored = () => {
      lost = false;
      if (!setup()) return;
      buildAmbient();
      if (reducedMotion) render(performance.now());
      else startLoop();
    };

    if (!setup()) {
      canvas.style.display = "none";
      return undefined;
    }
    resize();
    let resizeFrame = 0;
    const onResize = () => {
      if (!resizeFrame) resizeFrame = window.requestAnimationFrame(() => { resizeFrame = 0; resize(); });
    };
    window.addEventListener("resize", onResize);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    controlRef.current = (isPaused) => (isPaused ? stopLoop() : startLoop());

    if (!reducedMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      startLoop();
    } else {
      render(performance.now());
    }

    return () => {
      stopLoop();
      controlRef.current = null;
      if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      [ambientBuffer, trailBuffer, ribbonBuffer].forEach((buffer) => buffer && gl.deleteBuffer(buffer));
      [pointProgram, ribbonProgram].forEach((item) => item && gl.deleteProgram(item.program));
    };
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className="particle-field" aria-hidden="true" />;
}
