import React, { useRef, useEffect, useState } from "react";
import { useInView, useReducedMotion, useSpring } from "motion/react";

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  #ifdef GL_OES_standard_derivatives
  #extension GL_OES_standard_derivatives : enable
  #endif
  precision highp float;

  varying vec2 v_uv;
  uniform vec2 u_resolution;
  uniform float u_dpr;
  uniform float u_scrollY;
  uniform float u_heroHeight;
  uniform float u_unified;
  uniform float u_time;
  uniform float u_mount;
  uniform float u_levels;
  uniform float u_scale;
  uniform float u_peak;
  uniform vec2 u_cursor;
  uniform float u_cursorActive;
  uniform vec2 u_wavePos;
  uniform float u_waveAge;
  uniform vec4 u_color;

  // Smooth 2D gradient noise
  vec2 hash2(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }

  float gnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0));
    float b = dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
    float c = dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
    float d = dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float val = 0.0;
    float amp = 0.55;
    for (int i = 0; i < 3; i++) {
      val += amp * gnoise(p);
      p = p * 2.02 + vec2(13.7, 9.2);
      amp *= 0.5;
    }
    return val;
  }

  void main() {
    vec2 aspect = vec2(u_resolution.x / max(1.0, u_resolution.y), 1.0);
    float scrollNorm = u_unified > 0.5 ? (u_scrollY * u_dpr) / max(1.0, u_resolution.y) : 0.0;
    vec2 p = ((v_uv + vec2(0.0, -scrollNorm)) * aspect) * (2.6 / max(0.2, u_scale));

    // Drifting terrain relief
    float n = fbm(p + vec2(u_time * 0.08, -u_time * 0.06));
    n = 0.5 + 0.5 * n;

    // Mount ease-out bloom from middle level (0.5)
    float h = mix(0.5, n, u_mount);

    // Cursor spring peak
    if (u_peak > 0.0 && u_cursorActive > 0.001) {
      vec2 d = (v_uv - u_cursor) * aspect;
      float dist2 = dot(d, d);
      h += u_peak * u_cursorActive * 0.28 * exp(-dist2 * 22.0);
    }

    // Click/tap wave ripple (2.6s duration)
    if (u_waveAge >= 0.0 && u_waveAge < 2.6) {
      vec2 wd = (v_uv - u_wavePos) * aspect;
      float r = length(wd);
      float progress = u_waveAge / 2.6;
      float front = progress * 1.15;
      float band = exp(-pow((r - front) * 14.0, 2.0));
      float fade = (1.0 - progress) * (1.0 - progress);
      h += 0.14 * fade * band * sin((r - front) * 26.0);
    }

    float scaled = h * u_levels;
    float f = fract(scaled);
    float distToLine = min(f, 1.0 - f);

    // Index contour every 5th line
    float levelIdx = floor(scaled + 0.5);
    float isIndex = 1.0 - step(0.1, mod(levelIdx, 5.0));

    float fw = max(0.045, fwidth(scaled));
    float thickness = mix(1.6, 3.2, isIndex);
    float line = 1.0 - smoothstep(0.0, fw * thickness, distToLine);

    float alpha = u_color.a * line * mix(0.88, 1.0, isIndex);
    if (u_unified > 0.5) {
      if (u_heroHeight > 1.0) {
        float pageY = u_scrollY + (1.0 - v_uv.y) * (u_resolution.y / max(1.0, u_dpr));
        float heroFade = smoothstep(u_heroHeight * 0.85, u_heroHeight * 1.15, pageY);
        alpha *= mix(1.0, 0.42, heroFade);
      } else {
        alpha *= 0.42;
      }
    }
    gl_FragColor = vec4(u_color.rgb, alpha);
  }
`;

function parseRgba(colorStr) {
  if (!colorStr) return [1, 0.32, 0, 0.18];
  const rgbaMatch = colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
  if (rgbaMatch) {
    return [
      Number(rgbaMatch[1]) / 255,
      Number(rgbaMatch[2]) / 255,
      Number(rgbaMatch[3]) / 255,
      rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1,
    ];
  }
  const hexMatch = colorStr.trim().match(/^#([0-9a-f]{6})$/i);
  if (hexMatch) {
    const int = parseInt(hexMatch[1], 16);
    return [((int >> 16) & 255) / 255, ((int >> 8) & 255) / 255, (int & 255) / 255, 0.2];
  }
  return [1, 0.32, 0, 0.18];
}

export function TopographyBackground({
  lineColor = "rgba(255, 82, 0, 0.2)",
  levels = 16,
  speed = 1,
  scale = 1,
  peak = 1,
  interactive = true,
  unifiedFixed = false,
  fullProminence = true,
  transition = { stiffness: 120, damping: 20 },
  className = "",
  style = {},
  children,
  ...props
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const isInView = useInView(containerRef, { amount: 0.02 });
  const prefersReducedMotion = useReducedMotion();
  const [isTabVisible, setIsTabVisible] = useState(
    typeof document !== "undefined" ? document.visibilityState === "visible" : true
  );

  // Spring-smoothed cursor coordinates and presence
  const cursorX = useSpring(0.5, transition);
  const cursorY = useSpring(0.5, transition);
  const cursorActive = useSpring(0, transition);

  const waveRef = useRef({ x: 0.5, y: 0.5, startTime: -10 });
  const fullProminenceRef = useRef(fullProminence);
  fullProminenceRef.current = fullProminence;

  useEffect(() => {
    const onVis = () => setIsTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false });
    let rafId = null;
    let startTimestamp = performance.now();

    const resize = () => {
      if (!container || !canvas) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    let ro;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(resize);
      ro.observe(container);
    }
    window.addEventListener("resize", resize);

    let program = null;
    let uniforms = {};

    if (gl) {
      gl.getExtension("OES_standard_derivatives");

      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          gl.deleteShader(s);
          return null;
        }
        return s;
      };

      const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);

      if (vs && fs) {
        program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program);
          const buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
            gl.STATIC_DRAW
          );
          const loc = gl.getAttribLocation(program, "a_position");
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

          uniforms = {
            u_resolution: gl.getUniformLocation(program, "u_resolution"),
            u_dpr: gl.getUniformLocation(program, "u_dpr"),
            u_scrollY: gl.getUniformLocation(program, "u_scrollY"),
            u_heroHeight: gl.getUniformLocation(program, "u_heroHeight"),
            u_unified: gl.getUniformLocation(program, "u_unified"),
            u_time: gl.getUniformLocation(program, "u_time"),
            u_mount: gl.getUniformLocation(program, "u_mount"),
            u_levels: gl.getUniformLocation(program, "u_levels"),
            u_scale: gl.getUniformLocation(program, "u_scale"),
            u_peak: gl.getUniformLocation(program, "u_peak"),
            u_cursor: gl.getUniformLocation(program, "u_cursor"),
            u_cursorActive: gl.getUniformLocation(program, "u_cursorActive"),
            u_wavePos: gl.getUniformLocation(program, "u_wavePos"),
            u_waveAge: gl.getUniformLocation(program, "u_waveAge"),
            u_color: gl.getUniformLocation(program, "u_color"),
          };
        } else {
          program = null;
        }
      }
    }

    const rgba = parseRgba(lineColor);

    const drawCanvasFallback = (tSec, mountProgress) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = lineColor;

      for (let i = 0; i < levels; i++) {
        const isIndex = i % 5 === 0;
        ctx.lineWidth = (isIndex ? 1.8 : 0.9) * dpr;
        ctx.globalAlpha = (isIndex ? 1 : 0.55) * mountProgress;
        ctx.beginPath();
        const baseY = (i / levels) * h;
        for (let x = 0; x <= w; x += 24 * dpr) {
          const wave =
            Math.sin(x * 0.004 * scale + tSec * 0.5 + i * 0.6) * 24 * dpr * mountProgress +
            Math.cos(x * 0.002 - tSec * 0.3 + i) * 14 * dpr * mountProgress;
          const y = baseY + wave;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    const renderFrame = (now) => {
      const elapsedSec = (now - startTimestamp) / 1000;
      // 1.8s ease-out mount bloom
      const tMount = Math.min(1, elapsedSec / 1.8);
      const mountProgress = prefersReducedMotion ? 1 : 1 - Math.pow(1 - tMount, 3);
      const animTime = prefersReducedMotion ? 0 : elapsedSec * speed;

      if (gl && program) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        const waveAge = prefersReducedMotion ? -1 : (now - waveRef.current.startTime) / 1000;

        gl.uniform2f(uniforms.u_resolution, canvas.width, canvas.height);
        gl.uniform1f(uniforms.u_dpr, dpr);
        gl.uniform1f(uniforms.u_scrollY, unifiedFixed ? window.scrollY : 0);
        gl.uniform1f(uniforms.u_heroHeight, unifiedFixed && fullProminenceRef.current ? window.innerHeight : 0);
        gl.uniform1f(uniforms.u_unified, unifiedFixed ? 1.0 : 0.0);
        gl.uniform1f(uniforms.u_time, animTime);
        gl.uniform1f(uniforms.u_mount, mountProgress);
        gl.uniform1f(uniforms.u_levels, levels);
        gl.uniform1f(uniforms.u_scale, scale);
        gl.uniform1f(uniforms.u_peak, prefersReducedMotion ? 0 : peak);
        gl.uniform2f(uniforms.u_cursor, cursorX.get(), cursorY.get());
        gl.uniform1f(uniforms.u_cursorActive, prefersReducedMotion ? 0 : cursorActive.get());
        gl.uniform2f(uniforms.u_wavePos, waveRef.current.x, waveRef.current.y);
        gl.uniform1f(uniforms.u_waveAge, waveAge);
        gl.uniform4f(uniforms.u_color, rgba[0], rgba[1], rgba[2], rgba[3]);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else {
        drawCanvasFallback(animTime, mountProgress);
      }

      if (!prefersReducedMotion && isInView && isTabVisible) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    if (isInView && isTabVisible) {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [
    isInView,
    isTabVisible,
    prefersReducedMotion,
    lineColor,
    levels,
    speed,
    scale,
    peak,
    unifiedFixed,
    cursorX,
    cursorY,
    cursorActive,
  ]);

  useEffect(() => {
    if (!unifiedFixed || !interactive || prefersReducedMotion) return;

    const onWinMove = (e) => {
      const nx = e.clientX / Math.max(1, window.innerWidth);
      const ny = 1 - e.clientY / Math.max(1, window.innerHeight);
      cursorX.set(nx);
      cursorY.set(ny);
      cursorActive.set(1);
    };
    const onWinDown = (e) => {
      waveRef.current = {
        x: e.clientX / Math.max(1, window.innerWidth),
        y: 1 - e.clientY / Math.max(1, window.innerHeight),
        startTime: performance.now(),
      };
    };
    window.addEventListener("pointermove", onWinMove, { passive: true });
    window.addEventListener("pointerdown", onWinDown, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onWinMove);
      window.removeEventListener("pointerdown", onWinDown);
    };
  }, [unifiedFixed, interactive, prefersReducedMotion, cursorX, cursorY, cursorActive]);

  const handlePointerMove = (e) => {
    if (!interactive || prefersReducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = 1 - (e.clientY - rect.top) / Math.max(1, rect.height);
    cursorX.set(nx);
    cursorY.set(ny);
    cursorActive.set(1);
  };

  const handlePointerLeave = () => {
    if (!interactive) return;
    cursorActive.set(0);
  };

  const handlePointerDown = (e) => {
    if (!interactive || prefersReducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    waveRef.current = {
      x: (e.clientX - rect.left) / Math.max(1, rect.width),
      y: 1 - (e.clientY - rect.top) / Math.max(1, rect.height),
      startTime: performance.now(),
    };
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      className={className}
      style={{
        position: "relative",
        overflow: "hidden",
        ...style,
      }}
      {...props}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          display: "block",
        }}
      />
      {children}
    </div>
  );
}

export default TopographyBackground;
